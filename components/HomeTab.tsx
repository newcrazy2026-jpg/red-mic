import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useGame, formatNumber } from '../context/GameContext';
import { LABELS } from '../constants';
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
    LatestReleaseSpotlight,
    clampBannerPositionY,
    clampStatPercent,
    computeActionItems,
    computeActiveChartPositions,
    computeActiveTourSummary,
    computeContractProgress,
    computeLatestReleaseSpotlight,
    computeRegionalScores,
    computeWeeklyMomentum,
    computeWeeklyPromoBurn,
    formatWeekDate,
    resolveContractLabelName,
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
                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 mt-2 text-xs">
                        <span className="font-semibold text-zinc-200 tabular-nums">
                            {formatNumber(totalStreams)} streams
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">·</span>
                        <span className={`font-medium tabular-nums ${deltaColor}`}>
                            {deltaLabel}
                        </span>
                        <span aria-hidden="true" className="text-zinc-600">·</span>
                        <span className="text-zinc-400 tabular-nums">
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
        <section aria-label="Action Needed" className="px-4 sm:px-6 mt-5">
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

const ActiveTourCard: React.FC<{
    summary: ActiveTourSummary;
    onOpen: () => void;
}> = ({ summary, onOpen }) => (
    <section aria-label="Active Tour" className="space-y-3">
        <h2 className="text-base font-semibold text-white">Active Tour</h2>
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
    const [bannerLoadFailed, setBannerLoadFailed] = useState(false);
    const [isRepositioning, setIsRepositioning] = useState(false);
    const [dragStartY, setDragStartY] = useState<number | null>(null);
    const [dragOriginPos, setDragOriginPos] = useState<number>(50);
    const [previewPosY, setPreviewPosY] = useState<number | null>(null);

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);
    const bannerBoxRef = useRef<HTMLDivElement>(null);

    const homeBannerImage = activeArtistData?.homeBannerImage ?? null;
    const savedBannerPosY = clampBannerPositionY(activeArtistData?.homeBannerPositionY ?? 50);
    const activeBannerPosY = previewPosY ?? savedBannerPosY;

    useEffect(() => {
        setBannerLoadFailed(false);
        if (!homeBannerImage) {
            setIsRepositioning(false);
            setPreviewPosY(null);
        }
    }, [homeBannerImage, activeArtist?.image]);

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

    const activeTourSummary = useMemo(() => {
        if (!activeArtistData) return null;
        return computeActiveTourSummary(activeArtistData.tours);
    }, [activeArtistData?.tours]);

    const contractProgress = useMemo(() => {
        if (!activeArtistData) return null;
        return computeContractProgress(activeArtistData.contract, date);
    }, [activeArtistData?.contract, date]);

    const weeklyPromoBurn = useMemo(() => {
        if (!activeArtistData) return 0;
        return computeWeeklyPromoBurn(activeArtistData.promotions);
    }, [activeArtistData?.promotions]);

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

            {/* Artist Header Banner */}
            <header className="relative">
                <div
                    ref={bannerBoxRef}
                    tabIndex={isRepositioning ? 0 : -1}
                    onPointerDown={handleBannerPointerDown}
                    onPointerMove={handleBannerPointerMove}
                    onPointerUp={handleBannerPointerUp}
                    onPointerCancel={handleBannerPointerUp}
                    onKeyDown={handleBannerKeyDown}
                    aria-label={isRepositioning ? 'Drag vertically or use arrow keys to reposition header image' : undefined}
                    className={`relative h-44 sm:h-52 md:h-60 w-full overflow-hidden bg-zinc-950 md:rounded-b-3xl ${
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
                    <div className="absolute top-0 left-0 right-0 p-4 sm:px-6 flex items-center justify-between gap-2">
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
                                    className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-xs font-medium text-white flex items-center gap-1 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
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
                                        className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg backdrop-blur-md border text-xs font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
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
                                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                    >
                                        <TrashIcon className="w-3.5 h-3.5" />
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => bannerInputRef.current?.click()}
                                aria-label="Change header photo"
                                className="min-h-[38px] min-w-[38px] sm:min-w-0 justify-center px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 text-xs font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                            >
                                <CameraIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                                <span className="hidden sm:inline">Edit Header</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Profile Identity Block */}
                <div className="px-4 sm:px-6 relative z-10 -mt-12 sm:-mt-14 pb-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
                        <div className="flex items-end gap-4 min-w-0">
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
                                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-zinc-900 bg-zinc-800 shadow-2xl"
                                    />
                                    <span
                                        className="absolute inset-1 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity flex items-center justify-center text-white"
                                        aria-hidden="true"
                                    >
                                        <CameraIcon className="w-6 h-6" />
                                    </span>
                                </button>
                                <span
                                    className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-zinc-800 border-2 border-zinc-900 ring-1 ring-white/10 flex items-center justify-center text-zinc-200 pointer-events-none sm:hidden"
                                    aria-hidden="true"
                                >
                                    <CameraIcon className="w-3.5 h-3.5" />
                                </span>
                            </div>

                            <div className="min-w-0 pb-0.5">
                                <AutoFitText as="h1" minFontSize={11} className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                    {activeArtist.name}
                                </AutoFitText>
                                <p className="text-xs sm:text-sm text-zinc-400 mt-1 flex items-center flex-wrap gap-x-1.5 gap-y-0.5">
                                    {artistMetaParts.map((part, idx) => (
                                        <React.Fragment key={`${part}-${idx}`}>
                                            {idx > 0 && <span aria-hidden="true">·</span>}
                                            <span className="truncate">{part}</span>
                                        </React.Fragment>
                                    ))}
                                </p>

                                {/* Real Album Quota Tracker when signed */}
                                {contractProgress && (
                                    <div className="flex items-center gap-2.5 mt-2 max-w-[260px]">
                                        <div className="flex-grow bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                                            <div
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    contractProgress.isExpiringSoon ? 'bg-amber-400' : 'bg-zinc-300'
                                                }`}
                                                style={{ width: `${contractProgress.percentComplete}%` }}
                                            />
                                        </div>
                                        <span className="text-[11px] text-zinc-400 tabular-nums whitespace-nowrap">
                                            {contractProgress.albumsReleased} / {contractProgress.albumQuota} albums delivered
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-baseline justify-between sm:block sm:text-right flex-shrink-0 pt-3 mt-1 border-t border-zinc-800/80 sm:border-t-0 sm:pt-0 sm:mt-0 sm:pl-4">
                            <p className="text-xs font-medium text-zinc-400">Available Balance</p>
                            <div className="min-w-0 max-w-[180px] sm:max-w-[220px]">
                                <AutoFitText as="p" minFontSize={13} align="right" className="text-xl sm:text-3xl font-bold tracking-tight text-emerald-400 tabular-nums sm:mt-0.5">
                                    ${formatNumber(money)}
                                </AutoFitText>
                                {weeklyPromoBurn > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'promote' })}
                                        className="text-[11px] font-medium text-red-400 hover:text-red-300 tabular-nums mt-0.5 transition-colors block ml-auto"
                                    >
                                        -${formatNumber(weeklyPromoBurn)}/wk promo
                                    </button>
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
                        className="py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-lg sm:text-xl font-bold text-white tabular-nums"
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
                        className="py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-lg sm:text-xl font-bold text-white tabular-nums"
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
                        className="py-3.5 px-2 min-w-0 flex flex-col items-center justify-start hover:bg-zinc-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                    >
                        <AutoFitText
                            as="p"
                            minFontSize={11}
                            align="center"
                            className="text-lg sm:text-xl font-bold text-white tabular-nums"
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
                    </button>
                </div>
            </section>

            {/* Action Needed Strip (hidden when empty) */}
            <ActionNeededStrip items={actionItems} onSelect={handleActionSelect} />

            {/* Main Dashboard Grid */}
            <div className="px-4 sm:px-6 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Latest Release, Popularity & Hype, Active Tour */}
                <div className="lg:col-span-5 space-y-6">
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

                    <section
                        aria-label="Popularity and Hype"
                        className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl p-5 space-y-4"
                    >
                        <div>
                            <button
                                type="button"
                                onClick={() => setIsPopularityExpanded((prev) => !prev)}
                                aria-expanded={isPopularityExpanded}
                                className="w-full text-left flex items-center justify-between gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md"
                            >
                                <span className="flex items-center gap-2">
                                    <StarIcon className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                    <h2 className="text-base font-semibold text-white">Popularity</h2>
                                    <ChevronDownIcon
                                        className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                                            isPopularityExpanded ? 'rotate-180' : ''
                                        }`}
                                    />
                                </span>
                                <span className="text-base font-bold text-white tabular-nums">
                                    {Math.round(popularity)}
                                    <span className="text-xs font-normal text-zinc-400">/100</span>
                                </span>
                            </button>

                            <div className="w-full bg-zinc-700/70 rounded-full h-2.5 overflow-hidden mt-2.5">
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
                                    <FireIcon className="w-5 h-5 text-red-500 flex-shrink-0" />
                                    <h2 className="text-base font-semibold text-white">Hype</h2>
                                </span>
                                <span className="text-base font-bold text-white tabular-nums">
                                    {Math.round(hype)}
                                    <span className="text-xs font-normal text-zinc-400">/100</span>
                                </span>
                            </div>

                            <div className="w-full bg-zinc-700/70 rounded-full h-2.5 overflow-hidden mt-2.5">
                                <div
                                    className="bg-gradient-to-r from-amber-400 via-orange-500 to-red-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: hypeWidth }}
                                />
                            </div>
                            <p className="text-xs text-zinc-400 mt-1.5">
                                Higher hype drives more weekly streams across your catalog.
                            </p>
                        </div>
                    </section>

                    {activeTourSummary && (
                        <ActiveTourCard
                            summary={activeTourSummary}
                            onOpen={() => {
                                dispatch({ type: 'SELECT_TOUR', payload: activeTourSummary.tour.id });
                                dispatch({ type: 'CHANGE_VIEW', payload: 'tourDetail' });
                            }}
                        />
                    )}
                </div>

                {/* Right Column: Active Charts, Label Submissions, Unreleased Songs */}
                <div className="lg:col-span-7 space-y-6">
                    {activeChartPositions.length > 0 && (
                        <section aria-label="Active Chart Positions" className="space-y-3">
                            <h2 className="text-base font-semibold text-white">
                                Charting Now
                                <span className="text-xs font-normal text-zinc-400 ml-2 tabular-nums">
                                    {activeChartPositions.length}
                                </span>
                            </h2>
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
                        </section>
                    )}

                    {showLabelSubmissions && (
                        <section aria-label="Submitted to Label" className="space-y-3">
                            <h2 className="text-base font-semibold text-white">
                                Submitted to Label
                                <span className="text-xs font-normal text-zinc-400 ml-2 tabular-nums">
                                    {labelSubmissions.length}
                                </span>
                            </h2>
                            <div className="bg-zinc-800/60 border border-zinc-700/60 rounded-2xl divide-y divide-zinc-700/50 overflow-hidden">
                                {labelSubmissions.map((sub) => (
                                    <SubmissionItem key={sub.id} submission={sub} />
                                ))}
                            </div>
                        </section>
                    )}

                    <section aria-label="Unreleased Songs" className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-semibold text-white">
                                Unreleased Songs
                                {hasUnreleased && (
                                    <span className="text-xs font-normal text-zinc-400 ml-2 tabular-nums">
                                        {unreleasedSongs.length}
                                    </span>
                                )}
                            </h2>
                            {hasUnreleased && (
                                <button
                                    onClick={() => dispatch({ type: 'CHANGE_VIEW', payload: 'releaseHub' })}
                                    className="flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-md px-1 py-1"
                                >
                                    <span>View All</span>
                                    <ChevronRightIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {hasUnreleased ? (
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
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default HomeTab;
