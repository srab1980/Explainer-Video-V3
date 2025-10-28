
import React from 'react';
import { useProjectStore } from '../hooks/useProjectStore';
import { CircleNotch, CheckCircle, WarningCircle } from '@phosphor-icons/react';

const AutoSaveIndicator: React.FC = () => {
    const status = useProjectStore(state => state.autoSaveStatus);

    if (status === 'idle') return null;

    const content = {
        saving: { text: 'Saving...', icon: <CircleNotch size={16} className="animate-spin" />, color: 'bg-amber-100 text-amber-800' },
        saved: { text: 'Saved', icon: <CheckCircle size={16} />, color: 'bg-green-100 text-green-800' },
        error: { text: 'Save failed', icon: <WarningCircle size={16} />, color: 'bg-red-100 text-red-800' },
    }[status];

    return (
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-all ${content.color}`}>
            {content.icon}
            <span>{content.text}</span>
        </div>
    );
};

export default AutoSaveIndicator;
