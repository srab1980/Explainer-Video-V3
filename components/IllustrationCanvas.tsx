import React, { useMemo } from 'react';
import { Scene } from '../types';
import { ICON_LIBRARY } from '../constants';
import { cn } from '../lib/utils';

interface IllustrationCanvasProps {
    scene: Scene;
}

const IllustrationCanvas: React.FC<IllustrationCanvasProps> = ({ scene }) => {
    const animationClass = {
        fade: 'animate-fadeIn',
        slide: 'animate-slideIn',
        zoom: 'animate-zoomIn',
        bounce: 'animate-bounceIn',
    }[scene.animation];

    const sizeClassMap = {
        small: 'w-16 h-16 md:w-20 md:h-20',
        medium: 'w-24 h-24 md:w-32 md:h-32',
        large: 'w-32 h-32 md:w-48 md:h-48',
        'extra-large': 'w-48 h-48 md:w-64 md:h-64',
    };

    const calculatedIllustrations = useMemo(() => {
        const count = scene.illustrations.length;
        if (count === 0) return [];
        
        return scene.illustrations.map((ill, i) => {
            let position = { x: 50, y: 50 }; // Center in %
            switch(scene.layout) {
                case 'horizontal-row':
                    position = { x: (100 / (count + 1)) * (i + 1), y: 50 };
                    break;
                case 'vertical-stack':
                     position = { x: 50, y: (100 / (count + 1)) * (i + 1) };
                    break;
                case 'grid-2x2':
                    position = { x: (i % 2 === 0 ? 33 : 66), y: (i < 2 ? 33 : 66) };
                    break;
                case 'side-by-side':
                     position = { x: (i % 2 === 0 ? 33 : 66), y: 50 };
                    break;
                 case 'scattered':
                     position = { x: ill.position.x * 100, y: ill.position.y * 100 };
                    break;
                case 'centered-large':
                default:
                    position = { x: 50, y: 50 };
            }
            return { ...ill, finalPosition: position };
        });
    }, [scene.illustrations, scene.layout]);


    return (
        <div className="w-full h-full relative">
            {calculatedIllustrations.map((ill, index) => {
                const containerStyle = {
                    left: `${ill.finalPosition.x}%`,
                    top: `${ill.finalPosition.y}%`,
                    transform: `translate(-50%, -50%) rotate(${ill.rotation}deg)`,
                    animationDelay: `${index * 0.15}s`,
                    animationFillMode: 'backwards',
                };
                
                const sizeClassName = sizeClassMap[ill.size];

                if (ill.library === 'custom' && ill.svgString) {
                    return (
                        <div
                            key={ill.id}
                            className={cn('absolute drop-shadow-lg', animationClass, sizeClassName)}
                            style={{ ...containerStyle, color: ill.color }}
                            dangerouslySetInnerHTML={{ __html: ill.svgString }}
                        />
                    );
                }

                if (ill.library === 'library' && ill.iconName) {
                    const IconComponent = ICON_LIBRARY[ill.iconName] || ICON_LIBRARY['Question'];
                    return (
                        <div
                            key={ill.id}
                            className={cn('absolute', animationClass)}
                            style={containerStyle}
                        >
                            <IconComponent
                                className={cn('drop-shadow-lg', sizeClassName)}
                                style={{ color: ill.color }}
                            />
                        </div>
                    );
                }
                
                return null;
            })}
        </div>
    );
};

export default IllustrationCanvas;
