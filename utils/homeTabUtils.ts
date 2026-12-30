import {
    AlbumChartEntry,
    Artist,
    ChartEntry,
    Contract,
    CustomLabel,
    Email,
    GameDate,
    GrammyAward,
    Label,
    LabelSubmission,
    Manager,
    OscarAward,
    Promotion,
    Release,
    SecurityTeam,
    Song,
    Tour,
    VoguePhotoshoot,
    XTrend,
} from '../types';

export interface HottestTrackSummary {
    song: Song;
    weeklyStreams: number;
    prevWeekStreams: number;
    deltaPercent: number | null;
    direction: 'up' | 'down' | 'flat';
}

export interface UpcomingReleaseSummary {
    id: string;
    title: string;
    type: string;
    coverArt: string;
    releaseDate: GameDate;
    weeksAway: number;
    hasCountdownPage?: boolean;
    submissionId?: string;
}

export interface ExpenseBreakdownItem {
    id: string;
    label: string;
    amount: number;
    view: 'promote' | 'security' | 'management';
    note?: string;
}

export interface WeeklyExpenseBreakdown {
    totalWeekly: number;
    items: ExpenseBreakdownItem[];
}

export interface MilestoneItem {
    id: string;
    title: string;
    detail: string;
    badge: string;
    view: 'billboard' | 'pitchfork' | 'grammys' | 'oscars' | 'tours' | 'achievements' | 'spotify';
    sortWeight: number;
}

export interface BuzzLine {
    source: string;
    text: string;
    view: 'x' | 'pitchfork' | 'inbox';
}

export interface MetricSnapshot {
    money: number;
    listeners: number;
    followers: number;
}

export interface MetricDeltas {
    money: number | null;
    listeners: number | null;
    followers: number | null;
}

export type PinnedGoalKind = 'listeners' | 'money' | 'followers' | 'hot100';

export interface PinnedGoal {
    kind: PinnedGoalKind;
    target: number;
}

export interface PinnedGoalProgress {
    label: string;
    percent: number;
    isComplete: boolean;
}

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

export function computeHottestTrack(
    songs?: Song[] | null,
    excludeSongId?: string | null
): HottestTrackSummary | null {
    if (!Array.isArray(songs)) return null;
    const candidates = songs.filter(
        (s) => s.isReleased && !s.isTakenDown && s.id !== excludeSongId
    );
    if (candidates.length === 0) return null;

    const top = candidates.reduce((best, current) => {
        const bestWeekly = Number.isFinite(best.lastWeekStreams) ? best.lastWeekStreams : 0;
        const currWeekly = Number.isFinite(current.lastWeekStreams) ? current.lastWeekStreams : 0;
        if (currWeekly !== bestWeekly) return currWeekly > bestWeekly ? current : best;
        return (current.streams || 0) > (best.streams || 0) ? current : best;
    });

    const weeklyStreams = Number.isFinite(top.lastWeekStreams) ? top.lastWeekStreams : 0;
    const prevWeekStreams = Number.isFinite(top.prevWeekStreams) ? top.prevWeekStreams : 0;
    let deltaPercent: number | null = null;
    let direction: 'up' | 'down' | 'flat' = 'flat';

    if (prevWeekStreams > 0) {
        deltaPercent = ((weeklyStreams - prevWeekStreams) / prevWeekStreams) * 100;
        direction = deltaPercent > 0.5 ? 'up' : deltaPercent < -0.5 ? 'down' : 'flat';
    } else if (weeklyStreams > 0) {
        direction = 'up';
    }

    return {
        song: top,
        weeklyStreams,
        prevWeekStreams,
        deltaPercent,
        direction,
    };
}

export function computeUpcomingRelease(
    labelSubmissions?: LabelSubmission[] | null,
    releases?: Release[] | null,
    currentDate: GameDate = { week: 1, year: 2024 }
): UpcomingReleaseSummary | null {
    const nowWeeks = toTotalWeeks(currentDate);
    const candidates: UpcomingReleaseSummary[] = [];

    const safeSubs = Array.isArray(labelSubmissions) ? labelSubmissions : [];
    for (const sub of safeSubs) {
        if (sub.status === 'scheduled' && sub.projectReleaseDate) {
            const weeksAway = toTotalWeeks(sub.projectReleaseDate) - nowWeeks;
            if (weeksAway > 0) {
                candidates.push({
                    id: `sub-${sub.id}`,
                    title: sub.release.title,
                    type: sub.release.type,
                    coverArt: sub.release.coverArt || '',
                    releaseDate: sub.projectReleaseDate,
                    weeksAway,
                    hasCountdownPage: sub.hasCountdownPage,
                    submissionId: sub.id,
                });
            }
        }
    }

    const safeReleases = Array.isArray(releases) ? releases : [];
    for (const rel of safeReleases) {
        if (rel.isTakenDown || !rel.releaseDate) continue;
        const weeksAway = toTotalWeeks(rel.releaseDate) - nowWeeks;
        if (weeksAway > 0) {
            candidates.push({
                id: `rel-${rel.id}`,
                title: rel.title,
                type: rel.type,
                coverArt: rel.coverArt || '',
                releaseDate: rel.releaseDate,
                weeksAway,
            });
        }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => a.weeksAway - b.weeksAway);
    return candidates[0];
}

export function computeWeeklyExpenseBreakdown(
    promotions?: Promotion[] | null,
    securityTeamId?: string | null,
    manager?: { id: string; contractEndDate: GameDate } | null,
    securityTeams: SecurityTeam[] = [],
    managers: Manager[] = []
): WeeklyExpenseBreakdown {
    const items: ExpenseBreakdownItem[] = [];
    const promoTotal = computeWeeklyPromoBurn(promotions);
    if (promoTotal > 0) {
        const count = Array.isArray(promotions) ? promotions.length : 0;
        items.push({
            id: 'promos',
            label: count === 1 ? 'Active Promo (1)' : `Active Promos (${count})`,
            amount: promoTotal,
            view: 'promote',
        });
    }

    if (securityTeamId) {
        const team = securityTeams.find((t) => t.id === securityTeamId);
        if (team && team.weeklyCost > 0) {
            items.push({
                id: 'security',
                label: team.name,
                amount: team.weeklyCost,
                view: 'security',
            });
        }
    }

    if (manager) {
        const mgr = managers.find((m) => m.id === manager.id);
        if (mgr && mgr.yearlyCost > 0) {
            const weeklyEst = Math.round(mgr.yearlyCost / 52);
            items.push({
                id: 'manager',
                label: mgr.name,
                amount: weeklyEst,
                view: 'management',
                note: 'est./wk',
            });
        }
    }

    const totalWeekly = items.reduce((sum, item) => sum + item.amount, 0);
    return { totalWeekly, items };
}

export function computeRecentMilestones(params: {
    grammyHistory?: GrammyAward[] | null;
    oscarHistory?: OscarAward[] | null;
    releases?: Release[] | null;
    tours?: Tour[] | null;
    firstChartEntry?: { songTitle: string; rank: number; date: GameDate } | null;
    voguePhotoshoots?: VoguePhotoshoot[] | null;
    billboardHot100?: ChartEntry[] | null;
    playerSongIds?: Set<string>;
}): MilestoneItem[] {
    const items: MilestoneItem[] = [];
    const safeGrammys = Array.isArray(params.grammyHistory) ? params.grammyHistory : [];
    const safeOscars = Array.isArray(params.oscarHistory) ? params.oscarHistory : [];
    const safeReleases = Array.isArray(params.releases) ? params.releases : [];
    const safeTours = Array.isArray(params.tours) ? params.tours : [];
    const safeVogue = Array.isArray(params.voguePhotoshoots) ? params.voguePhotoshoots : [];
    const safeHot100 = Array.isArray(params.billboardHot100) ? params.billboardHot100 : [];
    const songIds = params.playerSongIds ?? new Set<string>();

    // Current #1 or Top 10 Hot 100
    for (const entry of safeHot100) {
        if (entry.isPlayerSong && entry.songId && songIds.has(entry.songId) && entry.peak <= 10) {
            items.push({
                id: `chart-${entry.uniqueId}`,
                title: entry.peak === 1 ? `#1 on Billboard Hot 100` : `Top 10 Hot 100 (#${entry.peak})`,
                detail: entry.title,
                badge: entry.peak === 1 ? '#1' : `#${entry.peak}`,
                view: 'billboard',
                sortWeight: entry.peak === 1 ? 900_000 : 800_000 - entry.peak * 10,
            });
        }
    }

    for (const award of safeGrammys) {
        items.push({
            id: `grammy-${award.year}-${award.category}-${award.itemId}`,
            title: award.isWinner ? `Won GRAMMY: ${award.category}` : `GRAMMY Nominee: ${award.category}`,
            detail: `${award.itemName} · ${award.year}`,
            badge: award.isWinner ? 'Win' : 'Nom',
            view: 'grammys',
            sortWeight: (award.isWinner ? 950_000 : 850_000) + award.year * 52,
        });
    }

    for (const award of safeOscars) {
        items.push({
            id: `oscar-${award.year}-${award.itemId}`,
            title: award.isWinner ? `Won Oscar: ${award.category}` : `Oscar Nominee: ${award.category}`,
            detail: `${award.itemName} · ${award.year}`,
            badge: award.isWinner ? 'Win' : 'Nom',
            view: 'oscars',
            sortWeight: (award.isWinner ? 1_000_000 : 855_000) + award.year * 52,
        });
    }

    for (const rel of safeReleases) {
        if (rel.review) {
            items.push({
                id: `review-${rel.id}`,
                title: `Pitchfork ${rel.review.score.toFixed(1)}`,
                detail: `${rel.title} (${rel.type})`,
                badge: rel.review.score.toFixed(1),
                view: 'pitchfork',
                sortWeight: 500_000 + toTotalWeeks(rel.releaseDate) + (rel.review.score >= 8 ? 50 : 0),
            });
        }
    }

    for (const tour of safeTours) {
        if (tour.status === 'finished') {
            items.push({
                id: `tour-${tour.id}`,
                title: `Completed Tour`,
                detail: `${tour.name} · ${(tour.ticketsSold || 0).toLocaleString()} tickets`,
                badge: 'Tour',
                view: 'tours',
                sortWeight: 450_000,
            });
        }
    }

    for (const shoot of safeVogue) {
        items.push({
            id: `vogue-${shoot.id}`,
            title: `${shoot.magazine} Cover`,
            detail: `W${shoot.date.week}, ${shoot.date.year}`,
            badge: 'Cover',
            view: 'achievements',
            sortWeight: 400_000 + toTotalWeeks(shoot.date),
        });
    }

    if (params.firstChartEntry) {
        items.push({
            id: 'first-chart',
            title: `First Chart Entry (#${params.firstChartEntry.rank})`,
            detail: `${params.firstChartEntry.songTitle} · ${params.firstChartEntry.date.year}`,
            badge: 'Debut',
            view: 'achievements',
            sortWeight: 200_000 + toTotalWeeks(params.firstChartEntry.date),
        });
    }

    return items.sort((a, b) => b.sortWeight - a.sortWeight).slice(0, 3);
}

export function computeBuzzLine(
    xTrends?: XTrend[] | null,
    releases?: Release[] | null,
    inbox?: Email[] | null
): BuzzLine | null {
    const safeTrends = Array.isArray(xTrends) ? xTrends : [];
    if (safeTrends.length > 0) {
        const top = safeTrends[0];
        return {
            source: 'Trending on X',
            text: top.title,
            view: 'x',
        };
    }

    const safeReleases = Array.isArray(releases) ? releases : [];
    const reviewed = safeReleases
        .filter((r) => Boolean(r.review))
        .sort((a, b) => toTotalWeeks(b.releaseDate) - toTotalWeeks(a.releaseDate));
    if (reviewed.length > 0 && reviewed[0].review) {
        return {
            source: 'Pitchfork',
            text: `${reviewed[0].title} scored ${reviewed[0].review.score.toFixed(1)}/10`,
            view: 'pitchfork',
        };
    }

    const safeInbox = Array.isArray(inbox) ? inbox : [];
    const unread = safeInbox.find((e) => !e.isRead);
    if (unread) {
        return {
            source: 'Inbox',
            text: unread.subject,
            view: 'inbox',
        };
    }

    return null;
}

export function computeWeeklyDeltas(
    current: MetricSnapshot,
    previous: MetricSnapshot | null
): MetricDeltas {
    if (!previous) {
        return { money: null, listeners: null, followers: null };
    }
    const diff = (curr: number, prev: number): number | null => {
        if (!Number.isFinite(curr) || !Number.isFinite(prev)) return null;
        const delta = curr - prev;
        return Math.abs(delta) >= 1 ? delta : null;
    };
    return {
        money: diff(current.money, previous.money),
        listeners: diff(current.listeners, previous.listeners),
        followers: diff(current.followers, previous.followers),
    };
}

export function computePinnedGoalProgress(
    goal: PinnedGoal,
    metrics: {
        money: number;
        listeners: number;
        followers: number;
        bestHot100Rank: number | null;
    }
): PinnedGoalProgress {
    if (goal.kind === 'hot100') {
        if (metrics.bestHot100Rank === 1) {
            return { label: '#1 Hot 100', percent: 100, isComplete: true };
        }
        if (metrics.bestHot100Rank !== null && metrics.bestHot100Rank > 0) {
            const pct = clampStatPercent(101 - metrics.bestHot100Rank, 100);
            return {
                label: `#1 Hot 100 (Now #${metrics.bestHot100Rank})`,
                percent: Math.max(5, Math.min(99, pct)),
                isComplete: false,
            };
        }
        return { label: 'Reach #1 Hot 100', percent: 0, isComplete: false };
    }

    const current =
        goal.kind === 'money'
            ? metrics.money
            : goal.kind === 'followers'
            ? metrics.followers
            : metrics.listeners;
    const label =
        goal.kind === 'money'
            ? 'Cash Goal'
            : goal.kind === 'followers'
            ? 'Followers Goal'
            : 'Listeners Goal';
    const percent = clampStatPercent(current, Math.max(1, goal.target));
    return {
        label,
        percent,
        isComplete: current >= goal.target,
    };
}

export function clampHeaderTintRgb(r: number, g: number, b: number): string {
    // Darken and softly saturate so white text stays crisp and contrast-safe
    const clamp = (v: number) => Math.max(18, Math.min(115, Math.round(Number.isFinite(v) ? v * 0.48 : 39)));
    return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

