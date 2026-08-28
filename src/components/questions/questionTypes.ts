import React from 'react';

export interface QuestionStepInfo {
  step: number;
  eyebrowFa: string;
  eyebrowEn: string;
  titleFa: string;
  titleEn: string;
  explanationFa: string;
  explanationEn: string;
  technicalWhyFa: string;
  technicalWhyEn: string;
  standardRef?: string;
}

export interface QuestionOptionItem {
  id: string | number;
  titleFa?: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  tags: string[];
  icon?: React.ComponentType<{ className?: string }>;
  isRecommended?: boolean;
  recommendationReasonFa?: string;
  recommendationReasonEn?: string;
  warningNoticeFa?: string;
  warningNoticeEn?: string;
  badge?: string;
}
