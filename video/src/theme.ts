import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Fonts are bundled in public/fonts (Inter and Noto Kufi Arabic, both SIL Open Font License),
// so the video renders the same offline.
loadFont({ family: 'Inter', url: staticFile('fonts/Inter.woff2'), weight: '100 900' });
loadFont({ family: 'Noto Kufi Arabic', url: staticFile('fonts/NotoKufiArabic.woff2'), weight: '100 900' });

export const inter = 'Inter, system-ui, sans-serif';
export const kufi = '"Noto Kufi Arabic", Inter, sans-serif';

export const C = {
  bg: '#06120c',
  bg2: '#0b2016',
  card: 'rgba(255,255,255,0.06)',
  line: 'rgba(255,255,255,0.12)',
  text: '#f4f7f2',
  muted: 'rgba(244,247,242,0.62)',
  mint: '#5be3a6',
  water: '#4cc3ff',
  sand: '#f3dfb6',
  date: '#c98a4b',
  salt: '#ff7a59',
  palm: '#2f5d3a',
};

export const gradText = (a: string, b: string): React.CSSProperties => ({
  backgroundImage: `linear-gradient(100deg, ${a}, ${b})`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
});
