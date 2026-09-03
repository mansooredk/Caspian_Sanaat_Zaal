import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Ruler,
  Activity,
  ShieldCheck,
  Wrench,
  Layers,
  RotateCcw,
  ShoppingCart,
  PhoneCall,
  Check,
  ChevronRight,
  ChevronLeft,
  HelpCircle,
  Loader2,
  Sliders,
  Cpu,
  Lock,
  Box,
  LogOut,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { PipeConfig } from '../types';
import PipeSimulator from './PipeSimulator';

interface EngineeringValidationConfirmationStepProps {
  pipeConfig: PipeConfig;
  setPipeConfig?: React.Dispatch<React.SetStateAction<PipeConfig>> | ((config: PipeConfig) => void);
  lang: 'fa' | 'en';
  dimensions: {
    sdr: number;
    thickness: number;
    insideDiameter: number;
    weight: number;
    [key: string]: any;
  };
  selectedIndustry?: string;
  installationType?: string;
  tempValue?: number;
  getIndustryLabel?: (id: string, isPersian: boolean) => string;
  getInstallLabel?: (id: string, isPersian: boolean) => string;
  addProductToCart?: (product: any, quantity: number, specs: any) => void;
  setCurrentPage?: (page: any) => void;
  generateReportPDF?: () => void;
  onNavigateToOrder: () => void;
  onBackToConfig: () => void;
  onExit?: () => void;
  triggerAlert?: (msg: string, type: 'success' | 'error' | 'info') => void;
  isReviewMode?: boolean;
  onReturnToProforma?: (updatedConfig?: Partial<PipeConfig>) => void;
}

interface ProformaActionButtonProps {
  buttonState: 'idle' | 'loading' | 'confirming' | 'ready';
  isAdding: boolean;
  isAddedToCart: boolean;
  onAddToCart: () => void;
  onGoToProforma: () => void;
  isFa: boolean;
  variant?: 'compact' | 'standard' | 'mobile';
  className?: string;
  isReviewMode?: boolean;
}

const ProformaActionButton: React.FC<ProformaActionButtonProps> = ({
  buttonState,
  isAdding,
  isAddedToCart,
  onAddToCart,
  onGoToProforma,
  isFa,
  variant = 'standard',
  className = '',
  isReviewMode = false
}) => {
  const isCompact = variant === 'compact';

  if (isReviewMode) {
    return (
      <button
        type="button"
        onClick={onGoToProforma}
        aria-label={isFa ? 'مشاهده پیش‌فاکتور و بازگشت به لیست اقلام' : 'View Proforma and return to item list'}
        title={isFa ? 'مشاهده پیش‌فاکتور' : 'View Proforma Invoice'}
        className={`relative overflow-hidden font-bold transition-all duration-300 ease-out cursor-pointer active:scale-98 select-none flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-md shadow-emerald-900/20 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 ${
          isCompact 
            ? 'w-full h-11 py-2 px-4 rounded-xl text-xs sm:text-sm'
            : variant === 'mobile'
            ? 'flex-1 min-h-[44px] h-11 px-4 rounded-xl text-xs sm:text-sm'
            : 'w-full sm:w-auto min-h-[44px] h-11 px-6 rounded-xl text-xs sm:text-sm'
        } ${className}`}
      >
        <div className="flex items-center justify-center gap-2 w-full truncate">
          <FileText className="w-4 h-4 text-emerald-100 shrink-0" />
          <span className="truncate font-black">{isFa ? 'مشاهده پیش‌فاکتور' : 'View Proforma Invoice'}</span>
          <motion.div
            animate={{ x: isFa ? [-2, 0, -2] : [2, 0, 2] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="shrink-0"
          >
            {isFa ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </motion.div>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={isAdding}
      onClick={isAddedToCart ? onGoToProforma : onAddToCart}
      aria-label={
        isAddedToCart 
          ? (isFa ? 'مشاهده پیش‌فاکتور رسمی' : 'View Proforma Invoice')
          : (isFa ? 'افزودن به پیش‌فاکتور رسمی' : 'Add to Proforma Invoice')
      }
      className={`relative overflow-hidden font-bold transition-all duration-300 ease-out cursor-pointer active:scale-98 select-none flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${
        buttonState === 'ready'
          ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
          : buttonState === 'confirming'
          ? 'bg-emerald-700 text-white shadow-lg shadow-emerald-900/30 ring-2 ring-emerald-400/40'
          : buttonState === 'loading'
          ? 'bg-[#123F8A]/90 text-white cursor-wait'
          : 'bg-[#123F8A] hover:bg-blue-800 active:bg-blue-900 text-white shadow-md shadow-blue-900/20'
      } ${
        isCompact 
          ? 'w-full h-11 py-2 px-4 rounded-xl text-xs sm:text-sm'
          : variant === 'mobile'
          ? 'flex-1 min-h-[44px] h-11 px-4 rounded-xl text-xs sm:text-sm'
          : 'w-full sm:w-auto min-h-[44px] h-11 px-6 rounded-xl text-xs sm:text-sm'
      } ${className}`}
    >
      {/* Subtle glowing highlight during confirmation */}
      {buttonState === 'confirming' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.15, 0.4, 0.15] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="absolute inset-0 bg-white/15 pointer-events-none"
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {buttonState === 'loading' && (
          <motion.div
            key="btn-loading"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-2 w-full truncate"
          >
            <Loader2 className="w-4 h-4 animate-spin shrink-0 text-blue-200" />
            <span className="truncate">{isFa ? 'در حال ثبت در پیش‌فاکتور...' : 'Adding to Proforma...'}</span>
          </motion.div>
        )}

        {buttonState === 'confirming' && (
          <motion.div
            key="btn-confirming"
            initial={{ opacity: 0, scale: 0.88, y: 3 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: -3 }}
            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
            className="flex items-center justify-center gap-2 w-full text-white truncate"
          >
            <motion.div
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="w-4 h-4 rounded-full bg-emerald-400/30 flex items-center justify-center shrink-0"
            >
              <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />
            </motion.div>
            <Lock className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            <span className="font-extrabold truncate">{isFa ? 'پیکربندی تایید و ثبت شد' : 'Configuration Confirmed'}</span>
          </motion.div>
        )}

        {buttonState === 'ready' && (
          <motion.div
            key="btn-ready"
            initial={{ opacity: 0, scale: 0.94, y: 3 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -3 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-2 w-full truncate"
          >
            <Check className="w-4 h-4 stroke-[3] text-emerald-200 shrink-0" />
            <span className="truncate font-black">{isFa ? 'مشاهده پیش‌فاکتور رسمی' : 'View Proforma Invoice'}</span>
            <motion.div
              animate={{ x: isFa ? [-2, 0, -2] : [2, 0, 2] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
              className="shrink-0"
            >
              {isFa ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </motion.div>
          </motion.div>
        )}

        {buttonState === 'idle' && (
          <motion.div
            key="btn-idle"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-2 w-full truncate"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span className="truncate font-black">{isFa ? 'افزودن به پیش‌فاکتور رسمی' : 'Add to Proforma Invoice'}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
};

export default function EngineeringValidationConfirmationStep({
  pipeConfig,
  setPipeConfig,
  lang,
  dimensions,
  selectedIndustry,
  installationType,
  tempValue = 20,
  getIndustryLabel,
  getInstallLabel,
  addProductToCart,
  setCurrentPage,
  generateReportPDF,
  onNavigateToOrder,
  onBackToConfig,
  onExit,
  triggerAlert,
  isReviewMode = false,
  onReturnToProforma
}: EngineeringValidationConfirmationStepProps) {
  const isFa = lang === 'fa';

  const handleExit = () => {
    if (isReviewMode) {
      handleGoToProforma();
      return;
    }
    if (onExit) {
      onExit();
    } else if (setCurrentPage) {
      setCurrentPage('home');
    }
  };

  const [openAccordion, setOpenAccordion] = useState<number | null>(null); // Collapsed by default for clean scan
  const [selectedBranchLength, setSelectedBranchLength] = useState<number>(pipeConfig.length || 6);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(pipeConfig.quantity || 20);
  
  // Enterprise Button State Machine: 'idle' | 'loading' | 'confirming' | 'ready'
  const [buttonState, setButtonState] = useState<'idle' | 'loading' | 'confirming' | 'ready'>('idle');
  const isAddedToCart = buttonState === 'ready';
  const isAdding = buttonState === 'loading' || buttonState === 'confirming';

  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showValidationDetails, setShowValidationDetails] = useState<boolean>(false);
  const [isViewerFullscreen, setIsViewerFullscreen] = useState<boolean>(false);
  const viewerContainerRef = useRef<HTMLDivElement>(null);

  const toggleAccordion = (index: number) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const diameter = pipeConfig.diameter || 110;
  const pressure = pipeConfig.pressureRating || 10;
  const sdr = dimensions.sdr || 17;
  const wallThickness = pipeConfig.thickness || dimensions.thickness || 6.6;
  const insideDiameter = dimensions.insideDiameter || Number((diameter - 2 * wallThickness).toFixed(1));
  const weightPerMeter = dimensions.weight || Number((Math.PI * (diameter - wallThickness) * wallThickness * 0.955 / 1000).toFixed(2));
  const material = (pipeConfig.material || 'pe100').toUpperCase();
  const industryName = selectedIndustry && getIndustryLabel ? getIndustryLabel(selectedIndustry, isFa) : (isFa ? 'آبرسانی و انتقال آب' : 'Water Transmission');
  const installName = installationType && getInstallLabel ? getInstallLabel(installationType, isFa) : (isFa ? 'دفنی زیرزمینی' : 'Underground Burial');

  // Dynamic engineering calculations based on current geometry and pressure
  const flowVelocity = 1.45; // m/s standard optimal velocity
  const pipeAreaM2 = Math.PI * Math.pow((insideDiameter / 1000) / 2, 2);
  const flowRateLs = (flowVelocity * pipeAreaM2 * 1000).toFixed(1);
  const flowRateM3h = (parseFloat(flowRateLs) * 3.6).toFixed(1);
  const proofPressure = (pressure * 1.5).toFixed(1);
  const minBendRadius = (diameter * 20 / 1000).toFixed(2);
  const headLoss = (0.018 * Math.pow(110 / Math.max(20, diameter), 1.25)).toFixed(3);
  const reynoldsNumber = Math.round((flowVelocity * (insideDiameter / 1000)) / 1e-6).toLocaleString();

  // Quantity and total calculations
  const totalMeters = selectedQuantity * selectedBranchLength;
  const totalWeightKg = Number((totalMeters * weightPerMeter).toFixed(1));

  const handleBranchLengthChange = (length: number) => {
    setSelectedBranchLength(length);
    if (setPipeConfig) {
      setPipeConfig((prev: PipeConfig) => ({
        ...prev,
        length: length,
        totalLength: selectedQuantity * length
      }));
    }
  };

  const handleQuantityChange = (qty: number) => {
    const validQty = Math.max(1, qty);
    setSelectedQuantity(validQty);
    if (setPipeConfig) {
      setPipeConfig((prev: PipeConfig) => ({
        ...prev,
        quantity: validQty,
        totalLength: validQty * selectedBranchLength
      }));
    }
  };

  const handleGoToProforma = () => {
    if (onReturnToProforma) {
      onReturnToProforma({
        length: selectedBranchLength,
        quantity: selectedQuantity,
        branchLength: selectedBranchLength,
        totalLength: selectedQuantity * selectedBranchLength
      });
    } else if (onNavigateToOrder) {
      onNavigateToOrder();
    } else if (setCurrentPage) {
      setCurrentPage('cart');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = () => {
    if (isReviewMode) {
      handleGoToProforma();
      return;
    }

    if (buttonState !== 'idle') return;

    // Transition: IDLE -> LOADING (Prevent accidental double submission)
    setButtonState('loading');

    setTimeout(() => {
      // Transition: LOADING -> CONFIRMING (Show check & lock confirmation)
      setButtonState('confirming');

      if (addProductToCart) {
        const productObj = {
          id: pipeConfig.application || 'pe100_standard_pipe',
          nameFa: `لوله پلی‌اتیلن ${material} قطر ${diameter}mm فشار PN ${pressure}`,
          nameEn: `Industrial ${material} Pipe OD ${diameter}mm PN ${pressure}`,
          titleFa: `لوله پلی‌اتیلن ${material} سایز ${diameter}mm فشار PN ${pressure}`,
          titleEn: `Industrial ${material} Pipe OD ${diameter}mm PN ${pressure}`,
          category: 'pipe',
          material: material,
          price: 150
        };
        addProductToCart(productObj, selectedQuantity, {
          diameter,
          thickness: wallThickness,
          length: selectedBranchLength,
          pressureRating: pressure,
          material: material,
          sdr: sdr,
          totalMeters: totalMeters
        });
      }

      if (triggerAlert) {
        triggerAlert(
          isFa 
            ? `پیکربندی تاییدشده (${selectedQuantity} شاخه ${selectedBranchLength} متری - مجموعاً ${totalMeters} متر) به پیش‌فاکتور افزوده شد.` 
            : `Configured pipe (${selectedQuantity} units of ${selectedBranchLength}m - Total ${totalMeters}m) registered to proforma.`,
          'success'
        );
      }

      // Transition: CONFIRMING -> READY (View Proforma state) after visual confirmation
      setTimeout(() => {
        setButtonState('ready');
      }, 1000);

    }, 600);
  };

  const handleNavigateToContact = () => {
    if (setCurrentPage) {
      setCurrentPage('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = '#contact';
    }
  };

  // 5 Progressive Disclosure Engineering Accordions with Calm, Structured Hierarchy
  const accordionItems = [
    {
      id: 'dimensions',
      num: '01',
      icon: Ruler,
      titleFa: 'مشخصات ابعادی و ساختاری',
      titleEn: 'Dimensional & Structural Specifications',
      summaryFa: `OD ${diameter} mm · SDR ${sdr} · ضخامت ${wallThickness} mm · وزن ${weightPerMeter} kg/m`,
      summaryEn: `OD ${diameter} mm · SDR ${sdr} · Wall ${wallThickness} mm · Weight ${weightPerMeter} kg/m`,
      quickChipsFa: [`OD ${diameter} mm`, `SDR ${sdr}`, `ضخامت ${wallThickness} mm`, `${weightPerMeter} kg/m`],
      quickChipsEn: [`OD ${diameter} mm`, `SDR ${sdr}`, `Wall ${wallThickness} mm`, `${weightPerMeter} kg/m`],
      primaryResult: {
        labelFa: 'قطر اسمی خارجی و رده ابعادی (Nominal OD / SDR)',
        labelEn: 'Nominal Outside Diameter & Dimension Ratio',
        value: `DN ${diameter}`,
        unit: `SDR ${sdr}`,
        badgeFa: 'DIN 8074 / ISO 4427',
        badgeEn: 'DIN 8074 / ISO 4427',
        contextFa: `پایپ استاندارد با نسبت قطر به ضخامت SDR ${sdr} و تلرانس اکستروژن گرید A`,
        contextEn: `Standard pipe with diameter-to-thickness ratio SDR ${sdr} and Grade A extrusion tolerance`
      },
      keyMetrics: [
        {
          labelFa: 'ضخامت دیواره اسمی (e)',
          labelEn: 'Nominal Wall Thickness',
          value: `${wallThickness}`,
          unit: 'mm',
          subtextFa: 'محاسبه‌شده بر اساس SDR',
          subtextEn: 'Calculated per SDR'
        },
        {
          labelFa: 'قطر داخلی مفید (ID)',
          labelEn: 'Useful Inside Diameter',
          value: `${insideDiameter}`,
          unit: 'mm',
          subtextFa: 'مجرای خالص هیدرولیکی',
          subtextEn: 'Net hydraulic bore'
        },
        {
          labelFa: 'وزن خطی تقریبی',
          labelEn: 'Approx. Linear Weight',
          value: `${weightPerMeter}`,
          unit: 'kg/m',
          subtextFa: 'چگالی ρ=0.955 g/cm³',
          subtextEn: 'Density ρ=0.955 g/cm³'
        }
      ],
      groups: [
        {
          titleFa: 'مشخصات مقطع و تلرانس‌ها',
          titleEn: 'Cross-Section & Tolerances',
          parameters: [
            { 
              paramFa: 'نسبت ابعاد استاندارد (SDR Ratio)', 
              paramEn: 'Standard Dimension Ratio (SDR)', 
              value: `${sdr}`,
              unit: '—',
              statusTagFa: 'OD / e',
              statusTagEn: 'OD / e',
              infoFa: 'نسبت قطر خارجی اسمی به ضخامت جداره لوله پلی‌اتیلن (OD / e)',
              infoEn: 'Standard Dimension Ratio: Outside diameter divided by wall thickness'
            },
            { 
              paramFa: 'سطح مقطع مفید جریان سیال (Bore Area)', 
              paramEn: 'Hydraulic Bore Cross-Section', 
              value: `${(pipeAreaM2 * 10000).toFixed(1)}`,
              unit: 'cm²',
              statusTagFa: 'سطح هیدرولیکی',
              statusTagEn: 'Flow Area',
              infoFa: 'مساحت خالص مقطع مفید داخلی جهت انتقال پیوسته جریان سیال',
              infoEn: 'Net useful internal cross-sectional area for continuous fluid flow'
            },
            { 
              paramFa: 'حداکثر بیضی‌شدگی مجاز مقطع (Ovality)', 
              paramEn: 'Max. Permissible Ovality', 
              value: '< 1.5',
              unit: '%',
              statusTagFa: 'در محدوده مجاز',
              statusTagEn: 'Within Tolerance',
              infoFa: 'حداکثر انحراف مجاز مقطع دایروی لوله بر اساس تلرانس استاندارد DIN 8074',
              infoEn: 'Maximum allowable out-of-roundness tolerance per DIN 8074'
            },
            { 
              paramFa: 'کلاس تلرانس ضخامت جداره (Wall Tolerance)', 
              paramEn: 'Wall Thickness Tolerance', 
              value: '± 0.2',
              unit: 'mm',
              statusTagFa: 'Grade A',
              statusTagEn: 'Grade A',
              infoFa: 'دامنه تلرانس ابعادی ضخامت دیواره در فرآیند اکستروژن دقیق کارخانه‌ای',
              infoEn: 'Dimensional wall thickness tolerance range in precision extrusion'
            }
          ]
        },
        {
          titleFa: 'خواص فیزیکی و حرارتی ماده',
          titleEn: 'Physical & Thermal Properties',
          parameters: [
            { 
              paramFa: 'ضریب انبساط حرارتی خطی (Thermal Expansion)', 
              paramEn: 'Linear Thermal Expansion', 
              value: '0.15 - 0.20',
              unit: 'mm/m·°C',
              statusTagFa: 'PE100',
              statusTagEn: 'PE100',
              infoFa: 'ضریب انبساط و انقباض طولی لوله پلی‌اتیلن در اثر تغییرات دمای محیط',
              infoEn: 'Linear thermal expansion coefficient under environmental temperature shift'
            },
            { 
              paramFa: 'چگالی استاندارد پلیمر (Polymer Density)', 
              paramEn: 'Standard Polymer Density', 
              value: '0.955',
              unit: 'g/cm³',
              statusTagFa: 'ISO 1183',
              statusTagEn: 'ISO 1183',
              infoFa: 'چگالی جرمی مواد اولیه پلی‌اتیلن سنگین پایپ گرید بر پایه استاندارد ISO 1183',
              infoEn: 'Polymer mass density for high-density pipe grade per ISO 1183'
            }
          ]
        }
      ]
    },
    {
      id: 'hydraulics',
      num: '02',
      icon: Activity,
      titleFa: 'تحلیل هیدرولیکی و جریان سیال',
      titleEn: 'Hydraulic Dynamics & Flow Analysis',
      summaryFa: `دبی ${flowRateLs} L/s (${flowRateM3h} m³/h) · سرعت جریان ${flowVelocity} m/s`,
      summaryEn: `Flow ${flowRateLs} L/s (${flowRateM3h} m³/h) · Velocity ${flowVelocity} m/s`,
      quickChipsFa: [`دبی ${flowRateLs} L/s`, `سرعت ${flowVelocity} m/s`, `افت ${headLoss} bar/100m`],
      quickChipsEn: [`Flow ${flowRateLs} L/s`, `Velocity ${flowVelocity} m/s`, `Loss ${headLoss} bar/100m`],
      primaryResult: {
        labelFa: 'افت فشار اصطکاکی هیدرولیکی (Frictional Head Loss)',
        labelEn: 'Frictional Hydraulic Head Loss',
        value: `${headLoss}`,
        unit: 'bar/100m',
        badgeFa: 'Hazen-Williams C=150',
        badgeEn: 'Hazen-Williams C=150',
        contextFa: `افت اصطکاکی بهینه در طول خط لوله بدون پدیده رسوب‌گیری جداره (${(parseFloat(headLoss) * 10.197).toFixed(2)} m H₂O/100m)`,
        contextEn: `Optimized frictional loss along pipeline with zero scale encrustation (${(parseFloat(headLoss) * 10.197).toFixed(2)} m H₂O/100m)`
      },
      keyMetrics: [
        {
          labelFa: 'دبی اسمی طراحی (Q)',
          labelEn: 'Design Flow Rate',
          value: `${flowRateLs}`,
          unit: 'L/s',
          subtextFa: `${flowRateM3h} m³/h`,
          subtextEn: `${flowRateM3h} m³/h`
        },
        {
          labelFa: 'سرعت جریان سیال (V)',
          labelEn: 'Fluid Flow Velocity',
          value: `${flowVelocity}`,
          unit: 'm/s',
          subtextFa: 'بازه بهینه ۱.۰ - ۲.۰ m/s',
          subtextEn: 'Optimum 1.0 - 2.0 m/s'
        },
        {
          labelFa: 'عدد رینولدز جریان (Re)',
          labelEn: 'Reynolds Number',
          value: `${reynoldsNumber}`,
          unit: '—',
          subtextFa: 'توربولنت پایدار',
          subtextEn: 'Stable Turbulent'
        }
      ],
      groups: [
        {
          titleFa: 'دینامیک سیال و ضرایب زبری',
          titleEn: 'Fluid Dynamics & Roughness',
          parameters: [
            { 
              paramFa: 'ضریب زبری هازن-ویلیامز (Hazen-Williams C)', 
              paramEn: 'Hazen-Williams Roughness (C)', 
              value: '150',
              unit: '—',
              statusTagFa: 'سطح صیقلی',
              statusTagEn: 'Smooth Bore',
              infoFa: 'ضریب صیقلی بودن سطح داخلی پلی‌اتیلن که مانع از رسوب‌گیری و افت دبی در گذر زمان می‌گردد',
              infoEn: 'Hydraulic smoothness coefficient preventing scaling and encrustation over service life'
            },
            { 
              paramFa: 'شیب هیدرولیکی خط لوله (Hydraulic Gradient)', 
              paramEn: 'Hydraulic Gradient (J)', 
              value: `${(parseFloat(headLoss) * 0.10197).toFixed(4)}`,
              unit: 'm/m',
              statusTagFa: 'شیب انرژی',
              statusTagEn: 'Energy Grade',
              infoFa: 'افت انرژی هیدرولیکی در واحد طول خط انتقال لوله',
              infoEn: 'Hydraulic energy grade line slope per unit length of pipeline'
            },
            { 
              paramFa: 'معادل افت هد در ۱۰۰ متر طول', 
              paramEn: 'Head Loss in Meters of Water', 
              value: `${(parseFloat(headLoss) * 10.197).toFixed(2)}`,
              unit: 'm H₂O/100m',
              statusTagFa: 'ستون آب',
              statusTagEn: 'Water Column',
              infoFa: 'معادل افت فشار اصطکاکی بر مبنای متر ارتفاع ستون آب در هر ۱۰۰ متر طول لوله',
              infoEn: 'Equivalent friction head loss expressed in meters of water column per 100m'
            }
          ]
        },
        {
          titleFa: 'رفتار دینامیکی ضربه و بهداشت سطحی',
          titleEn: 'Surge Dynamics & Hygiene',
          parameters: [
            { 
              paramFa: 'سرعت انتشار موج ضربه قوچ (Water Hammer)', 
              paramEn: 'Water Hammer Wave Speed', 
              value: '320',
              unit: 'm/s',
              statusTagFa: 'میرایی الاستیک',
              statusTagEn: 'Elastic Damping',
              infoFa: 'کاهش شدید موج فشاری ضربه قوچ به دلیل خاصیت جذب الاستیک و مدول انعطاف‌پذیری PE100',
              infoEn: 'Significant water hammer surge damping due to low PE elastic modulus'
            },
            { 
              paramFa: 'مقاومت در برابر تشکیل بیوفیلم (Biofilm)', 
              paramEn: 'Biofilm & Scaling Resistance', 
              value: '100',
              unit: '%',
              statusTagFa: 'ضدرسوب',
              statusTagEn: 'Anti-Fouling',
              infoFa: 'عدم چسبندگی میکروارگانیسم‌ها و رسوبات بیولوژیکی بر سطح داخلی پلی‌اتیلن',
              infoEn: 'Zero biofouling adhesion on mirror-smooth polyethylene interior'
            }
          ]
        }
      ]
    },
    {
      id: 'mechanical',
      num: '03',
      icon: Layers,
      titleFa: 'فشار و عملکرد مکانیکی',
      titleEn: 'Pressure & Mechanical Performance',
      summaryFa: `فشار PN ${pressure} Bar · تنش طراحی ۸.۰ MPa · ضریب ایمنی ۱.۶۵`,
      summaryEn: `Pressure PN ${pressure} Bar · Design Stress 8.0 MPa · SF 1.65`,
      quickChipsFa: [`فشار PN ${pressure} Bar`, `تنش ۸.۰ MPa`, `ضریب ایمنی ۱.۶۵`],
      quickChipsEn: [`PN ${pressure} Bar`, `Stress 8.0 MPa`, `SF 1.65`],
      primaryResult: {
        labelFa: 'کلاس فشار کاری پیوسته مجاز (Continuous Operating Pressure)',
        labelEn: 'Allowable Continuous Operating Pressure',
        value: `PN ${pressure}`,
        unit: 'Bar',
        badgeFa: `${(pressure / 10).toFixed(1)} MPa`,
        badgeEn: `${(pressure / 10).toFixed(1)} MPa`,
        contextFa: `حداکثر فشار کاری مداوم در دمای طراحی ۲۰°C با ضریب اطمینان طراحی C=1.25`,
        contextEn: `Maximum continuous working pressure at 20°C design temperature with safety factor C=1.25`
      },
      keyMetrics: [
        {
          labelFa: 'فشار آزمون هیدرواستاتیک',
          labelEn: 'Proof Test Pressure',
          value: `${proofPressure}`,
          unit: 'Bar',
          subtextFa: '1.5x PN (100h QC)',
          subtextEn: '1.5x PN (100h QC)'
        },
        {
          labelFa: 'تنش کششی طراحی (σs)',
          labelEn: 'Design Hoop Stress',
          value: '8.0',
          unit: 'MPa',
          subtextFa: 'PE100 Design Stress',
          subtextEn: 'PE100 Design Stress'
        },
        {
          labelFa: 'ضریب ایمنی کل سازه',
          labelEn: 'Combined Safety Factor',
          value: '1.65',
          unit: '—',
          subtextFa: 'بارهای ضربه و خاک',
          subtextEn: 'Surge & Soil Loads'
        }
      ],
      groups: [
        {
          titleFa: 'مقاومت تنشی و مکانیکی مواد',
          titleEn: 'Stress & Material Strength',
          parameters: [
            { 
              paramFa: 'حداقل مقاومت تنشی مورد نیاز (MRS)', 
              paramEn: 'Minimum Required Strength (MRS)', 
              value: '10.0',
              unit: 'MPa',
              statusTagFa: 'PE100',
              statusTagEn: 'PE100',
              infoFa: 'حداقل مقاومت هیدرواستاتیک پلیمر PE100 پس از ۵۰ سال کاربری مداوم در دمای ۲۰°C',
              infoEn: 'Minimum Required Strength classification for PE100 after 50 years at 20°C'
            },
            { 
              paramFa: 'مقاومت در برابر رشد سریع ترک (RCP Resistance)', 
              paramEn: 'Rapid Crack Propagation Resistance', 
              value: '> 12',
              unit: 'Bar',
              statusTagFa: 'آزمون S4',
              statusTagEn: 'S4 Test Pass',
              infoFa: 'مقاومت بالا در آزمون بحرانی S4 جهت جلوگیری از انتشار طولی ترک در دمای 0°C',
              infoEn: 'Full S4 test compliance preventing fast crack propagation at 0°C'
            }
          ]
        },
        {
          titleFa: 'مدول الاستیسیته و سختی حلقوی ترانشه',
          titleEn: 'Elastic Modulus & Ring Stiffness',
          parameters: [
            { 
              paramFa: 'مدول الاستیسیته کوتاه‌مدت (Short-term Modulus)', 
              paramEn: 'Short-term Elastic Modulus (E)', 
              value: '950 - 1100',
              unit: 'MPa',
              statusTagFa: 'مدول یانگ',
              statusTagEn: 'Young Modulus',
              infoFa: 'مدول یانگ پلیمر PE100 برای جذب بارهای دینامیکی و انعطاف‌پذیری خط',
              infoEn: 'Young’s modulus of PE100 for dynamic load damping and flexibility'
            },
            { 
              paramFa: 'مدول الاستیسیته بلندمدت ۵۰ ساله (Long-term Modulus)', 
              paramEn: 'Long-term 50-Year Creep Modulus', 
              value: '180 - 200',
              unit: 'MPa',
              statusTagFa: 'مقاومت خزش',
              statusTagEn: 'Creep Modulus',
              infoFa: 'مدول الاستیسیته محاسباتی پس از ۵۰ سال خزش تحت تنش دائمی فشار خاک',
              infoEn: 'Design modulus after 50 years of continuous soil load creep'
            },
            { 
              paramFa: 'سختی حلقوی اسمی لوله (Ring Stiffness)', 
              paramEn: 'Nominal Ring Stiffness (SN)', 
              value: `> ${(16 * Math.pow(17 / sdr, 3)).toFixed(1)}`,
              unit: 'kN/m²',
              statusTagFa: 'بار ترافیکی',
              statusTagEn: 'Traffic Load',
              infoFa: 'مقاومت مقطع لوله در برابر تغییر شکل ناشی از وزن خاک و بارهای چرخ ترافیکی سنگین',
              infoEn: 'Ring stiffness resisting cross-sectional deflection under soil and traffic loads'
            }
          ]
        }
      ]
    },
    {
      id: 'standards',
      num: '04',
      icon: ShieldCheck,
      titleFa: 'استانداردها و انطباق کیفی',
      titleEn: 'Standards & Technical Compliance',
      summaryFa: 'DIN 8074 / ISO 4427 · استاندارد ملی INSO 14427 · تاییدیه بهداشتی آب شرب',
      summaryEn: 'DIN 8074 / ISO 4427 · INSO 14427 Certified · Potable Water Approved',
      quickChipsFa: ['DIN 8074 / ISO 4427', 'INSO 14427', '۵۰+ سال طول عمر'],
      quickChipsEn: ['DIN 8074 / ISO 4427', 'INSO 14427', '50+ Years Life'],
      primaryResult: {
        labelFa: 'انطباق جامع استانداردهای بین‌المللی و ملی (Compliance Status)',
        labelEn: 'Comprehensive Standards & Quality Compliance',
        value: 'DIN 8074 / ISO 4427',
        unit: 'INSO 14427',
        badgeFa: 'تاییدیه کامل',
        badgeEn: 'Full Certified',
        contextFa: 'دارای پروانه علامت استاندارد اجباری ملی ایران و استاندارد مرجع کیفیت اروپا',
        contextEn: 'Full compliance with Iranian National Standard and European reference specifications'
      },
      keyMetrics: [
        {
          labelFa: 'طول عمر طراحی مفید',
          labelEn: 'Design Service Life',
          value: '50+',
          unit: isFa ? 'سال' : 'Years',
          subtextFa: '@ 20°C کاربری پیوسته',
          subtextEn: '@ 20°C Continuous'
        },
        {
          labelFa: 'گرید بهداشتی آب شرب',
          labelEn: 'Potable Water Hygiene',
          value: 'DVGW / WRAS',
          unit: '—',
          subtextFa: 'بدون انتقال طعم و بو',
          subtextEn: 'Zero Leaching/Odor'
        },
        {
          labelFa: 'پایداری حرارتی (OIT)',
          labelEn: 'Oxidation Induction Time',
          value: '> 25',
          unit: 'min',
          subtextFa: '@ 200°C پایداری اکسایش',
          subtextEn: '@ 200°C Stability'
        }
      ],
      groups: [
        {
          titleFa: 'آزمون‌های شیمیایی و پایدارکننده‌ها',
          titleEn: 'Chemical & Stabilization Tests',
          parameters: [
            { 
              paramFa: 'استاندارد ملی اجباری ایران', 
              paramEn: 'Iranian National Standard', 
              value: 'INSO 14427-2',
              unit: '—',
              statusTagFa: 'نشان ملی',
              statusTagEn: 'Certified License',
              infoFa: 'پروانه معتبر کاربرد علامت استاندارد اجباری ملی ایران با نشان رسمی حک‌شده',
              infoEn: 'Valid Iranian National Standards Organization compliance license'
            },
            { 
              paramFa: 'درصد توزیع دوده کربن بلک (Carbon Black)', 
              paramEn: 'Carbon Black Dispersion', 
              value: '2.25 ± 0.25',
              unit: '%',
              statusTagFa: 'Grade A UV',
              statusTagEn: 'Grade A UV',
              infoFa: 'توزیع یکنواخت دوده جهت محافظت در برابر اشعه فرابنفش خورشید در انبارش روباز',
              infoEn: 'Optimum carbon black dispersion providing durable outdoor UV resistance'
            },
            { 
              paramFa: 'شاخص جریان مذاب (MFR 190°C/5kg)', 
              paramEn: 'Melt Flow Rate (MFR)', 
              value: '0.25 - 0.40',
              unit: 'g/10min',
              statusTagFa: 'اکستروژن گرید',
              statusTagEn: 'Extrusion Grade',
              infoFa: 'شاخص رئولوژی رزین برای جوش‌پذیری کامل و پایداری حرارتی حین اکستروژن کارخانه‌ای',
              infoEn: 'Rheological flow rate parameter ensuring optimum weldability'
            }
          ]
        },
        {
          titleFa: 'آزمون‌های حرارتی و کششی نهایی',
          titleEn: 'Thermal & Tensile Performance',
          parameters: [
            { 
              paramFa: 'درصد ازدیاد طول تا نقطه پارگی (Elongation)', 
              paramEn: 'Elongation at Break', 
              value: '> 350',
              unit: '%',
              statusTagFa: 'انعطاف بالا',
              statusTagEn: 'High Ductility',
              infoFa: 'میزان کشسانی پلیمر پیش از شکست در آزمون کشش طولی مطابق ISO 6259',
              infoEn: 'Tensile elongation capacity before tensile failure conforming to ISO 6259'
            },
            { 
              paramFa: 'برگشت حرارتی طولی (Longitudinal Reversion)', 
              paramEn: 'Longitudinal Thermal Reversion', 
              value: '< 3.0',
              unit: '%',
              statusTagFa: 'تنش‌زدایی کامل',
              statusTagEn: 'Stress-Relieved',
              infoFa: 'میزان تغییر طول لوله پس از گرمادهی در دمای ۱۱۰ درجه به مدت آزمون استاندارد',
              infoEn: 'Max percentage change in pipe length after oven heating per ISO 2505'
            }
          ]
        }
      ]
    },
    {
      id: 'installation',
      num: '05',
      icon: Wrench,
      titleFa: 'الزامات نصب و اجرای ترانشه',
      titleEn: 'Installation & Trenching Requirements',
      summaryFa: `حداقل شعاع خم ${minBendRadius}m · اتصال جوش حرارتی · عمق ۱.۲۰-۱.۵۰m`,
      summaryEn: `Min Bend ${minBendRadius}m · Butt-Fusion · Depth 1.20-1.50m`,
      quickChipsFa: [`شعاع خم ${minBendRadius}m`, 'جوش لب‌به‌لب', 'عمق ۱.۲-۱.۵m'],
      quickChipsEn: [`Bend ${minBendRadius}m`, 'Butt-Fusion', 'Depth 1.2-1.5m'],
      primaryResult: {
        labelFa: 'حداقل شعاع خمش مجاز سرد در ترانشه (Cold Bending Radius)',
        labelEn: 'Minimum Safe Cold-Bending Radius',
        value: `${minBendRadius}`,
        unit: 'm',
        badgeFa: '20x OD (بدون اتصالات)',
        badgeEn: '20x OD (No Fittings)',
        contextFa: `امکان اجرای قوس‌های طبیعی مسیر بدون نیاز به زانویی و بدون ریسک دوپهنی جداره`,
        contextEn: `Enables smooth field curves without elbow fittings or risk of wall buckling`
      },
      keyMetrics: [
        {
          labelFa: 'روش اتصال توصیه شده',
          labelEn: 'Recommended Jointing',
          value: 'Butt-Fusion',
          unit: 'EF',
          subtextFa: 'DVS 2207 Standard',
          subtextEn: 'DVS 2207 Standard'
        },
        {
          labelFa: 'عمق دفن استاندارد ترانشه',
          labelEn: 'Standard Burial Depth',
          value: '1.20 - 1.50',
          unit: 'm',
          subtextFa: 'زیر عمق یخبندان خاک',
          subtextEn: 'Below Frost Line'
        },
        {
          labelFa: 'دمای صفحه اتوی جوشکاری',
          labelEn: 'Fusion Plate Temperature',
          value: '210 ± 10',
          unit: '°C',
          subtextFa: 'ترموستاتیک یکنواخت',
          subtextEn: 'Thermostatic'
        }
      ],
      groups: [
        {
          titleFa: 'الزامات ابعادی و بستر ترانشه',
          titleEn: 'Trench Geometry & Bedding Spec',
          parameters: [
            { 
              paramFa: 'عرض حداقل کف ترانشه (Trench Width)', 
              paramEn: 'Minimum Trench Width', 
              value: `${((diameter + 400) / 1000).toFixed(2)}`,
              unit: 'm',
              statusTagFa: 'OD + 400 mm',
              statusTagEn: 'OD + 400 mm',
              infoFa: 'حداقل عرض کف ترانشه جهت سهولت در عملیات اتصال، تراز لوله و متراکم‌سازی بستر',
              infoEn: 'Recommended trench base width allowing proper bedding compaction and assembly'
            },
            { 
              paramFa: 'ضخامت بستر ماسه‌ای ترانشه (Bedding Sand)', 
              paramEn: 'Sand Bedding Compaction', 
              value: '15',
              unit: 'cm',
              statusTagFa: '۹۵٪ پروکتور',
              statusTagEn: '95% Proctor',
              infoFa: 'خاکریزی ماسه سرندشده فاقد قلوه‌سنگ نوک‌تیز با تراکم ۹۵٪ پروکتور در پیرامون لوله',
              infoEn: 'Fine sand bedding protecting pipe exterior from sharp aggregates (95% Proctor)'
            },
            { 
              paramFa: 'مشخصات خاکریز نهایی ترانشه (Backfill Spec)', 
              paramEn: 'Trench Backfill Spec', 
              value: 'Class II',
              unit: '—',
              statusTagFa: 'تراکم ۹۰٪',
              statusTagEn: '90% Proctor',
              infoFa: 'تراکم لایه‌به‌لای خاکریز با لایه‌های حداکثر ۲۰ سانتی‌متری تا سطح نهایی زمین',
              infoEn: 'Layer-by-layer compacted trench backfilling up to finished ground level'
            }
          ]
        },
        {
          titleFa: 'پارامترهای جوشکاری همجوشی لب‌به‌لب',
          titleEn: 'Butt-Fusion Welding Parameters',
          parameters: [
            { 
              paramFa: 'فشار در فاز ایجاد لبه جوش (Bead-up Pressure)', 
              paramEn: 'Fusion Bead-Up Pressure', 
              value: '1.5',
              unit: 'N/mm²',
              statusTagFa: 'DVS 2207',
              statusTagEn: 'DVS 2207',
              infoFa: 'فشار اعمالی به فک‌های دستگاه جوش در لحظه ایجاد برآمدگی مذاب استاندارد',
              infoEn: 'Initial contact pressure required to generate standard molten polymer bead'
            },
            { 
              paramFa: 'زمان خنک‌کاری جوش تحت فشار (Cooling Time)', 
              paramEn: 'Joint Pressure Cooling Time', 
              value: `${Math.max(6, Math.round(wallThickness * 1.2))}`,
              unit: 'min',
              statusTagFa: 'تحت فشار فک',
              statusTagEn: 'Clamped Cooling',
              infoFa: 'مدت زمان ضروری نگهداری لوله در فک دستگاه جوش تحت فشار هیدرولیک بدون جابجایی',
              infoEn: 'Mandatory joint cooling under hydraulic clamping pressure per DVS 2207'
            }
          ]
        }
      ]
    }
  ];

  return (
    <div className="w-full h-full min-h-0 flex-1 flex flex-col overflow-hidden bg-[#F8FAFD] text-slate-900 font-sans select-none" dir={isFa ? 'rtl' : 'ltr'}>
      {/* ==================================================================== */}
      {/* 1. PRIORITY 1: CURRENT CONFIGURATION (Executive Summary Header)      */}
      {/* ==================================================================== */}
      <header className="bg-white border-b border-[#D8E3F0] shrink-0 z-20 shadow-2xs">
        {/* MOBILE HEADER (<640px) - Progressive, Calm & Space-Efficient */}
        <div className="block sm:hidden px-3 py-2 space-y-1.5">
          {/* Top Control Bar: Back/Edit Button, Exit Button, Step Progress, and Engineering Status */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onBackToConfig}
                className="min-h-[36px] h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 active:bg-slate-100 text-slate-700 text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 shadow-2xs"
                aria-label={isFa ? 'بازگشت به ویرایش پیکربندی' : 'Back to Edit'}
                title={isFa ? 'ویرایش پارامترها' : 'Edit Parameters'}
              >
                {isFa ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                <span>{isFa ? 'ویرایش' : 'Edit'}</span>
              </button>

              <button
                type="button"
                onClick={handleExit}
                className={`min-h-[36px] h-9 px-2.5 rounded-lg border text-[11px] font-bold transition flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 shadow-2xs ${
                  isReviewMode
                    ? 'border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700'
                    : 'border-rose-200/80 hover:border-rose-300 bg-rose-50/60 hover:bg-rose-100/80 active:bg-rose-100 text-rose-700'
                }`}
                aria-label={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Back to Proforma') : (isFa ? 'خروج از محیط مهندسی' : 'Exit Workspace')}
                title={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Back to Proforma') : (isFa ? 'خروج' : 'Exit')}
              >
                {isReviewMode ? (
                  <ArrowLeft className={`w-3.5 h-3.5 text-slate-600 ${isFa ? 'rotate-180' : ''}`} />
                ) : (
                  <LogOut className="w-3.5 h-3.5 text-rose-600" />
                )}
                <span>{isReviewMode ? (isFa ? 'پیش‌فاکتور' : 'Proforma') : (isFa ? 'خروج' : 'Exit')}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10px] font-bold">
                <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                <span>{isFa ? (isReviewMode ? 'ردیف پیش‌فاکتور' : 'تأیید مهندسی') : (isReviewMode ? 'Proforma Item' : 'Validated')}</span>
              </span>

              <span className="px-1.5 py-0.5 rounded-md bg-blue-50 border border-blue-100 text-[#123F8A] text-[9.5px] font-mono font-extrabold">
                {isReviewMode ? (isFa ? 'بررسی ۳D' : '3D Review') : '5 / 5'}
              </span>
            </div>
          </div>

          {/* Unified Product Identity & Configuration Badge (Single Unified Row) */}
          <div className="pt-0.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-xs font-black text-[#123F8A] truncate leading-tight">
                {isFa 
                  ? `لوله پلی‌اتیلن صنعتی ${material}`
                  : `Industrial ${material} PE Pipe`
                }
              </h1>
              <div className="text-[10px] font-mono font-bold text-slate-600 flex items-center gap-1.5 pt-0.5 flex-wrap">
                <span className="text-slate-900 font-extrabold">OD {diameter} mm</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-700 font-extrabold">PN {pressure} Bar</span>
                <span className="text-slate-300">•</span>
                <span className="text-[#123F8A]">SDR {sdr}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500 font-sans font-normal truncate">{industryName}</span>
              </div>
            </div>
          </div>
        </div>

        {/* DESKTOP / TABLET HEADER (>=640px) */}
        <div className="hidden sm:block max-w-[1240px] mx-auto px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
            {/* Product Name, Primary Parameters & Secondary Metadata */}
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                {/* STATUS BADGE */}
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{isFa ? (isReviewMode ? '✓ بررسی پیکربندی ردیف پیش‌فاکتور' : '✓ پیکربندی تأیید شده') : (isReviewMode ? '✓ Proforma Item Configuration' : '✓ Validated Configuration')}</span>
                </span>

                {/* PRODUCT NAME */}
                <h1 className="text-base sm:text-lg lg:text-xl font-black text-[#123F8A] tracking-tight truncate">
                  {isFa 
                    ? `لوله پلی‌اتیلن تک‌جداره صنعتی ${material}`
                    : `Industrial Single-Wall ${material} Polyethylene Pipe`
                  }
                </h1>
              </div>

              {/* PRIMARY PARAMETERS SUMMARY */}
              <div className="flex items-center gap-2 flex-wrap text-xs font-mono font-bold text-slate-800">
                <span className="text-slate-900">OD {diameter} mm</span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-700">PN {pressure} Bar</span>
                <span className="text-slate-300">•</span>
                <span className="text-[#123F8A]">SDR {sdr}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-700">{material}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500 font-sans font-medium text-[11.5px]">{industryName}</span>
              </div>

              {/* SECONDARY METADATA */}
              <p className="text-[11px] text-slate-500 font-normal leading-relaxed">
                {isFa 
                  ? `استاندارد DIN 8074 / ISO 4427 / INSO 14427 · نوع نصب: ${installName}`
                  : `Standards: DIN 8074 / ISO 4427 / INSO 14427 · Installation: ${installName}`
                }
              </p>
            </div>

            {/* Desktop Header Actions: Edit Parameters & Exit Button */}
            <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
              <button
                type="button"
                onClick={onBackToConfig}
                className="h-9 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                title={isFa ? 'ویرایش پارامترهای فنی' : 'Edit Parameters'}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>{isFa ? 'ویرایش پارامترها' : 'Edit Parameters'}</span>
              </button>

              <button
                type="button"
                onClick={handleExit}
                className={`h-9 px-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 ${
                  isReviewMode
                    ? 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700'
                    : 'border-rose-200/80 hover:border-rose-300 bg-white hover:bg-rose-50 active:bg-rose-100 text-rose-700'
                }`}
                title={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Return to Proforma') : (isFa ? 'خروج از محیط مهندسی' : 'Exit Workspace')}
              >
                {isReviewMode ? (
                  <ArrowLeft className={`w-3.5 h-3.5 text-slate-600 ${isFa ? 'rotate-180' : ''}`} />
                ) : (
                  <LogOut className="w-3.5 h-3.5 text-rose-600" />
                )}
                <span>{isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Back to Proforma') : (isFa ? 'خروج' : 'Exit')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* 2. MAIN SCROLLABLE CONTENT AREA                                      */}
      {/* ==================================================================== */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 pb-36 lg:pb-8">
        <div className="max-w-[1240px] mx-auto space-y-4 sm:space-y-6">

          {/* ==================================================================== */}
          {/* SECTION A: 3D PREVIEW & ORDER SPECIFICATION                          */}
          {/* ==================================================================== */}
          <section aria-labelledby="product-viewer-heading" className="space-y-2 sm:space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h2 id="product-viewer-heading" className="text-xs sm:text-base font-black text-[#123F8A]">
                  {isFa ? 'نمای محصول و دوقلوی دیجیتال' : '3D Product Viewer & Digital Twin'}
                </h2>
                <span className="text-xs text-slate-400 font-normal hidden sm:inline">
                  {isFa ? '— مدل مهندسی مطابق با پیکربندی انتخاب‌شده' : '— Engineering model matching active configuration'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
              
              {/* DIGITAL TWIN 3D CAD VIEWER (8 Cols on Desktop) */}
              <div 
                ref={viewerContainerRef}
                className={`lg:col-span-8 bg-[#080E18] rounded-xl sm:rounded-2xl border border-slate-800 shadow-md relative flex flex-col h-[320px] xs:h-[350px] sm:h-[400px] lg:h-full min-h-[320px] lg:min-h-[480px] transition-all duration-150 ${
                  isViewerFullscreen ? '!overflow-visible z-50' : 'overflow-hidden z-0'
                }`}
              >
                <PipeSimulator
                  config={pipeConfig}
                  lang={lang}
                  className="w-full h-full"
                  showAnnotationsDefault={true}
                  onFullscreenChange={setIsViewerFullscreen}
                />
              </div>

              {/* ORDER & QUANTITY SPECIFICATION (4 Cols on Desktop, dedicated clean hierarchy on mobile) */}
              <div className="lg:col-span-4 bg-white rounded-xl sm:rounded-2xl border border-[#D8E3F0] shadow-xs p-3.5 sm:p-4.5 flex flex-col justify-between space-y-3 h-full">
                
                <div className="space-y-2.5 sm:space-y-3">
                  {/* Title & Live Status Bar */}
                  <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] sm:text-[10.5px] font-mono font-bold text-[#123F8A] uppercase tracking-wider block">
                        {isFa ? 'تنظیمات پیکربندی سفارش' : 'ORDER SPECIFICATION'}
                      </span>
                      <h3 className="text-xs sm:text-sm font-black text-slate-900">
                        {isFa ? 'طول شاخه و تعداد تولید' : 'Branch Length & Quantity'}
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/80 flex items-center gap-1 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse"></span>
                      {isFa ? 'دوقلوی برخط' : 'Live Sync'}
                    </span>
                  </div>

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* GROUP 1: PRIMARY EDITABLE PARAMETERS (USER INPUTS)           */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  <div className="space-y-2.5">
                    
                    {/* Parameter 1: Branch Length Selector */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold">{isFa ? 'طول هر شاخه لوله' : 'Branch Length'}</span>
                        <span className="font-mono text-[#123F8A] font-black text-xs">{selectedBranchLength} {isFa ? 'متر' : 'm'}</span>
                      </div>

                      {/* Segmented Option Control (Touch-friendly 44px min-height on mobile) */}
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {[6, 12, 50].map((len) => {
                          const isSelected = selectedBranchLength === len;
                          return (
                            <button
                              key={len}
                              type="button"
                              onClick={() => handleBranchLengthChange(len)}
                              className={`min-h-[42px] sm:min-h-[38px] py-1.5 px-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer text-center flex flex-col items-center justify-center select-none active:scale-98 ${
                                isSelected
                                  ? 'border-[#123F8A] bg-blue-50/80 text-[#123F8A] ring-2 ring-[#123F8A]/20 shadow-2xs font-black'
                                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 active:bg-slate-50'
                              }`}
                            >
                              <span className="leading-tight">{len} {isFa ? 'متر' : 'm'}</span>
                              {len === 50 && (
                                <span className="text-[9.5px] font-sans font-normal text-slate-500 leading-tight">
                                  {isFa ? 'کلاف پیوسته' : 'Coil'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Parameter 2: Quantity Stepper Counter & Presets */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold">{isFa ? 'تعداد شاخه / کلاف' : 'Quantity (Units)'}</span>
                        <span className="font-mono text-slate-900 font-black text-xs">{selectedQuantity} {isFa ? 'عدد' : 'Units'}</span>
                      </div>

                      {/* Stepper with 44px touch targets on mobile */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(Math.max(1, selectedQuantity - 1))}
                          className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-lg transition cursor-pointer active:scale-95 shrink-0 shadow-2xs"
                          aria-label={isFa ? 'کاهش تعداد' : 'Decrease quantity'}
                        >
                          −
                        </button>

                        <div className="relative flex-1">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={selectedQuantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val)) {
                                handleQuantityChange(val);
                              }
                            }}
                            onBlur={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (isNaN(val) || val < 1) {
                                handleQuantityChange(1);
                              }
                            }}
                            className="w-full h-10 sm:h-9 rounded-xl border border-slate-200 bg-slate-50/70 text-center font-mono font-black text-sm sm:text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#123F8A] focus:bg-white transition"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuantityChange(selectedQuantity + 1)}
                          className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-lg transition cursor-pointer active:scale-95 shrink-0 shadow-2xs"
                          aria-label={isFa ? 'افزایش تعداد' : 'Increase quantity'}
                        >
                          +
                        </button>
                      </div>

                      {/* Secondary Quick Quantity Presets */}
                      <div className="flex items-center gap-1 pt-0.5">
                        {[10, 20, 50, 100].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleQuantityChange(preset)}
                            className={`flex-1 min-h-[30px] py-0.5 text-[11px] font-mono font-bold rounded-lg border transition cursor-pointer active:scale-95 ${
                              selectedQuantity === preset
                                ? 'bg-blue-50 border-[#123F8A] text-[#123F8A] shadow-2xs'
                                : 'bg-slate-50/80 border-slate-200 text-slate-600 hover:bg-slate-100 active:bg-slate-200'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* ──────────────────────────────────────────────────────────── */}
                  {/* GROUP 2: CALCULATED RESULTS (ENGINEERING OUTPUTS)            */}
                  {/* ──────────────────────────────────────────────────────────── */}
                  <div className="p-2.5 sm:p-3 rounded-xl bg-[#F8FAFD] border border-[#D8E3F0] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                        {isFa ? 'نتیجه محاسبات مهندسی' : 'CALCULATED RESULTS'}
                      </span>
                      <span className="text-[10px] font-sans text-slate-400">
                        {isFa ? 'محاسبه خودکار' : 'Auto-computed'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">{isFa ? 'مجموع متراژ لوله:' : 'Total Length:'}</span>
                      <span className="font-mono font-black text-xs sm:text-sm text-[#123F8A]">
                        {totalMeters.toLocaleString()} <span className="text-xs font-normal text-slate-500">{isFa ? 'متر' : 'm'}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">{isFa ? 'وزن تقریبی بار:' : 'Estimated Weight:'}</span>
                      <span className="font-mono font-black text-xs sm:text-sm text-slate-900">
                        {totalWeightKg.toLocaleString()} <span className="text-xs font-normal text-slate-500">kg</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                      <span className="text-slate-600 font-medium">{isFa ? 'شرایط نصب خط:' : 'Installation Type:'}</span>
                      <span className="font-bold text-slate-800 text-xs truncate max-w-[140px] text-end">{installName}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Button in Order Specification Card — Always visible, no scrolling needed! */}
                <div className="pt-2 border-t border-slate-100">
                  <ProformaActionButton
                    buttonState={buttonState}
                    isAdding={isAdding}
                    isAddedToCart={isAddedToCart}
                    onAddToCart={handleAddToCart}
                    onGoToProforma={handleGoToProforma}
                    isFa={isFa}
                    variant="compact"
                    isReviewMode={isReviewMode}
                  />
                </div>

              </div>

            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION B: ENGINEERING VALIDATION STATUS                             */}
          {/* ==================================================================== */}
          <section aria-labelledby="engineering-validation-heading" className="space-y-2">
            <div className="bg-[#FBFEFC] border border-emerald-200/90 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3">
              
              {/* Header & Status Declaration */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <h2 id="engineering-validation-heading" className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <span>{isFa ? 'اعتبارسنجی مهندسی:' : 'Engineering Validation:'}</span>
                      <span className="text-emerald-700 font-extrabold">{isFa ? 'تأیید شد' : 'Confirmed'}</span>
                    </h2>
                  </div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-2xl">
                    {isFa 
                      ? 'کلیه محاسبات ضخامت دیواره، هیدرولیک و انطباق استاندارد DIN 8074 / INSO 14427 تأیید شدند.'
                      : 'Wall thickness, hydraulic pressure, and DIN 8074 / INSO 14427 standard compliance are fully verified.'
                    }
                  </p>
                </div>

                {/* Secondary Validation Details Toggle (44px touch safe on mobile) */}
                <button
                  type="button"
                  onClick={() => setShowValidationDetails(!showValidationDetails)}
                  className="min-h-[40px] sm:min-h-[36px] text-xs font-bold text-slate-700 hover:text-emerald-800 bg-white hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-300 px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 self-start sm:self-auto shadow-2xs active:scale-98"
                  aria-expanded={showValidationDetails}
                >
                  <span>{showValidationDetails ? (isFa ? 'بستن جزئیات' : 'Hide Details') : (isFa ? 'مشاهده جزئیات اعتبارسنجی' : 'View Validation Details')}</span>
                  {showValidationDetails ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
                </button>
              </div>

              {/* 4 Compact Engineering Checkpoints (2-col grid on mobile, 4-col on tablet/desktop) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5 pt-2 border-t border-emerald-100/80">
                
                {/* Checkpoint 1: Standard Compliance */}
                <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/80 space-y-0.5 shadow-2xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[10.5px] font-medium">
                    <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                    <span>{isFa ? 'انطباق استاندارد' : 'Standard'}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-900 block truncate" title="DIN 8074 / ISO 4427">
                    DIN 8074 / ISO 4427
                  </span>
                </div>

                {/* Checkpoint 2: Safety Factor */}
                <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/80 space-y-0.5 shadow-2xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[10.5px] font-medium">
                    <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                    <span>{isFa ? 'ضریب اطمینان' : 'Safety Factor'}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-900 block">
                    SF 1.65 <span className="text-[10px] font-normal text-slate-500">(C=1.25)</span>
                  </span>
                </div>

                {/* Checkpoint 3: Working Pressure */}
                <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/80 space-y-0.5 shadow-2xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[10.5px] font-medium">
                    <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                    <span>{isFa ? 'فشار کاری مجاز' : 'Working Pressure'}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-700 block">
                    PN {pressure} Bar
                  </span>
                </div>

                {/* Checkpoint 4: Manufacturing Readiness */}
                <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-slate-200/80 space-y-0.5 shadow-2xs">
                  <div className="flex items-center gap-1 text-slate-500 text-[10.5px] font-medium">
                    <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                    <span>{isFa ? 'امکان‌سنجی تولید' : 'Feasibility'}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-800 block truncate">
                    {isFa ? 'آماده تولید کارخانه‌ای' : 'Production Ready'}
                  </span>
                </div>

              </div>

              {/* Expandable Detailed Technical Qualification Indices */}
              <AnimatePresence>
                {showValidationDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden pt-2 border-t border-emerald-100/90"
                  >
                    <div className="bg-slate-50/90 rounded-xl p-3 sm:p-3.5 border border-slate-200/70 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-xs">
                          {isFa ? 'شاخص‌های تفصیلی تایید صلاحیت فنی و محاسباتی:' : 'Detailed Technical Qualification Indices:'}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-500">{isFa ? 'استاندارد کارخانه' : 'Factory Std'}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-slate-700">
                        <div className="p-2 rounded-lg bg-white border border-slate-200/60 space-y-0.5">
                          <span className="text-[10px] text-slate-500 block font-sans">{isFa ? 'تنش طراحی مجاز (σs)' : 'Design Stress (σs)'}</span>
                          <span className="font-bold text-slate-900 block">8.0 MPa</span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-slate-200/60 space-y-0.5">
                          <span className="text-[10px] text-slate-500 block font-sans">{isFa ? 'تست هیدرواستاتیک' : 'Proof Pressure'}</span>
                          <span className="font-bold text-emerald-700 block">{proofPressure} bar <span className="text-[9.5px] font-normal text-slate-500">(1.5x)</span></span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-slate-200/60 space-y-0.5">
                          <span className="text-[10px] text-slate-500 block font-sans">{isFa ? 'عمر مفید طراحی' : 'Design Life'}</span>
                          <span className="font-bold text-[#123F8A] block">50+ {isFa ? 'سال' : 'Yrs'} <span className="text-[9.5px] font-normal text-slate-500">@20°C</span></span>
                        </div>
                        <div className="p-2 rounded-lg bg-white border border-slate-200/60 space-y-0.5">
                          <span className="text-[10px] text-slate-500 block font-sans">{isFa ? 'تاییدیه بهداشتی شرب' : 'Potable Approval'}</span>
                          <span className="font-bold text-slate-900 block text-[11px]">DVGW / WRAS</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION C: KEY TECHNICAL PARAMETERS / SPECIFICATION SUMMARY (R18)    */}
          {/* ==================================================================== */}
          <section aria-labelledby="key-tech-parameters-heading" className="space-y-3">
            <div className="bg-white rounded-2xl border border-[#D8E3F0] p-3.5 sm:p-5 shadow-2xs space-y-4">
              
              {/* SECTION HEADER & COMPLIANCE BADGE */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#123F8A]" />
                  <h2 id="key-tech-parameters-heading" className="text-xs sm:text-sm font-black text-slate-900">
                    {isFa ? 'خلاصه مشخصات فنی و نتایج مهندسی' : 'Key Technical Specifications'}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-[10.5px] sm:text-[11px] font-mono text-slate-500">
                  <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-200/80">
                    {isFa ? '✓ محاسبه‌شده و معتبر' : '✓ Verified & Computed'}
                  </span>
                  <span className="text-slate-300 hidden sm:inline">•</span>
                  <span className="hidden sm:inline">DIN 8074 / ISO 4427</span>
                </div>
              </div>

              {/* THREE-LEVEL STRUCTURED SPECIFICATION GRID */}
              <div className="space-y-3.5">
                
                {/* ──────────────────────────────────────────────────────────── */}
                {/* LEVEL 1: CORE SPECIFICATIONS (PRIMARY ENGINEERING METRICS)   */}
                {/* ──────────────────────────────────────────────────────────── */}
                <div className="bg-[#F8FAFD] rounded-xl border border-[#D8E3F0] p-3 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5 text-[#123F8A]" />
                      <span className="text-xs font-bold text-slate-800">
                        {isFa ? 'مشخصات اصلی و پارامترهای پایه‌ای' : 'Core Specifications'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-medium text-slate-400">LEVEL 01</span>
                  </div>

                  {/* Core 4-column Grid on Desktop, 2-column on Mobile */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    
                    {/* Nominal OD */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'قطر خارجی (OD)' : 'Nominal OD'}
                      </span>
                      <div className="text-base sm:text-lg font-black font-mono text-slate-900 leading-tight">
                        {diameter} <span className="text-xs font-medium text-slate-500 font-sans">mm</span>
                      </div>
                      <span className="text-[10.5px] text-slate-400 block font-mono">DN {diameter}</span>
                    </div>

                    {/* Pressure Rating */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'رده فشاری (PN)' : 'Pressure Rating'}
                      </span>
                      <div className="text-base sm:text-lg font-black font-mono text-emerald-700 leading-tight">
                        PN {pressure} <span className="text-xs font-medium text-emerald-600 font-sans">Bar</span>
                      </div>
                      <span className="text-[10.5px] text-slate-400 block font-mono">{(pressure / 10).toFixed(1)} MPa</span>
                    </div>

                    {/* Standard Dimension Ratio */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'نسبت ابعادی (SDR)' : 'Dimension Ratio'}
                      </span>
                      <div className="text-base sm:text-lg font-black font-mono text-[#123F8A] leading-tight">
                        SDR {sdr}
                      </div>
                      <span className="text-[10.5px] text-slate-400 block font-mono">OD/e Ratio</span>
                    </div>

                    {/* Material & Grade */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'پلیمر و گرید' : 'Material Grade'}
                      </span>
                      <div className="text-base sm:text-lg font-black font-mono text-slate-900 leading-tight">
                        {material}
                      </div>
                      <span className="text-[10.5px] text-slate-400 block font-sans">{isFa ? 'پلی‌اتیلن سنگین' : 'High Density HDPE'}</span>
                    </div>

                  </div>
                </div>

                {/* ──────────────────────────────────────────────────────────── */}
                {/* LEVEL 2: CALCULATED ENGINEERING RESULTS (PHYSICAL & FLOW)    */}
                {/* ──────────────────────────────────────────────────────────── */}
                <div className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-4 space-y-3 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-xs font-bold text-slate-800">
                        {isFa ? 'نتایج محاسبات هندسی، هیدرولیکی و مکانیکی' : 'Calculated Engineering Results'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-medium text-slate-400">LEVEL 02</span>
                  </div>

                  {/* 6 Metric Grid (2-col mobile, 3-col tablet, 6-col desktop) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
                    
                    {/* Wall Thickness */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'ضخامت دیواره (e)' : 'Wall Thickness'}
                      </span>
                      <div className="text-base font-black font-mono text-[#123F8A] leading-tight">
                        {wallThickness} <span className="text-xs font-medium text-slate-400 font-sans">mm</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">tol: +{((wallThickness * 0.1) + 0.2).toFixed(1)}mm</span>
                    </div>

                    {/* Inside Diameter */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'قطر داخلی (ID)' : 'Useful Bore'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {insideDiameter} <span className="text-xs font-medium text-slate-400 font-sans">mm</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'مجرای مفید جریان' : 'Hydraulic Area'}</span>
                    </div>

                    {/* Linear Weight */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'وزن خطی' : 'Linear Weight'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {weightPerMeter} <span className="text-xs font-medium text-slate-400 font-sans">kg/m</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">ρ = 0.955 g/cm³</span>
                    </div>

                    {/* Design Flow */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'ظرفیت دبی طراحی' : 'Design Flow'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {flowRateLs} <span className="text-xs font-medium text-slate-400 font-sans">L/s</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">{flowRateM3h} m³/h @1.45m/s</span>
                    </div>

                    {/* Proof Pressure */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'تست هیدرواستاتیک' : 'Proof Pressure'}
                      </span>
                      <div className="text-base font-black font-mono text-emerald-700 leading-tight">
                        {proofPressure} <span className="text-xs font-medium text-emerald-600 font-sans">Bar</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">1.5x PN (100h)</span>
                    </div>

                    {/* Safety Factor */}
                    <div className="space-y-0.5">
                      <span className="text-xs text-slate-500 font-medium block">
                        {isFa ? 'ضریب اطمینان' : 'Safety Factor'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        SF 1.65
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">C = 1.25 Design</span>
                    </div>

                  </div>
                </div>

                {/* ──────────────────────────────────────────────────────────── */}
                {/* LEVEL 3: REFERENCE METADATA & OPERATIONAL CONDITIONS         */}
                {/* ──────────────────────────────────────────────────────────── */}
                <div className="bg-slate-50/80 rounded-xl p-2.5 sm:p-3 border border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                      {isFa ? 'شرایط بهره‌برداری:' : 'OPERATING CONDITIONS:'}
                    </span>
                    <span className="font-bold text-slate-800">{industryName}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-600">{installName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                    <span>MRS 10.0 MPa</span>
                    <span className="text-slate-300">•</span>
                    <span>σs = 8.0 MPa</span>
                  </div>
                </div>

              </div>

            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION D: DETAILED TECHNICAL SPECIFICATIONS (R19 ENGINEERING REPORT)*/}
          {/* ==================================================================== */}
          <section aria-labelledby="technical-details-heading" className="space-y-3">
            <div className="px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#123F8A] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    {isFa ? 'اطلاعات تفصیلی مهندسی' : 'ENGINEERING SPECS'}
                  </span>
                  <h2 id="technical-details-heading" className="text-xs sm:text-sm font-black text-slate-900">
                    {isFa ? 'اطلاعات مهندسی تفصیلی و مشخصات فنی' : 'Detailed Engineering Specifications'}
                  </h2>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  {isFa 
                    ? 'برای دسترسی به داده‌های عمیق‌تر محاسباتی، هیدرولیکی، مکانیکی و استانداردی، بخش موردنظر را باز فرمایید.'
                    : 'Expand individual sections for deep hydraulic, mechanical, standards, and installation specifications.'
                  }
                </p>
              </div>

              {/* Quick Toggle Control */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === null ? 0 : null)}
                  className="min-h-[36px] text-xs font-semibold text-[#123F8A] hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 px-3 py-1.5 rounded-xl border border-blue-200/60 transition cursor-pointer flex items-center gap-1.5 active:scale-98"
                >
                  <span>{openAccordion === null ? (isFa ? 'نمایش بخش اول' : 'Expand Section 01') : (isFa ? 'بستن همه' : 'Collapse All')}</span>
                  {openAccordion === null ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Accordion Group (5 Clean Rows - Mobile First Engineering Report) */}
            <div className="bg-white rounded-2xl border border-[#D8E3F0] shadow-2xs divide-y divide-slate-100 overflow-hidden">
              {accordionItems.map((sec, idx) => {
                const IconComp = sec.icon;
                const isOpen = openAccordion === idx;
                const summaryText = isFa ? sec.summaryFa : sec.summaryEn;
                const chips = (isFa ? sec.quickChipsFa : sec.quickChipsEn) || [];
                return (
                  <div key={sec.id} className="transition-colors">
                    {/* Collapsed/Header Row - Minimum 48px touch target with full row tappability */}
                    <button
                      type="button"
                      onClick={() => toggleAccordion(idx)}
                      className={`w-full min-h-[52px] px-3.5 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between text-start cursor-pointer transition ${
                        isOpen ? 'bg-slate-50/90' : 'hover:bg-slate-50/50'
                      }`}
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2 rtl:pr-0 rtl:pl-2">
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-[11px] sm:text-xs text-[#123F8A] bg-blue-50 px-1.5 sm:px-2 py-0.5 rounded-lg border border-blue-100">
                            {sec.num}
                          </span>
                          <div className={`p-1.5 sm:p-2 rounded-xl shrink-0 transition-colors ${
                            isOpen ? 'bg-[#123F8A] text-white shadow-2xs' : 'bg-slate-100 text-slate-700'
                          }`}>
                            <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                            {isFa ? sec.titleFa : sec.titleEn}
                          </span>
                          {/* Clean concise summary strip on collapsed state */}
                          <div className="flex items-center gap-1.5 mt-1 overflow-x-hidden flex-wrap">
                            {chips.slice(0, 3).map((chip, cIdx) => (
                              <span 
                                key={cIdx} 
                                className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100/90 text-slate-700 font-mono font-bold text-[10px] sm:text-[10.5px] whitespace-nowrap"
                              >
                                {chip}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
                          {isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'مشاهده جزئیات' : 'View Specs')}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#123F8A]' : 'text-slate-400'
                        }`} />
                      </div>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: 'easeInOut' }}
                          className="overflow-hidden bg-[#FAFCFF] border-t border-slate-200/80"
                        >
                          <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
                            {/* TIER 1: PRIMARY ENGINEERING RESULT (Sleek High-Contrast Banner) */}
                            {sec.primaryResult && (
                              <div className="bg-white rounded-xl border border-[#123F8A]/20 p-3 sm:p-4 shadow-2xs relative overflow-hidden">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 relative z-10">
                                  <div className="space-y-0.5 min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#123F8A]" />
                                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#123F8A]">
                                        {isFa ? 'نتیجه شاخص محاسباتی (Primary Design Spec)' : 'PRIMARY DESIGN RESULT'}
                                      </span>
                                    </div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                                      {isFa ? sec.primaryResult.labelFa : sec.primaryResult.labelEn}
                                    </h4>
                                    <p className="text-[10.5px] sm:text-xs text-slate-500 leading-relaxed max-w-2xl">
                                      {isFa ? sec.primaryResult.contextFa : sec.primaryResult.contextEn}
                                    </p>
                                  </div>

                                  <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center gap-2 shrink-0 bg-slate-50 sm:bg-transparent p-2 sm:p-0 rounded-lg border sm:border-0 border-slate-100">
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="text-xl sm:text-2xl lg:text-3xl font-mono font-black text-[#123F8A] tracking-tight">
                                        {sec.primaryResult.value}
                                      </span>
                                      {sec.primaryResult.unit && sec.primaryResult.unit !== '—' && (
                                        <span className="text-xs sm:text-sm font-mono font-bold text-slate-600">
                                          {sec.primaryResult.unit}
                                        </span>
                                      )}
                                    </div>
                                    {sec.primaryResult.badgeFa && (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#123F8A]/10 text-[#123F8A] border border-[#123F8A]/20">
                                        {isFa ? sec.primaryResult.badgeFa : sec.primaryResult.badgeEn}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* TIER 2: KEY PERFORMANCE METRICS (3-Column Direct Spec Grid) */}
                            {sec.keyMetrics && sec.keyMetrics.length > 0 && (
                              <div className="space-y-1.5">
                                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                  <span>{isFa ? 'پارامترهای عملکردی و فیزیکی کلیدی' : 'CORE PERFORMANCE METRICS'}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                  {sec.keyMetrics.map((km, kIdx) => (
                                    <div 
                                      key={kIdx} 
                                      className="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3.5 shadow-2xs hover:border-[#123F8A]/40 transition-colors flex flex-col justify-between"
                                    >
                                      <span className="text-[10px] sm:text-[11.5px] text-slate-500 font-medium truncate">
                                        {isFa ? km.labelFa : km.labelEn}
                                      </span>
                                      <div className="my-1 flex items-baseline gap-1">
                                        <span className="text-base sm:text-xl font-mono font-black text-slate-900 tracking-tight">
                                          {km.value}
                                        </span>
                                        {km.unit && km.unit !== '—' && (
                                          <span className="text-[10px] sm:text-xs font-mono font-semibold text-slate-500">
                                            {km.unit}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[9px] sm:text-[10.5px] text-slate-400 font-mono truncate">
                                        {isFa ? km.subtextFa : km.subtextEn}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* TIER 3: STRUCTURED TECHNICAL GROUPS (Clean Engineering Spec Sheets) */}
                            {sec.groups && sec.groups.length > 0 && (
                              <div className="space-y-3 pt-1">
                                <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700">
                                      {isFa ? 'گروه‌های مشخصات و الزامات مهندسی' : 'TECHNICAL SPECIFICATION GROUPS'}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    ISO 4427 / DIN 8074
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                  {sec.groups.map((grp, gIdx) => (
                                    <div 
                                      key={gIdx} 
                                      className="bg-white rounded-xl border border-slate-200/90 p-3 sm:p-4 shadow-2xs space-y-2.5"
                                    >
                                      {/* Sub-group Header */}
                                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                        <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                          <span className="w-1.5 h-3 bg-[#123F8A] rounded-xs shrink-0" />
                                          <span>{isFa ? grp.titleFa : grp.titleEn}</span>
                                        </h5>
                                        <span className="text-[9.5px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-100">
                                          {grp.parameters.length} {isFa ? 'پارامتر' : 'params'}
                                        </span>
                                      </div>

                                      {/* Parameters in Group - Clean Spec Row Format */}
                                      <div className="divide-y divide-slate-100">
                                        {grp.parameters.map((param, pIdx) => {
                                          const tooltipKey = `${sec.id}-${gIdx}-${pIdx}`;
                                          return (
                                            <div 
                                              key={pIdx} 
                                              className="py-2.5 first:pt-0 last:pb-0 space-y-1"
                                            >
                                              {/* Parameter Label & Value/Unit/Badge in one clear responsive row */}
                                              <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                  <span className="text-xs font-medium text-slate-700 truncate" title={isFa ? param.paramFa : param.paramEn}>
                                                    {isFa ? param.paramFa : param.paramEn}
                                                  </span>
                                                  
                                                  {param.infoFa && (
                                                    <div className="relative group shrink-0">
                                                      <button
                                                        type="button"
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          setActiveTooltip(activeTooltip === tooltipKey ? null : tooltipKey);
                                                        }}
                                                        className="text-slate-400 hover:text-[#123F8A] transition cursor-pointer p-0.5 rounded"
                                                        aria-label="More information"
                                                      >
                                                        <HelpCircle className="w-3 h-3" />
                                                      </button>
                                                      <div className={`absolute z-30 bottom-full mb-1.5 end-0 w-60 p-2.5 bg-slate-900 text-white text-[10.5px] font-sans leading-relaxed rounded-xl shadow-lg border border-slate-700 pointer-events-none transition-opacity ${
                                                        activeTooltip === tooltipKey ? 'opacity-100 block' : 'opacity-0 hidden group-hover:opacity-100 group-hover:block'
                                                      }`}>
                                                        {isFa ? param.infoFa : param.infoEn}
                                                        <div className="absolute top-full end-2 -mt-1 border-4 border-transparent border-t-slate-900" />
                                                      </div>
                                                    </div>
                                                  )}
                                                </div>

                                                {/* Value, Unit & Status Tag */}
                                                <div className="flex items-center gap-1.5 shrink-0">
                                                  <div className="flex items-baseline gap-1">
                                                    <span className="text-xs sm:text-sm font-mono font-black text-slate-900">
                                                      {param.value}
                                                    </span>
                                                    {param.unit && param.unit !== '—' && (
                                                      <span className="text-[10px] sm:text-xs font-mono font-medium text-slate-500">
                                                        {param.unit}
                                                      </span>
                                                    )}
                                                  </div>

                                                  {param.statusTagFa && (
                                                    <span className="text-[9.5px] font-sans px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold border border-slate-200/80 shrink-0">
                                                      {isFa ? param.statusTagFa : param.statusTagEn}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>

                                              {/* Short Contextual Note */}
                                              {param.infoFa && (
                                                <p className="text-[10px] text-slate-400 leading-relaxed">
                                                  {isFa ? param.infoFa : param.infoEn}
                                                </p>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION E: COMMERCIAL HANDOFF & PROFORMA CONVERSION                 */}
          {/* ==================================================================== */}
          <section aria-labelledby="commercial-handoff-heading" className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 border-t border-[#D8E3F0]">
            
            {/* Real-time Confirmation Feedback Banner (Visible upon addition or in review mode) */}
            <AnimatePresence>
              {(isAddedToCart || isReviewMode) && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.99 }}
                  transition={{ duration: 0.2 }}
                  className="bg-emerald-50/90 border border-emerald-500/80 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl bg-emerald-600 text-white shrink-0 shadow-2xs flex items-center justify-center">
                      <Check className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[3]" />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs sm:text-sm font-black text-emerald-950">
                          {isFa 
                            ? (isReviewMode ? 'پیکربندی موجود در پیش‌فاکتور (حالت بررسی)' : 'پیکربندی به پیش‌فاکتور افزوده شد')
                            : (isReviewMode ? 'Existing Proforma Item (Review Mode)' : 'Added to Proforma Invoice')
                          }
                        </span>
                        <span className="text-[10.5px] font-mono font-bold bg-emerald-200/60 text-emerald-900 px-1.5 py-0.5 rounded">
                          {selectedQuantity} {isFa ? 'شاخه' : 'Units'} ({totalMeters.toLocaleString()} m)
                        </span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-emerald-800 font-medium leading-tight">
                        {isFa
                          ? (isReviewMode 
                              ? 'این ردیف قبلاً در پیش‌فاکتور ثبت شده است. می‌توانید مدل ۳D و محاسبات را بررسی و با دکمه زیر به پیش‌فاکتور بازگردید.'
                              : 'ردیف سفارش ثبت شد. می‌توانید پیش‌فاکتور رسمی را مشاهده یا پارامترها را ویرایش کنید.')
                          : (isReviewMode
                              ? 'This line is already in your proforma. Review the 3D model and parameters, then return to proforma.'
                              : 'Order line registered. You can review the proforma or adjust configuration.')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 pt-1 sm:pt-0">
                    <button
                      type="button"
                      onClick={handleGoToProforma}
                      className="flex-1 sm:flex-none min-h-[40px] h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <FileText className="w-4 h-4 text-emerald-100" />
                      <span>{isFa ? 'مشاهده پیش‌فاکتور' : 'View Proforma'}</span>
                      {isFa ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reassuring Conversion Card */}
            <div className="bg-white rounded-xl sm:rounded-2xl border border-[#D8E3F0] p-4 sm:p-6 shadow-2xs space-y-3.5 sm:space-y-4">
              
              {/* Header & Verification Reassurance */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <h2 id="commercial-handoff-heading" className="text-xs sm:text-base font-black text-slate-900">
                      {isFa 
                        ? (isReviewMode ? 'بررسی مشخصات فنی ردیف پیش‌فاکتور' : 'تأیید نهایی و صدور پیش‌فاکتور')
                        : (isReviewMode ? 'Proforma Item Engineering Review' : 'Final Validation & Proforma Order')
                      }
                    </h2>
                  </div>
                  
                  {/* Reassurance Subtext */}
                  <p className="text-[11px] sm:text-xs text-slate-500 font-normal">
                    {isFa 
                      ? (isReviewMode 
                          ? '✓ این آیتم در پیش‌فاکتور شما ثبت است · مدل سه‌بعدی و محاسبات مهندسی بررسی شد · آماده بازگشت به پیش‌فاکتور'
                          : '✓ پیکربندی بررسی و تأیید شد · استاندارد DIN 8074 / ISO 4427 · آماده صدور پیش‌فاکتور رسمی'
                        )
                      : (isReviewMode
                          ? '✓ Registered in active proforma · 3D model & engineering parameters verified · Ready to return'
                          : '✓ Configuration Reviewed & Validated · DIN 8074 / ISO 4427 · Ready for Official Proforma'
                        )
                    }
                  </p>
                </div>

                {/* Live Order Metrics Readout */}
                <div className="flex items-center gap-2 flex-wrap text-xs shrink-0 font-mono">
                  <div className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-700">
                    <span className="text-slate-400 font-sans text-[10.5px] me-1">{isFa ? 'متراژ:' : 'Length:'}</span>
                    <span className="font-bold text-[#123F8A]">{totalMeters.toLocaleString()} {isFa ? 'متر' : 'm'}</span>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-700">
                    <span className="text-slate-400 font-sans text-[10.5px] me-1">{isFa ? 'وزن:' : 'Weight:'}</span>
                    <span className="font-bold text-slate-900">{totalWeightKg.toLocaleString()} kg</span>
                  </div>
                </div>
              </div>

              {/* Action Hierarchy: Primary CTA (Add/View Proforma) > Secondary (Edit) > Tertiary (Consultation) */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                
                {/* Secondary & Tertiary Actions (Left/Start) */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={onBackToConfig}
                    className="min-h-[44px] sm:min-h-[40px] h-10 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs active:scale-98"
                    title={isFa ? 'ویرایش پارامترهای فنی' : 'Edit Parameters'}
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isFa ? 'ویرایش پارامترها' : 'Edit Parameters'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExit}
                    className={`min-h-[44px] sm:min-h-[40px] h-10 px-3.5 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs active:scale-98 ${
                      isReviewMode
                        ? 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700'
                        : 'border-rose-200/80 hover:border-rose-300 bg-white hover:bg-rose-50/80 active:bg-rose-100 text-rose-700'
                    }`}
                    title={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Return to Proforma') : (isFa ? 'خروج از محیط مهندسی' : 'Exit Workspace')}
                  >
                    {isReviewMode ? (
                      <ArrowLeft className={`w-3.5 h-3.5 text-slate-600 ${isFa ? 'rotate-180' : ''}`} />
                    ) : (
                      <LogOut className="w-3.5 h-3.5 text-rose-600" />
                    )}
                    <span>{isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Back to Proforma') : (isFa ? 'خروج' : 'Exit')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNavigateToContact}
                    className="min-h-[44px] sm:min-h-[40px] h-10 px-3 rounded-xl border border-transparent hover:border-slate-200 text-slate-600 hover:text-[#123F8A] active:bg-slate-100 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-slate-400" />
                    <span>{isFa ? 'مشاوره مهندسی' : 'Consultation'}</span>
                  </button>
                </div>

                {/* Primary CTA (Right/End) - Strong Visual Treatment with smooth animation */}
                <div className="flex items-center">
                  <ProformaActionButton
                    buttonState={buttonState}
                    isAdding={isAdding}
                    isAddedToCart={isAddedToCart}
                    onAddToCart={handleAddToCart}
                    onGoToProforma={handleGoToProforma}
                    isFa={isFa}
                    variant="standard"
                    isReviewMode={isReviewMode}
                  />
                </div>

              </div>

            </div>
          </section>

        </div>
      </main>

      {/* ==================================================================== */}
      {/* MOBILE & TABLET STICKY BOTTOM ACTION BAR (SCREENS < 1024px)          */}
      {/* ==================================================================== */}
      <div 
        id="mobile-sticky-action-bar"
        className="block lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#D8E3F0] px-3.5 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom,0px))] z-40 shadow-[0_-4px_24px_rgba(0,0,0,0.08)]"
      >
        <div className="max-w-lg mx-auto space-y-2">
          
          {/* Top Compact Configuration Identity Line */}
          <div className="flex items-center justify-between text-xs leading-none">
            <div className="flex items-center gap-1.5 min-w-0 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="font-extrabold text-slate-900 truncate">
                {material} · OD {diameter} · PN {pressure}
              </span>
              <span className="text-[11px] font-sans text-slate-400 font-normal hidden xs:inline truncate">
                (SDR {sdr})
              </span>
            </div>

            <div className="text-[11px] font-mono font-bold text-[#123F8A] shrink-0">
              <span>{totalMeters.toLocaleString()} {isFa ? 'متر' : 'm'}</span>
              <span className="text-slate-300 mx-1">·</span>
              <span className="text-slate-600 font-sans text-[10.5px]">{selectedQuantity} {isFa ? 'شاخه' : 'units'}</span>
            </div>
          </div>

          {/* Action Row: Secondary Action (Subordinate) + Dominant Primary CTA */}
          <div className="flex items-center gap-2">
            
            {/* Secondary Action: Edit Parameters (Subordinate neutral treatment) */}
            <button
              type="button"
              onClick={onBackToConfig}
              className="min-h-[44px] h-11 px-3 sm:px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0 shadow-2xs active:scale-98"
              title={isFa ? 'ویرایش پارامترهای فنی' : 'Edit Parameters'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="whitespace-nowrap">{isFa ? 'ویرایش' : 'Edit'}</span>
            </button>

            {/* Exit Action: Next to Edit */}
            <button
              type="button"
              onClick={handleExit}
              className={`min-h-[44px] h-11 px-2.5 sm:px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1 shrink-0 shadow-2xs active:scale-98 ${
                isReviewMode
                  ? 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700'
                  : 'border-rose-200/80 hover:border-rose-300 bg-white hover:bg-rose-50 active:bg-rose-100 text-rose-700'
              }`}
              title={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Return to Proforma') : (isFa ? 'خروج از محیط مهندسی' : 'Exit Workspace')}
              aria-label={isReviewMode ? (isFa ? 'بازگشت به پیش‌فاکتور' : 'Back to Proforma') : (isFa ? 'خروج' : 'Exit')}
            >
              {isReviewMode ? (
                <ArrowLeft className={`w-3.5 h-3.5 text-slate-600 ${isFa ? 'rotate-180' : ''}`} />
              ) : (
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
              )}
              <span className="whitespace-nowrap">{isReviewMode ? (isFa ? 'پیش‌فاکتور' : 'Proforma') : (isFa ? 'خروج' : 'Exit')}</span>
            </button>

            {/* Primary Action: Add to Proforma / View Proforma (Dominant) */}
            <ProformaActionButton
              buttonState={buttonState}
              isAdding={isAdding}
              isAddedToCart={isAddedToCart}
              onAddToCart={handleAddToCart}
              onGoToProforma={handleGoToProforma}
              isFa={isFa}
              variant="mobile"
              isReviewMode={isReviewMode}
            />

          </div>
        </div>
      </div>
    </div>
  );
}
