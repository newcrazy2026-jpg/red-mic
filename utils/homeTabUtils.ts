import {
    AlbumChartEntry,
    Artist,
    ChartEntry,
    Contract,
    CustomLabel,
    Email,
    GameDate,
    Label,
    LabelSubmission,
    Promotion,
    Release,
    Song,
    Tour,
} from '../types';

export interface RegionalScore {
    region: string;
    score: number;
}

export interface LatestReleaseSpotlight {
    release: Release;
    totalStreams: number;
    weeklyStreams: number;
    prevWeekStreams: number;
    deltaPercent: number | null;
    direction: 'up' | 'down' | 'flat';
    chartPeak: number | null;
    chartLabel: string | null;
}

export interface WeeklyMomentum {
    sparklineValues: number[];
    latestStreams: number;
    previousStreams: number;
    percentChange: number | null;
    direction: 'up' | 'down' | 'flat';
}

export interface ActionItem {
    id: string;
    kind: 'label_plan' | 'offer' | 'inbox' | 'contract';
    title: string;
    detail: string;
    submissionId?: string;
}

export interface ActiveChartPosition {
    id: string;
    title: string;
    chartName: 'Billboard Hot 100' | 'Spotify Global 50' | 'Billboard 200';
    chartView: 'billboard' | 'spotifyChart' | 'billboardAlbums';
    rank: number;
    lastWeek: number | null;
    movement: 'up' | 'down' | 'new' | 'same';
    delta: number;
    metricValue: number;
    metricLabel: string;
}

export interface ActiveTourSummary {
    tour: Tour;
    currentVenueName: string;
    currentVenueCity: string;
    stopNumber: number;
    totalStops: number;
    ticketsSold: number;
    totalCapacity: number;
    progressPercent: number;
    totalRevenue: number;
}

export interface ContractProgress {
    albumsReleased: number;
    albumQuota: number;
    weeksRemaining: number | null;
    isExpiringSoon: boolean;
    percentComplete: number;
}

const REGIONS = ['US', 'Canada', 'Latin America', 'Asia', 'UK'] as const;

const OFFER_TYPES = new Set([
    'geniusInterview',
    'onTheRadarOffer',
    'trshdOffer',
    'fallonOffer',
    'popBaseInterview',
    'popBaseClarification',
    'grammySubmission',
    'grammyNominations',
    'grammyRedCarpet',
    'oscarSubmission',
    'oscarNominations',
    'onlyfansRequest',
    'soundtrackOffer',
    'vogueOffer',
    'featureOffer',
]);

function hashString(input: string): number {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash >>> 0);
}

export function clampStatPercent(value: number, max = 100): number {
    if (!Number.isFinite(value) || max <= 0) return 0;
    return Math.max(0, Math.min(100, (value / max) * 100));
}

export function clampBannerPositionY(value: number): number {
    if (!Number.isFinite(value)) return 50;
    return Math.max(0, Math.min(100, Math.round(value)));
}

export function toTotalWeeks(d: GameDate): number {
    return d.year * 52 + d.week;
}

export function computeRegionalScores(
    popularity: number,
    artistId: string,
    homeCountry?: Artist['country']
): RegionalScore[] {
    const base = Math.max(0, Math.min(100, Number.isFinite(popularity) ? popularity : 0));
    const scores: RegionalScore[] = [];
    let scoreSum = 0;

    for (let i = 0; i < REGIONS.length - 1; i++) {
        const region = REGIONS[i];
        const seed = hashString(`${artistId}:${region}`);
        const variance = ((seed % 2001) / 1000 - 1) * 10;
        let score = base + variance;
        if (homeCountry && homeCountry === region) {
            score += 5;
        }
        score = Math.max(0, Math.min(100, score));
        scores.push({ region, score });
        scoreSum += score;
    }

    const lastRegion = REGIONS[REGIONS.length - 1];
    let lastScore = base * REGIONS.length - scoreSum;
    if (homeCountry && homeCountry === lastRegion) {
        lastScore += 5;
    }
    lastScore = Math.max(0, Math.min(100, lastScore));
    scores.push({ region: lastRegion, score: lastScore });

    return scores.sort((a, b) => b.score - a.score);
}

export function formatWeekDate(d: GameDate): string {
    const date = new Date(d.year, 0, (d.week - 1) * 7 + 1);
    const month = date.toLocaleString('en-US', { month: 'long' });
    const day = date.getDate();
    return `${month} ${day}, ${d.year}`;
}

export function resolveContractLabelName(
    contract: Contract | null,
    labels: Label[],
    customLabels: CustomLabel[]
): string {
    if (!contract) return 'Independent';
    if (contract.isCustom) {
        return customLabels.find((l) => l.id === contract.labelId)?.name || 'Custom Label';
    }
    return labels.find((l) => l.id === contract.labelId)?.name || 'Signed Artist';
}

export function computeContractProgress(
    contract: Contract | null,
    currentDate: GameDate
): ContractProgress | null {
    if (!contract || !contract.albumQuota || contract.albumQuota <= 0) return null;

    const weeksElapsed = Math.max(0, toTotalWeeks(currentDate) - toTotalWeeks(contract.startDate));
    const weeksRemaining =
        typeof contract.durationWeeks === 'number'
            ? Math.max(0, contract.durationWeeks - weeksElapsed)
            : null;

    return {
        albumsReleased: contract.albumsReleased,
        albumQuota: contract.albumQuota,
        weeksRemaining,
        isExpiringSoon: weeksRemaining !== null && weeksRemaining <= 4,
        percentComplete: clampStatPercent(contract.albumsReleased, contract.albumQuota),
    };
}

export function computeWeeklyPromoBurn(promotions?: Promotion[] | null): number {
    if (!Array.isArray(promotions)) return 0;
    return promotions.reduce((sum, p) => sum + (Number.isFinite(p.weeklyCost) ? p.weeklyCost : 0), 0);
}

export function computeWeeklyMomentum(
    streamsHistory: { date: GameDate; streams: number }[] | undefined,
    lastFourWeeksStreams: number[] | undefined
): WeeklyMomentum {
    const historyValues =
        Array.isArray(streamsHistory) && streamsHistory.length > 0
            ? streamsHistory.slice(-8).map((entry) => entry.streams)
            : [];
    const fallbackValues = Array.isArray(lastFourWeeksStreams) ? lastFourWeeksStreams.slice(-8) : [];
    const values = historyValues.length >= 2 ? historyValues : fallbackValues.length > 0 ? fallbackValues : historyValues;

    if (values.length === 0) {
        return {
            sparklineValues: [],
            latestStreams: 0,
            previousStreams: 0,
            percentChange: null,
            direction: 'flat',
        };
    }

    const latestStreams = values[values.length - 1] ?? 0;
    const previousStreams = values.length >= 2 ? (values[values.length - 2] ?? 0) : 0;

    if (values.length < 2 || previousStreams <= 0) {
        return {
            sparklineValues: values,
            latestStreams,
            previousStreams,
            percentChange: null,
            direction: latestStreams > 0 && values.length >= 2 ? 'up' : 'flat',
        };
    }

    const percentChange = ((latestStreams - previousStreams) / previousStreams) * 100;
    const direction = percentChange > 0.5 ? 'up' : percentChange < -0.5 ? 'down' : 'flat';

    return {
        sparklineValues: values,
        latestStreams,
        previousStreams,
        percentChange,
        direction,
    };
}

export function computeLatestReleaseSpotlight(
    releases?: Release[] | null,
    songs?: Song[] | null,
    billboardHot100?: ChartEntry[] | null,
    billboardTopAlbums?: AlbumChartEntry[] | null,
    spotifyGlobal50?: ChartEntry[] | null
): LatestReleaseSpotlight | null {
    const safeReleases = Array.isArray(releases) ? releases : [];
    const safeSongs = Array.isArray(songs) ? songs : [];
    const safeHot100 = Array.isArray(billboardHot100) ? billboardHot100 : [];
    const safeBB200 = Array.isArray(billboardTopAlbums) ? billboardTopAlbums : [];
    const safeGlobal50 = Array.isArray(spotifyGlobal50) ? spotifyGlobal50 : [];

    const validReleases = safeReleases.filter((r) => !r.isTakenDown && !r.soundtrackInfo);
    if (validReleases.length === 0) return null;

    const latest = validReleases.reduce((best, current) =>
        toTotalWeeks(current.releaseDate) >= toTotalWeeks(best.releaseDate) ? current : best
    );

    const releaseSongSet = new Set(Array.isArray(latest.songIds) ? latest.songIds : []);
    const releaseSongs = safeSongs.filter((s) => releaseSongSet.has(s.id) && !s.isTakenDown);

    const totalStreams = releaseSongs.reduce((sum, s) => sum + (s.streams || 0), 0);
    const weeklyStreams = releaseSongs.reduce((sum, s) => sum + (s.lastWeekStreams || 0), 0);
    const prevWeekStreams = releaseSongs.reduce((sum, s) => sum + (s.prevWeekStreams || 0), 0);

    let deltaPercent: number | null = null;
    let direction: 'up' | 'down' | 'flat' = 'flat';
    if (prevWeekStreams > 0) {
        deltaPercent = ((weeklyStreams - prevWeekStreams) / prevWeekStreams) * 100;
        direction = deltaPercent > 0.5 ? 'up' : deltaPercent < -0.5 ? 'down' : 'flat';
    } else if (weeklyStreams > 0) {
        direction = 'up';
    }

    // Best chart peak among album chart or songs on Hot 100 / Global 50
    let chartPeak: number | null = null;
    let chartLabel: string | null = null;

    const albumEntry = safeBB200.find((e) => e.isPlayerAlbum && e.albumId === latest.id);
    if (albumEntry) {
        chartPeak = albumEntry.peak;
        chartLabel = 'Billboard 200';
    }

    const songCandidates: { entry: ChartEntry; label: string }[] = [];
    safeHot100.forEach((entry) => {
        if (entry.isPlayerSong && entry.songId && releaseSongSet.has(entry.songId)) {
            songCandidates.push({ entry, label: 'Hot 100' });
        }
    });
    safeGlobal50.forEach((entry) => {
        if (entry.isPlayerSong && entry.songId && releaseSongSet.has(entry.songId)) {
            songCandidates.push({ entry, label: 'Global 50' });
        }
    });

    for (const candidate of songCandidates) {
        if (chartPeak === null || candidate.entry.peak < chartPeak) {
            chartPeak = candidate.entry.peak;
            chartLabel = candidate.label;
        }
    }

    return {
        release: latest,
        totalStreams,
        weeklyStreams,
        prevWeekStreams,
        deltaPercent,
        direction,
        chartPeak,
        chartLabel,
    };
}

export function computeActionItems(
    inbox?: Email[] | null,
    labelSubmissions?: LabelSubmission[] | null,
    contract?: Contract | null,
    currentDate: GameDate = { week: 1, year: 2024 }
): ActionItem[] {
    const items: ActionItem[] = [];
    const safeInbox = Array.isArray(inbox) ? inbox : [];
    const safeSubmissions = Array.isArray(labelSubmissions) ? labelSubmissions : [];

    for (const sub of safeSubmissions) {
        if (sub.status === 'awaiting_player_input') {
            items.push({
                id: `label-plan-${sub.id}`,
                kind: 'label_plan',
                title: `Plan release: ${sub.release.title}`,
                detail: `${sub.release.type} awaiting schedule`,
                submissionId: sub.id,
            });
        }
    }

    const unreadEmails = safeInbox.filter((e) => !e.isRead);
    const unreadOffers = unreadEmails.filter((e) => e.offer && OFFER_TYPES.has(e.offer.type));
    if (unreadOffers.length > 0) {
        items.push({
            id: 'unread-offers',
            kind: 'offer',
            title: unreadOffers.length === 1 ? unreadOffers[0].subject : `${unreadOffers.length} new industry offers`,
            detail: unreadOffers.length === 1 ? unreadOffers[0].sender : 'Review and respond in Inbox',
        });
    } else if (unreadEmails.length > 0) {
        items.push({
            id: 'unread-inbox',
            kind: 'inbox',
            title: unreadEmails.length === 1 ? unreadEmails[0].subject : `${unreadEmails.length} unread messages`,
            detail: unreadEmails.length === 1 ? unreadEmails[0].sender : 'Open Inbox',
        });
    }

    const contractProgress = computeContractProgress(contract ?? null, currentDate);
    if (contractProgress && contractProgress.isExpiringSoon && contractProgress.weeksRemaining !== null) {
        items.push({
            id: 'contract-expiring',
            kind: 'contract',
            title: 'Label contract expiring soon',
            detail:
                contractProgress.weeksRemaining === 0
                    ? 'Final week on current deal'
                    : `${contractProgress.weeksRemaining} week${contractProgress.weeksRemaining === 1 ? '' : 's'} remaining`,
        });
    }

    return items;
}

export function computeActiveChartPositions(
    billboardHot100?: ChartEntry[] | null,
    spotifyGlobal50?: ChartEntry[] | null,
    billboardTopAlbums?: AlbumChartEntry[] | null,
    playerSongIds: Set<string> = new Set(),
    playerReleaseIds: Set<string> = new Set()
): ActiveChartPosition[] {
    const results: ActiveChartPosition[] = [];
    const safeHot100 = Array.isArray(billboardHot100) ? billboardHot100 : [];
    const safeGlobal50 = Array.isArray(spotifyGlobal50) ? spotifyGlobal50 : [];
    const safeBB200 = Array.isArray(billboardTopAlbums) ? billboardTopAlbums : [];

    const classify = (rank: number, lastWeek: number | null): { movement: ActiveChartPosition['movement']; delta: number } => {
        if (lastWeek === null) return { movement: 'new', delta: 0 };
        const diff = lastWeek - rank;
        if (diff > 0) return { movement: 'up', delta: diff };
        if (diff < 0) return { movement: 'down', delta: Math.abs(diff) };
        return { movement: 'same', delta: 0 };
    };

    for (const entry of safeHot100) {
        if (entry.isPlayerSong && entry.songId && playerSongIds.has(entry.songId)) {
            const { movement, delta } = classify(entry.rank, entry.lastWeek);
            results.push({
                id: `hot100-${entry.uniqueId}`,
                title: entry.title,
                chartName: 'Billboard Hot 100',
                chartView: 'billboard',
                rank: entry.rank,
                lastWeek: entry.lastWeek,
                movement,
                delta,
                metricValue: Number.isFinite(entry.weeklyStreams) ? entry.weeklyStreams : 0,
                metricLabel: 'streams',
            });
        }
    }

    for (const entry of safeGlobal50) {
        if (entry.isPlayerSong && entry.songId && playerSongIds.has(entry.songId)) {
            const { movement, delta } = classify(entry.rank, entry.lastWeek);
            results.push({
                id: `global50-${entry.uniqueId}`,
                title: entry.title,
                chartName: 'Spotify Global 50',
                chartView: 'spotifyChart',
                rank: entry.rank,
                lastWeek: entry.lastWeek,
                movement,
                delta,
                metricValue: Number.isFinite(entry.weeklyStreams) ? entry.weeklyStreams : 0,
                metricLabel: 'streams',
            });
        }
    }

    for (const entry of safeBB200) {
        if (entry.isPlayerAlbum && entry.albumId && playerReleaseIds.has(entry.albumId)) {
            const { movement, delta } = classify(entry.rank, entry.lastWeek);
            results.push({
                id: `bb200-${entry.uniqueId}`,
                title: entry.title,
                chartName: 'Billboard 200',
                chartView: 'billboardAlbums',
                rank: entry.rank,
                lastWeek: entry.lastWeek,
                movement,
                delta,
                metricValue: Number.isFinite(entry.weeklyActivity) ? entry.weeklyActivity : 0,
                metricLabel: 'units',
            });
        }
    }

    return results.sort((a, b) => a.rank - b.rank).slice(0, 6);
}

export function computeActiveTourSummary(tours?: Tour[] | null): ActiveTourSummary | null {
    if (!Array.isArray(tours)) return null;
    const activeTour = tours.find((t) => t.status === 'active');
    if (!activeTour) return null;

    const venues = Array.isArray(activeTour.venues) ? activeTour.venues : [];
    const totalStops = venues.length;
    const safeIdx = Math.min(Math.max(0, activeTour.currentVenueIndex), Math.max(0, totalStops - 1));
    const currentVenue = venues[safeIdx];
    const totalCapacity = venues.reduce((sum, v) => sum + (v.capacity || 0), 0);

    return {
        tour: activeTour,
        currentVenueName: currentVenue?.name || 'Upcoming Venue',
        currentVenueCity: currentVenue?.city || 'TBD',
        stopNumber: totalStops > 0 ? Math.min(totalStops, safeIdx + 1) : 0,
        totalStops,
        ticketsSold: activeTour.ticketsSold || 0,
        totalCapacity,
        progressPercent: clampStatPercent(activeTour.ticketsSold || 0, totalCapacity || 1),
        totalRevenue: activeTour.totalRevenue || 0,
    };
}
