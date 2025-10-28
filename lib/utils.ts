import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function sanitizeSvg(svgString: string): string {
    if (typeof window === 'undefined' || !svgString) {
        return '';
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svg = doc.querySelector('svg');

    if (!svg || doc.querySelector('parsererror')) {
        return '<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="12">Invalid SVG</text></svg>';
    }

    // Remove script tags
    const scripts = svg.querySelectorAll('script');
    scripts.forEach(script => script.remove());

    // Function to recursively clean elements
    const cleanElement = (element: Element) => {
        // Remove on* event handlers
        for (const attr of [...element.attributes]) {
            if (attr.name.startsWith('on')) {
                element.removeAttribute(attr.name);
            }
        }
        // Recurse through children
        for (const child of element.children) {
            cleanElement(child);
        }
    };

    cleanElement(svg);

    // Ensure it scales and inherits color
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('fill', 'currentColor');

    const serializer = new XMLSerializer();
    return serializer.serializeToString(svg);
}
