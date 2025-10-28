
import React from 'react';
import { AnimationType, LayoutStyle } from './types';
import { Question, Heart, Pill, CurrencyDollar, Lightbulb, CheckCircle, VideoCamera, Chat, Cloud, Users } from '@phosphor-icons/react';

export const PALETTE_COLORS = [
    { name: 'Purple', value: '#582AB0' },
    { name: 'Teal', value: '#008080' },
    { name: 'Coral', value: '#FF7F50' },
    { name: 'Amber', value: '#FFBF00' },
    { name: 'Red', value: '#DC2626' },
    { name: 'Blue', value: '#2563EB' },
    { name: 'Green', value: '#16A34A' },
    { name: 'Pink', value: '#DB2777' },
    { name: 'Orange', value: '#F97316' },
    { name: 'Gray', value: '#6B7280' },
    { name: 'Black', value: '#1C1C1E' },
    { name: 'Yellow', value: '#FBBF24' },
];

export const LAYOUT_OPTIONS: { id: LayoutStyle; name: string }[] = [
    { id: 'horizontal-row', name: 'Horizontal Row' },
    { id: 'vertical-stack', name: 'Vertical Stack' },
    { id: 'grid-2x2', name: '2x2 Grid' },
    { id: 'centered-large', name: 'Centered Large' },
    { id: 'side-by-side', name: 'Side by Side' },
    { id: 'scattered', name: 'Scattered' },
];

export const ANIMATION_OPTIONS: { id: AnimationType; name: string }[] = [
    { id: 'fade', name: 'Fade' },
    { id: 'slide', name: 'Slide' },
    { id: 'zoom', name: 'Zoom' },
    { id: 'bounce', name: 'Bounce' },
];

export const ICON_LIBRARY: Record<string, React.FC<any>> = {
    Heart: (props) => <Heart weight="fill" {...props} />,
    Pill: (props) => <Pill weight="fill" {...props} />,
    CurrencyDollar: (props) => <CurrencyDollar weight="fill" {...props} />,
    Lightbulb: (props) => <Lightbulb weight="fill" {...props} />,
    CheckCircle: (props) => <CheckCircle weight="fill" {...props} />,
    VideoCamera: (props) => <VideoCamera weight="fill" {...props} />,
    Chat: (props) => <Chat weight="fill" {...props} />,
    Cloud: (props) => <Cloud weight="fill" {...props} />,
    Users: (props) => <Users weight="fill" {...props} />,
    Question: (props) => <Question weight="fill" {...props} />,
};

export const DEFAULT_SCRIPT = `Welcome to StoryVid, the fastest way to turn your ideas into engaging videos.
Simply type your script, and our AI will instantly create a visual storyboard.
Customize layouts, animations, and icons to perfectly match your brand.
Go from script to stunning video in just minutes!`;
