import {
  FileDigit,
  FileImage,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Images,
  Merge,
  Repeat,
  School,
  Scaling,
  ShoppingBag,
  Shrink,
  CreditCard,
  Scissors,
  Truck,
  User,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Shrink,
  Scaling,
  Repeat,
  User,
  FileImage,
  School,
  CreditCard,
  GraduationCap,
  FileText,
  Merge,
  Scissors,
  Images,
  Image: ImageIcon,
  FileDigit,
  Truck,
  ShoppingBag,
};

export function ToolIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? FileText;
  return <Icon className={className} aria-hidden />;
}
