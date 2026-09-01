import React, { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

/* ========================================================================== */
/* SPACING, BREAKPOINT & Z-INDEX CONSTANTS                                    */
/* ========================================================================== */
export const SPACING = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

export const BREAKPOINTS = {
  mobileSmall: 360,
  mobile: 375,
  largeMobile: 480,
  tabletPortrait: 768,
  tabletLandscape: 1024,
  laptop: 1280,
  desktop: 1440,
  wideDesktop: 1536,
} as const;

export const Z_INDEX = {
  base: 0,
  card: 1,
  sticky: 20,
  header: 30,
  drawer: 40,
  backdrop: 50,
  modal: 60,
  popover: 70,
  toast: 80,
  tooltip: 90,
} as const;

export const CONTAINER_MAX_WIDTH = {
  narrow: '896px',   // max-w-4xl
  standard: '1280px', // max-w-7xl
  wide: '1536px',     // max-w-screen-2xl
  fluid: '100%',
} as const;

/* ========================================================================== */
/* BUTTON COMPONENT                                                           */
/* ========================================================================== */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      'bg-[#123F8A] text-white hover:bg-[#0d2f68] active:bg-[#092047] border border-transparent shadow-sm',
    secondary:
      'bg-slate-100 text-slate-900 hover:bg-slate-200 active:bg-slate-300 border border-slate-200',
    outline:
      'bg-transparent text-[#123F8A] border-1.5 border-[#123F8A] hover:bg-[#123F8A]/5 active:bg-[#123F8A]/10',
    ghost:
      'bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200 border border-transparent',
    danger:
      'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 border border-transparent',
    success:
      'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 border border-transparent',
  };

  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-[12px] font-semibold text-sm transition-all duration-150 ease-out min-h-[48px] px-5 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#123F8A] focus-visible:ring-offset-2';

  const isDisabled = disabled || isLoading;

  return (
    <button
      disabled={isDisabled}
      className={`
        ${baseStyles}
        ${variantStyles[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <>
          {icon && iconPosition === 'left' && <span className="inline-flex">{icon}</span>}
          <span>{children}</span>
          {icon && iconPosition === 'right' && <span className="inline-flex">{icon}</span>}
        </>
      )}
    </button>
  );
};

/* ========================================================================== */
/* CARD COMPONENT                                                             */
/* ========================================================================== */
export type CardVariant =
  | 'standard'
  | 'selected'
  | 'interactive'
  | 'glass'
  | 'summary'
  | 'engineering';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  radius?: 8 | 12 | 16 | 20 | 24;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'standard',
  padding = 'md',
  radius = 16,
  className = '',
  ...props
}) => {
  const paddingMap = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6 sm:p-8',
    lg: 'p-8 sm:p-10',
  };

  const radiusMap = {
    8: 'rounded-[8px]',
    12: 'rounded-[12px]',
    16: 'rounded-[16px]',
    20: 'rounded-[20px]',
    24: 'rounded-[24px]',
  };

  const variantMap: Record<CardVariant, string> = {
    standard: 'ds-card-standard',
    selected: 'ds-card-selected',
    interactive: 'ds-card-interactive',
    glass: 'ds-card-glass',
    summary: 'ds-card-summary',
    engineering: 'ds-card-engineering',
  };

  return (
    <div
      className={`
        ${variantMap[variant]}
        ${paddingMap[padding]}
        ${radiusMap[radius]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

/* ========================================================================== */
/* TYPOGRAPHY COMPONENTS                                                      */
/* ========================================================================== */
export const DisplayXL: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h1 className={`text-display-xl font-extrabold tracking-tight ${className}`}>{children}</h1>;

export const Display: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h1 className={`text-display font-bold tracking-tight ${className}`}>{children}</h1>;

export const Heading1: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h1 className={`text-heading-1 font-bold ${className}`}>{children}</h1>;

export const Heading2: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h2 className={`text-heading-2 font-semibold ${className}`}>{children}</h2>;

export const Heading3: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h3 className={`text-heading-3 font-semibold ${className}`}>{children}</h3>;

export const BodyLarge: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <p className={`text-body-lg text-slate-700 leading-relaxed ${className}`}>{children}</p>;

export const Body: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <p className={`text-body text-slate-600 leading-normal ${className}`}>{children}</p>;

export const Caption: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <span className={`text-caption ${className}`}>{children}</span>;

export const Label: React.FC<{ children: ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <label className={`text-label text-slate-700 font-medium ${className}`}>{children}</label>;

/* ========================================================================== */
/* ICON WRAPPER COMPONENT                                                     */
/* ========================================================================== */
export type IconSize = 16 | 20 | 24 | 32 | 40;

export const Icon: React.FC<{
  children: ReactNode;
  size?: IconSize;
  className?: string;
}> = ({ children, size = 20, className = '' }) => {
  const sizeMap: Record<IconSize, string> = {
    16: 'ds-icon-16',
    20: 'ds-icon-20',
    24: 'ds-icon-24',
    32: 'ds-icon-32',
    40: 'ds-icon-40',
  };

  return <span className={`inline-flex items-center justify-center ${sizeMap[size]} ${className}`}>{children}</span>;
};

/* ========================================================================== */
/* RESPONSIVE GRID SYSTEM                                                      */
/* ========================================================================== */
export const ResponsiveGrid: React.FC<{
  children: ReactNode;
  columns?: 12 | 8 | 4;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div className={`grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 ${className}`}>
      {children}
    </div>
  );
};

export const EngineeringCardGrid: React.FC<{
  children: ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 ${className}`}>
      {children}
    </div>
  );
};

/* ========================================================================== */
/* RESPONSIVE STEP PROGRESS COMPONENT                                         */
/* ========================================================================== */
export interface Step {
  id: string | number;
  label: string;
  status?: 'completed' | 'current' | 'upcoming';
}

export interface ResponsiveProgressProps {
  steps: Step[];
  currentStepIndex: number;
  onStepClick?: (index: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  isFa?: boolean;
}

export const ResponsiveProgress: React.FC<ResponsiveProgressProps> = ({
  steps,
  currentStepIndex,
  onStepClick,
  onPrev,
  onNext,
  isFa = false,
}) => {
  const progressPercent = Math.min(100, Math.max(0, ((currentStepIndex + 1) / steps.length) * 100));

  return (
    <div className="w-full">
      {/* Mobile Stepper View (Progress Bar + Step Info + Prev/Next) */}
      <div className="block md:hidden bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-600">
          <span>
            {isFa ? 'گام' : 'Step'} {currentStepIndex + 1} / {steps.length}
          </span>
          <span className="text-[#123F8A] font-sans truncate max-w-[180px]">
            {steps[currentStepIndex]?.label}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-[#123F8A] h-full transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Previous & Next Mobile Buttons */}
        {(onPrev || onNext) && (
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              onClick={onPrev}
              disabled={currentStepIndex === 0}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isFa ? 'قبلی' : 'Previous'}
            </button>
            <button
              onClick={onNext}
              disabled={currentStepIndex === steps.length - 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#123F8A] text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isFa ? 'بعدی' : 'Next'}
            </button>
          </div>
        )}
      </div>

      {/* Desktop / Tablet Timeline View */}
      <div className="hidden md:flex items-center justify-between w-full relative">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <button
              key={step.id}
              onClick={() => onStepClick && onStepClick(idx)}
              className={`relative z-10 flex flex-col items-center gap-1.5 focus:outline-none ${
                onStepClick ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-[#123F8A] text-white ring-4 ring-[#123F8A]/20'
                    : 'bg-white border-2 border-slate-300 text-slate-500'
                }`}
              >
                {isCompleted ? '✓' : idx + 1}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  isCurrent ? 'text-[#123F8A] font-bold' : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ========================================================================== */
/* STICKY BOTTOM ACTIONS COMPONENT FOR MOBILE & TABLET                        */
/* ========================================================================== */
export interface StickyBottomActionsProps {
  children: ReactNode;
  className?: string;
}

export const StickyBottomActions: React.FC<StickyBottomActionsProps> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`
        fixed bottom-0 left-0 right-0 z-50
        bg-white/95 backdrop-blur-md border-t border-slate-200/80
        p-4 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)]
        flex flex-col sm:flex-row items-center justify-between gap-3
        ${className}
      `}
    >
      <div className="w-full max-w-[1500px] mx-auto flex items-center justify-between gap-3">
        {children}
      </div>
    </div>
  );
};

/* ========================================================================== */
/* RESPONSIVE CONTAINER & SECTION PRIMITIVES                                  */
/* ========================================================================== */
export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'narrow' | 'standard' | 'wide' | 'fluid';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Container: React.FC<ContainerProps> = ({
  children,
  variant = 'standard',
  padding = 'md',
  className = '',
  ...props
}) => {
  const variantMap = {
    narrow: 'max-w-4xl',
    standard: 'max-w-7xl',
    wide: 'max-w-[1536px]',
    fluid: 'max-w-full',
  };

  const paddingMap = {
    none: 'px-0',
    sm: 'px-3 sm:px-4',
    md: 'px-4 sm:px-6 lg:px-8',
    lg: 'px-4 sm:px-8 lg:px-12',
  };

  return (
    <div
      className={`w-full mx-auto ${variantMap[variant]} ${paddingMap[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export const Section: React.FC<SectionProps> = ({
  children,
  spacing = 'md',
  className = '',
  ...props
}) => {
  const spacingMap = {
    none: 'py-0',
    sm: 'py-4 sm:py-6',
    md: 'py-6 sm:py-10 lg:py-12',
    lg: 'py-10 sm:py-16 lg:py-20',
    xl: 'py-16 sm:py-24 lg:py-32',
  };

  return (
    <section className={`w-full ${spacingMap[spacing]} ${className}`} {...props}>
      {children}
    </section>
  );
};

/* ========================================================================== */
/* STACK & INLINE LAYOUT PRIMITIVES                                           */
/* ========================================================================== */
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'col' | 'row' | 'responsive';
  gap?: 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
}

export const Stack: React.FC<StackProps> = ({
  children,
  direction = 'col',
  gap = 4,
  align = 'stretch',
  justify = 'start',
  className = '',
  ...props
}) => {
  const directionMap = {
    col: 'flex flex-col',
    row: 'flex flex-row',
    responsive: 'flex flex-col sm:flex-row',
  };

  const gapMap = {
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
    10: 'gap-10',
    12: 'gap-12',
  };

  const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  };

  const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div
      className={`${directionMap[direction]} ${gapMap[gap]} ${alignMap[align]} ${justifyMap[justify]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export interface InlineProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: 1 | 2 | 3 | 4 | 5 | 6 | 8;
  align?: 'start' | 'center' | 'end' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
}

export const Inline: React.FC<InlineProps> = ({
  children,
  gap = 2,
  align = 'center',
  justify = 'start',
  wrap = true,
  className = '',
  ...props
}) => {
  const gapMap = {
    1: 'gap-1',
    2: 'gap-2',
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6',
    8: 'gap-8',
  };

  const alignMap = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    baseline: 'items-baseline',
  };

  const justifyMap = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div
      className={`flex ${wrap ? 'flex-wrap' : 'flex-nowrap'} ${gapMap[gap]} ${alignMap[align]} ${justifyMap[justify]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/* ========================================================================== */
/* TECHNICAL VALUE COMPONENT (Mixed RTL/LTR Isolated)                         */
/* ========================================================================== */
export interface TechnicalValueProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: string | number;
  unit?: string;
  standard?: string;
  highlight?: boolean;
}

export const TechnicalValue: React.FC<TechnicalValueProps> = ({
  value,
  unit,
  standard,
  highlight = false,
  className = '',
  ...props
}) => {
  return (
    <span
      dir="ltr"
      className={`inline-flex items-baseline gap-1 font-mono font-bold tracking-tight select-all tabular-nums text-start ${
        highlight ? 'text-[#123F8A]' : 'text-slate-800'
      } ${className}`}
      style={{ unicodeBidi: 'isolate' }}
      {...props}
    >
      <span>{value}</span>
      {unit && <span className="text-[0.85em] font-medium text-slate-500">{unit}</span>}
      {standard && (
        <span className="text-[0.75em] font-normal text-slate-400 border-s border-slate-200 ps-1 ms-0.5 uppercase">
          {standard}
        </span>
      )}
    </span>
  );
};

/* ========================================================================== */
/* RESPONSIVE TABLE WRAPPER COMPONENT                                         */
/* ========================================================================== */
export interface ResponsiveTableWrapperProps extends React.HTMLAttributes<HTMLDivElement> {
  bordered?: boolean;
}

export const ResponsiveTableWrapper: React.FC<ResponsiveTableWrapperProps> = ({
  children,
  bordered = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`w-full overflow-x-auto -webkit-overflow-scrolling-touch ${
        bordered ? 'border border-slate-200 rounded-xl bg-white shadow-2xs' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/* ========================================================================== */
/* BADGE COMPONENT                                                            */
/* ========================================================================== */
export type BadgeVariant =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'engineering';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  icon,
  className = '',
  ...props
}) => {
  const variantMap: Record<BadgeVariant, string> = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
    primary: 'bg-blue-50 text-[#123F8A] border-blue-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    engineering: 'bg-slate-900 text-slate-100 border-slate-700',
  };

  const sizeMap = {
    sm: 'text-[10.5px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${variantMap[variant]} ${sizeMap[size]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{children}</span>
    </span>
  );
};

/* ========================================================================== */
/* DIVIDER COMPONENT                                                          */
/* ========================================================================== */
export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  spacing = 'md',
  className = '',
}) => {
  const spacingMapH = {
    none: 'my-0',
    sm: 'my-2',
    md: 'my-4',
    lg: 'my-6',
  };

  const spacingMapV = {
    none: 'mx-0',
    sm: 'mx-2',
    md: 'mx-4',
    lg: 'mx-6',
  };

  if (orientation === 'vertical') {
    return <div className={`w-[1px] self-stretch bg-slate-200 ${spacingMapV[spacing]} ${className}`} />;
  }

  return <hr className={`border-0 border-t border-slate-200 ${spacingMapH[spacing]} ${className}`} />;
};

/* ========================================================================== */
/* ICON BUTTON COMPONENT                                                      */
/* ========================================================================== */
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}) => {
  const sizeMap = {
    sm: 'w-8 h-8 min-w-8 min-h-8 text-xs',
    md: 'w-10 h-10 min-w-10 min-h-10 text-sm',
    lg: 'w-12 h-12 min-w-12 min-h-12 text-base',
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-xl transition-all cursor-pointer select-none active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${sizeMap[size]} ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
};

/* ========================================================================== */
/* EMPTY & LOADING STATE PRIMITIVES                                           */
/* ========================================================================== */
export const EmptyState: React.FC<{
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}> = ({ icon, title, description, action, className = '' }) => {
  return (
    <div
      className={`py-12 sm:py-16 text-center bg-white border border-dashed border-slate-300 rounded-2xl p-6 space-y-3 w-full max-w-lg mx-auto ${className}`}
    >
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl font-bold">
          {icon}
        </div>
      )}
      <h4 className="text-base sm:text-lg font-bold text-slate-800">{title}</h4>
      {description && <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};

export const LoadingState: React.FC<{
  message?: string;
  className?: string;
}> = ({ message = 'در حال بارگذاری...', className = '' }) => {
  return (
    <div className={`py-16 flex flex-col items-center justify-center gap-3 text-slate-500 ${className}`}>
      <Loader2 className="w-8 h-8 text-[#123F8A] animate-spin" />
      <span className="text-xs font-medium font-sans">{message}</span>
    </div>
  );
};
