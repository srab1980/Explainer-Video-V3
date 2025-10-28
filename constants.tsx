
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

export interface IconInfo {
    component: React.FC<any>;
    keywords: string[];
}

export const ICON_DATA: Record<string, IconInfo> = {
    Heart: {
        component: (props) => <Heart weight="fill" {...props} />,
        keywords: ['love', 'like', 'health', 'romance', 'care', 'favorite']
    },
    Pill: {
        component: (props) => <Pill weight="fill" {...props} />,
        keywords: ['medicine', 'health', 'doctor', 'pharmacy', 'drug', 'capsule']
    },
    CurrencyDollar: {
        component: (props) => <CurrencyDollar weight="fill" {...props} />,
        keywords: ['money', 'finance', 'cash', 'payment', 'savings', 'wealth', 'business']
    },
    Lightbulb: {
        component: (props) => <Lightbulb weight="fill" {...props} />,
        keywords: ['idea', 'innovation', 'creativity', 'thought', 'solution', 'electricity']
    },
    CheckCircle: {
        component: (props) => <CheckCircle weight="fill" {...props} />,
        keywords: ['done', 'complete', 'success', 'verified', 'approved', 'task', 'confirmation']
    },
    VideoCamera: {
        component: (props) => <VideoCamera weight="fill" {...props} />,
        keywords: ['movie', 'film', 'recording', 'media', 'cinema', 'broadcast']
    },
    Chat: {
        component: (props) => <Chat weight="fill" {...props} />,
        keywords: ['conversation', 'message', 'communication', 'talk', 'social', 'support']
    },
    Cloud: {
        component: (props) => <Cloud weight="fill" {...props} />,
        keywords: ['internet', 'storage', 'weather', 'network', 'data', 'online']
    },
    Users: {
        component: (props) => <Users weight="fill" {...props} />,
        keywords: ['people', 'team', 'community', 'group', 'social', 'customers']
    },
    Question: {
        component: (props) => <Question weight="fill" {...props} />,
        keywords: ['help', 'support', 'query', 'faq', 'doubt', 'information', 'unknown']
    },
};

export const ICON_LIBRARY: Record<string, React.FC<any>> = Object.entries(ICON_DATA).reduce((acc, [name, data]) => {
    acc[name] = data.component;
    return acc;
}, {} as Record<string, React.FC<any>>);


export const DEFAULT_SCRIPT = `Welcome to StoryVid, the fastest way to turn your ideas into engaging videos.
Simply type your script, and our AI will instantly create a visual storyboard.
Customize layouts, animations, and icons to perfectly match your brand.
Go from script to stunning video in just minutes!`;
