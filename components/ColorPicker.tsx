
import React from 'react';
import { PALETTE_COLORS } from '../constants';
import { Check } from '@phosphor-icons/react';

interface ColorPickerProps {
    value: string;
    onChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange }) => {
    return (
        <div className="flex flex-wrap gap-2 w-20">
            {PALETTE_COLORS.slice(0, 6).map(color => (
                <button
                    key={color.name}
                    title={color.name}
                    onClick={() => onChange(color.value)}
                    className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center"
                    style={{ backgroundColor: color.value }}
                >
                    {value.toLowerCase() === color.value.toLowerCase() && <Check size={16} color="white" />}
                </button>
            ))}
        </div>
    );
};

export default ColorPicker;
