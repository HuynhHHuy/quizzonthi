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

export function SubjectIcon({ icon, className = 'h-5 w-5' }: SubjectIconProps) {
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
