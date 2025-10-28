import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { Project, Scene, Illustration, SuggestedScene } from '../types';
import { generateScenesFromScript } from '../services/geminiService';
import { ICON_DATA, ICON_LIBRARY, PALETTE_COLORS } from '../constants';

const initialProject: Project = {
    id: uuidv4(),
    title: 'New Project',
    script: '',
    scenes: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
};

type AutoSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface ProjectState {
    project: Project;
    activeSceneId: string | null;
    isGenerating: boolean;
    isEditorOpen: boolean;
    autoSaveStatus: AutoSaveStatus;
    actions: {
        loadProject: () => void;
        updateScript: (script: string) => void;
        generateScenes: () => Promise<void>;
        setActiveScene: (id: string | null) => void;
        openEditor: () => void;
        closeEditor: () => void;
        updateScene: (sceneId: string, updates: Partial<Scene>) => void;
        reorderScenes: (fromIndex: number, toIndex: number) => void;
        addIllustration: (sceneId: string, iconName: string) => void;
        addCustomIllustration: (sceneId: string, svgString: string) => void;
        updateIllustration: (sceneId: string, illustrationId: string, updates: Partial<Illustration>) => void;
        removeIllustration: (sceneId: string, illustrationId: string) => void;
        autoGenerateIllustrations: (sceneId: string) => void;
    };
}

export const useProjectStore = create<ProjectState>((set, get) => {
    let saveTimeout: number;

    const saveToLocalStorage = (project: Project) => {
        set({ autoSaveStatus: 'saving' });
        clearTimeout(saveTimeout);
        saveTimeout = window.setTimeout(() => {
            try {
                localStorage.setItem(`storyvid-project`, JSON.stringify(project));
                set({ autoSaveStatus: 'saved' });
                setTimeout(() => set({ autoSaveStatus: 'idle' }), 2000);
            } catch (e) {
                console.error("Failed to save to localStorage", e);
                set({ autoSaveStatus: 'error' });
            }
        }, 1000);
    };
    
    const actions = {
        loadProject: () => {
            const savedProject = localStorage.getItem('storyvid-project');
            if (savedProject) {
                set({ project: JSON.parse(savedProject) });
            } else {
                 set({ project: initialProject });
            }
        },
        updateScript: (script: string) => {
            set(state => {
                const updatedProject = { ...state.project, script, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        generateScenes: async () => {
            const { project } = get();
            if (!project.script || get().isGenerating) return;

            set({ isGenerating: true });
            try {
                const suggestedScenes = await generateScenesFromScript(project.script);
                const newScenes: Scene[] = suggestedScenes.map((s, index) => {
                    const sceneId = uuidv4();
                    return {
                        id: sceneId,
                        order: index,
                        text: s.text,
                        keywords: s.keywords,
                        duration: s.duration,
                        animation: s.animation,
                        layout: 'horizontal-row',
                        illustrations: s.suggestedIcons.slice(0, 3).map((iconName, i) => ({
                            id: uuidv4(),
                            library: 'library',
                            iconName: ICON_LIBRARY[iconName] ? iconName : 'Question',
                            keyword: s.keywords[i] || 'general',
                            color: PALETTE_COLORS[i % PALETTE_COLORS.length].value,
                            size: 'medium',
                            position: { x: Math.random() * 0.8 + 0.1, y: Math.random() * 0.8 + 0.1 },
                            rotation: Math.random() * 10 - 5,
                        })),
                    };
                });
                set(state => {
                     const updatedProject = { ...state.project, scenes: newScenes, updatedAt: Date.now() };
                     saveToLocalStorage(updatedProject);
                     return { project: updatedProject, activeSceneId: newScenes[0]?.id || null };
                });
            } catch (error) {
                console.error(error);
                // Here you would set an error state to show in the UI
            } finally {
                set({ isGenerating: false });
            }
        },
        setActiveScene: (id: string | null) => {
            set({ activeSceneId: id });
        },
        openEditor: () => {
            if(get().activeSceneId) set({ isEditorOpen: true });
        },
        closeEditor: () => {
            set({ isEditorOpen: false });
        },
        updateScene: (sceneId: string, updates: Partial<Scene>) => {
            set(state => {
                const scenes = state.project.scenes.map(s => s.id === sceneId ? { ...s, ...updates } : s);
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        reorderScenes: (fromIndex: number, toIndex: number) => {
             set(state => {
                const scenes = [...state.project.scenes];
                const [moved] = scenes.splice(fromIndex, 1);
                scenes.splice(toIndex, 0, moved);
                const reorderedScenes = scenes.map((s, i) => ({ ...s, order: i }));
                const updatedProject = { ...state.project, scenes: reorderedScenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
             });
        },
        addIllustration: (sceneId: string, iconName: string) => {
            set(state => {
                const scene = state.project.scenes.find(s => s.id === sceneId);
                if (!scene) return state;

                const newIllustration: Illustration = {
                    id: uuidv4(),
                    library: 'library',
                    iconName,
                    keyword: 'new',
                    color: PALETTE_COLORS[scene.illustrations.length % PALETTE_COLORS.length].value,
                    size: 'medium',
                    position: { x: 0.5, y: 0.5 },
                    rotation: 0,
                };
                
                const scenes = state.project.scenes.map(s => s.id === sceneId ? { ...s, illustrations: [...s.illustrations, newIllustration] } : s);
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        addCustomIllustration: (sceneId: string, svgString: string) => {
            set(state => {
                const scene = state.project.scenes.find(s => s.id === sceneId);
                if (!scene) return state;

                const newIllustration: Illustration = {
                    id: uuidv4(),
                    library: 'custom',
                    svgString,
                    keyword: 'custom',
                    color: PALETTE_COLORS[scene.illustrations.length % PALETTE_COLORS.length].value,
                    size: 'medium',
                    position: { x: 0.5, y: 0.5 },
                    rotation: 0,
                };
                
                const scenes = state.project.scenes.map(s => s.id === sceneId ? { ...s, illustrations: [...s.illustrations, newIllustration] } : s);
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        updateIllustration: (sceneId: string, illustrationId: string, updates: Partial<Illustration>) => {
            set(state => {
                const scenes = state.project.scenes.map(s => {
                    if (s.id === sceneId) {
                        const illustrations = s.illustrations.map(i => i.id === illustrationId ? { ...i, ...updates } : i);
                        return { ...s, illustrations };
                    }
                    return s;
                });
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        removeIllustration: (sceneId: string, illustrationId: string) => {
            set(state => {
                const scenes = state.project.scenes.map(s => {
                    if (s.id === sceneId) {
                        return { ...s, illustrations: s.illustrations.filter(i => i.id !== illustrationId) };
                    }
                    return s;
                });
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        },
        autoGenerateIllustrations: (sceneId: string) => {
            set(state => {
                const scene = state.project.scenes.find(s => s.id === sceneId);
                if (!scene) return state;
        
                const iconNames = Object.keys(ICON_DATA);
                let newIllustrations: Illustration[] = [];
        
                if (scene.keywords && scene.keywords.length > 0) {
                    const iconScores: Record<string, { score: number; keywordContributions: Record<string, number> }> = {};
                    iconNames.forEach(name => { iconScores[name] = { score: 0, keywordContributions: {} }; });
        
                    const sceneKeywords = scene.keywords.map(k => k.toLowerCase().trim());
        
                    // Score each icon based on all scene keywords with a refined, hierarchical scoring model
                    for (const iconName of iconNames) {
                        const iconInfo = ICON_DATA[iconName];
                        const iconNameLower = iconName.toLowerCase();
                        const iconKeywords = iconInfo.keywords.map(k => k.toLowerCase());
        
                        for (const sceneKeyword of sceneKeywords) {
                            let currentKeywordScore = 0;
                            
                            // Tier 1: Exact match in icon's keywords (strongest signal)
                            if (iconKeywords.includes(sceneKeyword)) {
                                currentKeywordScore = 10;
                            }
                            // Tier 2: Exact match on the icon's name
                            else if (iconNameLower === sceneKeyword) {
                                currentKeywordScore = 8;
                            }
                            // Tier 3: Partial match (icon name contains scene keyword) - weak signal
                            else if (iconNameLower.includes(sceneKeyword)) {
                                currentKeywordScore = 2;
                            }
                            // Tier 4: Partial match (any icon keyword contains scene keyword) - weakest signal
                            else if (iconKeywords.some(ik => ik.includes(sceneKeyword))) {
                                currentKeywordScore = 1;
                            }
        
                            if (currentKeywordScore > 0) {
                                iconScores[iconName].score += currentKeywordScore;
                                iconScores[iconName].keywordContributions[sceneKeyword] = (iconScores[iconName].keywordContributions[sceneKeyword] || 0) + currentKeywordScore;
                            }
                        }
                    }
        
                    // Sort icons by score and filter out those with 0 score
                    const scoredIcons = Object.entries(iconScores)
                        .filter(([, data]) => data.score > 0)
                        .sort((a, b) => b[1].score - a[1].score);
        
                    const illustrationCount = Math.min(scene.keywords.length, 3);
                    let topIcons = scoredIcons.map(([name]) => name).slice(0, illustrationCount);
        
                    // Fallback: If not enough matching icons, fill with random (but unique) ones
                    if (topIcons.length < illustrationCount) {
                        const remainingIcons = iconNames.filter(name => !topIcons.includes(name));
                        
                        while (topIcons.length < illustrationCount && remainingIcons.length > 0) {
                            const randomIndex = Math.floor(Math.random() * remainingIcons.length);
                            const randomIcon = remainingIcons.splice(randomIndex, 1)[0];
                            topIcons.push(randomIcon);
                        }
                    }
        
                    newIllustrations = topIcons.map((iconName, i) => {
                        const contributions = iconScores[iconName]?.keywordContributions;
                        let bestKeyword = scene.keywords[i] || 'auto-gen'; 
                        
                        if (contributions && Object.keys(contributions).length > 0) {
                             // Find the scene keyword that contributed the most to this icon's score
                            bestKeyword = Object.entries(contributions).sort((a, b) => b[1] - a[1])[0][0];
                        }
                        
                        // Find the original cased keyword from the scene
                        const originalKeyword = scene.keywords.find(k => k.toLowerCase().trim() === bestKeyword) || bestKeyword;
        
                        return {
                            id: uuidv4(),
                            library: 'library',
                            iconName: iconName,
                            keyword: originalKeyword,
                            color: PALETTE_COLORS[i % PALETTE_COLORS.length].value,
                            size: 'medium',
                            position: { x: Math.random() * 0.8 + 0.1, y: Math.random() * 0.8 + 0.1 },
                            rotation: Math.random() * 10 - 5,
                        };
                    });
                } else {
                    // Fallback for scenes with no keywords: generate one random illustration
                    const randomIcon = iconNames[Math.floor(Math.random() * iconNames.length)];
                    newIllustrations.push({
                        id: uuidv4(),
                        library: 'library',
                        iconName: randomIcon,
                        keyword: 'random',
                        color: PALETTE_COLORS[Math.floor(Math.random() * PALETTE_COLORS.length)].value,
                        size: 'medium',
                        position: { x: 0.5, y: 0.5 },
                        rotation: 0,
                    });
                }
        
                const scenes = state.project.scenes.map(s => s.id === sceneId ? { ...s, illustrations: newIllustrations } : s);
                const updatedProject = { ...state.project, scenes, updatedAt: Date.now() };
                saveToLocalStorage(updatedProject);
                return { project: updatedProject };
            });
        }
    };

    return {
        project: initialProject,
        activeSceneId: null,
        isGenerating: false,
        isEditorOpen: false,
        autoSaveStatus: 'idle',
        actions,
    };
});