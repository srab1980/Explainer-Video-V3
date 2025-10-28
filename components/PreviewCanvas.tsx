
import React from 'react';
import { useProjectStore } from '../hooks/useProjectStore';
import IllustrationCanvas from './IllustrationCanvas';
import { Scene } from '../types';

const PreviewCanvas: React.FC = () => {
    const activeSceneId = useProjectStore(state => state.activeSceneId);
    const scenes = useProjectStore(state => state.project.scenes);
    const activeScene = scenes.find(s => s.id === activeSceneId);

    if (!activeScene) {
        return (
            <div className="aspect-video w-full max-w-4xl bg-gray-100 rounded-lg flex items-center justify-center text-muted-foreground">
                <p>Select a scene to preview</p>
            </div>
        );
    }

    return (
        <div className="aspect-video w-full max-w-4xl bg-gray-100 rounded-lg shadow-inner overflow-hidden relative">
            <IllustrationCanvas key={activeScene.id} scene={activeScene} />
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/50 text-white text-center">
                <p className="text-lg">{activeScene.text}</p>
            </div>
        </div>
    );
};

export default PreviewCanvas;