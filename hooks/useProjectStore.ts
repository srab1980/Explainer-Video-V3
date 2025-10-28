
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
                    newIllustrations = scene.keywords.map((keyword, i) => {
                        const lowerCaseKeyword = keyword.toLowerCase().trim();
                        let foundIconName: string | undefined;

                        // Tier 1: Exact matches
                        foundIconName = iconNames.find(name => name.toLowerCase() === lowerCaseKeyword);
                        if (!foundIconName) {
                            foundIconName = iconNames.find(name => ICON_DATA[name].keywords.some(k => k.toLowerCase() === lowerCaseKeyword));
                        }

                        // Tier 2: Icon name/keyword contains scene keyword
                        if (!foundIconName) {
                            foundIconName = iconNames.find(name => name.toLowerCase().includes(lowerCaseKeyword));
                        }
                        if (!foundIconName) {
                            foundIconName = iconNames.find(name => ICON_DATA[name].keywords.some(k => k.toLowerCase().includes(lowerCaseKeyword)));
                        }

                        // Tier 3: Scene keyword contains icon name/keyword
                        if (!foundIconName) {
                            foundIconName = iconNames.find(name => lowerCaseKeyword.includes(name.toLowerCase()));
                        }
                        if (!foundIconName) {
                            foundIconName = iconNames.find(name => ICON_DATA[name].keywords.some(k => lowerCaseKeyword.includes(k.toLowerCase())));
                        }

                        // Tier 4: Fallback to random
                        if (!foundIconName) {
                            const randomIndex = Math.floor(Math.random() * iconNames.length);
                            foundIconName = iconNames[randomIndex];
                        }

                        return {
                            id: uuidv4(),
                            library: 'library',
                            iconName: foundIconName || 'Question', // Final fallback
                            keyword: keyword,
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
