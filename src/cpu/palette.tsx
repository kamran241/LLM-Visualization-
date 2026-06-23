import resolveConfig from 'tailwindcss/resolveConfig'
import tailwindConfig from '../..//tailwind.config.js'

let cfg = resolveConfig(tailwindConfig);

let colors = cfg.theme!.colors! as Record<Color, Record<Values, string>>;

type Color = 'current'
| 'transparent'
| 'black'
| 'white'
| 'slate'
| 'gray'
| 'zinc'
| 'neutral'
| 'stone'
| 'red'
| 'orange'
| 'amber'
| 'yellow'
| 'lime'
| 'green'
| 'emerald'
| 'teal'
| 'cyan'
| 'sky'
| 'blue'
| 'indigo'
| 'violet'
| 'purple'
| 'fuchsia'
| 'pink'
| 'rose';

type Values = '50'
| '100'
| '200'
| '300'
| '400'
| '500'
| '600'
| '700'
| '800'
| '900'
| '950';

// Core Gray Scale Theme Definition
export const themeColors = {
    white: '#FFFFFF',
    lightGray: '#F9FAFB',
    gray: '#E5E7EB',
    mediumGray: '#6B7280',
    darkGray: '#374151',
    darkerGray: '#1F2937',
};

export const palette = {
    // Component Styles
    compBg: themeColors.white,
    compBorder: themeColors.gray,
    compText: themeColors.darkerGray,
    compHover: themeColors.darkerGray, // Added for hover state

    // Port Styles
    portInputBg: themeColors.mediumGray,
    portOutputBg: themeColors.darkGray,
    portText: themeColors.white,

    // Wire & Connection Styles
    wireInactive: themeColors.gray,
    wireActive: themeColors.darkGray,
    wireHover: themeColors.darkerGray, // Changed to darkest for high contrast

    // Canvas Environment
    grid: themeColors.gray,
    background: themeColors.lightGray,
    
    // Typography
    textPrimary: themeColors.darkerGray,
    textSecondary: themeColors.mediumGray,
    
    // UI Elements
    border: themeColors.gray,
    hoverOverlay: 'rgba(229, 231, 235, 0.2)', // Transparent version of gray
};

export const paletteTw = {
    compBg: 'bg-white',
    portInputBg: 'bg-gray-500',
    portOutputBg: 'bg-gray-700',
    textPrimary: 'text-gray-800',
    textSecondary: 'text-gray-500',
    border: 'border-gray-200',
    bgMain: 'bg-gray-50',
};
