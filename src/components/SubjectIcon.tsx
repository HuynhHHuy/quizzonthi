import {
  Atom,
  BookOpen,
  Calculator,
  Cpu,
  FlaskConical,
  Globe,
  Landmark,
  Languages,
  Leaf,
  Scale,
} from 'lucide-react';

interface SubjectIconProps {
  icon: string;
  className?: string;
}

export function SubjectIcon({ icon, className = 'h-6 w-6' }: SubjectIconProps) {
  switch (icon) {
    case 'globe':
      return <Globe className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'languages':
      return <Languages className={className} />;
    case 'scale':
      return <Scale className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}

const ACCENT_MAP: Record<
  string,
  { badge: string; iconBg: string; ring: string; gradient: string }
> = {
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
    ring: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    gradient: 'from-emerald-600 to-teal-600',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
    ring: 'hover:border-blue-400 dark:hover:border-blue-600',
    gradient: 'from-blue-600 to-indigo-600',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300',
    ring: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    gradient: 'from-indigo-600 to-blue-600',
  },
  violet: {
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300',
    ring: 'hover:border-violet-400 dark:hover:border-violet-600',
    gradient: 'from-violet-600 to-purple-600',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
    ring: 'hover:border-amber-400 dark:hover:border-amber-600',
    gradient: 'from-amber-500 to-orange-600',
  },
  cyan: {
    badge: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300',
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300',
    ring: 'hover:border-cyan-400 dark:hover:border-cyan-600',
    gradient: 'from-cyan-600 to-sky-600',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
    iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300',
    ring: 'hover:border-rose-400 dark:hover:border-rose-600',
    gradient: 'from-rose-600 to-pink-600',
  },
  green: {
    badge: 'bg-green-50 text-green-700 dark:bg-green-950/60 dark:text-green-300',
    iconBg: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
    ring: 'hover:border-green-400 dark:hover:border-green-600',
    gradient: 'from-green-600 to-emerald-600',
  },
  orange: {
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
    iconBg: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300',
    ring: 'hover:border-orange-400 dark:hover:border-orange-600',
    gradient: 'from-orange-500 to-amber-600',
  },
  sky: {
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300',
    ring: 'hover:border-sky-400 dark:hover:border-sky-600',
    gradient: 'from-sky-600 to-blue-600',
  },
};

export function getAccentClasses(accent: string) {
  return ACCENT_MAP[accent] || ACCENT_MAP.blue;
}
