import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { LABELS, MANAGERS, SECURITY_TEAMS } from '../constants';
import ChevronDownIcon from './icons/ChevronDownIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import StarIcon from './icons/StarIcon';
import FireIcon from './icons/FireIcon';
import CameraIcon from './icons/CameraIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';
import TrashIcon from './icons/TrashIcon';
import AutoFitText from './AutoFitText';
import { Artist, Group, LabelSubmission, Song } from '../types';
import {
    ActionItem,
    ActiveChartPosition,
    ActiveTourSummary,
    BuzzLine,
    HottestTrackSummary,
    LatestReleaseSpotlight,
    MetricSnapshot,
    MilestoneItem,
    PinnedGoal,
    PinnedGoalKind,
    UpcomingReleaseSummary,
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
    formatWeekDate,
    resolveContractLabelName,
    toTotalWeeks,
} from '../utils/homeTabUtils';

const QualityIndicator: React.FC<{ quality: number; showNumber: boolean }> = ({ quality, showNumber }) => {
    const getQualityClasses = () => {
        if (quality < 50) return 'bg-red-500/90 text-white';
        if (quality < 70) return 'bg-amber-400 text-zinc-950';
        if (quality < 96) return 'bg-emerald-400 text-zinc-950';
        return 'bg-emerald-600 text-white';
    };

    return (
        <div
            className={`w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-lg font-bold text-sm tabular-nums ${getQualityClasses()}`}
            aria-label={showNumber ? `Song quality ${quality} out of 100` : 'Song quality indicator'}
        >
            {showNumber ? quality : ''}
        </div>
    );
};

const SafeArtwork: React.FC<{
    src?: string | null;
    alt: string;
    className: string;
    fallbackLabel?: string;
}> = ({ src, alt, className, fallbackLabel }) => {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (!src || failed) {
        return (
            <div
                className={`${className} bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center text-zinc-300 font-semibold select-none`}
                role="img"
                aria-label={alt}
            >
                {fallbackLabel ? (
                    <span className="text-sm tracking-wide uppercase">
                        {fallbackLabel.slice(0, 2)}
                    </span>
                ) : (
                    <MicrophoneIcon className="w-5 h-5 text-zinc-400" />
                )}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={className}
        />
    );
};

const MomentumSparkline: React.FC<{ values: number[]; direction: 'up' | 'down' | 'flat' }> = ({
    values,
    direction,
}) => {
    if (values.length < 2) return null;
    const width = 64;
    const height = 18;
    const pad = 2;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;

    const points = values
        .map((val, idx) => {
            const x = pad + (idx / (values.length - 1)) * (width - pad * 2);
            const y = height - pad - ((val - min) / range) * (height - pad * 2);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const strokeColor =
        direction === 'up' ? '#34d399' : direction === 'down' ? '#f87171' : '#a1a1aa';

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="flex-shrink-0 overflow-visible"
            aria-hidden="true"
        >
            <polyline
                fill="none"
                stroke={strokeColor}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
            />
        </svg>
    );
};

const LatestReleaseCard: React.FC<{
    spotlight: LatestReleaseSpotlight;
    onOpen: () => void;
}> = ({ spotlight, onOpen }) => {
    const { release, totalStreams, weeklyStreams, deltaPercent, direction, chartPeak, chartLabel } =
        spotlight;

    const deltaLabel =
        deltaPercent !== null
            ? `${direction === 'up' ? '↑' : direction === 'down' ? '↓' : '—'} ${Math.abs(
                  deltaPercent
              ).toFixed(0)}%`
            : weeklyStreams > 0
            ? '↑ New'
            : '—';

    const deltaColor =
        direction === 'up'
            ? 'text-emerald-400'
            : direction === 'down'
            ? 'text-red-400'
            : 'text-zinc-400';

    return (
        <section aria-label="Latest Release" className="space-y-3">
            <h2 className="text-base font-semibold text-white">Latest Release</h2>
            <button
                type="button"
                onClick={onOpen}
                className="w-full text-left bg-zinc-800/60 hover:bg-zinc-800/90 border border-zinc-700/60 rounded-2xl p-4 flex items-center gap-4 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
                <SafeArtwork
                    src={release.coverArt}
                    alt={release.title}
                    fallbackLabel={release.title}
                    className="w-20 h-20 rounded-xl object-cover flex-shrink-0 bg-zinc-700 shadow-lg"
                />
                <div className="flex-grow min-w-0">
                    <p className="text-xs text-zinc-400 truncate">
                        {release.type}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">
                            W{release.releaseDate.week}, {release.releaseDate.year}
                        </span>
                    </p>
                    <AutoFitText as="h3" minFontSize={10} className="text-lg font-bold text-white mt-0.5">
                        {release.title}
                    </AutoFitText>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-2 text-xs">
                        <span className="font-semibold text-zinc-200 tabular-nums whitespace-nowrap">
                            {formatNumber(totalStreams)} streams
                        </span>
                        <span className={`font-medium tabular-nums whitespace-nowrap ${deltaColor}`}>
                            {deltaLabel}
                        </span>
                        <span className="text-zinc-400 tabular-nums whitespace-nowrap">
                            {chartPeak !== null && chartLabel
                                ? `Peak #${chartPeak} ${chartLabel}`
                                : 'Not charting'}
                        </span>
                    </div>
                </div>
                <ChevronRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0 transition-colors" />
            </button>
        </section>
    );
};

const ActionNeededStrip: React.FC<{
    items: ActionItem[];
    onSelect: (item: ActionItem) => void;
}> = ({ items, onSelect }) => {
    if (items.length === 0) return null;

    return (
        <section aria-label="Action Needed" className="px-4 sm:px-6 mt-3 sm:mt-4">
            <div className="bg-zinc-800/70 border border-zinc-700/70 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                {items.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item)}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-zinc-700/35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                                <span className="text-red-400 font-medium mr-2">Action</span>
                                {item.title}
                            </p>
                            <p className="text-xs text-zinc-400 truncate mt-0.5">{item.detail}</p>
                        </div>
                        <ChevronRightIcon className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                    </button>
                ))}
            </div>
        </section>
    );
};

const ChartPositionRow: React.FC<{
    entry: ActiveChartPosition;
    onOpen: () => void;
}> = ({ entry, onOpen }) => {
    const moveText =
        entry.movement === 'up'
            ? `↑${entry.delta}`
            : entry.movement === 'down'
            ? `↓${entry.delta}`
            : entry.movement === 'new'
            ? 'NEW'
            : '—';

    const moveClass =
        entry.movement === 'up'
            ? 'text-emerald-400'
            : entry.movement === 'down'
            ? 'text-red-400'
            : entry.movement === 'new'
            ? 'text-amber-400'
            : 'text-zinc-500';

    return (
        <button
            type="button"
            onClick={onOpen}
            className="w-full px-4 py-3 flex items-center gap-3.5 text-left hover:bg-zinc-700/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
        >
            <div className="w-10 flex-shrink-0 text-center">
                <p className="text-base font-bold text-white tabular-nums leading-none">
                    #{entry.rank}
                </p>
                <p className={`text-[11px] font-semibold tabular-nums mt-1 ${moveClass}`}>
                    {moveText}
                </p>
            </div>
            <div className="flex-grow min-w-0">
                <AutoFitText as="p" minFontSize={10} className="text-sm font-semibold text-white">
                    {entry.title}
                </AutoFitText>
                <AutoFitText as="p" minFontSize={10} className="text-xs text-zinc-400 mt-0.5">
                    {entry.chartName}
                </AutoFitText>
            </div>
            <div className="text-right flex-shrink-0">
                <p className="text-xs font-medium text-zinc-200 tabular-nums">
                    {formatNumber(entry.metricValue)}
                </p>
                <p className="text-[11px] text-zinc-500">{entry.metricLabel}</p>
            </div>
        </button>
    );
};

const CollapsibleSectionHeader: React.FC<{
    title: string;
    count?: number;
    collapsed: boolean;
    onToggle: () => void;
    rightAction?: React.ReactNode;
}> = ({ title, count, collapsed, onToggle, rightAction }) => (
    <div className="flex items-center justify-between gap-2">
        <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            className="flex items-center gap-1.5 text-left group rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 min-w-0"
        >
            <h2 className="text-base font-semibold text-white truncate">{title}</h2>
            {typeof count === 'number' && count > 0 && (
                <span className="text-xs font-normal text-zinc-400 tabular-nums flex-shrink-0">
                    {count}
                </span>
            )}
            <ChevronDownIcon
                className={`w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-transform duration-200 flex-shrink-0 ${
                    collapsed ? '-rotate-90' : ''
                }`}
            />
        </button>
        {rightAction}
    </div>
);

const InlineDelta: React.FC<{
    value: number | null;
    isCurrency?: boolean;
    align?: 'left' | 'center' | 'right';
}> = ({ value, isCurrency = false, align = 'center' }) => {
    if (value === null || !Number.isFinite(value) || Math.abs(value) < 1) return null;
    const isPositive = value > 0;
    const formatted = `${isPositive ? '+' : '-'}${isCurrency ? '$' : ''}${formatNumber(Math.abs(value))}`;
    const color = isPositive ? 'text-emerald-400' : 'text-red-400';
    const alignClass =
        align === 'right' ? 'text-right' : align === 'left' ? 'text-left' : 'text-center';

    return (
        <p className={`text-[10px] sm:text-[11px] font-medium tabular-nums leading-tight ${color} ${alignClass}`}>
            {formatted}
        </p>
    );
};

const ActiveTourCard: React.FC<{
    summary: ActiveTourSummary;
    collapsed: boolean;
    onToggleCollapse: () => void;
    onOpen: () => void;
}> = ({ summary, collapsed, onToggleCollapse, onOpen }) => (
    <section aria-label="Active Tour" className="space-y-3">
        <CollapsibleSectionHeader
            title="Active Tour"
            collapsed={collapsed}
            onToggle={onToggleCollapse}
        />
        {!collapsed && (
            <button
                type="button"
                onClick={onOpen}
                className="w-full text-left bg-zinc-800/60 hover:bg-zinc-800/90 border border-zinc-700/60 rounded-2xl p-4 space-y-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <AutoFitText as="h3" minFontSize={11} className="text-sm font-semibold text-white">
                            {summary.tour.name}
                        </AutoFitText>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                            {summary.currentVenueCity}
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            {summary.currentVenueName}
                            {summary.totalStops > 0 && (
                                <>
                                    <span className="mx-1.5" aria-hidden="true">·</span>
                                    <span className="tabular-nums">
                                        Stop {summary.stopNumber}/{summary.totalStops}
                                    </span>
                                </>
                            )}
                        </p>
                    </div>
                    <span className="text-sm font-bold text-emerald-400 tabular-nums flex-shrink-0">
                        ${formatNumber(summary.totalRevenue)}
                    </span>
                </div>
                <div className="space-y-1.5">
                    <div className="w-full bg-zinc-700/70 rounded-full h-1.5 overflow-hidden">
                        <div
                            className="h-1.5 rounded-full bg-emerald-400 transition-all duration-300"
                            style={{ width: `${summary.progressPercent}%` }}
                        />
                    </div>
                    <p className="text-xs text-zinc-400 tabular-nums">
                        {formatNumber(summary.ticketsSold)} / {formatNumber(summary.totalCapacity)} tickets sold
                    </p>
                </div>
            </button>
        )}
    </section>
);

const UnreleasedSongItem: React.FC<{ song: Song; showQualityNumber: boolean }> = ({
    song,
    showQualityNumber,
}) => (
    <div className="px-4 py-3 flex items-center gap-3.5 hover:bg-zinc-700/30 transition-colors">
        <SafeArtwork
            src={song.coverArt}
            alt={song.title}
            fallbackLabel={song.title}
            className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-zinc-700"
        />
        <div className="flex-grow min-w-0">
            <AutoFitText as="p" minFontSize={11} className="font-semibold text-white">
                {song.title}
            </AutoFitText>
            <p className="text-xs text-zinc-400 truncate mt-0.5">{song.genre}</p>
        </div>
        <QualityIndicator quality={song.quality} showNumber={showQualityNumber} />
    </div>
);

const SubmissionStatusText: React.FC<{ status: LabelSubmission['status'] }> = ({ status }) => {
    switch (status) {
        case 'pending':
            return <span className="text-xs font-medium text-amber-400 whitespace-nowrap">Pending Review</span>;
        case 'awaiting_player_input':
            return <span className="text-xs font-medium text-sky-400 whitespace-nowrap">Action Required</span>;
        case 'scheduled':
            return <span className="text-xs font-medium text-emerald-400 whitespace-nowrap">Scheduled</span>;
        case 'rejected':
            return <span className="text-xs font-medium text-red-400 whitespace-nowrap">Rejected</span>;
    }
};

const SubmissionItem: React.FC<{ submission: LabelSubmission }> = ({ submission }) => {
    const { dispatch } = useGame();

    const handlePlanRelease = () => {
        dispatch({ type: 'GO_TO_LABEL_PLAN', payload: { submissionId: submission.id } });
    };

    return (
        <div className="px-4 py-3.5 flex items-center gap-3.5 hover:bg-zinc-700/30 transition-colors">
            <SafeArtwork
                src={submission.release.coverArt}
                alt={submission.release.title}
                fallbackLabel={submission.release.title}
                className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-zinc-700"
            />
            <div className="flex-grow min-w-0">
                <AutoFitText as="p" minFontSize={11} className="font-semibold text-white">
                    {submission.release.title}
                </AutoFitText>
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5 flex-wrap">
                    <span>{submission.release.type}</span>
                    <span aria-hidden="true">·</span>
                    <SubmissionStatusText status={submission.status} />
                    {submission.status === 'scheduled' && submission.projectReleaseDate && (
                        <>
                            <span aria-hidden="true">·</span>
                            <span className="text-zinc-300 tabular-nums">
                                W{submission.projectReleaseDate.week}, {submission.projectReleaseDate.year}
                            </span>
                        </>
                    )}
                </div>
            </div>
            {submission.status === 'awaiting_player_input' && (
                <button
                    onClick={handlePlanRelease}
                    className="flex-shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                    Plan Release
                </button>
            )}
        </div>
    );
};

const RegionalPopularityBar: React.FC<{ region: string; score: number; colorClass: string }> = ({
    region,
    score,
    colorClass,
}) => (
    <div className="space-y-1">
        <div className="flex justify-between items-baseline text-xs">
            <span className="font-medium text-zinc-300">{region}</span>
            <span className="tabular-nums text-zinc-400">{score.toFixed(0)}/100</span>
        </div>
        <div className="w-full bg-zinc-700/70 rounded-full h-1.5 overflow-hidden">
            <div
                className={`h-1.5 rounded-full transition-all duration-300 ${colorClass}`}
                style={{ width: `${clampStatPercent(score)}%` }}
            />
        </div>
    </div>
);

const GOAL_PRESETS: {
    kind: PinnedGoalKind;
    label: string;
    targets: { value: number; display: string }[];
}[] = [
    {
        kind: 'listeners',
        label: 'Monthly Listeners',
        targets: [
            { value: 100_000, display: '100K' },
            { value: 1_000_000, display: '1M' },
            { value: 10_000_000, display: '10M' },
            { value: 50_000_000, display: '50M' },
            { value: 100_000_000, display: '100M' },
            { value: 250_000_000, display: '250M' },
        ],
    },
    {
        kind: 'money',
        label: 'Available Balance',
        targets: [
            { value: 100_000, display: '$100K' },
            { value: 1_000_000, display: '$1M' },
            { value: 10_000_000, display: '$10M' },
            { value: 50_000_000, display: '$50M' },
            { value: 100_000_000, display: '$100M' },
        ],
    },
    {
        kind: 'followers',
        label: 'Followers',
        targets: [
            { value: 100_000, display: '100K' },
            { value: 1_000_000, display: '1M' },
            { value: 10_000_000, display: '10M' },
            { value: 50_000_000, display: '50M' },
            { value: 100_000_000, display: '100M' },
        ],
    },
    {
        kind: 'hot100',
        label: 'Billboard Hot 100',
        targets: [{ value: 1, display: 'Reach #1' }],
    },
];

const UpcomingReleaseCard: React.FC<{
    upcoming: UpcomingReleaseSummary;
    onOpen: () => void;
}> = ({ upcoming, onOpen }) => (
    <section aria-label="Upcoming Release" className="space-y-2.5">
        <h2 className="text-base font-semibold text-white">Upcoming Release</h2>
        <button
            type="button"
            onClick={onOpen}
            className="w-full text-left bg-zinc-800/60 hover:bg-zinc-800/90 border border-zinc-700/60 rounded-2xl p-3.5 flex items-center gap-3.5 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
            <SafeArtwork
                src={upcoming.coverArt}
                alt={upcoming.title}
                fallbackLabel={upcoming.title}
                className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-zinc-700 shadow-md"
            />
            <div className="flex-grow min-w-0">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="truncate">{upcoming.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums flex-shrink-0">
                        W{upcoming.releaseDate.week}, {upcoming.releaseDate.year}
                    </span>
                </div>
                <AutoFitText as="h3" minFontSize={11} className="text-sm sm:text-base font-bold text-white mt-0.5">
                    {upcoming.title}
                </AutoFitText>
                <p className="text-xs font-medium text-amber-400 tabular-nums mt-1">
                    {upcoming.weeksAway === 1
                        ? 'Drops next week'
                        : `Drops in ${upcoming.weeksAway} weeks`}
                    {upcoming.hasCountdownPage && (
                        <span className="text-zinc-400 font-normal ml-1.5">· Countdown live</span>
                    )}
                </p>
            </div>
            <ChevronRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0 transition-colors" />
        </button>
    </section>
);

const HottestTrackCard: React.FC<{
    track: HottestTrackSummary;
    collapsed: boolean;
    onToggleCollapse: () => void;
    onOpen: () => void;
}> = ({ track, collapsed, onToggleCollapse, onOpen }) => {
    const { song, weeklyStreams, deltaPercent, direction } = track;
    const deltaLabel =
        deltaPercent !== null
            ? `${direction === 'up' ? '↑' : direction === 'down' ? '↓' : '—'} ${Math.abs(deltaPercent).toFixed(0)}%`
            : weeklyStreams > 0
            ? '↑ Hot'
            : '—';
    const deltaColor =
        direction === 'up'
            ? 'text-emerald-400'
            : direction === 'down'
            ? 'text-red-400'
            : 'text-zinc-400';

    return (
        <section aria-label="Hottest Track Right Now" className="space-y-2.5">
            <CollapsibleSectionHeader
                title="Hottest Track"
                collapsed={collapsed}
                onToggle={onToggleCollapse}
            />
            {!collapsed && (
                <button
                    type="button"
                    onClick={onOpen}
                    className="w-full text-left bg-zinc-800/60 hover:bg-zinc-800/90 border border-zinc-700/60 rounded-2xl p-3.5 flex items-center gap-3.5 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                    <SafeArtwork
                        src={song.coverArt}
                        alt={song.title}
                        fallbackLabel={song.title}
                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-zinc-700"
                    />
                    <div className="flex-grow min-w-0">
                        <AutoFitText as="h3" minFontSize={10} className="text-sm font-semibold text-white">
                            {song.title}
                        </AutoFitText>
                        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5 text-xs">
                            <span className="text-zinc-300 font-medium tabular-nums">
                                {weeklyStreams > 0
                                    ? `${formatNumber(weeklyStreams)} / wk`
                                    : `${formatNumber(song.streams || 0)} total`}
                            </span>
                            <span aria-hidden="true" className="text-zinc-600">·</span>
                            <span className={`font-medium tabular-nums ${deltaColor}`}>
                                {deltaLabel}
                            </span>
                        </div>
                    </div>
                    <ChevronRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0 transition-colors" />
                </button>
            )}
        </section>
    );
};

const BuzzLineStrip: React.FC<{
    buzz: BuzzLine;
    onOpen: () => void;
}> = ({ buzz, onOpen }) => (
    <button
        type="button"
        onClick={onOpen}
        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/50 hover:bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-between gap-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
        <div className="flex items-center gap-2 min-w-0 flex-grow">
            <span className="text-[11px] font-semibold text-red-400 whitespace-nowrap flex-shrink-0">
                {buzz.source}
            </span>
            <span aria-hidden="true" className="text-zinc-600 flex-shrink-0">·</span>
            <AutoFitText as="span" minFontSize={10} className="text-xs text-zinc-200 min-w-0">
                {buzz.text}
            </AutoFitText>
        </div>
        <ChevronRightIcon className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
    </button>
);

const RecentMilestonesCard: React.FC<{
    items: MilestoneItem[];
    collapsed: boolean;
    onToggleCollapse: () => void;
    onSelect: (view: MilestoneItem['view']) => void;
}> = ({ items, collapsed, onToggleCollapse, onSelect }) => {
    if (items.length === 0) return null;

    return (
        <section aria-label="Recent Milestones" className="space-y-3">
            <CollapsibleSectionHeader
                title="Recent Milestones"
                count={items.length}
                collapsed={collapsed}
                onToggle={onToggleCollapse}
            />
            {!collapsed && (
                <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                    {items.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelect(item.view)}
                            className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-zinc-700/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                        >
                            <span className="w-11 flex-shrink-0 text-center text-xs font-bold tabular-nums text-amber-400">
                                {item.badge}
                            </span>
                            <div className="flex-grow min-w-0">
                                <AutoFitText as="p" minFontSize={10} className="text-sm font-semibold text-white">
                                    {item.title}
                                </AutoFitText>
                                <p className="text-xs text-zinc-400 truncate mt-0.5">{item.detail}</p>
                            </div>
                            <ChevronRightIcon className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
};

const HomeTab: React.FC = () => {
    const { gameState, dispatch, activeArtist, activeArtistData, allPlayerArtists } = useGame();
    const {
        date,
        careerMode,
        activeArtistId,
        billboardHot100,
        billboardTopAlbums,
        spotifyGlobal50,
    } = gameState;

    const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
    const [isPopularityExpanded, setIsPopularityExpanded] = useState(false);
    const [isSpendExpanded, setIsSpendExpanded] = useState(false);
    const [isGoalPickerOpen, setIsGoalPickerOpen] = useState(false);
    const [bannerLoadFailed, setBannerLoadFailed] = useState(false);
    const [isRepositioning, setIsRepositioning] = useState(false);
    const [dragStartY, setDragStartY] = useState<number | null>(null);
    const [dragOriginPos, setDragOriginPos] = useState<number>(50);
    const [previewPosY, setPreviewPosY] = useState<number | null>(null);
    const [headerTint, setHeaderTint] = useState<string | null>(null);
    const [prevSnapshot, setPrevSnapshot] = useState<MetricSnapshot | null>(null);
    const [pinnedGoal, setPinnedGoal] = useState<PinnedGoal | null>(null);
    const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const bannerBoxRef = useRef<HTMLDivElement>(null);

    const homeBannerImage = activeArtistData?.homeBannerImage ?? null;
    const savedBannerPosY = clampBannerPositionY(activeArtistData?.homeBannerPositionY ?? 50);
    const activeBannerPosY = previewPosY ?? savedBannerPosY;
    const artistStorageId = activeArtist?.id ?? null;

    useEffect(() => {
        setBannerLoadFailed(false);
        if (!homeBannerImage) {
            setIsRepositioning(false);
            setPreviewPosY(null);
        }
    }, [homeBannerImage, activeArtist?.image]);

    // Load artist-specific pinned goal & collapsed section preferences
    useEffect(() => {
        if (!artistStorageId) return;
        try {
            const rawGoal = window.localStorage.getItem(`redmic_home_goal_${artistStorageId}`);
            setPinnedGoal(rawGoal ? (JSON.parse(rawGoal) as PinnedGoal) : null);
        } catch {
            setPinnedGoal(null);
        }
        try {
            const rawCollapsed = window.localStorage.getItem(`redmic_home_collapsed_${artistStorageId}`);
            setCollapsedSections(rawCollapsed ? (JSON.parse(rawCollapsed) as Record<string, boolean>) : {});
        } catch {
            setCollapsedSections({});
        }
        setIsSpendExpanded(false);
    }, [artistStorageId]);

    const savePinnedGoal = (goal: PinnedGoal | null) => {
        setPinnedGoal(goal);
        if (!artistStorageId) return;
        try {
            if (goal) {
                window.localStorage.setItem(`redmic_home_goal_${artistStorageId}`, JSON.stringify(goal));
            } else {
                window.localStorage.removeItem(`redmic_home_goal_${artistStorageId}`);
            }
        } catch {
            // Ignore storage quota errors
        }
    };

    const toggleSection = (key: string) => {
        setCollapsedSections((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            if (artistStorageId) {
                try {
                    window.localStorage.setItem(`redmic_home_collapsed_${artistStorageId}`, JSON.stringify(next));
                } catch {
                    // Ignore storage quota errors
                }
            }
            return next;
        });
    };

    // Track weekly snapshots in localStorage to show inline gains/losses
    const totalWeeksNow = toTotalWeeks(date);
    const snapMoney = activeArtistData?.money ?? 0;
    const snapListeners = activeArtistData?.monthlyListeners ?? 0;
    const snapFollowers = activeArtistData?.followers ?? 0;

    useEffect(() => {
        if (!artistStorageId || !activeArtistData) {
            setPrevSnapshot(null);
            return;
        }
        const key = `redmic_home_snapshot_${artistStorageId}`;
        const current: MetricSnapshot = {
            money: snapMoney,
            listeners: snapListeners,
            followers: snapFollowers,
        };
        try {
            const raw = window.localStorage.getItem(key);
            if (!raw) {
                window.localStorage.setItem(key, JSON.stringify({ totalWeeks: totalWeeksNow, current, prev: null }));
                setPrevSnapshot(null);
                return;
            }
            const parsed = JSON.parse(raw) as {
                totalWeeks: number;
                current: MetricSnapshot;
                prev: MetricSnapshot | null;
            };
            if (totalWeeksNow === parsed.totalWeeks) {
                setPrevSnapshot(parsed.prev ?? null);
                window.localStorage.setItem(
                    key,
                    JSON.stringify({ totalWeeks: totalWeeksNow, current, prev: parsed.prev ?? null })
                );
            } else if (totalWeeksNow > parsed.totalWeeks) {
                const nextPrev = parsed.current ?? null;
                setPrevSnapshot(nextPrev);
                window.localStorage.setItem(
                    key,
                    JSON.stringify({ totalWeeks: totalWeeksNow, current, prev: nextPrev })
                );
            } else {
                setPrevSnapshot(null);
                window.localStorage.setItem(key, JSON.stringify({ totalWeeks: totalWeeksNow, current, prev: null }));
            }
        } catch {
            setPrevSnapshot(null);
        }
    }, [artistStorageId, totalWeeksNow, snapMoney, snapListeners, snapFollowers, Boolean(activeArtistData)]);

    // Extract contrast-safe header accent tint from banner or avatar image
    const tintSourceUrl =
        homeBannerImage && !bannerLoadFailed
            ? homeBannerImage
            : activeArtist?.image && !bannerLoadFailed
            ? activeArtist.image
            : null;

    useEffect(() => {
        if (!tintSourceUrl) {
            setHeaderTint(null);
            return;
        }
        let cancelled = false;
        const img = new Image();
        if (!tintSourceUrl.startsWith('data:')) {
            img.crossOrigin = 'anonymous';
        }
        img.onload = () => {
            if (cancelled) return;
            try {
                const canvas = document.createElement('canvas');
                canvas.width = 16;
                canvas.height = 16;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    setHeaderTint(null);
                    return;
                }
                ctx.drawImage(img, 0, 0, 16, 16);
                const data = ctx.getImageData(0, 0, 16, 16).data;
                let rSum = 0;
                let gSum = 0;
                let bSum = 0;
                let count = 0;
                for (let i = 0; i < data.length; i += 4) {
                    if (data[i + 3] >= 128) {
                        rSum += data[i];
                        gSum += data[i + 1];
                        bSum += data[i + 2];
                        count += 1;
                    }
                }
                if (count === 0) {
                    setHeaderTint(null);
                    return;
                }
                setHeaderTint(clampHeaderTintRgb(rSum / count, gSum / count, bSum / count));
            } catch {
                // CORS-tainted canvas falls back cleanly to neutral dark zinc
                if (!cancelled) setHeaderTint(null);
            }
        };
        img.onerror = () => {
            if (!cancelled) setHeaderTint(null);
        };
        img.src = tintSourceUrl;
        return () => {
            cancelled = true;
        };
    }, [tintSourceUrl]);

    const regionalScores = useMemo(() => {
        if (!activeArtist || !activeArtistData) return [];
        const country = 'country' in activeArtist ? (activeArtist as Artist).country : undefined;
        return computeRegionalScores(activeArtistData.popularity, activeArtist.id, country);
    }, [activeArtistData?.popularity, activeArtist]);

    const latestReleaseSpotlight = useMemo(() => {
        if (!activeArtistData) return null;
        return computeLatestReleaseSpotlight(
            activeArtistData.releases,
            activeArtistData.songs,
            billboardHot100,
            billboardTopAlbums,
            spotifyGlobal50
        );
    }, [
        activeArtistData?.releases,
        activeArtistData?.songs,
        billboardHot100,
        billboardTopAlbums,
        spotifyGlobal50,
    ]);

    const hottestTrack = useMemo(() => {
        if (!activeArtistData) return null;
        const excludeSongId =
            latestReleaseSpotlight &&
            latestReleaseSpotlight.release.type === 'Single' &&
            Array.isArray(latestReleaseSpotlight.release.songIds) &&
            latestReleaseSpotlight.release.songIds.length === 1
                ? latestReleaseSpotlight.release.songIds[0]
                : null;
        return computeHottestTrack(activeArtistData.songs, excludeSongId);
    }, [activeArtistData?.songs, latestReleaseSpotlight]);

    const upcomingRelease = useMemo(() => {
        if (!activeArtistData) return null;
        return computeUpcomingRelease(
            activeArtistData.labelSubmissions,
            activeArtistData.releases,
            date
        );
    }, [activeArtistData?.labelSubmissions, activeArtistData?.releases, date]);

    const weeklyMomentum = useMemo(() => {
        if (!activeArtistData) {
            return computeWeeklyMomentum([], []);
        }
        return computeWeeklyMomentum(
            activeArtistData.streamsHistory,
            activeArtistData.lastFourWeeksStreams
        );
    }, [activeArtistData?.streamsHistory, activeArtistData?.lastFourWeeksStreams]);

    const actionItems = useMemo(() => {
        if (!activeArtistData) return [];
        return computeActionItems(
            activeArtistData.inbox,
            activeArtistData.labelSubmissions,
            activeArtistData.contract,
            date
        );
    }, [
        activeArtistData?.inbox,
        activeArtistData?.labelSubmissions,
        activeArtistData?.contract,
        date,
    ]);

    const activeChartPositions = useMemo(() => {
        if (!activeArtistData) return [];
        const songIds = new Set((Array.isArray(activeArtistData.songs) ? activeArtistData.songs : []).map((s) => s.id));
        const releaseIds = new Set((Array.isArray(activeArtistData.releases) ? activeArtistData.releases : []).map((r) => r.id));
        return computeActiveChartPositions(
            billboardHot100,
            spotifyGlobal50,
            billboardTopAlbums,
            songIds,
            releaseIds
        );
    }, [
        activeArtistData?.songs,
        activeArtistData?.releases,
        billboardHot100,
        spotifyGlobal50,
        billboardTopAlbums,
    ]);

    const bestHot100Rank = useMemo(() => {
        if (!activeArtistData || !Array.isArray(billboardHot100)) return null;
        const songIds = new Set((Array.isArray(activeArtistData.songs) ? activeArtistData.songs : []).map((s) => s.id));
        let best: number | null = null;
        for (const entry of billboardHot100) {
            if (entry.isPlayerSong && entry.songId && songIds.has(entry.songId)) {
                const candidate = Number.isFinite(entry.peak) ? entry.peak : entry.rank;
                if (best === null || candidate < best) best = candidate;
            }
        }
        return best;
    }, [activeArtistData?.songs, billboardHot100]);

    const recentMilestones = useMemo(() => {
        if (!activeArtistData) return [];
        const songIds = new Set((Array.isArray(activeArtistData.songs) ? activeArtistData.songs : []).map((s) => s.id));
        return computeRecentMilestones({
            grammyHistory: activeArtistData.grammyHistory,
            oscarHistory: activeArtistData.oscarHistory,
            releases: activeArtistData.releases,
            tours: activeArtistData.tours,
            firstChartEntry: activeArtistData.firstChartEntry,
            voguePhotoshoots: activeArtistData.voguePhotoshoots,
            billboardHot100,
            playerSongIds: songIds,
        });
    }, [
        activeArtistData?.grammyHistory,
        activeArtistData?.oscarHistory,
        activeArtistData?.releases,
        activeArtistData?.tours,
        activeArtistData?.firstChartEntry,
        activeArtistData?.voguePhotoshoots,
        activeArtistData?.songs,
        billboardHot100,
    ]);

    const buzzLine = useMemo(() => {
        if (!activeArtistData) return null;
        return computeBuzzLine(
            activeArtistData.xTrends,
            activeArtistData.releases,
            activeArtistData.inbox
        );
    }, [activeArtistData?.xTrends, activeArtistData?.releases, activeArtistData?.inbox]);

    const activeTourSummary = useMemo(() => {
        if (!activeArtistData) return null;
        return computeActiveTourSummary(activeArtistData.tours);
    }, [activeArtistData?.tours]);

    const contractProgress = useMemo(() => {
        if (!activeArtistData) return null;
        return computeContractProgress(activeArtistData.contract, date);
    }, [activeArtistData?.contract, date]);

    const expenseBreakdown = useMemo(() => {
        if (!activeArtistData) return { totalWeekly: 0, items: [] };
        return computeWeeklyExpenseBreakdown(
            activeArtistData.promotions,
            activeArtistData.securityTeamId,
            activeArtistData.manager,
            SECURITY_TEAMS,
            MANAGERS
        );
    }, [
        activeArtistData?.promotions,
        activeArtistData?.securityTeamId,
        activeArtistData?.manager,
    ]);

    const weeklyDeltas = useMemo(
        () =>
            computeWeeklyDeltas(
                { money: snapMoney, listeners: snapListeners, followers: snapFollowers },
                prevSnapshot
            ),
        [snapMoney, snapListeners, snapFollowers, prevSnapshot]
    );

    const pinnedGoalProgress = useMemo(() => {
        if (!pinnedGoal || !activeArtistData) return null;
        return computePinnedGoalProgress(pinnedGoal, {
            money: activeArtistData.money,
            listeners: activeArtistData.monthlyListeners,
            followers: activeArtistData.followers,
            bestHot100Rank,
        });
    }, [pinnedGoal, activeArtistData, bestHot100Rank]);

    if (!activeArtistData || !activeArtist) return null;

    const {
        money,
        hype,
        popularity,
        songs,
        labelSubmissions,
        contract,
        customLabels,
        redMicPro,
        monthlyListeners,
        followers,
    } = activeArtistData;

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    dispatch({
                        type: 'UPDATE_ARTIST_IMAGE',
                        payload: { artistId: activeArtist.id, newImage: reader.result },
                    });
                }
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    };

    const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (typeof reader.result === 'string') {
                    dispatch({
                        type: 'UPDATE_HOME_BANNER',
                        payload: { artistId: activeArtist.id, newBanner: reader.result },
                    });
                }
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    };

    const handleRemoveBanner = () => {
        setIsRepositioning(false);
        setPreviewPosY(null);
        dispatch({
            type: 'UPDATE_HOME_BANNER',
            payload: { artistId: activeArtist.id, newBanner: null },
        });
    };

    const handleBannerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isRepositioning || !homeBannerImage) return;
        if ((e.target as HTMLElement).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragStartY(e.clientY);
        setDragOriginPos(activeBannerPosY);
    };

    const handleBannerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (dragStartY === null || !isRepositioning) return;
        const boxHeight = bannerBoxRef.current?.clientHeight || 200;
        const deltaPct = ((dragStartY - e.clientY) / boxHeight) * 100;
        setPreviewPosY(clampBannerPositionY(dragOriginPos + deltaPct));
    };

    const handleBannerPointerUp = () => {
        if (dragStartY === null) return;
        const finalPos = previewPosY ?? savedBannerPosY;
        setDragStartY(null);
        setPreviewPosY(null);
        dispatch({
            type: 'UPDATE_HOME_BANNER_POSITION',
            payload: { artistId: activeArtist.id, positionY: finalPos },
        });
    };

    const handleBannerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!isRepositioning || !homeBannerImage) return;
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            dispatch({
                type: 'UPDATE_HOME_BANNER_POSITION',
                payload: { artistId: activeArtist.id, positionY: activeBannerPosY - 5 },
            });
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            dispatch({
                type: 'UPDATE_HOME_BANNER_POSITION',
                payload: { artistId: activeArtist.id, positionY: activeBannerPosY + 5 },
            });
        } else if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            setIsRepositioning(false);
        }
    };

    const handleActionSelect = (item: ActionItem) => {
        if (item.kind === 'label_plan' && item.submissionId) {
            dispatch({ type: 'GO_TO_LABEL_PLAN', payload: { submissionId: item.submissionId } });
        } else if (item.kind === 'contract') {
            dispatch({ type: 'CHANGE_VIEW', payload: 'labels' });
        } else {
            dispatch({ type: 'CHANGE_VIEW', payload: 'inbox' });
        }
    };

    const getPopularityGradient = (p: number) => {
        if (p < 50) return 'from-red-600 to-red-400';
        if (p < 70) return 'from-amber-500 to-yellow-400';
        if (p < 91) return 'from-emerald-500 to-green-400';
        return 'from-emerald-600 to-teal-400';
    };

    const getPopularitySolid = (p: number) => {
        if (p < 50) return 'bg-red-500';
        if (p < 70) return 'bg-amber-400';
        if (p < 91) return 'bg-emerald-400';
        return 'bg-emerald-500';
    };

    const labelName = resolveContractLabelName(contract, LABELS, customLabels);
    const artistMetaParts: string[] = [];
    if ('country' in activeArtist) {
        artistMetaParts.push('Solo Artist', (activeArtist as Artist).country);
    } else if ('members' in activeArtist) {
        artistMetaParts.push('Group', `${(activeArtist as Group).members.length} Members`);
    }
    artistMetaParts.push(labelName);
    if (activeArtist.fandomName) {
        artistMetaParts.push(activeArtist.fandomName);
    }

    const safeSongs = Array.isArray(songs) ? songs : [];
    const safeSubmissions = Array.isArray(labelSubmissions) ? labelSubmissions : [];
    const unreleasedSongs = safeSongs.filter((s) => !s.isReleased && !s.releaseId);
    const releasedSongCount = safeSongs.filter((s) => s.isReleased && !s.isTakenDown).length;
    const hasUnreleased = unreleasedSongs.length > 0;
    const showLabelSubmissions = Boolean(contract && safeSubmissions.length > 0);
    const popularityWidth = `${clampStatPercent(popularity)}%`;
    const hypeWidth = `${clampStatPercent(hype)}%`;

    const hasCustomBanner = Boolean(homeBannerImage && !bannerLoadFailed);
    const momentumText =
        weeklyMomentum.percentChange !== null
            ? `${weeklyMomentum.direction === 'up' ? '+' : ''}${weeklyMomentum.percentChange.toFixed(0)}% vs last wk`
            : null;
    const momentumColor =
        weeklyMomentum.direction === 'up'
            ? 'text-emerald-400'
            : weeklyMomentum.direction === 'down'
            ? 'text-red-400'
            : 'text-zinc-400';

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
                aria-label="Upload profile photo"
            />
            <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBannerChange}
                aria-label="Upload header banner photo"
            />

            {isSwitcherOpen && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setIsSwitcherOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Switch Artist"
                        className="bg-zinc-900 border border-zinc-700/80 rounded-2xl p-5 w-full max-w-sm shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white">Switch Artist</h2>
                            <button
                                onClick={() => setIsSwitcherOpen(false)}
                                className="text-xs font-medium text-zinc-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                        <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
                            {allPlayerArtists.map((artist: Artist | Group) => {
                                const isActive = activeArtistId === artist.id;
                                return (
                                    <button
                                        key={artist.id}
                                        onClick={() => {
                                            dispatch({ type: 'CHANGE_ACTIVE_ARTIST', payload: artist.id });
                                            setIsSwitcherOpen(false);
                                        }}
                                        className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-colors text-left ${
                                            isActive
                                                ? 'bg-red-600 text-white'
                                                : 'text-zinc-200 hover:bg-zinc-800'
                                        }`}
                                    >
                                        <SafeArtwork
                                            src={artist.image}
                                            alt={artist.name}
                                            fallbackLabel={artist.name}
                                            className="w-10 h-10 rounded-full object-cover flex-shrink-0 bg-zinc-700"
                                        />
                                        <AutoFitText minFontSize={11} className="font-semibold flex-grow">{artist.name}</AutoFitText>
                                        {isActive && (
                                            <span className="text-xs font-medium opacity-90 flex-shrink-0">
                                                Active
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Pinned Goal Picker Modal */}
            {isGoalPickerOpen && (
                <div
                    className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={() => setIsGoalPickerOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pin a Career Goal"
                        className="bg-zinc-900 border border-zinc-700/80 rounded-2xl p-5 w-full max-w-sm shadow-2xl space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-white">Pin a Goal</h2>
                            <button
                                type="button"
                                onClick={() => setIsGoalPickerOpen(false)}
                                className="text-xs font-medium text-zinc-400 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                            >
                                Close
                            </button>
                        </div>

                        <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-0.5">
                            {GOAL_PRESETS.map((group) => (
                                <div key={group.kind} className="space-y-2">
                                    <p className="text-xs font-semibold text-zinc-400">{group.label}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {group.targets.map((target) => {
                                            const isSelected =
                                                pinnedGoal?.kind === group.kind &&
                                                pinnedGoal?.target === target.value;
                                            return (
                                                <button
                                                    key={`${group.kind}-${target.value}`}
                                                    type="button"
                                                    onClick={() => {
                                                        savePinnedGoal({ kind: group.kind, target: target.value });
                                                        setIsGoalPickerOpen(false);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors tabular-nums ${
                                                        isSelected
                                                            ? 'bg-red-600 text-white'
                                                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/70'
                                                    }`}
                                                >
                                                    {target.display}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {pinnedGoal && (
                            <button
                                type="button"
                                onClick={() => {
                                    savePinnedGoal(null);
                                    setIsGoalPickerOpen(false);
                                }}
                                className="w-full py-2 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-zinc-800/80 transition-colors border border-zinc-800"
                            >
                                Clear pinned goal
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Artist Header Banner */}
            <header
                className="relative"
                style={
                    headerTint
                        ? {
                              background: `linear-gradient(180deg, ${headerTint} 0%, rgba(24, 24, 27, 0) 92%)`,
                          }
                        : undefined
                }
            >
                <div
                    ref={bannerBoxRef}
                    tabIndex={isRepositioning ? 0 : -1}
                    onPointerDown={handleBannerPointerDown}
                    onPointerMove={handleBannerPointerMove}
                    onPointerUp={handleBannerPointerUp}
                    onPointerCancel={handleBannerPointerUp}
                    onKeyDown={handleBannerKeyDown}
                    aria-label={isRepositioning ? 'Drag vertically or use arrow keys to reposition header image' : undefined}
                    className={`relative h-32 sm:h-48 md:h-56 w-full overflow-hidden bg-zinc-950 md:rounded-b-3xl ${
                        isRepositioning ? 'cursor-ns-resize touch-none ring-2 ring-inset ring-white/40' : ''
                    }`}
                >
                    {hasCustomBanner ? (
                        <img
                            src={homeBannerImage!}
                            alt={`${activeArtist.name} header`}
                            referrerPolicy="no-referrer"
                            onError={() => setBannerLoadFailed(true)}
                            draggable={false}
                            className="w-full h-full object-cover select-none"
                            style={{ objectPosition: `50% ${activeBannerPosY}%` }}
                        />
                    ) : activeArtist.image && !bannerLoadFailed ? (
                        <img
                            src={activeArtist.image}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            onError={() => setBannerLoadFailed(true)}
                            className="w-full h-full object-cover scale-125 blur-2xl opacity-55"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950" />
                    )}

                    {/* Auto-tinted subtle ambient wash */}
                    {headerTint && (
                        <div
                            className="absolute inset-0 pointer-events-none opacity-45"
                            style={{
                                background: `radial-gradient(ellipse at top left, ${headerTint}, transparent 75%)`,
                            }}
                            aria-hidden="true"
                        />
                    )}

                    {/* Measured contrast scrim */}
                    <div
                        className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/45 to-black/35 pointer-events-none"
                        aria-hidden="true"
                    />

                    {/* Reposition guide label */}
                    {isRepositioning && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="px-3.5 py-1.5 rounded-lg bg-black/65 backdrop-blur-md border border-white/20 text-xs font-medium text-white tabular-nums">
                                Drag vertically to reposition · {activeBannerPosY}%
                            </span>
                        </div>
                    )}

                    {/* Top utility row inside banner */}
                    <div className="absolute top-0 left-0 right-0 p-3 sm:p-4 sm:px-6 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-medium text-white/90 drop-shadow-sm truncate tabular-nums">
                                Week {date.week}, {date.year}
                                <span className="hidden sm:inline">
                                    <span className="mx-1.5 text-white/50" aria-hidden="true">·</span>
                                    <span className="text-white/75 font-normal">{formatWeekDate(date)}</span>
                                </span>
                            </p>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                            {careerMode === 'group' && (
                                <button
                                    onClick={() => setIsSwitcherOpen(true)}
                                    className="min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-xs font-medium text-white flex items-center gap-1 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    <span>Switch</span>
                                    <ChevronDownIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                            {hasCustomBanner && (
                                <>
                                    <button
                                        onClick={() => setIsRepositioning((prev) => !prev)}
                                        aria-label={isRepositioning ? 'Finish repositioning header' : 'Reposition header image'}
                                        className={`min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg backdrop-blur-md border text-xs font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                            isRepositioning
                                                ? 'bg-red-600/90 border-red-400/50 hover:bg-red-600'
                                                : 'bg-black/45 border-white/15 hover:bg-black/65'
                                        }`}
                                    >
                                        {isRepositioning ? 'Done' : 'Reposition'}
                                    </button>
                                    <button
                                        onClick={handleRemoveBanner}
                                        aria-label="Remove custom header photo"
                                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                    >
                                        <TrashIcon className="w-3.5 h-3.5" />
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => bannerInputRef.current?.click()}
                                aria-label="Change header photo"
                                className="min-h-[36px] min-w-[36px] sm:min-w-0 justify-center px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                <CameraIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                                <span className="hidden sm:inline">Edit Header</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Profile Identity Block */}
                <div className="px-4 sm:px-6 relative z-10 -mt-10 sm:-mt-14 pb-3.5 sm:pb-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
                        <div className="flex items-end gap-3.5 sm:gap-4 min-w-0">
                            <div className="relative flex-shrink-0 group">
                                <button
                                    type="button"
                                    onClick={() => avatarInputRef.current?.click()}
                                    aria-label="Change profile photo"
                                    className="block rounded-full ring-1 ring-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
                                >
                                    <SafeArtwork
                                        src={activeArtist.image}
                                        alt={activeArtist.name}
                                        fallbackLabel={activeArtist.name}
                                        className="w-20 h-20 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-zinc-900 bg-zinc-800 shadow-2xl"
                                    />
                                    <span
                                        className="absolute inset-1 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-center justify-center text-white"
                                        aria-hidden="true"
                                    >
                                        <CameraIcon className="w-6 h-6" />
                                    </span>
                                </button>
                                <span
                                    className="absolute bottom-0.5 right-0.5 w-6 h-6 rounded-full bg-zinc-800 border-2 border-zinc-900 ring-1 ring-white/10 flex items-center justify-center text-zinc-200 pointer-events-none sm:hidden"
                                    aria-hidden="true"
                                >
                                    <CameraIcon className="w-3 h-3" />
                                </span>
                            </div>

                            <div className="min-w-0 pb-0.5">
                                <AutoFitText as="h1" minFontSize={11} className="text-xl sm:text-3xl font-bold tracking-tight text-white">
                                    {activeArtist.name}
                                </AutoFitText>
                                <p className="text-[11px] sm:text-sm text-zinc-400 mt-0.5 sm:mt-1 flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                                    {artistMetaParts.map((part, idx) => (
                                        <React.Fragment key={`${part}-${idx}`}>
                                            {idx > 0 && <span aria-hidden="true">·</span>}
                                            <span className="truncate">{part}</span>
                                        </React.Fragment>
                                    ))}
                                </p>

                                {/* Real Album Quota Tracker when signed */}
                                {contractProgress && (
                                    <div className="flex items-center gap-2 mt-1.5 max-w-[260px]">
                                        <div className="flex-grow bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                            <div
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    contractProgress.isExpiringSoon ? 'bg-amber-400' : 'bg-zinc-300'
                                                }`}
                                                style={{ width: `${contractProgress.percentComplete}%` }}
                                            />
                                        </div>
                                        <span className="text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
                                            {contractProgress.albumsReleased} / {contractProgress.albumQuota} albums
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-start justify-between sm:block sm:text-right flex-shrink-0 pt-2.5 mt-0.5 border-t border-zinc-800/80 sm:border-t-0 sm:pt-0 sm:mt-0 sm:pl-4">
                            <p className="text-xs font-medium text-zinc-400 mt-0.5 sm:mt-0">Available Balance</p>
                            <div className="min-w-0 max-w-[190px] sm:max-w-[230px]">
                                <AutoFitText as="p" minFontSize={13} align="right" className="text-xl sm:text-3xl font-bold tracking-tight text-emerald-400 tabular-nums sm:mt-0.5">
                                    ${formatNumber(money)}
                                </AutoFitText>
                                <InlineDelta value={weeklyDeltas.money} isCurrency align="right" />
                                {expenseBreakdown.totalWeekly > 0 && (
                                    <div className="relative mt-0.5 flex flex-col items-end">
                                        <button
                                            type="button"
                                            onClick={() => setIsSpendExpanded((prev) => !prev)}
                                            aria-expanded={isSpendExpanded}
                                            className="inline-flex items-center gap-1 text-[11px] font-medium text-red-400 hover:text-red-300 tabular-nums transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                        >
                                            <span>-${formatNumber(expenseBreakdown.totalWeekly)}/wk</span>
                                            <ChevronDownIcon
                                                className={`w-3 h-3 transition-transform duration-200 ${
                                                    isSpendExpanded ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>
                                        {isSpendExpanded && (
                                            <div className="mt-1.5 sm:absolute sm:right-0 sm:top-full sm:z-30 w-52 bg-zinc-800/95 backdrop-blur-md border border-zinc-700/80 rounded-xl p-2 shadow-2xl space-y-1 text-left">
                                                {expenseBreakdown.items.map((item) => (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: item.view })}
                                                        className="w-full px-2 py-1.5 rounded-lg hover:bg-zinc-700/60 flex items-center justify-between gap-2 transition-colors"
                                                    >
                                                        <span className="text-[11px] text-zinc-200 truncate">
                                                            {item.label}
                                                            {item.note && (
                                                                <span className="text-zinc-500 ml-1">{item.note}</span>
                                                            )}
                                                        </span>
                                                        <span className="text-[11px] font-medium text-red-400 tabular-nums flex-shrink-0">
                                                            -${formatNumber(item.amount)}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Quick Stats Strip + Live Momentum */}
            <section aria-label="Career overview" className="px-4 sm:px-6">
                <div className="grid grid-cols-3 border-y border-zinc-800 divide-x divide-zinc-800">
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'spotify' })}
                        className="py-2.5 sm:py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-base sm:text-xl font-bold text-white tabular-nums"
                        >
                            {formatNumber(monthlyListeners)}
                        </AutoFitText>
                        <AutoFitText
                            as="p"
                            minFontSize={9}
                            align="center"
                            className="text-[11px] sm:text-xs text-zinc-400 mt-0.5"
                        >
                            Monthly Listeners
                        </AutoFitText>
                        <InlineDelta value={weeklyDeltas.listeners} align="center" />
                        {(weeklyMomentum.sparklineValues.length >= 2 || momentumText) && (
                            <div className="mt-1 flex items-center justify-center gap-1.5 min-w-0 max-w-full">
                                <MomentumSparkline
                                    values={weeklyMomentum.sparklineValues}
                                    direction={weeklyMomentum.direction}
                                />
                                {momentumText && (
                                    <span className={`hidden sm:inline text-[10px] tabular-nums whitespace-nowrap ${momentumColor}`}>
                                        {momentumText}
                                    </span>
                                )}
                            </div>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'catalog' })}
                        className="py-2.5 sm:py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-base sm:text-xl font-bold text-white tabular-nums"
                        >
                            {releasedSongCount}
                        </AutoFitText>
                        <AutoFitText
                            as="p"
                            minFontSize={9}
                            align="center"
                            className="text-[11px] sm:text-xs text-zinc-400 mt-0.5"
                        >
                            Released Tracks
                        </AutoFitText>
                    </button>
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'spotifyForArtists' })}
                        className="py-2.5 sm:py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-base sm:text-xl font-bold text-white tabular-nums"
                        >
                            {formatNumber(followers)}
                        </AutoFitText>
                        <AutoFitText
                            as="p"
                            minFontSize={9}
                            align="center"
                            className="text-[11px] sm:text-xs text-zinc-400 mt-0.5"
                        >
                            Followers
                        </AutoFitText>
                        <InlineDelta value={weeklyDeltas.followers} align="center" />
                    </button>
                </div>
            </section>

            {/* Buzz Line + Pinned Goal Strip */}
            <div className="px-4 sm:px-6 mt-3 sm:mt-4 space-y-2.5">
                {pinnedGoal && pinnedGoalProgress ? (
                    <>
                        {buzzLine && (
                            <BuzzLineStrip
                                buzz={buzzLine}
                                onOpen={() => dispatch({ type: 'CHANGE_VIEW', payload: buzzLine.view })}
                            />
                        )}
                        <div className="px-3.5 py-2.5 rounded-xl bg-zinc-800/45 border border-zinc-700/50 space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-xs font-semibold text-white truncate">
                                        {pinnedGoalProgress.label}
                                    </span>
                                    {pinnedGoal.kind !== 'hot100' && (
                                        <span className="text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
                                            {pinnedGoal.kind === 'money' ? '$' : ''}
                                            {formatNumber(
                                                pinnedGoal.kind === 'money'
                                                    ? money
                                                    : pinnedGoal.kind === 'followers'
                                                    ? followers
                                                    : monthlyListeners
                                            )}{' '}
                                            / {pinnedGoal.kind === 'money' ? '$' : ''}
                                            {formatNumber(pinnedGoal.target)}
                                        </span>
                                    )}
                                    {pinnedGoalProgress.isComplete && (
                                        <span className="text-[10px] font-semibold text-emerald-400 whitespace-nowrap">
                                            Hit
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsGoalPickerOpen(true)}
                                    className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap flex-shrink-0"
                                >
                                    Edit
                                </button>
                            </div>
                            <div className="w-full bg-zinc-700/60 rounded-full h-1.5 overflow-hidden">
                                <div
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        pinnedGoalProgress.isComplete ? 'bg-emerald-400' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${pinnedGoalProgress.percent}%` }}
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-stretch gap-2">
                        {buzzLine && (
                            <div className="flex-grow min-w-0">
                                <BuzzLineStrip
                                    buzz={buzzLine}
                                    onOpen={() => dispatch({ type: 'CHANGE_VIEW', payload: buzzLine.view })}
                                />
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => setIsGoalPickerOpen(true)}
                            className={`text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800/50 hover:bg-zinc-800/80 border border-zinc-700/50 transition-colors px-3 py-2.5 rounded-xl whitespace-nowrap flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                !buzzLine ? 'ml-auto' : ''
                            }`}
                        >
                            + Pin Goal
                        </button>
                    </div>
                )}
            </div>

            {/* Action Needed Strip (hidden when empty) */}
            <ActionNeededStrip items={actionItems} onSelect={handleActionSelect} />

            {/* Main Dashboard Grid */}
            <div className="px-4 sm:px-6 mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
                {/* Left Column: Upcoming, Latest Release, Hottest Track, Popularity & Hype, Active Tour */}
                <div className="lg:col-span-5 space-y-5 sm:space-y-6">
                    {upcomingRelease && (
                        <UpcomingReleaseCard
                            upcoming={upcomingRelease}
                            onOpen={() => {
                                if (upcomingRelease.submissionId) {
                                    dispatch({
                                        type: 'GO_TO_LABEL_PLAN',
                                        payload: { submissionId: upcomingRelease.submissionId },
                                    });
                                } else {
                                    dispatch({ type: 'CHANGE_VIEW', payload: 'releaseHub' });
                                }
                            }}
                        />
                    )}

                    {latestReleaseSpotlight && (
                        <LatestReleaseCard
                            spotlight={latestReleaseSpotlight}
                            onOpen={() => {
                                dispatch({
                                    type: 'SELECT_RELEASE',
                                    payload: latestReleaseSpotlight.release.id,
                                });
                                dispatch({ type: 'CHANGE_VIEW', payload: 'spotify' });
                            }}
                        />
                    )}

                    {hottestTrack && (
                        <HottestTrackCard
                            track={hottestTrack}
                            collapsed={Boolean(collapsedSections.hottestTrack)}
                            onToggleCollapse={() => toggleSection('hottestTrack')}
                            onOpen={() => dispatch({ type: 'CHANGE_VIEW', payload: 'spotify' })}
                        />
                    )}

                    <section
                        aria-label="Popularity and Hype"
                        className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl p-4 sm:p-5 space-y-4"
                    >
                        <CollapsibleSectionHeader
                            title="Popularity & Hype"
                            collapsed={Boolean(collapsedSections.popularityHype)}
                            onToggle={() => toggleSection('popularityHype')}
                            rightAction={
                                collapsedSections.popularityHype ? (
                                    <span className="text-xs font-medium text-zinc-400 tabular-nums whitespace-nowrap">
                                        {Math.round(popularity)} · {Math.round(hype)}
                                    </span>
                                ) : undefined
                            }
                        />

                        {!collapsedSections.popularityHype && (
                            <>
                                <div>
                                    <button
                                        type="button"
                                        onClick={() => setIsPopularityExpanded((prev) => !prev)}
                                        aria-expanded={isPopularityExpanded}
                                        className="w-full text-left flex items-center justify-between gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md"
                                    >
                                        <span className="flex items-center gap-2">
                                            <StarIcon className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                            <h3 className="text-sm font-semibold text-white">Popularity</h3>
                                            <ChevronDownIcon
                                                className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${
                                                    isPopularityExpanded ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </span>
                                        <span className="text-sm font-bold text-white tabular-nums">
                                            {Math.round(popularity)}
                                            <span className="text-xs font-normal text-zinc-400">/100</span>
                                        </span>
                                    </button>

                                    <div className="w-full bg-zinc-700/70 rounded-full h-2.5 overflow-hidden mt-2">
                                        <div
                                            className={`bg-gradient-to-r ${getPopularityGradient(popularity)} h-2.5 rounded-full transition-all duration-500 ease-out`}
                                            style={{ width: popularityWidth }}
                                        />
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1.5">
                                        Increases streams, views, sales, and likes.
                                    </p>

                                    <div
                                        className="grid transition-all duration-300 ease-in-out overflow-hidden"
                                        style={{ gridTemplateRows: isPopularityExpanded ? '1fr' : '0fr' }}
                                    >
                                        <div className="min-h-0">
                                            <div className="pt-3 mt-3 border-t border-zinc-700/60 space-y-2.5">
                                                <p className="text-xs font-medium text-zinc-400">
                                                    Regional Breakdown
                                                </p>
                                                {regionalScores.map((item) => (
                                                    <RegionalPopularityBar
                                                        key={item.region}
                                                        region={item.region}
                                                        score={item.score}
                                                        colorClass={getPopularitySolid(item.score)}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-zinc-700/60 pt-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-2">
                                            <FireIcon className="w-4 h-4 text-red-500 flex-shrink-0" />
                                            <h3 className="text-sm font-semibold text-white">Hype</h3>
                                        </span>
                                        <span className="text-sm font-bold text-white tabular-nums">
                                            {Math.round(hype)}
                                            <span className="text-xs font-normal text-zinc-400">/100</span>
                                        </span>
                                    </div>

                                    <div className="w-full bg-zinc-700/70 rounded-full h-2.5 overflow-hidden mt-2">
                                        <div
                                            className="bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                                            style={{ width: hypeWidth }}
                                        />
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1.5">
                                        Higher hype drives more weekly streams across your catalog.
                                    </p>
                                </div>
                            </>
                        )}
                    </section>

                    {activeTourSummary && (
                        <ActiveTourCard
                            summary={activeTourSummary}
                            collapsed={Boolean(collapsedSections.activeTour)}
                            onToggleCollapse={() => toggleSection('activeTour')}
                            onOpen={() => {
                                dispatch({ type: 'SELECT_TOUR', payload: activeTourSummary.tour.id });
                                dispatch({ type: 'CHANGE_VIEW', payload: 'tourDetail' });
                            }}
                        />
                    )}
                </div>

                {/* Right Column: Active Charts, Label Submissions, Unreleased Songs, Recent Milestones */}
                <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                    {activeChartPositions.length > 0 && (
                        <section aria-label="Active Chart Positions" className="space-y-3">
                            <CollapsibleSectionHeader
                                title="Charting Now"
                                count={activeChartPositions.length}
                                collapsed={Boolean(collapsedSections.chartingNow)}
                                onToggle={() => toggleSection('chartingNow')}
                            />
                            {!collapsedSections.chartingNow && (
                                <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                                    {activeChartPositions.map((entry) => (
                                        <ChartPositionRow
                                            key={entry.id}
                                            entry={entry}
                                            onOpen={() =>
                                                dispatch({ type: 'CHANGE_VIEW', payload: entry.chartView })
                                            }
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {showLabelSubmissions && (
                        <section aria-label="Submitted to Label" className="space-y-3">
                            <CollapsibleSectionHeader
                                title="Submitted to Label"
                                count={safeSubmissions.length}
                                collapsed={Boolean(collapsedSections.labelSubmissions)}
                                onToggle={() => toggleSection('labelSubmissions')}
                            />
                            {!collapsedSections.labelSubmissions && (
                                <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                                    {safeSubmissions.map((sub) => (
                                        <SubmissionItem key={sub.id} submission={sub} />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    <section aria-label="Unreleased Songs" className="space-y-3">
                        <CollapsibleSectionHeader
                            title="Unreleased Songs"
                            count={hasUnreleased ? unreleasedSongs.length : undefined}
                            collapsed={Boolean(collapsedSections.unreleasedSongs)}
                            onToggle={() => toggleSection('unreleasedSongs')}
                            rightAction={
                                hasUnreleased && !collapsedSections.unreleasedSongs ? (
                                    <button
                                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'releaseHub' })}
                                        className="flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md px-1 py-1"
                                    >
                                        <span>View All</span>
                                        <ChevronRightIcon className="w-3.5 h-3.5" />
                                    </button>
                                ) : undefined
                            }
                        />

                        {!collapsedSections.unreleasedSongs &&
                            (hasUnreleased ? (
                                <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                                    {unreleasedSongs
                                        .slice(0, showLabelSubmissions || activeChartPositions.length > 0 ? 3 : 4)
                                        .map((song) => (
                                            <UnreleasedSongItem
                                                key={song.id}
                                                song={song}
                                                showQualityNumber={redMicPro.unlocked}
                                            />
                                        ))}
                                </div>
                            ) : (
                                <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl px-6 py-8 text-center">
                                    <p className="font-semibold text-white text-sm">No unreleased songs yet</p>
                                    <p className="text-zinc-400 text-xs mt-1">
                                        Record a track to prepare your next single or album.
                                    </p>
                                </div>
                            ))}
                    </section>

                    <RecentMilestonesCard
                        items={recentMilestones}
                        collapsed={Boolean(collapsedSections.milestones)}
                        onToggleCollapse={() => toggleSection('milestones')}
                        onSelect={(view) => dispatch({ type: 'CHANGE_VIEW', payload: view })}
                    />
                </div>
            </div>
        </div>
    );
};

export default HomeTab;
