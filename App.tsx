
import React from 'react';
import { Sparkle, FilmSlate, TextT } from '@phosphor-icons/react';

import ScriptInput from './components/ScriptInput';
import SceneTimeline from './components/SceneTimeline';
import PreviewCanvas from './components/PreviewCanvas';
import SceneEditor from './components/SceneEditor';
import AutoSaveIndicator from './components/AutoSaveIndicator';
import { useProjectStore } from './hooks/useProjectStore';

const App: React.FC = () => {
    const isEditorOpen = useProjectStore(state => state.isEditorOpen);
    const activeSceneId = useProjectStore(state => state.activeSceneId);

    return (
        <div className="bg-background min-h-screen font-sans text-foreground flex flex-col">
            <header className="flex items-center justify-between p-4 border-b border-border bg-card shadow-sm sticky top-0 z-20">
                <div className="flex items-center gap-3">
                    <FilmSlate size={32} weight="bold" className="text-primary" />
                    <h1 className="text-2xl font-bold tracking-tight">StoryVid Creator</h1>
                </div>
                <div className="flex items-center gap-4">
                    <AutoSaveIndicator />
                    <a 
                        href="https://ai.google.dev" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                        Powered by <Sparkle size={16} className="text-amber-500" /> Gemini
                    </a>
                </div>
            </header>
            
            <main className="flex-grow p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
                <div className="lg:col-span-1 bg-card p-4 rounded-lg shadow-sm border border-border flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-4">
                         <TextT size={24} weight="bold" className="text-secondary" />
                         <h2 className="text-xl font-semibold">Script</h2>
                    </div>
                    <ScriptInput />
                </div>

                <div className="lg:col-span-2 bg-card p-4 rounded-lg shadow-sm border border-border flex flex-col items-center justify-center">
                    <h2 className="text-xl font-semibold mb-4 w-full">Preview</h2>
                    <PreviewCanvas />
                </div>
                
                <div className="lg:col-span-1 bg-card p-4 rounded-lg shadow-sm border border-border flex flex-col h-full">
                     <h2 className="text-xl font-semibold mb-4">Timeline</h2>
                    <SceneTimeline />
                </div>
            </main>

            {isEditorOpen && activeSceneId && <SceneEditor />}
        </div>
    );
};

export default App;