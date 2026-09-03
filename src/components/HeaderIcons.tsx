import React from 'react';
import { motion } from 'framer-motion';

/**
 * RoundedHamburgerIcon
 * 
 * Precision-engineered hamburger icon with smooth rounded bars.
 * Proportioned symmetrically for a clean 1:1 square footprint.
 * Smoothly morphs between 3 rounded bars and an optical "X" with rounded caps.
 */
export function RoundedHamburgerIcon({
  isOpen,
  className = 'w-[18px] h-[18px]',
}: {
  isOpen: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} shrink-0 overflow-visible`}
      aria-hidden="true"
    >
      {/* Top rounded bar */}
      <motion.rect
        x="4.5"
        y="6"
        width="15"
        height="2.2"
        rx="1.1"
        fill="currentColor"
        animate={
          isOpen
            ? { y: 4.9, rotate: 45, transformOrigin: '12px 12px' }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* Middle rounded bar */}
      <motion.rect
        x="4.5"
        y="10.9"
        width="15"
        height="2.2"
        rx="1.1"
        fill="currentColor"
        animate={
          isOpen
            ? { opacity: 0, scaleX: 0, transformOrigin: '12px 12px' }
            : { opacity: 1, scaleX: 1 }
        }
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      />
      {/* Bottom rounded bar */}
      <motion.rect
        x="4.5"
        y="15.8"
        width="15"
        height="2.2"
        rx="1.1"
        fill="currentColor"
        animate={
          isOpen
            ? { y: -4.9, rotate: -45, transformOrigin: '12px 12px' }
            : { y: 0, rotate: 0 }
        }
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

/**
 * RoundedProformaIcon
 * 
 * A square-proportioned, rounded invoice/quotation icon with soft curved corners,
 * smooth folded corner, rounded item lines, and a precision seal dot.
 */
export function RoundedProformaIcon({
  className = 'w-[18px] h-[18px]',
  hasItems = false,
}: {
  className?: string;
  hasItems?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`${className} shrink-0 overflow-visible`}
      aria-hidden="true"
    >
      {/* Outer rounded document frame */}
      <rect
        x="4.5"
        y="3.5"
        width="15"
        height="17"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top subtle folded edge / header tab */}
      <path
        d="M13.5 3.5V6.2C13.5 7.1 14.3 7.9 15.2 7.9H19.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Rounded item line 1 */}
      <rect x="7.8" y="11.2" width="7.4" height="1.8" rx="0.9" fill="currentColor" />
      {/* Rounded item line 2 */}
      <rect x="7.8" y="14.8" width="4.8" height="1.8" rx="0.9" fill="currentColor" />
      {/* Precision round seal */}
      <circle cx="15.5" cy="15.7" r="1.3" fill="currentColor" />
    </svg>
  );
}
