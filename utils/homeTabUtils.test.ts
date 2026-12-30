import test from 'node:test';
import assert from 'node:assert/strict';
import {
    clampBannerPositionY,
    clampHeaderTintRgb,
    clampStatPercent,
    computeActionItems,
    computeActiveChartPositions,
    computeActiveTourSummary,
    computeBuzzLine,
    computeContractProgress,
    computeHottestTrack,
    computeLatestReleaseSpotlight,
    computePinnedGoalProgress,
    computeRecentMilestones,
    computeRegionalScores,
    computeUpcomingRelease,
    computeWeeklyDeltas,
    computeWeeklyExpenseBreakdown,
    computeWeeklyMomentum,
    computeWeeklyPromoBurn,
    formatWeekDate,
    resolveContractLabelName,
} from './homeTabUtils';
import type {
    AlbumChartEntry,
    ChartEntry,
    CustomLabel,
    Email,
    Label,
    LabelSubmission,
    Promotion,
    Release,
    Song,
    Tour,
} from '../types';

test('clampStatPercent and clampBannerPositionY clamp safely', () => {
    assert.equal(clampStatPercent(-10), 0);
    assert.equal(clampStatPercent(42), 42);
    assert.equal(clampStatPercent(250), 100);
    assert.equal(clampStatPercent(50, 200), 25);
    assert.equal(clampStatPercent(Number.NaN), 0);
    assert.equal(clampBannerPositionY(-20), 0);
    assert.equal(clampBannerPositionY(37.6), 38);
    assert.equal(clampBannerPositionY(140), 100);
    assert.equal(clampBannerPositionY(Number.NaN), 50);
});

test('computeRegionalScores is deterministic, bounded, and sorted descending', () => {
    const first = computeRegionalScores(60, 'artist-123', 'US');
    const second = computeRegionalScores(60, 'artist-123', 'US');
    assert.deepEqual(first, second);
    assert.equal(first.length, 5);
    for (let i = 0; i < first.length; i++) {
        assert.ok(first[i].score >= 0 && first[i].score <= 100);
        if (i > 0) assert.ok(first[i - 1].score >= first[i].score);
    }
});

test('formatWeekDate and resolveContractLabelName format cleanly', () => {
    assert.equal(formatWeekDate({ week: 1, year: 2024 }), 'January 1, 2024');
    assert.equal(formatWeekDate({ week: 2, year: 2024 }), 'January 8, 2024');

    const labels = [{ id: 'republic', name: 'Republic Records' }] as Label[];
    const customLabels = [{ id: 'custom-1', name: 'Nightfall Records' }] as CustomLabel[];
    assert.equal(resolveContractLabelName(null, labels, customLabels), 'Independent');
    assert.equal(
        resolveContractLabelName(
            { labelId: 'republic', artistId: 'a1', startDate: { week: 1, year: 2024 }, albumsReleased: 1 },
            labels,
            customLabels
        ),
        'Republic Records'
    );
    assert.equal(
        resolveContractLabelName(
            { labelId: 'custom-1', isCustom: true, artistId: 'a1', startDate: { week: 1, year: 2024 }, albumsReleased: 0 },
            labels,
            customLabels
        ),
        'Nightfall Records'
    );
});

test('computeContractProgress tracks album quota and expiring contracts', () => {
    const progress = computeContractProgress(
        { labelId: 'republic', artistId: 'a1', startDate: { week: 1, year: 2024 }, durationWeeks: 52, albumQuota: 3, albumsReleased: 1 },
        { week: 50, year: 2024 }
    );
    assert.ok(progress);
    assert.equal(progress.albumsReleased, 1);
    assert.equal(progress.albumQuota, 3);
    assert.equal(progress.weeksRemaining, 3);
    assert.equal(progress.isExpiringSoon, true);
    assert.equal(Math.round(progress.percentComplete), 33);
});

test('computeWeeklyMomentum computes percent change and sparkline series', () => {
    const up = computeWeeklyMomentum(
        [
            { date: { week: 1, year: 2026 }, streams: 1000 },
            { date: { week: 2, year: 2026 }, streams: 1500 },
        ],
        []
    );
    assert.equal(up.direction, 'up');
    assert.equal(up.percentChange, 50);
    assert.deepEqual(up.sparklineValues, [1000, 1500]);

    const empty = computeWeeklyMomentum([], []);
    assert.equal(empty.percentChange, null);
    assert.equal(empty.direction, 'flat');
});

test('computeLatestReleaseSpotlight selects newest non-taken-down release and best chart peak', () => {
    const releases = [
        { id: 'r1', title: 'Old Single', type: 'Single', coverArt: '', songIds: ['s1'], releaseDate: { week: 1, year: 2025 }, artistId: 'a1' },
        { id: 'r2', title: 'Midnight EP', type: 'EP', coverArt: '', songIds: ['s2'], releaseDate: { week: 5, year: 2026 }, artistId: 'a1' },
    ] as Release[];
    const songs = [
        { id: 's1', title: 'Old', streams: 500, lastWeekStreams: 100, prevWeekStreams: 100 },
        { id: 's2', title: 'Neon', streams: 250000, lastWeekStreams: 120000, prevWeekStreams: 80000 },
    ] as Song[];
    const hot100 = [
        { rank: 14, lastWeek: 18, peak: 12, weeksOnChart: 3, title: 'Neon', artist: 'Nova', coverArt: '', isPlayerSong: true, songId: 's2', uniqueId: 'u2', weeklyStreams: 120000 },
    ] as ChartEntry[];
    const bb200 = [
        { rank: 20, lastWeek: 25, peak: 20, weeksOnChart: 2, title: 'Midnight EP', artist: 'Nova', label: 'Ind', coverArt: '', isPlayerAlbum: true, albumId: 'r2', uniqueId: 'a2', weeklyActivity: 15000, weeklySales: 3000 },
    ] as AlbumChartEntry[];

    const spotlight = computeLatestReleaseSpotlight(releases, songs, hot100, bb200, []);
    assert.ok(spotlight);
    assert.equal(spotlight.release.id, 'r2');
    assert.equal(spotlight.totalStreams, 250000);
    assert.equal(spotlight.chartPeak, 12);
    assert.equal(spotlight.chartLabel, 'Hot 100');
    assert.equal(spotlight.direction, 'up');
    assert.equal(spotlight.deltaPercent, 50);
});

test('computeActionItems prioritizes awaiting label plan, offers, and expiring contract', () => {
    const inbox = [
        { id: 'e1', sender: 'Vogue', subject: 'Vogue Cover Offer', body: '', date: { week: 1, year: 2026 }, isRead: false, offer: { type: 'vogueOffer', magazine: 'Vogue', isAccepted: false, emailId: 'e1' } },
    ] as Email[];
    const subs = [
        { id: 'sub1', release: { id: 'r1', title: 'LP1', type: 'Album', coverArt: '', songIds: [], releaseDate: { week: 1, year: 2026 }, artistId: 'a1' }, submittedDate: { week: 1, year: 2026 }, status: 'awaiting_player_input' },
    ] as LabelSubmission[];
    const actions = computeActionItems(
        inbox,
        subs,
        { labelId: 'republic', artistId: 'a1', startDate: { week: 1, year: 2025 }, durationWeeks: 52, albumQuota: 2, albumsReleased: 0 },
        { week: 51, year: 2025 }
    );
    assert.equal(actions.length, 3);
    assert.equal(actions[0].kind, 'label_plan');
    assert.equal(actions[1].kind, 'offer');
    assert.equal(actions[2].kind, 'contract');
});

test('computeActiveChartPositions, tour summary, and promo burn compute accurately', () => {
    const hot100 = [
        { rank: 8, lastWeek: 11, peak: 8, weeksOnChart: 2, title: 'Hit', artist: 'Nova', coverArt: '', isPlayerSong: true, songId: 's1', uniqueId: 'u1', weeklyStreams: 500000 },
        { rank: 1, lastWeek: 1, peak: 1, weeksOnChart: 5, title: 'NPC Song', artist: 'Other', coverArt: '', isPlayerSong: false, uniqueId: 'npc1', weeklyStreams: 900000 },
    ] as ChartEntry[];
    const charts = computeActiveChartPositions(hot100, [], [], new Set(['s1']), new Set());
    assert.equal(charts.length, 1);
    assert.equal(charts[0].rank, 8);
    assert.equal(charts[0].movement, 'up');
    assert.equal(charts[0].delta, 3);

    const tourSummary = computeActiveTourSummary([
        {
            id: 't1',
            artistId: 'a1',
            name: 'Neon Tour',
            bannerImage: '',
            venues: [{ id: 'v1', name: 'MSG', city: 'New York', capacity: 20000, ticketPrice: 120, soldOut: false, revenue: 1200000, ticketsSold: 10000 }],
            setlist: [],
            status: 'active',
            currentVenueIndex: 0,
            totalRevenue: 1200000,
            ticketsSold: 10000,
        },
    ] as Tour[]);
    assert.ok(tourSummary);
    assert.equal(tourSummary.progressPercent, 50);
    assert.equal(tourSummary.currentVenueCity, 'New York');

    const burn = computeWeeklyPromoBurn([
        { id: 'p1', itemId: 's1', itemType: 'song', promoType: 'Playlist', weeklyCost: 12500, boostMultiplier: 2, artistId: 'a1' },
        { id: 'p2', itemId: 'v1', itemType: 'video', promoType: 'Boost', weeklyCost: 5000, boostMultiplier: 2, artistId: 'a1' },
    ] as Promotion[]);
    assert.equal(burn, 17500);
});

test('helpers handle undefined legacy save arrays without throwing', () => {
    const releases = [
        { id: 'r1', title: 'Legacy Single', type: 'Single', coverArt: '', songIds: ['s1'], releaseDate: { week: 1, year: 2025 }, artistId: 'a1' },
    ] as Release[];
    const songs = [
        { id: 's1', title: 'Legacy', streams: 1200, lastWeekStreams: 300, prevWeekStreams: 150 },
    ] as Song[];

    const spotlight = computeLatestReleaseSpotlight(releases, songs, undefined, undefined, undefined);
    assert.ok(spotlight);
    assert.equal(spotlight.chartPeak, null);
    assert.equal(spotlight.totalStreams, 1200);
    assert.deepEqual(computeActiveChartPositions(undefined, undefined, undefined, new Set(['s1']), new Set(['r1'])), []);
    assert.deepEqual(computeActionItems(undefined, undefined, null, { week: 1, year: 2025 }), []);
    assert.equal(computeActiveTourSummary(undefined), null);
    assert.equal(computeWeeklyPromoBurn(undefined), 0);
    assert.equal(computeHottestTrack(undefined), null);
    assert.equal(computeUpcomingRelease(undefined, undefined, { week: 1, year: 2025 }), null);
    assert.deepEqual(computeRecentMilestones({}), []);
    assert.equal(computeBuzzLine(undefined, undefined, undefined), null);
});

test('computeHottestTrack picks highest weekly streams and excludes optional song id', () => {
    const songs = [
        { id: 's1', title: 'New Track', isReleased: true, streams: 50000, lastWeekStreams: 20000, prevWeekStreams: 10000 },
        { id: 's2', title: 'Sleeper Hit', isReleased: true, streams: 900000, lastWeekStreams: 120000, prevWeekStreams: 80000 },
        { id: 's3', title: 'Unreleased', isReleased: false, streams: 0, lastWeekStreams: 999999, prevWeekStreams: 0 },
    ] as Song[];
    const top = computeHottestTrack(songs);
    assert.ok(top);
    assert.equal(top.song.id, 's2');
    assert.equal(top.deltaPercent, 50);
    assert.equal(top.direction, 'up');

    const excluded = computeHottestTrack(songs, 's2');
    assert.ok(excluded);
    assert.equal(excluded.song.id, 's1');
});

test('computeUpcomingRelease finds nearest scheduled submission or future release', () => {
    const subs = [
        {
            id: 'sub1',
            release: { id: 'r-sub', title: 'Scheduled LP', type: 'Album', coverArt: '', songIds: [], releaseDate: { week: 10, year: 2026 }, artistId: 'a1' },
            submittedDate: { week: 1, year: 2026 },
            projectReleaseDate: { week: 6, year: 2026 },
            status: 'scheduled',
            hasCountdownPage: true,
        },
    ] as LabelSubmission[];
    const upcoming = computeUpcomingRelease(subs, [], { week: 2, year: 2026 });
    assert.ok(upcoming);
    assert.equal(upcoming.title, 'Scheduled LP');
    assert.equal(upcoming.weeksAway, 4);
    assert.equal(upcoming.hasCountdownPage, true);
    assert.equal(computeUpcomingRelease(subs, [], { week: 8, year: 2026 }), null);
});

test('computeWeeklyExpenseBreakdown aggregates promos, security, and manager weekly estimate', () => {
    const breakdown = computeWeeklyExpenseBreakdown(
        [{ id: 'p1', itemId: 's1', itemType: 'song', promoType: 'Playlist', weeklyCost: 10000, boostMultiplier: 2, artistId: 'a1' }] as Promotion[],
        's2',
        { id: 'm1', contractEndDate: { week: 1, year: 2027 } },
        [{ id: 's2', name: 'Ex-Cop Bodyguards', weeklyCost: 25000, leakProtection: 0.4 }],
        [{ id: 'm1', name: 'Local Booker', yearlyCost: 52000, popularityBoost: 2, autoGigsPerWeek: 1, unlocksTier: 5 }]
    );
    assert.equal(breakdown.totalWeekly, 36000);
    assert.equal(breakdown.items.length, 3);
    assert.equal(breakdown.items[2].amount, 1000);
});

test('computeRecentMilestones, computeBuzzLine, deltas, goals, and tint clamping', () => {
    const milestones = computeRecentMilestones({
        grammyHistory: [{ year: 2026, category: 'Song of the Year', itemId: 's1', itemName: 'Neon', artistName: 'Nova', isWinner: true }],
        releases: [{ id: 'r1', title: 'LP1', type: 'Album', coverArt: '', songIds: [], releaseDate: { week: 3, year: 2026 }, artistId: 'a1', review: { publication: 'Pitchfork', score: 8.6, text: '', reviewer: 'A' } }] as Release[],
        firstChartEntry: { songTitle: 'First', rank: 42, date: { week: 1, year: 2025 } },
        billboardHot100: [{ rank: 1, lastWeek: 2, peak: 1, weeksOnChart: 5, title: 'Neon', artist: 'Nova', coverArt: '', isPlayerSong: true, songId: 's1', uniqueId: 'u1', weeklyStreams: 1000000 }] as ChartEntry[],
        playerSongIds: new Set(['s1']),
    });
    assert.equal(milestones.length, 3);
    assert.equal(milestones[0].badge, 'Win');

    const buzz = computeBuzzLine([{ id: 't1', category: 'Music', title: '#NovaSeason', postCount: 50000 }], [], []);
    assert.ok(buzz);
    assert.equal(buzz.view, 'x');
    assert.equal(buzz.text, '#NovaSeason');

    const deltas = computeWeeklyDeltas({ money: 5000, listeners: 120000, followers: 500 }, { money: 4000, listeners: 100000, followers: 500 });
    assert.deepEqual(deltas, { money: 1000, listeners: 20000, followers: null });

    const goal = computePinnedGoalProgress({ kind: 'listeners', target: 1000000 }, { money: 0, listeners: 250000, followers: 0, bestHot100Rank: null });
    assert.equal(goal.percent, 25);
    assert.equal(goal.isComplete, false);

    const chartGoal = computePinnedGoalProgress({ kind: 'hot100', target: 1 }, { money: 0, listeners: 0, followers: 0, bestHot100Rank: 1 });
    assert.equal(chartGoal.isComplete, true);

    assert.equal(clampHeaderTintRgb(255, 0, 128), 'rgb(115, 18, 61)');
});

