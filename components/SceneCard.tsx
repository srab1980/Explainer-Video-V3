import React from 'react';
import { Scene } from '../types';
import { PencilSimple, ArrowsDownUp } from '@phosphor-icons/react';
import { cn } from '../lib/utils';
import { useProjectStore } from '../hooks/useProjectStore';

interface SceneCardProps {
    scene: Scene;
    isActive: boolean;
    onSelect: () => void;
}

const SceneCard: React.FC<SceneCardProps> = ({ scene, isActive, onSelect }) => {
    const openEditor = useProjectStore(state => state.actions.openEditor);

    return (
        <div
            onClick={onSelect}
            className={cn(
                'group p-3 border rounded-lg cursor-pointer transition-all duration-200 bg-card relative',
                isActive ? 'border-primary shadow-md bg-muted' : 'border-border hover:border-gray-300 hover:shadow-sm',
            )}
        >
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0 flex items-center gap-2">
                     <ArrowsDownUp size={16} className="text-gray-400 cursor-grab group-hover:opacity-100 opacity-0 transition-opacity" />
                    <span className="font-bold text-sm text-primary bg-primary/10 rounded-full w-6 h-6 flex items-center justify-center">
                        {scene.order + 1}
                    </span>
                </div>
                <div className="flex-grow">
                    <p className="text-sm line-clamp-2 text-foreground">{scene.text}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                        {scene.keywords.slice(0, 3).map(keyword => (
                            <span key={keyword} className="px-2 py-0.5 text-xs bg-secondary text-secondary-foreground rounded-full">
                                {keyword}
                            </span>
                        ))}
                    </div>
                </div>
                 <button
                    onClick={(e) => {
                        e.stopPropagation();
                        openEditor();
                    }}
                    className="p-1 rounded-full hover:bg-gray-200 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Edit scene"
                >
                    <PencilSimple size={18} />
                </button>
            </div>
        </div>
    );
};

export default SceneCard;
