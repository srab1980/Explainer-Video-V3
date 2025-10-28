
import React, { useEffect } from 'react';
import { Sparkle, CircleNotch } from '@phosphor-icons/react';
import { useProjectStore } from '../hooks/useProjectStore';
import { DEFAULT_SCRIPT } from '../constants';

const ScriptInput: React.FC = () => {
    const { script, isGenerating } = useProjectStore(state => ({
        script: state.project.script,
        isGenerating: state.isGenerating,
    }));
    const { updateScript, generateScenes, loadProject } = useProjectStore(state => state.actions);

    useEffect(() => {
        loadProject();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    const handleGenerate = () => {
        if (script.trim().length > 10 && !isGenerating) {
            generateScenes();
        }
    };
    
    return (
        <div className="flex flex-col flex-grow h-full">
            <textarea
                value={script}
                onChange={(e) => updateScript(e.target.value)}
                placeholder={DEFAULT_SCRIPT}
                className="flex-grow w-full p-3 border border-border rounded-md resize-none focus:ring-2 focus:ring-primary focus:outline-none bg-background text-base leading-relaxed"
                aria-label="Video Script Input"
            />
            <div className="flex justify-between items-center mt-3 text-sm text-muted-foreground">
                <span>{script.length} characters</span>
                {script.length > 2000 && <span className="text-amber-500">Consider a shorter script.</span>}
            </div>
            <button
                onClick={handleGenerate}
                disabled={isGenerating || script.trim().length < 10}
                className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-md hover:bg-opacity-90 transition-all disabled:bg-opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
                {isGenerating ? (
                    <>
                        <CircleNotch size={20} className="animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Sparkle size={20} />
                        Generate Storyboard
                    </>
                )}
            </button>
        </div>
    );
};

export default ScriptInput;