import React from 'react';
import {
  Briefcase,
  Car,
  Coffee,
  Film,
  GraduationCap,
  HeartPulse,
  Home,
  Laptop,
  Plane,
  ShoppingBag,
  Tag,
  TrendingUp,
  Utensils,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  Briefcase,
  Laptop,
  TrendingUp,
  Wallet,
  Utensils,
  Coffee,
  Car,
  Zap,
  ShoppingBag,
  HeartPulse,
  Film,
  Home,
  GraduationCap,
  Plane,
  Tag,
};

export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICON_MAP);

export function CategoryIcon({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICON_MAP[name] || Tag;
  return (
    <Icon
      className={className}
      strokeWidth={2.2}
      fill="currentColor"
      fillOpacity={0.22}
    />
  );
}

const SQUIRCLE_CLIP_STYLE: React.CSSProperties = {
  borderRadius: '34%',
};

export function OneUICategoryBadge({
  iconName,
  color,
  sizeClass = 'w-10 h-10',
  iconClass = 'w-4 h-4',
}: {
  iconName: string;
  color: string;
  sizeClass?: string;
  iconClass?: string;
}) {
  return (
    <span
      className={`${sizeClass} flex items-center justify-center shrink-0 text-white shadow-sm`}
      style={{
        ...SQUIRCLE_CLIP_STYLE,
        background: `linear-gradient(145deg, ${color} 0%, ${color}CC 100%)`,
        boxShadow: `0 4px 12px ${color}38, inset 0 1px 0 rgba(255,255,255,0.34)`,
      }}
    >
      <CategoryIcon name={iconName} className={iconClass} />
    </span>
  );
}
