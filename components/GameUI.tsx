

import React from 'react';
import { useGame } from '../context/GameContext';
import HomeTab from './HomeTab';
import AppsTab from './AppsTab';
import ChartsTab from './ChartsTab';
import MiscTab from './MiscTab';
import BusinessTab from './BusinessTab';
import BottomNav from './BottomNav';

const GameUI: React.FC = () => {
    const { gameState } = useGame();
    const { activeTab } = gameState;

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'Home':
                return <HomeTab />;
            case 'Apps':
                return <AppsTab />;
            case 'Charts':
                return <ChartsTab />;
            case 'Business':
                return <BusinessTab />;
            case 'Misc':
                return <MiscTab />;
            default:
                return <HomeTab />;
        }
    };

    return (
        <div className="h-screen w-full flex flex-col bg-zinc-900 text-white">
            <main className="flex-grow overflow-y-auto pb-24">
                {renderActiveTab()}
            </main>
            <BottomNav />
        </div>
    );
};

export default GameUI;
