import React, { useState } from 'react';
import { X, TextT, Layout, FilmStrip, Image as ImageIcon, MagicWand, Trash, PencilSimple } from '@phosphor-icons/react';
import { useProjectStore } from '../hooks/useProjectStore';
import { Scene, Illustration } from '../types';
import { LAYOUT_OPTIONS, ANIMATION_OPTIONS, ICON_LIBRARY } from '../constants';
import ColorPicker from './ColorPicker';
import AssetStore from './AssetStore';
import { cn, sanitizeSvg } from '../lib/utils';

const CustomSvgModal = ({ isOpen, onClose, onSave, initialSvg = '' }: { isOpen: boolean, onClose: () => void, onSave: (svg: string) => void, initialSvg?: string }) => {
    if (!isOpen) return null;
    const [svgCode, setSvgCode] = useState(initialSvg);
    const sanitizedPreview = sanitizeSvg(svgCode);

    const handleSave = () => {
        if (svgCode.trim()) {
            onSave(sanitizeSvg(svgCode));
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-card rounded-lg shadow-2xl w-full max-w-3xl h-[70vh] flex flex-col">
                <header className="p-4 border-b border-border flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold">Custom SVG Illustration</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"><X size={20} /></button>
                </header>
                <main className="grid md:grid-cols-2 gap-4 p-4 flex-grow overflow-hidden">
                    <div className="flex flex-col">
                        <label htmlFor="svg-input" className="font-semibold mb-2">Paste SVG Code:</label>
                        <textarea 
                            id="svg-input"
                            value={svgCode} 
                            onChange={e => setSvgCode(e.target.value)} 
                            className="w-full flex-grow p-2 border rounded-md resize-none font-mono text-sm"
                            placeholder='<svg>...</svg>'
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-semibold mb-2">Live Preview:</span>
                        <div className="w-full flex-grow p-2 border rounded-md flex items-center justify-center bg-gray-50">
                            <div className="w-48 h-48" dangerouslySetInnerHTML={{ __html: sanitizedPreview }} />
                        </div>
                    </div>
                </main>
                <footer className="p-4 border-t border-border flex justify-end gap-2 flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 border rounded-md hover:bg-gray-100">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-opacity-90">Save SVG</button>
                </footer>
            </div>
        </div>
    );
};

const SIZES: { id: Illustration['size']; label: string }[] = [
    { id: 'small', label: 'S' },
    { id: 'medium', label: 'M' },
    { id: 'large', label: 'L' },
    { id: 'extra-large', label: 'XL' },
];

const SceneEditor: React.FC = () => {
    const { activeSceneId } = useProjectStore(state => ({
        activeSceneId: state.activeSceneId,
    }));
    const scene = useProjectStore(state => state.project.scenes.find(s => s.id === activeSceneId)) as Scene;
    const { closeEditor, updateScene, updateIllustration, removeIllustration, addIllustration, addCustomIllustration, autoGenerateIllustrations } = useProjectStore(state => state.actions);
    
    const [activeTab, setActiveTab] = useState('content');
    const [isAssetStoreOpen, setAssetStoreOpen] = useState(false);
    const [isCustomSvgModalOpen, setCustomSvgModalOpen] = useState(false);
    const [editingIllustration, setEditingIllustration] = useState<Illustration | null>(null);

    const handleUpdateIllustration = <K extends keyof Illustration>(id: string, key: K, value: Illustration[K]) => {
        updateIllustration(scene.id, id, { [key]: value });
    };

    if (!scene) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4">
            <div className="bg-card rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
                <header className="p-4 border-b border-border flex justify-between items-center">
                    <h2 className="text-xl font-bold">Editing Scene {scene.order + 1}</h2>
                    <button onClick={closeEditor} className="p-1 rounded-full hover:bg-gray-200"><X size={20} /></button>
                </header>

                <div className="flex-grow flex overflow-hidden">
                    <nav className="w-48 border-r border-border p-2">
                        <ul>
                            <TabButton id="content" icon={TextT} label="Content" activeTab={activeTab} onClick={setActiveTab} />
                            <TabButton id="layout" icon={Layout} label="Layout" activeTab={activeTab} onClick={setActiveTab} />
                            <TabButton id="animation" icon={FilmStrip} label="Animation" activeTab={activeTab} onClick={setActiveTab} />
                            <TabButton id="illustrations" icon={ImageIcon} label="Illustrations" activeTab={activeTab} onClick={setActiveTab} />
                        </ul>
                    </nav>

                    <main className="flex-grow p-6 overflow-y-auto">
                        {activeTab === 'content' && (
                            <div>
                                <h3 className="text-lg font-semibold mb-2">Scene Text</h3>
                                <textarea value={scene.text} onChange={e => updateScene(scene.id, { text: e.target.value })} className="w-full h-32 p-2 border rounded-md" />
                                <h3 className="text-lg font-semibold mt-4 mb-2">Duration (seconds)</h3>
                                <input type="number" value={scene.duration} onChange={e => updateScene(scene.id, { duration: parseInt(e.target.value) || 5 })} className="w-24 p-2 border rounded-md" />
                            </div>
                        )}
                        {activeTab === 'layout' && (
                             <div>
                                <h3 className="text-lg font-semibold mb-2">Layout Style</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {LAYOUT_OPTIONS.map(opt => (
                                        <button key={opt.id} onClick={() => updateScene(scene.id, { layout: opt.id })} className={cn("p-4 border rounded-md text-center", scene.layout === opt.id && "border-primary ring-2 ring-primary")}>
                                            {opt.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {activeTab === 'animation' && (
                             <div>
                                <h3 className="text-lg font-semibold mb-2">Animation Type</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {ANIMATION_OPTIONS.map(opt => (
                                        <button key={opt.id} onClick={() => updateScene(scene.id, { animation: opt.id })} className={cn("p-4 border rounded-md text-center", scene.animation === opt.id && "border-primary ring-2 ring-primary")}>
                                            {opt.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {activeTab === 'illustrations' && (
                            <div>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold">Illustrations</h3>
                                    <button onClick={() => autoGenerateIllustrations(scene.id)} className="flex items-center gap-2 px-3 py-1.5 text-sm bg-amber-400 text-amber-foreground font-semibold rounded-md hover:bg-amber-500 transition-colors">
                                        <MagicWand /> Auto-Generate
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    {scene.illustrations.map(ill => (
                                        <div key={ill.id} className="p-3 border rounded-md bg-gray-50/50">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded">
                                                    {ill.library === 'library' && ill.iconName && (() => {
                                                        const IconComponent = ICON_LIBRARY[ill.iconName];
                                                        return IconComponent ? <IconComponent size={32} style={{color: ill.color}} /> : null;
                                                    })()}
                                                    {ill.library === 'custom' && ill.svgString && (
                                                        <div className="w-full h-full p-1" style={{color: ill.color}} dangerouslySetInnerHTML={{ __html: ill.svgString }} />
                                                    )}
                                                </div>
                                                <div className="flex-grow">
                                                    <p className="font-semibold truncate">{ill.library === 'library' ? ill.iconName : 'Custom SVG'}</p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {ill.library === 'library' ? (
                                                        <button onClick={() => { setEditingIllustration(ill); setAssetStoreOpen(true); }} className="px-3 py-1.5 border rounded-md text-sm hover:bg-gray-100">Change Icon</button>
                                                    ) : (
                                                        <button onClick={() => { setEditingIllustration(ill); setCustomSvgModalOpen(true); }} className="px-3 py-1.5 border rounded-md text-sm hover:bg-gray-100 flex items-center gap-1"><PencilSimple size={14}/> Edit SVG</button>
                                                    )}
                                                    <button onClick={() => removeIllustration(scene.id, ill.id)} className="text-destructive p-2 hover:bg-destructive/10 rounded-full"><Trash /></button>
                                                </div>
                                            </div>
                                            <div className="mt-3 pt-3 border-t border-gray-200 space-y-3">
                                                <div className="flex items-center gap-6">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-medium text-gray-600">Color:</span>
                                                        <ColorPicker value={ill.color} onChange={color => handleUpdateIllustration(ill.id, 'color', color)} />
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-medium text-gray-600">Size:</span>
                                                        <div className="flex items-center border border-gray-300 rounded-md">
                                                            {SIZES.map(size => (
                                                                <button
                                                                    key={size.id}
                                                                    onClick={() => handleUpdateIllustration(ill.id, 'size', size.id)}
                                                                    className={cn(
                                                                        "px-3 py-1 text-sm font-medium transition-colors",
                                                                        "first:rounded-l-sm last:rounded-r-sm",
                                                                        "border-r border-gray-300 last:border-r-0",
                                                                        ill.size === size.id
                                                                            ? "bg-primary text-primary-foreground"
                                                                            : "hover:bg-gray-100"
                                                                    )}
                                                                >
                                                                    {size.label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <label htmlFor={`keyword-${ill.id}`} className="text-sm font-medium text-gray-600 shrink-0">Keyword:</label>
                                                    <input
                                                        id={`keyword-${ill.id}`}
                                                        type="text"
                                                        value={ill.keyword}
                                                        onChange={e => handleUpdateIllustration(ill.id, 'keyword', e.target.value)}
                                                        className="w-full text-sm px-2 py-1 border border-gray-300 rounded-md focus:ring-1 focus:ring-primary focus:outline-none"
                                                        placeholder="Describe this asset"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                 <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <button onClick={() => { setEditingIllustration(null); setAssetStoreOpen(true); }} className="w-full p-2 border-2 border-dashed rounded-md text-gray-500 hover:border-primary hover:text-primary">
                                        + Add From Library
                                    </button>
                                    <button onClick={() => { setEditingIllustration(null); setCustomSvgModalOpen(true); }} className="w-full p-2 border-2 border-dashed rounded-md text-gray-500 hover:border-primary hover:text-primary">
                                        + Add Custom SVG
                                    </button>
                                 </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {isAssetStoreOpen && (
                <AssetStore
                    onClose={() => setAssetStoreOpen(false)}
                    onSelect={(iconName) => {
                        if (editingIllustration) {
                            handleUpdateIllustration(editingIllustration.id, 'iconName', iconName);
                        } else {
                            addIllustration(scene.id, iconName);
                        }
                        setAssetStoreOpen(false);
                    }}
                />
            )}

            <CustomSvgModal
                isOpen={isCustomSvgModalOpen}
                onClose={() => { setCustomSvgModalOpen(false); setEditingIllustration(null); }}
                initialSvg={editingIllustration?.svgString || ''}
                onSave={(sanitizedSvg) => {
                    if (editingIllustration) {
                        updateIllustration(scene.id, editingIllustration.id, { svgString: sanitizedSvg });
                    } else {
                        addCustomIllustration(scene.id, sanitizedSvg);
                    }
                    setCustomSvgModalOpen(false);
                    setEditingIllustration(null);
                }}
            />
        </div>
    );
};

const TabButton: React.FC<{id: string, icon: React.ElementType, label: string, activeTab: string, onClick: (id: string) => void}> = ({id, icon: Icon, label, activeTab, onClick}) => (
    <li>
        <button onClick={() => onClick(id)} className={cn("w-full flex items-center gap-3 p-2 rounded-md text-left", activeTab === id ? 'bg-muted text-primary font-semibold' : 'hover:bg-gray-100')}>
            <Icon size={20} />
            <span>{label}</span>
        </button>
    </li>
)


export default SceneEditor;