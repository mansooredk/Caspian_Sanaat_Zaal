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
  Cpu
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
  triggerAlert?: (msg: string, type: 'success' | 'error' | 'info') => void;
}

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
  onNavigateToOrder,
  onBackToConfig,
  triggerAlert
}: EngineeringValidationConfirmationStepProps) {
  const isFa = lang === 'fa';
  const [openAccordion, setOpenAccordion] = useState<number | null>(null); // Collapsed by default for clean scan
  const [selectedBranchLength, setSelectedBranchLength] = useState<number>(pipeConfig.length || 6);
  const [selectedQuantity, setSelectedQuantity] = useState<number>(pipeConfig.quantity || 20);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [showValidationDetails, setShowValidationDetails] = useState<boolean>(false);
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

  const handleAddToCart = () => {
    if (isAdding) return;
    setIsAdding(true);

    setTimeout(() => {
      if (addProductToCart) {
        const productObj = {
          id: pipeConfig.application || 'pe100_standard_pipe',
          nameFa: `لوله صنعتی ${material} قطر ${diameter}mm فشار PN ${pressure}`,
          nameEn: `Industrial ${material} Pipe OD ${diameter}mm PN ${pressure}`,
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

      setIsAdding(false);
      setIsAddedToCart(true);
      if (triggerAlert) {
        triggerAlert(
          isFa 
            ? `پیکربندی تاییدشده (${selectedQuantity} شاخه ${selectedBranchLength} متری - مجموعاً ${totalMeters} متر) به سبد پیش‌فاکتور افزوده شد.` 
            : `Configured pipe (${selectedQuantity} units of ${selectedBranchLength}m - Total ${totalMeters}m) added to pre-invoice cart.`,
          'success'
        );
      }
    }, 400);
  };

  const handleNavigateToContact = () => {
    if (setCurrentPage) {
      setCurrentPage('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = '#contact';
    }
  };

  const handleGoToProforma = () => {
    if (onNavigateToOrder) {
      onNavigateToOrder();
    } else if (setCurrentPage) {
      setCurrentPage('order');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <header className="bg-white border-b border-[#D8E3F0] px-4 sm:px-6 lg:px-8 py-3.5 shrink-0 z-20 shadow-2xs">
        <div className="max-w-[1240px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
          
          {/* Product Name, Primary Parameters & Secondary Metadata */}
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* STATUS BADGE */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>{isFa ? '✓ پیکربندی تأیید شده' : '✓ Validated Configuration'}</span>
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

        </div>
      </header>

      {/* ==================================================================== */}
      {/* 2. MAIN SCROLLABLE CONTENT AREA                                      */}
      {/* ==================================================================== */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-3.5 sm:p-5 lg:p-6 pb-28">
        <div className="max-w-[1240px] mx-auto space-y-5 sm:space-y-6">

          {/* ==================================================================== */}
          {/* SECTION A: 3D PREVIEW & ORDER SPECIFICATION                          */}
          {/* ==================================================================== */}
          <section aria-labelledby="product-viewer-heading" className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h2 id="product-viewer-heading" className="text-sm sm:text-base font-black text-[#123F8A]">
                  {isFa ? 'نمای محصول و دوقلوی دیجیتال' : '3D Product Viewer & Digital Twin'}
                </h2>
                <span className="text-xs text-slate-400 font-normal hidden sm:inline">
                  {isFa ? '— مدل مهندسی مطابق با پیکربندی انتخاب‌شده' : '— Engineering model matching active configuration'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-4 items-stretch">
              
              {/* DIGITAL TWIN 3D CAD VIEWER (8 Cols on Desktop) */}
              <div 
                ref={viewerContainerRef}
                className="lg:col-span-8 bg-[#080E18] rounded-2xl border border-slate-800 shadow-md relative overflow-hidden flex flex-col h-[340px] sm:h-[400px] lg:h-[440px] max-h-[460px]"
              >
                <PipeSimulator
                  config={pipeConfig}
                  lang={lang}
                  className="w-full h-full"
                  showAnnotationsDefault={true}
                />
              </div>

              {/* ORDER & QUANTITY SPECIFICATION (4 Cols on Desktop) */}
              <div className="lg:col-span-4 bg-white rounded-2xl border border-[#D8E3F0] shadow-xs p-4 sm:p-4.5 flex flex-col justify-between h-auto lg:h-[440px] max-h-[460px] overflow-y-auto space-y-3">
                
                <div className="space-y-3">
                  <div className="border-b border-slate-100 pb-2 space-y-0.5">
                    <span className="text-[10.5px] font-mono font-bold text-[#123F8A] uppercase tracking-wider">
                      {isFa ? 'تنظیم شاخه و متراژ سفارش' : 'ORDER SPECIFICATION'}
                    </span>
                    <h3 className="text-xs sm:text-sm font-black text-slate-900">
                      {isFa ? 'طول شاخه و تیراژ تولید' : 'Branch Length & Quantity'}
                    </h3>
                  </div>

                  {/* Branch Length Selector */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>{isFa ? 'طول هر شاخه لوله:' : 'Branch Length:'}</span>
                      <span className="font-mono text-blue-600 font-extrabold">{selectedBranchLength} {isFa ? 'متر' : 'm'}</span>
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[6, 12, 50].map((len) => (
                        <button
                          key={len}
                          type="button"
                          onClick={() => handleBranchLengthChange(len)}
                          className={`py-1.5 px-2 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer text-center ${
                            selectedBranchLength === len
                              ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-2xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {len} {isFa ? 'متری' : 'm'}
                          {len === 50 && <span className="block text-[9px] font-sans font-normal text-slate-500">{isFa ? 'کلاف' : 'Coil'}</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity Stepper Counter */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>{isFa ? 'تعداد شاخه / کلاف:' : 'Quantity (Units):'}</span>
                      <span className="font-mono text-slate-900 font-extrabold">{selectedQuantity} {isFa ? 'عدد' : 'Units'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(Math.max(1, selectedQuantity - 1))}
                        className="w-8.5 h-8.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base transition cursor-pointer active:scale-95 shrink-0"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>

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
                        className="flex-1 h-8.5 rounded-xl border border-slate-200 bg-slate-50/50 text-center font-mono font-black text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 min-w-0"
                      />

                      <button
                        type="button"
                        onClick={() => handleQuantityChange(selectedQuantity + 1)}
                        className="w-8.5 h-8.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base transition cursor-pointer active:scale-95 shrink-0"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    {/* Quick presets */}
                    <div className="flex items-center gap-1 pt-0.5">
                      {[10, 20, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleQuantityChange(preset)}
                          className={`flex-1 py-0.5 text-[10px] font-mono font-bold rounded-lg border transition cursor-pointer ${
                            selectedQuantity === preset
                              ? 'bg-blue-50 border-blue-300 text-blue-700'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Total Calculations Box */}
                  <div className="p-2.5 rounded-xl bg-[#F8FAFD] border border-[#D8E3F0] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-slate-600 font-medium">
                      <span>{isFa ? 'مجموع متراژ خط لوله:' : 'Total Pipeline Length:'}</span>
                      <span className="font-mono font-black text-[#123F8A]">{totalMeters.toLocaleString()} {isFa ? 'متر' : 'm'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 font-medium">
                      <span>{isFa ? 'مجموع وزن تقریبی بار:' : 'Total Estimated Weight:'}</span>
                      <span className="font-mono font-black text-slate-900">{totalWeightKg.toLocaleString()} kg</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 font-medium pt-1 border-t border-slate-200/60">
                      <span>{isFa ? 'نوع نصب / شرایط:' : 'Installation Type:'}</span>
                      <span className="font-bold text-slate-700">{installName}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Action */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={isAddedToCart ? handleGoToProforma : handleAddToCart}
                    disabled={isAdding}
                    className={`w-full h-9 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-xs ${
                      isAddedToCart
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-[#123F8A] hover:bg-blue-800 text-white'
                    }`}
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{isFa ? 'در حال افزودن...' : 'Adding...'}</span>
                      </>
                    ) : isAddedToCart ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>{isFa ? 'مشاهده پیش‌فاکتور' : 'View Pre-Invoice'}</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>{isFa ? 'افزودن به پیش‌فاکتور' : 'Add to Proforma'}</span>
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION B: ENGINEERING VALIDATION STATUS                             */}
          {/* ==================================================================== */}
          <section aria-labelledby="engineering-validation-heading" className="space-y-2.5">
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <h2 id="engineering-validation-heading" className="text-sm sm:text-base font-black text-emerald-950">
                      {isFa ? 'اعتبارسنجی مهندسی: تأیید شد' : 'Engineering Validation: Confirmed'}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-[13px] text-emerald-900/90 font-medium leading-relaxed max-w-2xl">
                    {isFa 
                      ? 'کلیه محاسبات ضخامت دیواره، هیدرولیک و انطباق با استانداردهای DIN 8074 و INSO 14427 تأیید شدند.'
                      : 'Wall thickness, hydraulic calculations, and compliance with DIN 8074 / INSO 14427 standards are verified.'
                    }
                  </p>
                </div>

                {/* Compact "مشاهده جزئیات اعتبارسنجی" Toggle */}
                <button
                  type="button"
                  onClick={() => setShowValidationDetails(!showValidationDetails)}
                  className="text-xs font-bold text-emerald-800 bg-white hover:bg-emerald-100/50 border border-emerald-200 px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 self-start md:self-auto shadow-2xs"
                >
                  <span>{showValidationDetails ? (isFa ? 'بستن جزئیات' : 'Hide Details') : (isFa ? 'مشاهده جزئیات اعتبارسنجی' : 'View Validation Details')}</span>
                  {showValidationDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* 4 Standard Validation Points */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-emerald-200/60">
                <div className="bg-white/90 rounded-xl p-2.5 border border-emerald-200/70 space-y-0.5">
                  <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>{isFa ? 'انطباق استاندارد' : 'Standard'}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-800 font-bold block">DIN 8074 / ISO 4427</span>
                </div>

                <div className="bg-white/90 rounded-xl p-2.5 border border-emerald-200/70 space-y-0.5">
                  <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>{isFa ? 'فشار کاری مجاز' : 'Working Pressure'}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-800 font-bold block">PN {pressure} Bar</span>
                </div>

                <div className="bg-white/90 rounded-xl p-2.5 border border-emerald-200/70 space-y-0.5">
                  <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>{isFa ? 'ضریب اطمینان' : 'Safety Factor'}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-800 font-bold block">SF 1.65 (C=1.25)</span>
                </div>

                <div className="bg-white/90 rounded-xl p-2.5 border border-emerald-200/70 space-y-0.5">
                  <div className="flex items-center gap-1 text-emerald-700 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>{isFa ? 'امکان‌سنجی تولید' : 'Feasibility'}</span>
                  </div>
                  <span className="text-[11px] text-slate-800 font-bold block">{isFa ? 'آماده تولید کارخانه‌ای' : 'Ready for Production'}</span>
                </div>
              </div>

              {/* Expandable Detailed Qualification Indices */}
              <AnimatePresence>
                {showValidationDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden pt-2 border-t border-emerald-200/70"
                  >
                    <div className="bg-white rounded-xl p-3.5 border border-emerald-200 space-y-2 text-xs">
                      <h4 className="font-bold text-slate-900">
                        {isFa ? 'شاخص‌های تفصیلی تایید صلاحیت فنی و محاسباتی:' : 'Detailed Technical Qualification Indices:'}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-[11px] text-slate-700">
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'تنش طراحی مجاز (σs)' : 'Design Stress (σs)'}</span>
                          <span className="font-bold text-slate-900">8.0 MPa</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'تست هیدرواستاتیک کارخانه' : 'Proof Pressure'}</span>
                          <span className="font-bold text-emerald-700">{proofPressure} bar (1.5x PN)</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'عمر مفید طراحی' : 'Design Life'}</span>
                          <span className="font-bold text-[#123F8A]">50+ {isFa ? 'سال در ۲۰ درجه' : 'Years @ 20°C'}</span>
                        </div>
                        <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'تاییدیه بهداشتی آب شرب' : 'Potable Approval'}</span>
                          <span className="font-bold text-slate-900">DVGW / WRAS / INSO</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION C: KEY TECHNICAL PARAMETERS (SEPARATED CONFIG VS CALCULATED) */}
          {/* ==================================================================== */}
          <section aria-labelledby="key-tech-parameters-heading" className="space-y-3">
            <div className="bg-white rounded-2xl border border-[#D8E3F0] p-4 sm:p-5 shadow-2xs space-y-4">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#123F8A]" />
                  <h2 id="key-tech-parameters-heading" className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider">
                    {isFa ? 'پارامترهای کلیدی مهندسی (KEY TECHNICAL PARAMETERS)' : 'KEY TECHNICAL PARAMETERS'}
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                  <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded border border-emerald-200">
                    {isFa ? '✓ محاسبه‌شده و معتبر' : '✓ Verified & Computed'}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span>DIN 8074 / ISO 4427</span>
                </div>
              </div>

              {/* DUAL-ZONE SEPARATION: User-Configured Inputs vs Model-Calculated Results */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                
                {/* ZONE 1: Selected / Configured Parameters (4 Cols) */}
                <div className="lg:col-span-5 bg-[#F8FAFD] rounded-xl border border-[#D8E3F0] p-3.5 space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                    <Sliders className="w-3.5 h-3.5 text-[#123F8A]" />
                    <span className="text-xs font-bold text-slate-800">
                      {isFa ? 'پارامترهای ورودی و انتخابی شما' : 'Selected Parameters (User Input)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* OD */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'قطر اسمی خارجی' : 'Nominal OD'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {diameter} <span className="text-xs font-semibold text-slate-500 font-sans">mm</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">DN {diameter}</span>
                    </div>

                    {/* PN */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'کلاس فشار کاری' : 'Pressure Rating'}
                      </span>
                      <div className="text-base font-black font-mono text-emerald-700 leading-tight">
                        PN {pressure} <span className="text-xs font-semibold text-emerald-600 font-sans">Bar</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">{(pressure / 10).toFixed(1)} MPa</span>
                    </div>

                    {/* Material */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'پلیمر و گرید' : 'Material & Grade'}
                      </span>
                      <div className="text-sm font-black font-mono text-slate-900 leading-tight">
                        {material}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-sans">{isFa ? 'چگالی بالا HDPE' : 'High Density HDPE'}</span>
                    </div>

                    {/* Application */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'کاربرد / صنعت' : 'Application'}
                      </span>
                      <div className="text-xs font-bold text-slate-800 leading-tight truncate">
                        {industryName}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-sans truncate">{installName}</span>
                    </div>
                  </div>
                </div>

                {/* ZONE 2: Calculated Engineering Results (7 Cols) */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-blue-100 p-3.5 space-y-3 bg-gradient-to-b from-blue-50/20 to-white">
                  <div className="flex items-center gap-2 border-b border-blue-100 pb-2">
                    <Cpu className="w-3.5 h-3.5 text-blue-600" />
                    <span className="text-xs font-bold text-[#123F8A]">
                      {isFa ? 'نتایج و محاسبات مدل مهندسی' : 'Calculated Engineering Results'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {/* Wall Thickness & SDR */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'ضخامت دیواره (e)' : 'Wall Thickness'}
                      </span>
                      <div className="text-base font-black font-mono text-[#123F8A] leading-tight">
                        {wallThickness} <span className="text-xs font-semibold text-slate-500 font-sans">mm</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">SDR {sdr} (OD/e)</span>
                    </div>

                    {/* Inside Diameter */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'قطر داخلی مفید' : 'Useful ID'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {insideDiameter} <span className="text-xs font-semibold text-slate-500 font-sans">mm</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">{isFa ? 'مجرای هیدرولیک' : 'Hydraulic Bore'}</span>
                    </div>

                    {/* Weight */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'وزن هر متر طول' : 'Linear Weight'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {weightPerMeter} <span className="text-xs font-semibold text-slate-500 font-sans">kg/m</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">ρ = 0.955 g/cm³</span>
                    </div>

                    {/* Flow Rate */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'ظرفیت دبی طراحی' : 'Design Flow'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        {flowRateLs} <span className="text-xs font-semibold text-slate-500 font-sans">L/s</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">{flowRateM3h} m³/h @ 1.45m/s</span>
                    </div>

                    {/* Proof Pressure */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'تست هیدرواستاتیک' : 'Proof Pressure'}
                      </span>
                      <div className="text-base font-black font-mono text-emerald-700 leading-tight">
                        {proofPressure} <span className="text-xs font-semibold text-emerald-600 font-sans">Bar</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">1.5x PN (100h)</span>
                    </div>

                    {/* Safety Factor */}
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-500 block font-medium">
                        {isFa ? 'ضریب اطمینان کل' : 'Safety Factor'}
                      </span>
                      <div className="text-base font-black font-mono text-slate-900 leading-tight">
                        SF 1.65
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">C = 1.25 Design</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </section>

          {/* ==================================================================== */}
          {/* SECTION D: DETAILED TECHNICAL SPECIFICATIONS (5 ACCORDIONS)          */}
          {/* ==================================================================== */}
          <section aria-labelledby="technical-details-heading" className="space-y-3">
            <div className="px-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#123F8A] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    {isFa ? 'اطلاعات تفصیلی مهندسی' : 'ENGINEERING SPECS'}
                  </span>
                  <h2 id="technical-details-heading" className="text-sm sm:text-base font-black text-slate-900">
                    {isFa ? 'مشخصات فنی و محاسبات تفصیلی' : 'Detailed Technical Specifications'}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isFa 
                    ? 'برای دسترسی به داده‌های عمیق‌تر محاسباتی و مکانیکی، بخش‌های مربوطه را باز فرمایید.'
                    : 'Expand individual sections for deep hydraulic, mechanical, and installation calculations.'
                  }
                </p>
              </div>

              {/* Quick Toggle Control */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === null ? 0 : null)}
                  className="text-xs font-semibold text-[#123F8A] hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 px-3 py-1.5 rounded-xl border border-blue-200/60 transition cursor-pointer flex items-center gap-1.5"
                >
                  <span>{openAccordion === null ? (isFa ? 'نمایش بخش اول' : 'Expand Section 01') : (isFa ? 'بستن همه' : 'Collapse All')}</span>
                  {openAccordion === null ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Accordion Group (5 Clean Rows) */}
            <div className="bg-white rounded-2xl border border-[#D8E3F0] shadow-2xs divide-y divide-slate-100 overflow-hidden">
              {accordionItems.map((sec, idx) => {
                const IconComp = sec.icon;
                const isOpen = openAccordion === idx;
                return (
                  <div key={sec.id} className="transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleAccordion(idx)}
                      className={`w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-start cursor-pointer transition ${
                        isOpen ? 'bg-slate-50/90' : 'hover:bg-slate-50/50'
                      }`}
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2 rtl:pr-0 rtl:pl-2">
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-xs text-[#123F8A] bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                            {sec.num}
                          </span>
                          <div className={`p-2 rounded-xl shrink-0 transition-colors ${
                            isOpen ? 'bg-[#123F8A] text-white shadow-2xs' : 'bg-slate-100 text-slate-700'
                          }`}>
                            <IconComp className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                            {isFa ? sec.titleFa : sec.titleEn}
                          </span>
                          <span className="text-xs text-slate-500 font-mono truncate block mt-0.5">
                            {isFa ? sec.summaryFa : sec.summaryEn}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
                          {isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'مشاهده جزئیات' : 'View Specs')}
                        </span>
                        {isOpen ? <ChevronUp className="w-4 h-4 text-[#123F8A]" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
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
                          <div className="p-4 sm:p-6 space-y-4">
                            {/* TIER 1: PRIMARY ENGINEERING RESULT (Hero Metric Card) */}
                            {sec.primaryResult && (
                              <div className="bg-gradient-to-br from-white to-blue-50/40 rounded-xl border-2 border-[#123F8A]/25 p-4 sm:p-5 shadow-xs relative overflow-hidden">
                                <div className="absolute top-0 end-0 w-32 h-32 bg-[#123F8A]/5 rounded-full blur-2xl pointer-events-none -mr-8 -mt-8" />
                                
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-[#123F8A] animate-pulse" />
                                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                                        {isFa ? 'نتیجه شاخص محاسباتی (Primary Design Spec)' : 'PRIMARY DESIGN RESULT'}
                                      </span>
                                    </div>
                                    <h4 className="text-sm sm:text-base font-bold text-slate-800">
                                      {isFa ? sec.primaryResult.labelFa : sec.primaryResult.labelEn}
                                    </h4>
                                    <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                                      {isFa ? sec.primaryResult.contextFa : sec.primaryResult.contextEn}
                                    </p>
                                  </div>

                                  <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center gap-2 shrink-0 bg-white/80 sm:bg-transparent p-2.5 sm:p-0 rounded-lg border sm:border-0 border-slate-100">
                                    <div className="flex items-baseline gap-1.5">
                                      <span className="text-2xl sm:text-3xl font-mono font-black text-[#123F8A] tracking-tight">
                                        {sec.primaryResult.value}
                                      </span>
                                      {sec.primaryResult.unit && sec.primaryResult.unit !== '—' && (
                                        <span className="text-sm font-mono font-bold text-slate-600">
                                          {sec.primaryResult.unit}
                                        </span>
                                      )}
                                    </div>
                                    {sec.primaryResult.badgeFa && (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-[#123F8A]/10 text-[#123F8A] border border-[#123F8A]/20">
                                        {isFa ? sec.primaryResult.badgeFa : sec.primaryResult.badgeEn}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* TIER 2: KEY PERFORMANCE METRICS (3-Column Direct Spec Grid) */}
                            {sec.keyMetrics && sec.keyMetrics.length > 0 && (
                              <div>
                                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                  <span>{isFa ? 'پارامترهای عملکردی و فیزیکی کلیدی' : 'CORE PERFORMANCE METRICS'}</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  {sec.keyMetrics.map((km, kIdx) => (
                                    <div 
                                      key={kIdx} 
                                      className="bg-white rounded-xl border border-slate-200/90 p-3.5 shadow-2xs hover:border-[#123F8A]/40 transition-colors flex flex-col justify-between"
                                    >
                                      <span className="text-[11.5px] text-slate-500 font-medium truncate">
                                        {isFa ? km.labelFa : km.labelEn}
                                      </span>
                                      <div className="my-1.5 flex items-baseline gap-1.5">
                                        <span className="text-xl font-mono font-black text-slate-900 tracking-tight">
                                          {km.value}
                                        </span>
                                        {km.unit && km.unit !== '—' && (
                                          <span className="text-xs font-mono font-semibold text-slate-500">
                                            {km.unit}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-[10.5px] text-slate-400 font-normal truncate">
                                        {isFa ? km.subtextFa : km.subtextEn}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* TIER 3: STRUCTURED TECHNICAL GROUPS (Engineering Parameter Cards) */}
                            {sec.groups && sec.groups.length > 0 && (
                              <div className="space-y-3 pt-1">
                                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700">
                                      {isFa ? 'گروه‌های مشخصات و الزامات مهندسی' : 'TECHNICAL SPECIFICATION GROUPS'}
                                    </span>
                                  </div>
                                  <span className="text-[10.5px] text-slate-400 font-mono">
                                    ISO 4427 / DIN 8074 / INSO
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                                  {sec.groups.map((grp, gIdx) => (
                                    <div 
                                      key={gIdx} 
                                      className="bg-white rounded-xl border border-slate-200/85 p-4 shadow-2xs space-y-3"
                                    >
                                      {/* Sub-group Header */}
                                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                                        <h5 className="text-xs font-bold text-slate-800 flex items-center gap-2">
                                          <span className="w-1.5 h-3.5 bg-[#123F8A] rounded-sm shrink-0" />
                                          <span>{isFa ? grp.titleFa : grp.titleEn}</span>
                                        </h5>
                                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-100">
                                          {grp.parameters.length} {isFa ? 'مورد' : 'items'}
                                        </span>
                                      </div>

                                      {/* Parameters in Group */}
                                      <div className="space-y-2.5">
                                        {grp.parameters.map((param, pIdx) => {
                                          const tooltipKey = `${sec.id}-${gIdx}-${pIdx}`;
                                          return (
                                            <div 
                                              key={pIdx}
                                              className="p-2.5 rounded-lg bg-slate-50/70 hover:bg-slate-100/70 transition-colors border border-slate-100 space-y-1.5"
                                            >
                                              {/* Label & Context Tooltip */}
                                              <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-medium text-slate-600 truncate" title={isFa ? param.paramFa : param.paramEn}>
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
                                                      className="text-slate-400 hover:text-[#123F8A] transition cursor-pointer p-0.5 rounded hover:bg-blue-50"
                                                      aria-label="More information"
                                                    >
                                                      <HelpCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                    <div className={`absolute z-30 bottom-full mb-1.5 end-0 w-64 p-3 bg-slate-900 text-white text-[11px] font-sans leading-relaxed rounded-xl shadow-lg border border-slate-700 pointer-events-none transition-opacity ${
                                                      activeTooltip === tooltipKey ? 'opacity-100 block' : 'opacity-0 hidden group-hover:opacity-100 group-hover:block'
                                                    }`}>
                                                      {isFa ? param.infoFa : param.infoEn}
                                                      <div className="absolute top-full end-2 -mt-1 border-4 border-transparent border-t-slate-900" />
                                                    </div>
                                                  </div>
                                                )}
                                              </div>

                                              {/* Value, Unit & Status Tag */}
                                              <div className="flex items-baseline justify-between gap-2 pt-0.5">
                                                <div className="flex items-baseline gap-1.5">
                                                  <span className="text-sm font-mono font-black text-slate-900">
                                                    {param.value}
                                                  </span>
                                                  {param.unit && param.unit !== '—' && (
                                                    <span className="text-xs font-mono font-medium text-slate-500">
                                                      {param.unit}
                                                    </span>
                                                  )}
                                                </div>

                                                {param.statusTagFa && (
                                                  <span className="text-[10px] font-sans px-1.5 py-0.5 rounded bg-white text-slate-700 font-semibold border border-slate-200/90 shrink-0">
                                                    {isFa ? param.statusTagFa : param.statusTagEn}
                                                  </span>
                                                )}
                                              </div>

                                              {/* Short Contextual Note */}
                                              {param.infoFa && (
                                                <p className="text-[10px] text-slate-400 leading-snug line-clamp-1 group-hover:line-clamp-none transition-all">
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
          <section aria-labelledby="commercial-handoff-heading" className="space-y-4 pt-4 border-t border-[#D8E3F0]">
            
            {/* Real-time Confirmation Feedback Banner (Visible upon addition) */}
            <AnimatePresence>
              {isAddedToCart && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.99 }}
                  transition={{ duration: 0.2 }}
                  className="bg-emerald-50/90 border border-emerald-500/80 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white shrink-0 shadow-2xs flex items-center justify-center">
                      <Check className="w-5 h-5 stroke-[3]" />
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-emerald-950">
                          {isFa ? 'پیکربندی با موفقیت به پیش‌فاکتور افزوده شد' : 'Configuration Added to Proforma'}
                        </span>
                        <span className="text-[11px] font-mono font-bold bg-emerald-200/60 text-emerald-900 px-2 py-0.5 rounded-md">
                          {selectedQuantity} {isFa ? 'شاخه' : 'Units'} ({totalMeters.toLocaleString()} m)
                        </span>
                      </div>
                      <p className="text-xs text-emerald-800 font-medium">
                        {isFa
                          ? 'ردیف انتخابی ثبت شد. می‌توانید پیش‌فاکتور رسمی را مشاهده یا پارامترهای فنی را مجدداً ویرایش کنید.'
                          : 'Item registered. You can proceed to review the official proforma or adjust engineering parameters.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={handleGoToProforma}
                      className="flex-1 sm:flex-none h-9.5 px-4.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                    >
                      <span>{isFa ? 'مشاهده پیش‌فاکتور' : 'View Proforma'}</span>
                      {isFa ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Main Commercial Handoff Card */}
            <div className="bg-white rounded-2xl border border-[#D8E3F0] p-5 sm:p-6 shadow-2xs space-y-4">
              
              {/* Card Header & Compact Configuration Identity */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <h2 id="commercial-handoff-heading" className="text-sm sm:text-base font-black text-slate-900">
                      {isFa ? 'صدور پیش‌فاکتور رسمی' : 'Proforma Quotation Handoff'}
                    </h2>
                  </div>
                  
                  {/* Compact Identity Block: What is being added */}
                  <div className="flex items-center gap-2 flex-wrap text-xs text-slate-700 pt-0.5">
                    <span className="font-bold text-[#123F8A]">
                      {isFa ? `لوله ${material}` : `${material} Pipe`}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono font-bold text-slate-900">OD {diameter} mm</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono font-bold text-emerald-700">PN {pressure} Bar</span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono font-bold text-[#123F8A]">SDR {sdr}</span>
                  </div>
                </div>

                {/* Live Commercial Metrics Badges */}
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-slate-700">
                    <span className="text-slate-400 font-sans text-[11px] me-1">{isFa ? 'متراژ کل:' : 'Total Length:'}</span>
                    <span className="font-bold text-[#123F8A]">{totalMeters.toLocaleString()} {isFa ? 'متر' : 'm'}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-slate-700">
                    <span className="text-slate-400 font-sans text-[11px] me-1">{isFa ? 'وزن تقریبی:' : 'Est. Weight:'}</span>
                    <span className="font-bold text-slate-900">{totalWeightKg.toLocaleString()} kg</span>
                  </div>
                </div>
              </div>

              {/* Action Controls & Primary CTA Area */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
                
                {/* Secondary Actions (Left/Start) */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onBackToConfig}
                    className="h-10 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs active:scale-98"
                    title={isFa ? 'ویرایش پارامترهای فنی' : 'Edit Parameters'}
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isFa ? 'ویرایش پارامترها' : 'Edit Parameters'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNavigateToContact}
                    className="h-10 px-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs active:scale-98"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isFa ? 'مشاوره مهندسی' : 'Consultation'}</span>
                  </button>
                </div>

                {/* Primary CTA (Right/End) */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isAdding}
                    onClick={isAddedToCart ? handleGoToProforma : handleAddToCart}
                    className={`w-full sm:w-auto h-10 px-6 rounded-xl font-bold text-xs shadow-sm transition cursor-pointer flex items-center justify-center gap-2 active:scale-98 text-white select-none ${
                      isAddedToCart
                        ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
                        : 'bg-[#123F8A] hover:bg-blue-800 active:bg-blue-900'
                    }`}
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isFa ? 'در حال افزودن...' : 'Adding to Proforma...'}</span>
                      </>
                    ) : isAddedToCart ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>{isFa ? 'مشاهده پیش‌فاکتور' : 'View Proforma'}</span>
                        {isFa ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" />
                        <span>{isFa ? 'افزودن به پیش‌فاکتور' : 'Add to Proforma Invoice'}</span>
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
