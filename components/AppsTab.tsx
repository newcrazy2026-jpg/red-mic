import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import ChevronRightIcon from './icons/ChevronRightIcon';
import AutoFitText from './AutoFitText';
import { GameView } from '../types';

type CategoryId = 'all' | 'music' | 'business' | 'career' | 'social';
type LayoutMode = 'grid' | 'list';

interface AppInfo {
    id: string;
    name: string;
    shortName?: string;
    description: string;
    keywords?: string;
    view: GameView;
    tileStyle?: React.CSSProperties;
    tileClass: string;
    icon: React.ReactNode;
    fullBleed?: boolean;
}

interface AppCategory {
    id: Exclude<CategoryId, 'all'>;
    title: string;
    filterLabel: string;
    apps: AppInfo[];
}

/* ---------- Real Brand Marks & Crisp Custom App Icons ---------- */

// Spotify official-style 3-arc sound wave mark
const SpotifyWave = (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.59 14.42a.62.62 0 0 1-.86.2c-2.35-1.44-5.31-1.76-8.8-.96a.62.62 0 1 1-.28-1.22c3.82-.87 7.1-.5 9.74 1.12.29.18.38.57.2.86Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.69-1.66-6.8-2.14-9.98-1.17a.78.78 0 1 1-.46-1.49c3.64-1.1 8.16-.57 11.25 1.33.37.22.48.7.26 1.07Zm.1-2.83C14.68 8.95 9.35 8.77 6.26 9.71a.94.94 0 1 1-.54-1.8c3.54-1.07 9.42-.87 13.13 1.34a.94.94 0 0 1-.94 1.62Z" />
    </svg>
);

// Spotify 3-arc standalone mark (no outer circle) for Spotify for Artists
const SpotifyArcsOnly = (
    <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current" aria-hidden="true">
        <path d="M19.05 9.15C15.15 6.84 8.72 6.63 5.02 7.75a1.15 1.15 0 1 1-.67-2.2c4.25-1.29 11.35-1.04 15.82 1.62a1.15 1.15 0 0 1-1.12 1.98Zm-.14 3.44a.95.95 0 0 1-1.31.32c-3.25-2-8.21-2.58-12.06-1.41a.95.95 0 0 1-.55-1.82c4.4-1.33 9.86-.68 13.6 1.62a.95.95 0 0 1 .32 1.29Zm-1.52 3.35a.76.76 0 0 1-1.05.25c-2.85-1.74-6.44-2.13-10.66-1.17a.76.76 0 1 1-.34-1.48c4.62-1.06 8.58-.6 11.8 1.36a.76.76 0 0 1 .25 1.04Z" />
    </svg>
);

// Accurate beamed eighth notes for Apple Music / iTunes
const BeamedNotesMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" aria-hidden="true">
        <path d="M18.2 4.08 9.65 5.8a1 1 0 0 0-.8.98v8.42a3.1 3.1 0 0 0-1.6-.44c-1.58 0-2.85 1.1-2.85 2.47s1.27 2.47 2.85 2.47c1.57 0 2.85-1.1 2.85-2.47V9.46l7.35-1.48v5.56a3.1 3.1 0 0 0-1.6-.44c-1.58 0-2.85 1.1-2.85 2.47s1.27 2.47 2.85 2.47c1.57 0 2.85-1.1 2.85-2.47V5.06a1 1 0 0 0-1.2-.98Z" />
    </svg>
);

// Classic Pitchfork bold serif P. monogram
const PitchforkMark = (
    <span
        className="font-black text-[26px] leading-none tracking-[-0.06em] select-none"
        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        aria-hidden="true"
    >
        P.
    </span>
);

// Official X double-diagonal geometric mark
const XBrandMark = (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
);

// YouTube rounded play triangle mark
const YouTubeMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" aria-hidden="true">
        <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
    </svg>
);

// YouTube Studio hexagonal shield mark
const YouTubeStudioMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
        <path
            fill="#FF0000"
            d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z"
        />
        <path
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.35"
            strokeOpacity="0.92"
            d="M12 5.4 17.7 8.65v6.7L12 18.6 6.3 15.35v-6.7L12 5.4Z"
        />
        <path fill="#FFFFFF" d="M10.2 9.2v5.6L15 12l-4.8-2.8Z" />
    </svg>
);

// OnlyFans geometric keyhole-O + F mark
const OnlyFansMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7" aria-hidden="true">
        <circle cx="8.6" cy="12" r="4.9" fill="none" stroke="#FFFFFF" strokeWidth="2.9" />
        <path
            fill="#FFFFFF"
            d="M13.5 7.4h6.4v2.6h-3.6v1.5h3.1v2.5h-3.1v3h-2.8V7.4Z"
        />
        <circle cx="8.6" cy="12" r="1.4" fill="#FFFFFF" />
    </svg>
);

// Ticketmaster iconic bold italic lowercase "t"
const TicketmasterMark = (
    <span
        className="font-extrabold italic text-[28px] leading-none pr-1 select-none"
        style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif' }}
        aria-hidden="true"
    >
        t
    </span>
);

// GRAMMYs classic gramophone silhouette (flared bell horn + curved arm + pedestal)
const GrammyMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" aria-hidden="true">
        <path d="M12.3 2.5c-.6-.15-1.1.3-1.05.9l.15 1.7-3.85 3.1a3.2 3.2 0 0 0-1.15 2.45v2.1h1.9V11c0-.5.22-.97.6-1.3l3.15-2.55 1.65 1.55c.4.38 1.05.42 1.5.1l2.8-1.95c.45-.3.56-.9.26-1.35-1.3-1.93-3.55-3.05-5.91-3Z" />
        <path d="M13.3 8.9 10.6 11.1v3.25H12V12l2.15-1.75L13.3 8.9Z" opacity="0.88" />
        <rect x="6.2" y="14.5" width="11.6" height="1.6" rx="0.5" />
        <path d="M7.2 16.9h9.6l1.1 3.6H6.1l1.1-3.6Z" />
        <rect x="5" y="20.4" width="14" height="1.5" rx="0.5" />
    </svg>
);

// Oscars Academy statuette silhouette
const OscarMark = (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" aria-hidden="true">
        <circle cx="12" cy="4.4" r="1.75" />
        <path d="M9.5 7.2c0-.5.4-.9.9-.9h3.2c.5 0 .9.4.9.9v3.6c0 .6-.4 1-.9 1.1l-.4 6h-2.4l-.4-6a1.1 1.1 0 0 1-.9-1.1V7.2Z" />
        <rect x="8.5" y="18.3" width="7" height="1.4" rx="0.4" />
        <rect x="7.4" y="20.1" width="9.2" height="1.6" rx="0.5" />
    </svg>
);

// Game app crisp bespoke marks
const StudioMicMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" fillOpacity="0.22" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
        <path d="M12 17.5V21" />
        <path d="M8.5 21h7" />
    </svg>
);

const ReleaseHubMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M12 15.5V4" />
        <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
        <path d="M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5" />
    </svg>
);

const LabelsMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M4 20h16" />
        <path d="M6 20V6l6-2.5L18 6v14" fill="currentColor" fillOpacity="0.16" />
        <path d="M10 9.5h4" />
        <path d="M10 13h4" />
        <path d="M10.5 20v-3.5h3V20" />
    </svg>
);

const PayolaMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M4 11.5v1a2 2 0 0 0 2 2h1.5l1.8 4.2a1 1 0 0 0 1.8-.8L9.8 14.5l8.4 2.8A1 1 0 0 0 19.5 16V8a1 1 0 0 0-1.3-.9L7.5 10H6a2 2 0 0 0-1.9 1.5Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M21 9.5a3.5 3.5 0 0 1 0 5" />
    </svg>
);

const GigsStageMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="m14.8 9.2 4.6-4.6" />
        <path d="m18 3 3 3" />
        <path d="M12.6 10.1a2.6 2.6 0 0 1 1.3 1.3l.9 2.2a2.4 2.4 0 0 1-.5 2.6l-3.8 3.8a3.2 3.2 0 0 1-4.5 0l-2-2a3.2 3.2 0 0 1 0-4.5l3.8-3.8a2.4 2.4 0 0 1 2.6-.5l2.2.9Z" fill="currentColor" fillOpacity="0.2" />
        <circle cx="8.8" cy="15.2" r="1.25" fill="currentColor" stroke="none" />
    </svg>
);

const MerchBagMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M5 8.5h14l-1.1 10.2A2 2 0 0 1 15.9 20.5H8.1a2 2 0 0 1-2-1.8L5 8.5Z" fill="currentColor" fillOpacity="0.18" />
        <path d="M8.8 8.5V7a3.2 3.2 0 0 1 6.4 0v1.5" />
        <circle cx="12" cy="14" r="2.2" />
    </svg>
);

const CatalogMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <line x1="12" y1="3" x2="12" y2="21" />
        <path d="M16.5 7.5c0-1.93-2.01-3.5-4.5-3.5S7.5 5.57 7.5 7.5 9.51 11 12 11s4.5 1.57 4.5 3.5S14.49 18 12 18s-4.5-1.57-4.5-3.5" />
    </svg>
);

const ChartsBarsMark = (
    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
        <rect x="4" y="13" width="3.8" height="7.5" rx="1.2" opacity="0.72" />
        <rect x="10.1" y="8.5" width="3.8" height="12" rx="1.2" opacity="0.9" />
        <rect x="16.2" y="3.5" width="3.8" height="17" rx="1.2" />
    </svg>
);

const ChartHistoryMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <path d="M3.5 19.5h17" opacity="0.5" />
        <path d="m4.5 15.5 4.8-4.8 3.6 3.2 6.6-7.4" />
        <path d="M15.5 6.5h4v4" />
    </svg>
);

const AchievementMedalMark = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
        <circle cx="12" cy="9" r="5.5" fill="currentColor" fillOpacity="0.2" />
        <path d="m12 6.3.8 1.7 1.9.2-1.4 1.3.4 1.8L12 10.4l-1.7.9.4-1.8-1.4-1.3 1.9-.2.8-1.7Z" fill="currentColor" stroke="none" />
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
                view: 'spotify',
                tileClass: 'bg-[#09090b] text-[#1DB954]',
                icon: SpotifyWave,
            },
            {
                id: 'appleMusic',
                name: 'Apple Music',
                description: 'Explore your catalog',
                keywords: 'streaming albums apple',
                view: 'appleMusic',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(155deg, #FA5C7C 0%, #FA233B 55%, #C91D42 100%)',
                },
                icon: BeamedNotesMark,
            },
            {
                id: 'itunes',
                name: 'iTunes',
                description: 'Climb the download charts',
                keywords: 'downloads sales buy apple',
                view: 'itunes',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #E84A96 0%, #9B4DFF 55%, #3B82F6 100%)',
                },
                icon: BeamedNotesMark,
            },
            {
                id: 'studio',
                name: 'Studio',
                description: 'Record your next track',
                keywords: 'record make song mic music',
                view: 'studio',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #EF4444 0%, #991B1B 100%)',
                },
                icon: StudioMicMark,
            },
            {
                id: 'releaseHub',
                name: 'Release Hub',
                description: 'Drop unreleased music',
                keywords: 'drop single album ep launch',
                view: 'releaseHub',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #6366F1 0%, #3730A3 100%)',
                },
                icon: ReleaseHubMark,
            },
            {
                id: 'pitchfork',
                name: 'Pitchfork',
                description: 'Read album reviews',
                keywords: 'review score critic press rating',
                view: 'pitchfork',
                tileClass: 'bg-[#08080a] text-white',
                icon: PitchforkMark,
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
                view: 'labels',
                tileClass: 'text-zinc-100',
                tileStyle: {
                    background: 'linear-gradient(145deg, #3F3F46 0%, #18181B 100%)',
                },
                icon: LabelsMark,
            },
            {
                id: 'tours',
                name: 'Ticketmaster',
                description: 'Plan and manage your tours',
                keywords: 'tour concert arena tickets live',
                view: 'tours',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #0D7DF5 0%, #0256B8 100%)',
                },
                icon: TicketmasterMark,
            },
            {
                id: 'promote',
                name: 'Payola',
                description: 'Run promo and radio pushes',
                keywords: 'promo ads marketing radio playlist',
                view: 'promote',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #F43F5E 0%, #9F1239 100%)',
                },
                icon: PayolaMark,
            },
            {
                id: 'gigs',
                name: 'Gigs',
                description: 'Book live local shows',
                keywords: 'live show perform booking',
                view: 'gigs',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #8B5CF6 0%, #5B21B6 100%)',
                },
                icon: GigsStageMark,
            },
            {
                id: 'merchStore',
                name: 'Merch Store',
                description: 'Sell vinyls, CDs, and apparel',
                keywords: 'vinyl cd shop store sales',
                view: 'merchStore',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #EC4899 0%, #9D174D 100%)',
                },
                icon: MerchBagMark,
            },
            {
                id: 'catalog',
                name: 'Catalog',
                description: 'Manage your songs and rights',
                keywords: 'assets money masters songs',
                view: 'catalog',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #10B981 0%, #047857 100%)',
                },
                icon: CatalogMark,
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
                view: 'spotifyForArtists',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #1DB954 0%, #0E6B31 100%)',
                },
                icon: SpotifyArcsOnly,
            },
            {
                id: 'spotifyChart',
                name: 'Spotify Charts',
                description: 'Weekly top songs and albums',
                keywords: 'global 50 rankings top',
                view: 'spotifyChart',
                tileClass: 'bg-[#0b1610] text-[#1ED760]',
                icon: ChartsBarsMark,
            },
            {
                id: 'grammys',
                name: 'GRAMMYs',
                description: 'View awards and nominations',
                keywords: 'awards trophy win nomination',
                view: 'grammys',
                tileClass: 'text-[#E5B842]',
                tileStyle: {
                    background: 'linear-gradient(145deg, #1D1708 0%, #090806 100%)',
                },
                icon: GrammyMark,
            },
            {
                id: 'oscars',
                name: 'Oscars',
                description: 'View film awards history',
                keywords: 'academy awards movie soundtrack',
                view: 'oscars',
                tileClass: 'text-[#F0CB69]',
                tileStyle: {
                    background: 'linear-gradient(145deg, #241D0C 0%, #090805 100%)',
                },
                icon: OscarMark,
            },
            {
                id: 'achievements',
                name: 'Achievements',
                description: 'Track career milestones',
                keywords: 'milestones badges records',
                view: 'achievements',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #D97706 0%, #92400E 100%)',
                },
                icon: AchievementMedalMark,
            },
            {
                id: 'chartHistory',
                name: 'Chart History',
                description: 'All-time peaks and chart runs',
                keywords: 'stats billboard peak records',
                view: 'chartHistory',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #0EA5E9 0%, #0369A1 100%)',
                },
                icon: ChartHistoryMark,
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
                view: 'x',
                tileClass: 'bg-[#050507] text-white',
                icon: XBrandMark,
            },
            {
                id: 'youtube',
                name: 'YouTube',
                description: 'Watch and share videos',
                keywords: 'video mv views channel',
                view: 'youtube',
                tileClass: 'bg-[#FF0000] text-white',
                icon: YouTubeMark,
            },
            {
                id: 'youtubeStudio',
                name: 'YT Studio',
                description: 'Track channel performance',
                keywords: 'youtube analytics subscribers revenue',
                view: 'youtubeStudio',
                tileClass: 'bg-[#121214] text-white',
                icon: YouTubeStudioMark,
            },
            {
                id: 'onlyfans',
                name: 'OnlyFans',
                description: 'Share exclusive content',
                keywords: 'exclusive subscribers fans',
                view: 'onlyfansSetup',
                tileClass: 'text-white',
                tileStyle: {
                    background: 'linear-gradient(145deg, #00B8F5 0%, #0082B8 100%)',
                },
                icon: OnlyFansMark,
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

const AppIconTile: React.FC<{ app: AppInfo; size?: 'sm' | 'md' | 'lg' }> = ({
    app,
    size = 'md',
}) => {
    const sizeClasses =
        size === 'sm'
            ? 'w-11 h-11 rounded-[12px]'
            : size === 'lg'
            ? 'w-14 h-14 rounded-[16px]'
            : 'w-12 h-12 rounded-[14px]';

    return (
        <div
            className={`${sizeClasses} ${app.tileClass} flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-inset ring-white/20 shadow-[0_8px_20px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)]`}
            style={app.tileStyle}
            aria-hidden="true"
        >
            {app.icon}
        </div>
    );
};

const AppsTab: React.FC = () => {
    const { dispatch, activeArtistData } = useGame();
    const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
    const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');
    const [query, setQuery] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);

    // Desktop shortcut: press "/" to search apps
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
            const target = e.target as HTMLElement | null;
            if (
                target &&
                (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
            ) {
                return;
            }
            e.preventDefault();
            searchRef.current?.focus();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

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

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && normalizedQuery) {
            const firstMatch = filteredCategories[0]?.apps[0];
            if (firstMatch) openApp(firstMatch);
        }
    };

    return (
        <div className="relative min-h-full -mb-24 pb-28 bg-[#050507] text-white overflow-x-clip">
            {/* Deep obsidian + dark crimson ambient refraction layer */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0"
                style={{
                    background:
                        'radial-gradient(ellipse 68% 44% at 12% 0%, rgba(220, 38, 38, 0.18), transparent 65%), radial-gradient(ellipse 52% 38% at 90% 14%, rgba(153, 27, 27, 0.14), transparent 65%), radial-gradient(ellipse 64% 36% at 50% 98%, rgba(127, 29, 29, 0.12), transparent 72%)',
                }}
            />

            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 pb-6 space-y-4 sm:space-y-5">
                {/* Compact Header */}
                <header className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center justify-between gap-3 min-w-0">
                            <div className="flex items-baseline gap-2.5 min-w-0">
                                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                    Apps
                                </h1>
                                <span className="text-xs font-medium text-red-400/90 tabular-nums">
                                    {normalizedQuery || activeCategory !== 'all'
                                        ? `${totalVisibleApps} shown`
                                        : `${allApps.length} apps`}
                                </span>
                            </div>

                            {/* Mobile Grid/List toggle beside title so all 5 filter tabs fit cleanly */}
                            <div
                                role="group"
                                aria-label="View layout"
                                className="flex sm:hidden items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.09] backdrop-blur-md flex-shrink-0"
                            >
                                <button
                                    type="button"
                                    onClick={() => setLayoutMode('grid')}
                                    aria-label="Grid view"
                                    aria-pressed={layoutMode === 'grid'}
                                    className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors ${
                                        layoutMode === 'grid'
                                            ? 'bg-white/[0.14] text-white'
                                            : 'text-zinc-400 hover:text-white'
                                    }`}
                                >
                                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                                        <rect x="1.5" y="1.5" width="5.2" height="5.2" rx="1.2" />
                                        <rect x="9.3" y="1.5" width="5.2" height="5.2" rx="1.2" />
                                        <rect x="1.5" y="9.3" width="5.2" height="5.2" rx="1.2" />
                                        <rect x="9.3" y="9.3" width="5.2" height="5.2" rx="1.2" />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setLayoutMode('list')}
                                    aria-label="List view"
                                    aria-pressed={layoutMode === 'list'}
                                    className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors ${
                                        layoutMode === 'list'
                                            ? 'bg-white/[0.14] text-white'
                                            : 'text-zinc-400 hover:text-white'
                                    }`}
                                >
                                    <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                                        <rect x="1.5" y="2.2" width="13" height="2.2" rx="1" />
                                        <rect x="1.5" y="6.9" width="13" height="2.2" rx="1" />
                                        <rect x="1.5" y="11.6" width="13" height="2.2" rx="1" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="relative w-full sm:w-64 flex-shrink-0">
                            <svg
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10"
                                aria-hidden="true"
                            >
                                <circle cx="9" cy="9" r="6" />
                                <path d="m14 14 3.5 3.5" strokeLinecap="round" />
                            </svg>
                            <input
                                ref={searchRef}
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                                placeholder="Search apps"
                                aria-label="Search apps"
                                className="w-full h-10 pl-9 pr-9 rounded-xl bg-white/[0.045] backdrop-blur-xl border border-white/[0.1] text-sm text-white placeholder:text-zinc-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/60 transition-colors [&::-webkit-search-cancel-button]:hidden"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => setQuery('')}
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.1] flex items-center justify-center transition-colors text-base leading-none"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter Tabs + Desktop Grid/List Layout Toggle */}
                    <div className="flex items-center justify-between gap-3">
                        <nav
                            aria-label="App categories"
                            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 min-w-0 flex-1"
                        >
                            {FILTER_TABS.map((tab) => {
                                const isActive = activeCategory === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveCategory(tab.id)}
                                        aria-pressed={isActive}
                                        className={`min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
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

                        <div
                            role="group"
                            aria-label="View layout"
                            className="hidden sm:flex items-center p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.09] backdrop-blur-md flex-shrink-0"
                        >
                            <button
                                type="button"
                                onClick={() => setLayoutMode('grid')}
                                aria-label="Grid view"
                                aria-pressed={layoutMode === 'grid'}
                                className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors ${
                                    layoutMode === 'grid'
                                        ? 'bg-white/[0.14] text-white'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                                    <rect x="1.5" y="1.5" width="5.2" height="5.2" rx="1.2" />
                                    <rect x="9.3" y="1.5" width="5.2" height="5.2" rx="1.2" />
                                    <rect x="1.5" y="9.3" width="5.2" height="5.2" rx="1.2" />
                                    <rect x="9.3" y="9.3" width="5.2" height="5.2" rx="1.2" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => setLayoutMode('list')}
                                aria-label="List view"
                                aria-pressed={layoutMode === 'list'}
                                className={`w-8 h-7 rounded-md flex items-center justify-center transition-colors ${
                                    layoutMode === 'list'
                                        ? 'bg-white/[0.14] text-white'
                                        : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                                    <rect x="1.5" y="2.2" width="13" height="2.2" rx="1" />
                                    <rect x="1.5" y="6.9" width="13" height="2.2" rx="1" />
                                    <rect x="1.5" y="11.6" width="13" height="2.2" rx="1" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Frosted Glass Quick Access Dock */}
                {showQuickAccess && (
                    <section
                        aria-label="Quick Access"
                        className="bg-white/[0.035] backdrop-blur-xl border border-white/[0.09] rounded-2xl px-3 sm:px-5 py-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]"
                    >
                        <div className="grid grid-cols-4 gap-2 sm:gap-4">
                            {quickAccessApps.map((app) => (
                                <button
                                    key={`quick-${app.id}`}
                                    type="button"
                                    onClick={() => openApp(app)}
                                    className="py-2 px-1.5 rounded-xl hover:bg-white/[0.06] active:scale-[0.97] flex flex-col items-center justify-center gap-2 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                >
                                    <div className="transition-transform duration-150 group-hover:scale-105">
                                        <AppIconTile app={app} size="lg" />
                                    </div>
                                    <AutoFitText
                                        as="span"
                                        minFontSize={10}
                                        align="center"
                                        className="text-xs font-medium text-zinc-100"
                                    >
                                        {app.shortName ?? app.name}
                                    </AutoFitText>
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {/* Grouped Category Cards (Grid Library or Detailed List) */}
                {filteredCategories.length > 0 ? (
                    <div
                        className={`grid gap-4 sm:gap-5 items-stretch ${
                            filteredCategories.length === 1
                                ? 'grid-cols-1 max-w-2xl'
                                : 'grid-cols-1 md:grid-cols-2'
                        }`}
                    >
                        {filteredCategories.map((category) => (
                            <section
                                key={category.id}
                                aria-label={category.title}
                                className="bg-white/[0.035] backdrop-blur-xl border border-white/[0.09] rounded-2xl overflow-hidden shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)] flex flex-col"
                            >
                                <div className="px-4 pt-3.5 pb-2.5 flex items-baseline justify-between border-b border-white/[0.06]">
                                    <h2 className="text-sm font-semibold text-zinc-100 tracking-wide">
                                        {category.title}
                                    </h2>
                                    <span className="text-xs text-zinc-500 tabular-nums">
                                        {category.apps.length}
                                    </span>
                                </div>

                                {layoutMode === 'grid' ? (
                                    <div className="p-3 sm:p-4 grid grid-cols-3 gap-x-2 gap-y-4">
                                        {category.apps.map((app) => {
                                            const meta = metaByAppId[app.id];
                                            return (
                                                <button
                                                    key={app.id}
                                                    type="button"
                                                    onClick={() => openApp(app)}
                                                    className="py-2 px-1 rounded-xl hover:bg-white/[0.06] active:scale-[0.96] flex flex-col items-center justify-start gap-2 text-center transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                                >
                                                    <div className="transition-transform duration-150 group-hover:scale-105">
                                                        <AppIconTile app={app} size="lg" />
                                                    </div>
                                                    <div className="w-full min-w-0 space-y-0.5">
                                                        <AutoFitText
                                                            as="span"
                                                            minFontSize={10}
                                                            align="center"
                                                            className="text-xs font-medium text-zinc-100"
                                                        >
                                                            {app.shortName ?? app.name}
                                                        </AutoFitText>
                                                        {meta && (
                                                            <p className="text-[10px] font-medium text-red-400 tabular-nums truncate">
                                                                {meta}
                                                            </p>
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="divide-y divide-white/[0.06]">
                                        {category.apps.map((app) => {
                                            const meta = metaByAppId[app.id];
                                            return (
                                                <button
                                                    key={app.id}
                                                    type="button"
                                                    onClick={() => openApp(app)}
                                                    className="w-full min-h-[62px] px-3.5 sm:px-4 py-2.5 flex items-center gap-3.5 text-left hover:bg-white/[0.055] active:bg-white/[0.085] transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500"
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
                                )}
                            </section>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/[0.035] backdrop-blur-xl border border-white/[0.09] rounded-2xl px-6 py-12 text-center space-y-3 shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)]">
                        <p className="text-sm font-semibold text-white">
                            No apps match “{query.trim()}”
                        </p>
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
