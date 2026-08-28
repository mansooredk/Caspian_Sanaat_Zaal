import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, CheckCircle2, AlertTriangle } from 'lucide-react';

export type InsightType = 'info' | 'confirmed' | 'attention';

export interface EngineeringInsightData {
  type: InsightType;
  labelFa?: string;
  labelEn?: string;
  messageFa: string;
  messageEn: string;
}

export interface SmartEngineeringInsightProps {
  insight: EngineeringInsightData | null;
  isFa?: boolean;
  className?: string;
}

const TRANSITION = {
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const SmartEngineeringInsight: React.FC<SmartEngineeringInsightProps> = ({
  insight,
  isFa = true,
  className = '',
}) => {
  if (!insight) return null;

  const defaultLabelFa =
    insight.type === 'attention'
      ? 'توجه مهندسی'
      : insight.type === 'confirmed'
      ? 'وضعیت مهندسی'
      : 'نکته مهندسی';

  const defaultLabelEn =
    insight.type === 'attention'
      ? 'Engineering Advisory'
      : insight.type === 'confirmed'
      ? 'Engineering Status'
      : 'Engineering Note';

  const label = isFa
    ? insight.labelFa || defaultLabelFa
    : insight.labelEn || defaultLabelEn;

  const message = isFa ? insight.messageFa : insight.messageEn;

  const typeStyles = {
    info: {
      container: 'bg-[#F8FAFD] border-[#D8E3F0] text-slate-700',
      badge: 'bg-[#123F8A]/8 text-[#123F8A] border-[#123F8A]/15',
      icon: Info,
      iconColor: 'text-[#123F8A]',
      textColor: 'text-slate-700',
    },
    confirmed: {
      container: 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]',
      badge: 'bg-[#16B26A]/10 text-[#15803D] border-[#16B26A]/20',
      icon: CheckCircle2,
      iconColor: 'text-[#15803D]',
      textColor: 'text-[#166534]',
    },
    attention: {
      container: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
      badge: 'bg-[#D97706]/10 text-[#B45309] border-[#D97706]/20',
      icon: AlertTriangle,
      iconColor: 'text-[#B45309]',
      textColor: 'text-[#92400E]',
    },
  }[insight.type];

  const IconComponent = typeStyles.icon;

  return (
    <div className={`w-full max-w-[760px] mx-auto select-none ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={`insight-${insight.type}-${message}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={TRANSITION}
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border ${typeStyles.container} shadow-2xs max-h-[82px] sm:max-h-[76px] overflow-hidden`}
        >
          {/* Badge & Icon */}
          <div
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] sm:text-[11px] font-mono font-black shrink-0 border ${typeStyles.badge}`}
          >
            <IconComponent className={`w-3.5 h-3.5 ${typeStyles.iconColor} shrink-0`} />
            <span className="truncate"><bdi>{label}</bdi></span>
          </div>

          {/* Concise Single-Sentence Engineering Message */}
          <p
            className={`text-[11.5px] sm:text-[12.5px] font-medium leading-tight sm:leading-snug truncate ${typeStyles.textColor}`}
            title={message}
          >
            <bdi>{message}</bdi>
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
