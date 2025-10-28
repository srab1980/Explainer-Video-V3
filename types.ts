export type AnimationType = 'fade' | 'slide' | 'zoom' | 'bounce';

export type LayoutStyle = 'horizontal-row' | 'vertical-stack' | 'grid-2x2' | 'centered-large' | 'side-by-side' | 'scattered';

export interface Illustration {
  id: string;
  library: 'library' | 'custom';
  iconName?: string; // For library icons
  svgString?: string; // For custom SVGs
  keyword: string;
  color: string;
  size: 'small' | 'medium' | 'large' | 'extra-large';
  position: { x: number; y: number };
  rotation: number;
}

export interface Scene {
  id: string;
  order: number;
  text: string;
  keywords: string[];
  duration: number;
  illustrations: Illustration[];
  animation: AnimationType;
  layout: LayoutStyle;
}

export interface Project {
  id: string;
  title: string;
  script: string;
  scenes: Scene[];
  createdAt: number;
  updatedAt: number;
}

export type SuggestedScene = {
    text: string;
    keywords: string[];
    suggestedIcons: string[];
    animation: AnimationType;
    duration: number;
};
