

import React from 'react';
import { useGame } from '../context/GameContext';
import type { Tab } from '../types';
import HomeIcon from './icons/HomeIcon';
import AppsIcon from './icons/AppsIcon';
import ChartBarIcon from './icons/ChartBarIcon';
import CogIcon from './icons/CogIcon';
import BriefcaseIcon from './icons/BriefcaseIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';

const NavItem: React.FC<{
    label: Tab;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-0.5 transition-colors duration-200 ${isActive ? 'text-red-500' : 'text-zinc-400 hover:text-white'}`}
        >
            {icon}
            <span className="text-[10px] sm:text-xs font-medium mt-1 whitespace-nowrap">{label}</span>
        </button>
    );
};

const BottomNav: React.FC = () => {
    const { gameState, dispatch } = useGame();
    const { activeTab } = gameState;

    const handleTabChange = (tab: Tab) => {
        dispatch({ type: 'CHANGE_TAB', payload: tab });
        dispatch({ type: 'CHANGE_VIEW', payload: 'game' });
    };

    const handleProgressWeek = () => {
        dispatch({ type: 'PROGRESS_WEEK' });
    };

    return (
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-zinc-800/95 backdrop-blur-md border-t border-zinc-700 flex items-center gap-1 sm:gap-2 px-1.5 sm:px-4 z-30">
            <div className="flex flex-1 min-w-0 items-center justify-around">
                <NavItem
                    label="Home"
                    icon={<HomeIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                    isActive={activeTab === 'Home'}
                    onClick={() => handleTabChange('Home')}
                />
                <NavItem
                    label="Apps"
                    icon={<AppsIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                    isActive={activeTab === 'Apps'}
                    onClick={() => handleTabChange('Apps')}
                />
                <NavItem
                    label="Charts"
                    icon={<ChartBarIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                    isActive={activeTab === 'Charts'}
                    onClick={() => handleTabChange('Charts')}
                />
                <NavItem
                    label="Business"
                    icon={<BriefcaseIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                    isActive={activeTab === 'Business'}
                    onClick={() => handleTabChange('Business')}
                />
                <NavItem
                    label="Misc"
                    icon={<CogIcon className="h-5 w-5 sm:h-6 sm:w-6" />}
                    isActive={activeTab === 'Misc'}
                    onClick={() => handleTabChange('Misc')}
                />
            </div>

            <div className="w-px h-10 bg-zinc-700/80 flex-shrink-0 mx-0.5 sm:mx-2" aria-hidden="true" />

            <button
                type="button"
                onClick={handleProgressWeek}
                aria-label="Next Week"
                className="flex-shrink-0 h-14 sm:h-12 px-3 sm:px-5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-800"
            >
                <span className="text-[11px] sm:text-sm leading-[1.15] text-center sm:whitespace-nowrap">
                    <span className="block sm:inline">Next</span>{' '}
                    <span className="block sm:inline">Week</span>
                </span>
                <ChevronRightIcon className="hidden sm:block w-4 h-4 flex-shrink-0" />
            </button>
        </nav>
    );
};

export default BottomNav;
