import React, { useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { useProjectStore } from '../hooks/useProjectStore';
import SceneCard from './SceneCard';
import { cn } from '../lib/utils';

const SceneTimeline: React.FC = () => {
    const { scenes, activeSceneId } = useProjectStore(state => ({
        scenes: state.project.scenes,
        activeSceneId: state.activeSceneId,
    }));
    const { setActiveScene, reorderScenes } = useProjectStore(state => state.actions);
    
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [overIndex, setOverIndex] = useState<number | null>(null);

    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };
    
    const handleDragEnter = (index: number) => {
        if (index !== draggedIndex) {
            setOverIndex(index);
        }
    };

    const handleDragLeave = () => {
        setOverIndex(null);
    };

    const handleDrop = (e: React.DragEvent, dropIndex: number) => {
        e.preventDefault();
        if (draggedIndex !== null && draggedIndex !== dropIndex) {
            reorderScenes(draggedIndex, dropIndex);
        }
        setDraggedIndex(null);
        setOverIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setOverIndex(null);
    };

    if (scenes.length === 0) {
        return (
            <div className="flex-grow flex items-center justify-center text-center text-muted-foreground">
                <p>No scenes yet. <br /> Generate scenes from your script to get started.</p>
            </div>
        );
    }
    
    return (
        <div className="flex-grow overflow-y-auto pr-2 -mr-2">
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-muted-foreground">{scenes.length} Scenes</span>
            </div>
            <ul className="space-y-3">
                {scenes.map((scene, index) => (
                    <li
                        key={scene.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={handleDragOver}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, index)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                            'transition-opacity relative',
                            draggedIndex === index && 'opacity-50'
                        )}
                    >
                        {overIndex === index && (
                             <div className="absolute top-0 left-0 right-0 h-1 bg-primary rounded-full -mt-2" />
                        )}
                        <SceneCard
                            scene={scene}
                            isActive={scene.id === activeSceneId}
                            onSelect={() => setActiveScene(scene.id)}
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default SceneTimeline;