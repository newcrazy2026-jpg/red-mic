import React, { useMemo, useState } from 'react';
import { useGame } from '../context/GameContext';
import YouTubeIcon from './icons/YouTubeIcon';
import XIcon from './icons/XIcon';
import MicrophoneIcon from './icons/MicrophoneIcon';
import BuildingOfficeIcon from './icons/BuildingOfficeIcon';
import ShoppingBagIcon from './icons/ShoppingBagIcon';
import MegaphoneIcon from './icons/MegaphoneIcon';
import ITunesIcon from './icons/ITunesIcon';
import ChartBarIcon from './icons/ChartBarIcon';
import ArrowUpOnBoxIcon from './icons/ArrowUpOnBoxIcon';
import AppleMusicIcon from './icons/AppleMusicIcon';
import OscarAwardIcon from './icons/OscarAwardIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import AutoFitText from './AutoFitText';
import { GameView } from '../types';

type CategoryId = 'all' | 'music' | 'social' | 'business' | 'career';

interface AppInfo {
    id: string;
    name: string;
    shortName?: string;
    description: string;
    keywords?: string;
    icon: React.ReactNode;
    view: GameView;
    tileClass: string;
    fullBleed?: boolean;
}

interface AppCategory {
    id: Exclude<CategoryId, 'all'>;
    title: string;
    filterLabel: string;
    apps: AppInfo[];
}

const SPOTIFY_MARK = (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
        <path d="M17.9 10.9C14.7 9 9.35 8.8 6.3 9.75c-.5.15-1-.15-1.15-.6-.15-.5.15-1 .6-1.15 3.55-1.05 9.4-.85 13.1 1.35.45.25.6.85.35 1.3-.25.35-.85.5-1.3.25zm-.1 2.8c-.25.35-.7.5-1.05.25-2.7-1.65-6.8-2.15-9.95-1.15-.4.1-.85-.1-.95-.5-.1-.4.1-.85.5-.95 3.65-1.1 8.15-.55 11.25 1.35.3.15.45.65.2 1zm-1.2 2.75c-.2.3-.55.4-.85.2-2.35-1.45-5.3-1.75-8.8-.95-.35.1-.65-.15-.75-.45-.1-.35.15-.65.45-.75 3.8-.85 7.1-.5 9.7 1.1.35.15.4.55.25.85z" />
    </svg>
);

const DOLLAR_MARK = (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
        aria-hidden="true"
    >
        <line x1="12" y1="3" x2="12" y2="21" />
        <path d="M16.5 7.5c0-1.93-2.01-3.5-4.5-3.5S7.5 5.57 7.5 7.5 9.51 11 12 11s4.5 1.57 4.5 3.5S14.49 18 12 18s-4.5-1.57-4.5-3.5" />
    </svg>
);

const PITCHFORK_MARK = (
    <span className="font-serif font-black text-xl leading-none tracking-tighter select-none" aria-hidden="true">
        P.
    </span>
);

const TICKET_MARK = (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
        aria-hidden="true"
    >
        <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4V9Z" />
        <path d="M13 7v10" strokeDasharray="2 2.5" />
    </svg>
);

const TROPHY_MARK = (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
        aria-hidden="true"
    >
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M6 4h12v5a6 6 0 0 1-12 0V4Z" />
        <path d="M12 15v4" />
        <path d="M8 21h8" />
        <path d="M9.5 19h5" />
    </svg>
);

const ACHIEVEMENT_MARK = (
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
        aria-hidden="true"
    >
        <circle cx="12" cy="9" r="5.5" />
        <path d="M8.5 13.8 7 21l5-2.5L17 21l-1.5-7.2" />
    </svg>
);

const appCategories: AppCategory[] = [
    {
        id: 'music',
        title: 'Music & Audio',
        filterLabel: 'Music',
        apps: [
            {
                id: 'spotify',
                name: 'Spotify',
                description: 'Stream your music',
                keywords: 'streaming songs albums playlists',
                icon: SPOTIFY_MARK,
                view: 'spotify',
                tileClass: 'bg-[#1DB954] text-white',
            },
            {
                id: 'appleMusic',
                name: 'Apple Music',
                description: 'Explore your catalog',
                keywords: 'streaming albums apple',
                icon: <AppleMusicIcon className="w-full h-full" />,
                view: 'appleMusic',
                tileClass: 'bg-zinc-900',
                fullBleed: true,
            },
            {
                id: 'studio',
                name: 'Studio',
                description: 'Record your next track',
                keywords: 'record make song mic music',
                icon: <MicrophoneIcon className="w-6 h-6 text-white" />,
                view: 'studio',
                tileClass: 'bg-red-600',
            },
            {
                id: 'releaseHub',
                name: 'Release Hub',
                description: 'Drop unreleased music',
                keywords: 'drop single album ep launch',
                icon: <ArrowUpOnBoxIcon className="w-6 h-6 text-white" />,
                view: 'releaseHub',
                tileClass: 'bg-indigo-600',
            },
            {
                id: 'itunes',
                name: 'iTunes',
                description: 'Climb the download charts',
                keywords: 'downloads sales buy apple',
                icon: <ITunesIcon className="w-8 h-8" />,
                view: 'itunes',
                tileClass: 'bg-zinc-900 ring-1 ring-white/10',
            },
            {
                id: 'pitchfork',
                name: 'Pitchfork',
                description: 'Read album reviews',
                keywords: 'review score critic press rating',
                icon: PITCHFORK_MARK,
                view: 'pitchfork',
                tileClass: 'bg-zinc-950 text-white ring-1 ring-white/15',
            },
        ],
    },
    {
        id: 'business',
        title: 'Business & Promo',
        filterLabel: 'Business',
        apps: [
            {
                id: 'labels',
                name: 'Labels',
                description: 'Sign or manage record deals',
                keywords: 'contract deal record signing',
                icon: <BuildingOfficeIcon className="w-6 h-6 text-white" />,
                view: 'labels',
                tileClass: 'bg-zinc-700',
            },
            {
                id: 'tours',
                name: 'Ticketmaster',
                description: 'Plan and manage your tours',
                keywords: 'tour concert arena tickets live',
                icon: TICKET_MARK,
                view: 'tours',
                tileClass: 'bg-[#026cdf] text-white',
            },
            {
                id: 'promote',
                name: 'Payola',
                description: 'Run promo and radio pushes',
                keywords: 'promo ads marketing radio playlist',
                icon: <MegaphoneIcon className="w-6 h-6 text-white" />,
                view: 'promote',
                tileClass: 'bg-rose-600',
            },
            {
                id: 'gigs',
                name: 'Gigs',
                description: 'Book live local shows',
                keywords: 'live show perform booking',
                icon: <MicrophoneIcon className="w-6 h-6 text-white" />,
                view: 'gigs',
                tileClass: 'bg-violet-600',
            },
            {
                id: 'merchStore',
                name: 'Merch Store',
                description: 'Sell vinyls, CDs, and apparel',
                keywords: 'vinyl cd shop store sales',
                icon: <ShoppingBagIcon className="w-6 h-6 text-white" />,
                view: 'merchStore',
                tileClass: 'bg-pink-600',
            },
            {
                id: 'catalog',
                name: 'Catalog',
                description: 'Manage your songs and rights',
                keywords: 'assets money masters songs',
                icon: DOLLAR_MARK,
                view: 'catalog',
                tileClass: 'bg-emerald-600 text-white',
            },
        ],
    },
    {
        id: 'career',
        title: 'Charts & Career',
        filterLabel: 'Career',
        apps: [
            {
                id: 'spotifyForArtists',
                name: 'Spotify for Artists',
                shortName: 'S for A',
                description: 'Manage your artist profile',
                keywords: 's for a sfa stats listeners followers analytics',
                icon: SPOTIFY_MARK,
                view: 'spotifyForArtists',
                tileClass: 'bg-zinc-950 text-[#1DB954] ring-1 ring-emerald-500/40',
            },
            {
                id: 'spotifyChart',
                name: 'Spotify Charts',
                description: 'Weekly top songs and albums',
                keywords: 'global 50 rankings top',
                icon: <ChartBarIcon className="w-6 h-6 text-white" />,
                view: 'spotifyChart',
                tileClass: 'bg-[#1DB954]',
            },
            {
                id: 'grammys',
                name: 'GRAMMYs',
                description: 'View awards and nominations',
                keywords: 'awards trophy win nomination',
                icon: TROPHY_MARK,
                view: 'grammys',
                tileClass: 'bg-amber-500 text-white',
            },
            {
                id: 'oscars',
                name: 'Oscars',
                description: 'View film awards history',
                keywords: 'academy awards movie soundtrack',
                icon: <OscarAwardIcon className="w-6 h-6 text-white" />,
                view: 'oscars',
                tileClass: 'bg-[#b5943c]',
            },
            {
                id: 'achievements',
                name: 'Achievements',
                description: 'Track career milestones',
                keywords: 'milestones badges records',
                icon: ACHIEVEMENT_MARK,
                view: 'achievements',
                tileClass: 'bg-yellow-600 text-white',
            },
            {
                id: 'chartHistory',
                name: 'Chart History',
                description: 'All-time peaks and chart runs',
                keywords: 'stats billboard peak records',
                icon: <ChartBarIcon className="w-6 h-6 text-white" />,
                view: 'chartHistory',
                tileClass: 'bg-sky-600',
            },
        ],
    },
    {
        id: 'social',
        title: 'Social & Video',
        filterLabel: 'Social',
        apps: [
            {
                id: 'x',
                name: 'X',
                description: 'Connect with fans worldwide',
                keywords: 'twitter social feed posts trends',
                icon: <XIcon className="w-5 h-5 text-white" />,
                view: 'x',
                tileClass: 'bg-zinc-950 ring-1 ring-white/15',
            },
            {
                id: 'youtube',
                name: 'YouTube',
                description: 'Watch and share videos',
                keywords: 'video mv views channel',
                icon: <YouTubeIcon className="w-6 h-6 text-white" />,
                view: 'youtube',
                tileClass: 'bg-[#FF0000]',
            },
            {
                id: 'youtubeStudio',
                name: 'YT Studio',
                description: 'Track channel performance',
                keywords: 'youtube analytics subscribers revenue',
                icon: <YouTubeIcon className="w-6 h-6 text-red-500" />,
                view: 'youtubeStudio',
                tileClass: 'bg-zinc-900 ring-1 ring-white/10',
            },
            {
                id: 'onlyfans',
                name: 'OnlyFans',
                description: 'Share exclusive content',
                keywords: 'exclusive subscribers fans',
                icon: <span className="font-bold text-base tracking-tight text-white">OF</span>,
                view: 'onlyfansSetup',
                tileClass: 'bg-[#00AFF0]',
            },
        ],
    },
];

const QUICK_ACCESS_IDS = ['spotify', 'spotifyForArtists', 'catalog', 'x'];
const allApps = appCategories.flatMap((cat) => cat.apps);
const quickAccessApps = QUICK_ACCESS_IDS.map((id) => allApps.find((app) => app.id === id)).filter(
    (app): app is AppInfo => Boolean(app)
);

const FILTER_TABS: { id: CategoryId; label: string }[] = [
    { id: 'all', label: 'All' },
    ...appCategories.map((cat) => ({ id: cat.id, label: cat.filterLabel })),
];

const AppIconTile: React.FC<{ app: AppInfo; size?: 'sm' | 'md' }> = ({ app, size = 'md' }) => {
    const sizeClasses = size === 'sm' ? 'w-11 h-11 rounded-xl' : 'w-12 h-12 rounded-2xl';
    const paddingClass = app.fullBleed ? 'p-0' : 'p-2';

    return (
        <div
            className={`${sizeClasses} ${paddingClass} ${app.tileClass} flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-inset ring-white/15 shadow-[0_6px_16px_rgba(0,0,0,0.5)]`}
            aria-hidden="true"
        >
            {app.icon}
        </div>
    );
};

const AppsTab: React.FC = () => {
    const { dispatch, activeArtistData } = useGame();
    const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
    const [query, setQuery] = useState('');

    const openApp = (app: AppInfo) => {
        if (app.view === 'onlyfansSetup' && activeArtistData?.onlyfans) {
            dispatch({ type: 'CHANGE_VIEW', payload: 'onlyfans' });
        } else {
            dispatch({ type: 'CHANGE_VIEW', payload: app.view });
        }
    };

    const metaByAppId = useMemo<Record<string, string>>(() => {
        const meta: Record<string, string> = {};
        if (!activeArtistData) return meta;

        const safeSongs = Array.isArray(activeArtistData.songs) ? activeArtistData.songs : [];
        const unreleasedCount = safeSongs.filter((s) => !s.isReleased && !s.releaseId).length;
        if (unreleasedCount > 0) {
            meta.releaseHub = `${unreleasedCount} ready`;
        }

        const safeTours = Array.isArray(activeArtistData.tours) ? activeArtistData.tours : [];
        if (safeTours.some((t) => t.status === 'active')) {
            meta.tours = 'Active';
        }

        const releasedCount = safeSongs.filter((s) => s.isReleased && !s.isTakenDown).length;
        if (releasedCount > 0) {
            meta.catalog = `${releasedCount} tracks`;
        }

        return meta;
    }, [activeArtistData]);

    const normalizedQuery = query.trim().toLowerCase();

    const filteredCategories = useMemo(() => {
        return appCategories
            .filter((cat) => activeCategory === 'all' || cat.id === activeCategory)
            .map((cat) => {
                if (!normalizedQuery) return cat;
                const matchesCatTitle = cat.title.toLowerCase().includes(normalizedQuery);
                const apps = cat.apps.filter((app) => {
                    if (matchesCatTitle) return true;
                    const haystack = `${app.name} ${app.shortName ?? ''} ${app.description} ${app.keywords ?? ''}`.toLowerCase();
                    return haystack.includes(normalizedQuery);
                });
                return { ...cat, apps };
            })
            .filter((cat) => cat.apps.length > 0);
    }, [activeCategory, normalizedQuery]);

    const showQuickAccess = activeCategory === 'all' && !normalizedQuery;
    const totalVisibleApps = filteredCategories.reduce((sum, cat) => sum + cat.apps.length, 0);

    return (
        <div className="relative min-h-full -mb-24 pb-28 bg-[#050507] text-white overflow-x-clip">
            {/* Subtle dark crimson ambient depth behind frosted glass surfaces */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0"
                style={{
                    background:
                        'radial-gradient(ellipse 68% 44% at 14% 0%, rgba(220, 38, 38, 0.17), transparent 65%), radial-gradient(ellipse 52% 38% at 88% 18%, rgba(153, 27, 27, 0.13), transparent 65%), radial-gradient(ellipse 60% 34% at 50% 96%, rgba(127, 29, 29, 0.12), transparent 70%)',
                }}
            />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-6 space-y-6">
                {/* Header & Search */}
                <header className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="min-w-0">
                            <div className="flex items-baseline gap-2.5">
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                    Apps
                                </h1>
                                <span className="text-xs font-medium text-red-400/90 tabular-nums">
                                    {normalizedQuery || activeCategory !== 'all'
                                        ? `${totalVisibleApps} shown`
                                        : `${allApps.length} total`}
                                </span>
                            </div>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                                Launch music, social, promo, and chart tools.
                            </p>
                        </div>

                        <div className="relative w-full sm:w-64 flex-shrink-0">
                            <svg
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                            >
                                <circle cx="9" cy="9" r="6" />
                                <path d="m14 14 3.5 3.5" strokeLinecap="round" />
                            </svg>
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search apps"
                                aria-label="Search apps"
                                className="w-full h-10 pl-9 pr-9 rounded-xl bg-white/[0.045] backdrop-blur-xl border border-white/[0.1] text-sm text-white placeholder:text-zinc-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 transition-colors"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.1] flex items-center justify-center transition-colors text-base leading-none"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Category Filter Bar */}
                    <nav
                        aria-label="App categories"
                        className="flex items-center gap-1.5 overflow-x-auto pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0"
                    >
                        {FILTER_TABS.map((tab) => {
                            const isActive = activeCategory === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveCategory(tab.id)}
                                    aria-pressed={isActive}
                                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                                        isActive
                                            ? 'bg-red-600/90 text-white border border-red-400/35 shadow-[0_4px_18px_rgba(220,38,38,0.32)]'
                                            : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white border border-white/[0.09]'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </header>

                {/* Quick Access Launcher Row */}
                {showQuickAccess && (
                    <section aria-label="Quick Access" className="space-y-2.5">
                        <h2 className="text-sm font-semibold text-zinc-200 tracking-wide">Quick Access</h2>
                        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
                            {quickAccessApps.map((app) => (
                                <button
                                    key={`quick-${app.id}`}
                                    type="button"
                                    onClick={() => openApp(app)}
                                    className="min-h-[96px] sm:min-h-[108px] bg-white/[0.04] hover:bg-white/[0.075] active:scale-[0.98] backdrop-blur-xl border border-white/[0.09] hover:border-red-500/40 rounded-2xl p-3 flex flex-col items-center justify-center gap-2 shadow-[0_12px_28px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    <div className="transition-transform duration-150 group-hover:scale-105">
                                        <AppIconTile app={app} size="md" />
                                    </div>
                                    <AutoFitText
                                        as="span"
                                        minFontSize={10}
                                        align="center"
                                        className="text-xs font-semibold text-zinc-100"
                                    >
                                        {app.shortName ?? app.name}
                                    </AutoFitText>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Grouped Category Grid */}
                {filteredCategories.length > 0 ? (
                    <div
                        className={`grid gap-5 sm:gap-6 items-start ${
                            filteredCategories.length === 1 ? 'grid-cols-1 max-w-2xl' : 'grid-cols-1 md:grid-cols-2'
                        }`}
                    >
                        {filteredCategories.map((category) => (
                            <section
                                key={category.id}
                                aria-label={category.title}
                                className="space-y-2.5"
                            >
                                <div className="flex items-baseline justify-between px-0.5">
                                    <h2 className="text-sm font-semibold text-zinc-200 tracking-wide">
                                        {category.title}
                                    </h2>
                                    <span className="text-xs text-zinc-500 tabular-nums">
                                        {category.apps.length}
                                    </span>
                                </div>
                                <div className="bg-white/[0.035] backdrop-blur-xl border border-white/[0.09] rounded-2xl divide-y divide-white/[0.06] overflow-hidden shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)]">
                                    {category.apps.map((app) => {
                                        const meta = metaByAppId[app.id];
                                        return (
                                            <button
                                                key={app.id}
                                                type="button"
                                                onClick={() => openApp(app)}
                                                className="w-full min-h-[64px] px-3.5 sm:px-4 py-3 flex items-center gap-3.5 text-left hover:bg-white/[0.055] active:bg-white/[0.085] transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
                                            >
                                                <AppIconTile app={app} size="sm" />
                                                <div className="flex-grow min-w-0">
                                                    <div className="flex items-baseline gap-2 min-w-0">
                                                        <AutoFitText
                                                            as="span"
                                                            minFontSize={11}
                                                            className="text-sm font-semibold text-white w-auto"
                                                        >
                                                            {app.name}
                                                        </AutoFitText>
                                                        {meta && (
                                                            <span className="text-[11px] font-medium text-red-400 tabular-nums whitespace-nowrap flex-shrink-0">
                                                                {meta}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-zinc-400 truncate mt-0.5">
                                                        {app.description}
                                                    </p>
                                                </div>
                                                <ChevronRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-red-400 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/[0.035] backdrop-blur-xl border border-white/[0.09] rounded-2xl px-6 py-12 text-center space-y-3 shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)]">
                        <p className="text-sm font-semibold text-white">No apps match “{query.trim()}”</p>
                        <p className="text-xs text-zinc-400">
                            Try another keyword or clear your filter.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setQuery('');
                                setActiveCategory('all');
                            }}
                            className="px-4 py-2 rounded-lg bg-red-600/90 hover:bg-red-600 border border-red-400/30 text-xs font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                            Reset filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AppsTab;
