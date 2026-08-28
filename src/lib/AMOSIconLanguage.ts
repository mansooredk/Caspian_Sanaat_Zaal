/**
 * AMOS Icon Language & Visual Hierarchy System
 * Unifies stroke, radius, weight, padding, animation, and structural hierarchy across all UI components.
 */

export type AMOSIconHierarchy =
  | 'PrimaryExecutive'
  | 'SecondaryFunctional'
  | 'AmbientDecorative'
  | 'MetricIndicator'
  | 'DecisionStatus';

export type AMOSIconAnimation =
  | 'none'
  | 'pulse'
  | 'spin-slow'
  | 'hover-scale'
  | 'subtle-glow';

export interface AMOSIconSpec {
  hierarchy: AMOSIconHierarchy;
  strokeWidth: number; // e.g. 1.5 | 2.0 | 2.5
  iconSizeClass: string; // e.g. 'w-6 h-6'
  containerPaddingClass: string; // e.g. 'p-3'
  borderRadiusClass: string; // e.g. 'rounded-2xl'
  animationClass: string;
  badgeBgClass: string;
  iconColorClass: string;
}

export const AMOS_ICON_HIERARCHY_SPECS: Record<AMOSIconHierarchy, AMOSIconSpec> = {
  PrimaryExecutive: {
    hierarchy: 'PrimaryExecutive',
    strokeWidth: 2.2,
    iconSizeClass: 'w-6 h-6 sm:w-7 sm:h-7',
    containerPaddingClass: 'p-3.5',
    borderRadiusClass: 'rounded-2xl',
    animationClass: 'transition-transform duration-300 hover:scale-110',
    badgeBgClass: 'bg-[#123D82] text-white shadow-md shadow-[#123D82]/20',
    iconColorClass: 'text-[#FF7A1A]',
  },
  SecondaryFunctional: {
    hierarchy: 'SecondaryFunctional',
    strokeWidth: 2.0,
    iconSizeClass: 'w-5 h-5',
    containerPaddingClass: 'p-2.5',
    borderRadiusClass: 'rounded-xl',
    animationClass: 'transition-all duration-200 hover:bg-slate-100',
    badgeBgClass: 'bg-slate-100 text-[#123D82] border border-slate-200',
    iconColorClass: 'text-[#123D82]',
  },
  MetricIndicator: {
    hierarchy: 'MetricIndicator',
    strokeWidth: 2.0,
    iconSizeClass: 'w-4 h-4',
    containerPaddingClass: 'p-2',
    borderRadiusClass: 'rounded-lg',
    animationClass: 'animate-pulse',
    badgeBgClass: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
    iconColorClass: 'text-emerald-500',
  },
  DecisionStatus: {
    hierarchy: 'DecisionStatus',
    strokeWidth: 2.5,
    iconSizeClass: 'w-5 h-5 sm:w-6 sm:h-6',
    containerPaddingClass: 'p-3',
    borderRadiusClass: 'rounded-2xl',
    animationClass: 'transition-transform duration-300 hover:rotate-6',
    badgeBgClass: 'bg-white text-slate-900 border-2 border-emerald-500 shadow-sm',
    iconColorClass: 'text-emerald-600',
  },
  AmbientDecorative: {
    hierarchy: 'AmbientDecorative',
    strokeWidth: 1.5,
    iconSizeClass: 'w-4 h-4',
    containerPaddingClass: 'p-1.5',
    borderRadiusClass: 'rounded-md',
    animationClass: 'opacity-70 hover:opacity-100',
    badgeBgClass: 'bg-slate-50 text-slate-400',
    iconColorClass: 'text-slate-400',
  },
};

export function getIconLanguageSpec(hierarchy: AMOSIconHierarchy): AMOSIconSpec {
  return AMOS_ICON_HIERARCHY_SPECS[hierarchy] || AMOS_ICON_HIERARCHY_SPECS.SecondaryFunctional;
}
