import {
  Award,
  BookOpen,
  Calculator,
  Code2,
  Cpu,
  Crown,
  Database,
  Flame,
  Footprints,
  Globe,
  HelpCircle,
  Layers,
  Network,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Award,
  BookOpen,
  Calculator,
  Code2,
  Cpu,
  Crown,
  Database,
  Flame,
  Footprints,
  Globe,
  HelpCircle,
  Layers,
  Network,
  Sparkles,
  Trophy,
  Zap,
};

export function DynamicIcon({ name = 'BookOpen', className = 'w-5 h-5', style }) {
  const Icon = ICON_MAP[name] || BookOpen;
  return <Icon className={className} style={style} />;
}

export const SUBJECT_ICON_OPTIONS = [
  'BookOpen',
  'Code2',
  'Cpu',
  'Database',
  'Network',
  'Calculator',
  'Layers',
  'Globe',
];

export const SUBJECT_COLOR_OPTIONS = [
  '#6941A5',
  '#4F46E5',
  '#583490',
  '#523087',
  '#0D9488',
  '#2563EB',
  '#D97706',
  '#BE185D',
];
