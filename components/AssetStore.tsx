
import React, { useState } from 'react';
import { X } from '@phosphor-icons/react';
import { ICON_DATA, ICON_LIBRARY } from '../constants';

interface AssetStoreProps {
    onClose: () => void;
    onSelect: (iconName: string) => void;
}

const AssetStore: React.FC<AssetStoreProps> = ({ onClose, onSelect }) => {
    const [search, setSearch] = useState('');

    const filteredIcons = Object.keys(ICON_DATA).filter(name => {
        if (!search.trim()) return true;
        
        const searchTerms = search.toLowerCase().split(' ').filter(Boolean);
        const iconInfo = ICON_DATA[name];

        const searchableText = [
            name.toLowerCase(),
            ...iconInfo.keywords.map(k => k.toLowerCase())
        ].join(' ');

        return searchTerms.every(term => searchableText.includes(term));
    });

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-card rounded-lg shadow-2xl w-full max-w-2xl h-[70vh] flex flex-col">
                <header className="p-4 border-b border-border flex justify-between items-center">
                    <h2 className="text-xl font-bold">Choose an Illustration</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20} /></button>
                </header>
                <div className="p-4 border-b">
                    <input
                        type="text"
                        placeholder="Search icons (e.g., 'love', 'money', 'idea')..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full p-2 border rounded-md"
                    />
                </div>
                <div className="flex-grow p-4 overflow-y-auto">
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
                        {filteredIcons.map(iconName => {
                            const IconComponent = ICON_LIBRARY[iconName];
                            return (
                                <button
                                    key={iconName}
                                    onClick={() => onSelect(iconName)}
                                    className="flex flex-col items-center justify-center gap-2 p-2 border rounded-md hover:bg-muted hover:border-primary group"
                                >
                                    <IconComponent size={32} className="text-gray-700 group-hover:text-primary" />
                                    <span className="text-xs text-center truncate w-full">{iconName}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AssetStore;
