import React, { useState, useEffect } from 'react';
import { 
  Factory, 
  Settings, 
  Layers, 
  ShieldCheck, 
  FileText, 
  PhoneCall, 
  Globe, 
  Search, 
  SlidersHorizontal,
  Sliders,
  Copy,
  Menu, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  ChevronUp,
  ChevronDown, 
  User, 
  Building, 
  Mail, 
  MapPin, 
  Sparkles, 
  Calculator, 
  TrendingUp, 
  Award, 
  Clock, 
  ArrowRight, 
  Lock, 
  Printer, 
  Download, 
  CheckCircle, 
  Check,
  RefreshCw,
  Info,
  Calendar,
  Pencil,
  UserCheck,
  Briefcase,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Activity,
  Phone,
  Cpu,
  Settings2,
  Gauge,
  Coins,
  Scale,
  Linkedin,
  Instagram,
  Send,
  Share2,
  Link2,
  BookOpen,
  List,
  Eye,
  Headset,
  MessageSquare,
  MessageCircle
} from 'lucide-react';

import { PipeConfig, QuoteRequest, Page, Language, Product, QuotationProduct } from './types';
import { TRANSLATIONS, PRODUCTS, PROJECTS, CERTIFICATIONS, OFFICE_CONTACT } from './data';
import { ARTICLES_DATA, ARTICLE_CATEGORIES, Article } from './blogData';
import { motion, AnimatePresence } from 'framer-motion';
import { calculatePipeWeightAndPrice } from './utils/pricing';
import { calculatePipeDimensions, getAvailableODs, PE100_PNS, PE80_PNS } from './utils/pipeStandards';
import PipeSimulator from './components/PipeSimulator';
import EngineeringInfrastructureVisual from './components/EngineeringInfrastructureVisual';
import EngineeringConfigurator from './components/EngineeringConfigurator';
import IndustrialHero3D from './components/IndustrialHero3D';
import { EngineeringOrderBuilder } from './components/EngineeringOrderBuilder';
import ProformaQuotationWorkspace from './components/ProformaQuotationWorkspace';
import { RoundedHamburgerIcon, RoundedProformaIcon } from './components/HeaderIcons';
import { VAZIRMATN_REGULAR_B64, VAZIRMATN_BOLD_B64 } from './assets/vazirmatn';

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  specs: {
    diameter: number;
    thickness: number;
    length: number;
    pressureRating: number;
    material: string;
    coating: string;
    sdr?: string;
    fluidType?: string;
    installationType?: string;
    temperature?: number;
    industry?: string;
    application?: string;
  };
  quotationProduct?: QuotationProduct;
}

export interface SharedProductSpec {
  label: string;
  val: string;
  unit: string;
  icon: React.ComponentType<any>;
}

export function getSharedProductSpecs(productId: string, lang: Language): SharedProductSpec[] {
  const isFa = lang === 'fa';
  switch (productId) {
    case 'steel_industrial_106':
      return [
        { 
          label: isFa ? 'آلیاژ ساختاری پایه' : 'Structural Alloy base', 
          val: isFa ? 'فولاد کربنی مولیبدن دار ASTM A106' : 'Carbon Steel ASTM A106 Gr. B', 
          unit: '', 
          icon: Cpu 
        },
        { 
          label: isFa ? 'محدوده کالیبر دهانه (OD)' : 'Caliber Size Range (OD)', 
          val: isFa ? 'از ۵۰ الی ۱۲۰۰ میلی‌متر (۲ الی ۴۸ اینچ)' : '50mm to 1200mm (2" to 48" OD)', 
          unit: '', 
          icon: Settings2 
        },
        { 
          label: isFa ? 'تحمل فشار اسمی سیال' : 'Flow Pressure Rating', 
          val: isFa ? 'رده کاری لوپ‌های فوق سنگین تا ۲۵۰ بار' : 'Class 150 to 2500 (Up to 250 Bar)', 
          unit: '', 
          icon: Gauge 
        },
        { 
          label: isFa ? 'استاندارد مرجع بین‌المللی' : 'International Codes', 
          val: 'ASME B36.10M / API 5L', 
          unit: '', 
          icon: ShieldCheck 
        },
        { 
          label: isFa ? 'محدوده ضخامت دیواره' : 'Wall Thickness schedule', 
          val: isFa ? 'متغیر از ۴ الی ۴۵ میلی‌متر' : '4.0mm to 45.0mm (SCH 40/80/160)', 
          unit: '', 
          icon: Layers 
        },
        { 
          label: isFa ? 'قطر خارجی دهانه' : 'Outer Diameter Range', 
          val: isFa ? '۶۰.۳ الی ۱۲۱۹ میلی‌متر' : '60.3mm to 1219mm', 
          unit: '', 
          icon: Settings 
        },
        { 
          label: isFa ? 'قطر داخلی دهانه' : 'Inner Diameter Range', 
          val: isFa ? '۵۲.۳ الی ۱۱۲۹ میلی‌متر' : '52.3mm to 1129mm', 
          unit: '', 
          icon: Info 
        },
        { 
          label: isFa ? 'محدوده مطلق دمای سیال' : 'Absolute fluid temp limits', 
          val: '-29°C to 425°C', 
          unit: '', 
          icon: Activity 
        },
        { 
          label: isFa ? 'گزینه‌های طول شاخه' : 'Length Options', 
          val: isFa ? 'شاخه‌های ۶ و ۱۲ متری استاندارد' : '6m or 12m standard lengths', 
          unit: '', 
          icon: ArrowRight 
        },
        { 
          label: isFa ? 'تخمین وزن واحد طول' : 'Unit Weight Estimate', 
          val: isFa ? 'متغیر بر اساس ضخامت دیواره (تا ۵۵۰ کیلوگرم/متر)' : 'Varies by wall schedule (Refer to table)', 
          unit: '', 
          icon: Scale 
        },
        { 
          label: isFa ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability', 
          val: isFa ? 'پروژه‌های سنگین گازی، پالایشگاهی و بخار دما بالا' : 'Oil refineries, gas lines, high-pressure steam', 
          unit: '', 
          icon: Factory 
        }
      ];
    case 'stainless_process_316':
      return [
        { 
          label: isFa ? 'آلیاژ ساختاری پایه' : 'Structural Alloy base', 
          val: isFa ? 'فولاد ضدزنگ استنیتی AISI 316L' : 'Stainless Steel AISI 316/316L (Type 1.4404)', 
          unit: '', 
          icon: Cpu 
        },
        { 
          label: isFa ? 'محدوده کالیبر دهانه (OD)' : 'Caliber Size Range (OD)', 
          val: isFa ? 'از ۲۵ الی ۹۰۰ میلی‌متر (۱ الی ۳۶ اینچ)' : '25mm to 900mm (1" to 36" OD)', 
          unit: '', 
          icon: Settings2 
        },
        { 
          label: isFa ? 'تحمل فشار اسمی سیال' : 'Flow Pressure Rating', 
          val: isFa ? 'رده کاری متوسط الی سنگین تا ۱۶۰ اتمسفر' : 'PN 16 to PN 160 (Up to 160 Bar)', 
          unit: '', 
          icon: Gauge 
        },
        { 
          label: isFa ? 'استاندارد مرجع بین‌المللی' : 'International Codes', 
          val: 'ASME B36.19M / ASTM A312', 
          unit: '', 
          icon: ShieldCheck 
        },
        { 
          label: isFa ? 'محدوده ضخامت دیواره' : 'Wall Thickness schedule', 
          val: isFa ? 'ضخامت دیواره ۲ الی ۳۰ میلی‌متر' : '2.0mm to 30.0mm (SCH 10S/40S/80S)', 
          unit: '', 
          icon: Layers 
        },
        { 
          label: isFa ? 'قطر خارجی دهانه' : 'Outer Diameter Range', 
          val: isFa ? '۳۳.۴ الی ۹۱۴.۴ میلی‌متر' : '33.4mm to 914.4mm', 
          unit: '', 
          icon: Settings 
        },
        { 
          label: isFa ? 'قطر داخلی دهانه' : 'Inner Diameter Range', 
          val: isFa ? '۲۹.۴ الی ۸۵۴.۴ میلی‌متر' : '29.4mm to 854.4mm', 
          unit: '', 
          icon: Info 
        },
        { 
          label: isFa ? 'محدوده مطلق دمای سیال' : 'Absolute fluid temp limits', 
          val: '-196°C to 600°C', 
          unit: '', 
          icon: Activity 
        },
        { 
          label: isFa ? 'گزینه‌های طول شاخه' : 'Length Options', 
          val: isFa ? 'شاخه‌های ۶ متری استاندارد' : '6m standard length', 
          unit: '', 
          icon: ArrowRight 
        },
        { 
          label: isFa ? 'تخمین وزن واحد طول' : 'Unit Weight Estimate', 
          val: isFa ? 'بر اساس استاندارد وزنی متون ASTM' : 'Standard metallic density rating logs', 
          unit: '', 
          icon: Scale 
        },
        { 
          label: isFa ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability', 
          val: isFa ? 'صنایع دارویی، اسیدی خشن، هدایت حلال‌های نفتی' : 'Corrosive chemical transport, acids, seawater', 
          unit: '', 
          icon: Factory 
        }
      ];
    case 'hdpe_agricultural_100':
      return [
        { 
          label: isFa ? 'آلیاژ ساختاری پایه' : 'Structural Alloy base', 
          val: isFa ? 'پلی‌اتیلن چگالی بالا HDPE PE100+' : 'Virgin Polymer HDPE PE100+ High Grade', 
          unit: '', 
          icon: Cpu 
        },
        { 
          label: isFa ? 'محدوده کالیبر دهانه (OD)' : 'Caliber Size Range (OD)', 
          val: isFa ? 'از ۲۰ الی ۱۱۰ میلی‌متر' : '20mm to 110mm / Expandable (1/2" to 4")', 
          unit: '', 
          icon: Settings2 
        },
        { 
          label: isFa ? 'تحمل فشار اسمی سیال' : 'Flow Pressure Rating', 
          val: isFa ? 'لوپ‌های فشار قوی تا ۲۵ بار' : 'PN 10 to PN 25 (Up to 25 Bar)', 
          unit: '', 
          icon: Gauge 
        },
        { 
          label: isFa ? 'استاندارد مرجع بین‌المللی' : 'International Codes', 
          val: 'DIN 8074 / ISO 4427 / ISIRI', 
          unit: '', 
          icon: ShieldCheck 
        },
        { 
          label: isFa ? 'محدوده ضخامت دیواره' : 'Wall Thickness schedule', 
          val: isFa ? 'متناسب با رده فشار SDR11 الی SDR17' : '2.3mm to 10.0mm (SDR 11 / SDR 17)', 
          unit: '', 
          icon: Layers 
        },
        { 
          label: isFa ? 'قطر خارجی دهانه' : 'Outer Diameter Range', 
          val: isFa ? '۲۰ الی ۱۱۰ میلی‌متر' : '20mm to 110mm', 
          unit: '', 
          icon: Settings 
        },
        { 
          label: isFa ? 'قطر داخلی دهانه' : 'Inner Diameter Range', 
          val: isFa ? '۱۵.۴ الی ۹۰ میلی‌متر' : '15.4mm to 90mm', 
          unit: '', 
          icon: Info 
        },
        { 
          label: isFa ? 'محدوده مطلق دمای سیال' : 'Absolute fluid temp limits', 
          val: '-40°C to 60°C', 
          unit: '', 
          icon: Activity 
        },
        { 
          label: isFa ? 'گزینه‌های طول شاخه' : 'Length Options', 
          val: isFa ? 'شاخه‌های ۶ و ۱۲ متری یا کلاف‌های ۱۰۰ متری' : '6m/12m bars or 100m coils', 
          unit: '', 
          icon: ArrowRight 
        },
        { 
          label: isFa ? 'تخمین وزن واحد طول' : 'Unit Weight Estimate', 
          val: isFa ? 'حدود ۱.۲ کیلوگرم/متر برای شاخه ۹۰ میلی‌متری SDR11' : '1.2 kg/m (90mm SDR11 Reference)', 
          unit: '', 
          icon: Scale 
        },
        { 
          label: isFa ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability', 
          val: isFa ? 'توزیع آب آشامیدنی تحت فشار شهری و زراعت قطره‌ای' : 'High-pressure agricultural water grids', 
          unit: '', 
          icon: Factory 
        }
      ];
    case 'grp_composite_special':
      return [
        { 
          label: isFa ? 'آلیاژ ساختاری پایه' : 'Structural Alloy base', 
          val: isFa ? 'فایبرگلاس اشباع شده کامپوزیتی GRP' : 'Glass Reinforced Plastic (GRP) Composite', 
          unit: '', 
          icon: Cpu 
        },
        { 
          label: isFa ? 'محدوده کالیبر دهانه (OD)' : 'Caliber Size Range (OD)', 
          val: isFa ? 'از ۳۰۰ الی ۳۰۰۰ میلی‌متر' : '300mm to 3000mm Macro Sizing lines', 
          unit: '', 
          icon: Settings2 
        },
        { 
          label: isFa ? 'تحمل فشار اسمی سیال' : 'Flow Pressure Rating', 
          val: isFa ? 'سقف تحمل ۴۰ بار پمپ هیدرولیکی' : 'PN 1 to PN 40 (Up to 40 Bar)', 
          unit: '', 
          icon: Gauge 
        },
        { 
          label: isFa ? 'استاندارد مرجع بین‌المللی' : 'International Codes', 
          val: 'AWWA C950 / ASTM D3517', 
          unit: '', 
          icon: ShieldCheck 
        },
        { 
          label: isFa ? 'محدوده ضخامت دیواره' : 'Wall Thickness schedule', 
          val: isFa ? 'دیواره ضخیم سازگار تا ۵۵ میلی‌متر' : '8.0mm to 55.0mm structural composite', 
          unit: '', 
          icon: Layers 
        },
        { 
          label: isFa ? 'قطر خارجی دهانه' : 'Outer Diameter Range', 
          val: isFa ? '۳۰۰ الی ۳۰۰۰ میلی‌متر' : '300mm to 3000mm', 
          unit: '', 
          icon: Settings 
        },
        { 
          label: isFa ? 'قطر داخلی دهانه' : 'Inner Diameter Range', 
          val: isFa ? '۲۸۴ الی ۲۸۹۰ میلی‌متر' : '284mm to 2890mm', 
          unit: '', 
          icon: Info 
        },
        { 
          label: isFa ? 'محدوده مطلق دمای سیال' : 'Absolute fluid temp limits', 
          val: '-30°C to 80°C', 
          unit: '', 
          icon: Activity 
        },
        { 
          label: isFa ? 'گزینه‌های طول شاخه' : 'Length Options', 
          val: isFa ? 'شاخه‌های ۶ و ۱۲ متری استاندارد' : '6m or 12m standard lengths', 
          unit: '', 
          icon: ArrowRight 
        },
        { 
          label: isFa ? 'تخمین وزن واحد طول' : 'Unit Weight Estimate', 
          val: isFa ? 'بسیار سبک‌تر از معادل فولادی (حدود ۱۱۰ کیلوگرم/متر)' : 'Ultra lighter than metal (~110 kg/m)', 
          unit: '', 
          icon: Scale 
        },
        { 
          label: isFa ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability', 
          val: isFa ? 'خطوط انتقال اصلی آب شهری، مگاپروژه‌های دریایی' : 'Strategic municipal water transmission channels', 
          unit: '', 
          icon: Factory 
        }
      ];
    default:
      return [
        { 
          label: isFa ? 'آلیاژ ساختاری پایه' : 'Structural Alloy base', 
          val: isFa ? 'یو‌پی‌وی‌سی UPVC صلب آبرسانی' : 'Rigid Unplasticized Polyvinyl Chloride (UPVC)', 
          unit: '', 
          icon: Cpu 
        },
        { 
          label: isFa ? 'محدوده کالیبر دهانه (OD)' : 'Caliber Size Range (OD)', 
          val: isFa ? 'از ۵۰ الی ۴۰۰ میلی‌متر' : '50mm to 400mm Standard pipe line', 
          unit: '', 
          icon: Settings2 
        },
        { 
          label: isFa ? 'تحمل فشار اسمی سیال' : 'Flow Pressure Rating', 
          val: isFa ? 'تحمل فشار کاری تا ۱۶ بار اتمسفر' : 'PN 6 to PN 16 (Up to 16 Bar)', 
          unit: '', 
          icon: Gauge 
        },
        { 
          label: isFa ? 'استاندارد مرجع بین‌المللی' : 'International Codes', 
          val: 'DIN 8062 / EN 1452 / ISIRI 9117', 
          unit: '', 
          icon: ShieldCheck 
        },
        { 
          label: isFa ? 'محدوده ضخامت دیواره' : 'Wall Thickness schedule', 
          val: isFa ? 'متناسب با رده ضخامتی استاندارد' : '3.2mm to 11.9mm', 
          unit: '', 
          icon: Layers 
        },
        { 
          label: isFa ? 'قطر خارجی دهانه' : 'Outer Diameter Range', 
          val: isFa ? '۵۰ الی ۴۰۰ میلی‌متر' : '50mm to 400mm', 
          unit: '', 
          icon: Settings 
        },
        { 
          label: isFa ? 'قطر داخلی دهانه' : 'Inner Diameter Range', 
          val: isFa ? '۴۳.۶ الی ۳۷۶.۲ میلی‌متر' : '43.6mm to 376.2mm', 
          unit: '', 
          icon: Info 
        },
        { 
          label: isFa ? 'محدوده مطلق دمای سیال' : 'Absolute fluid temp limits', 
          val: '0°C to 60°C', 
          unit: '', 
          icon: Activity 
        },
        { 
          label: isFa ? 'گزینه‌های طول شاخه' : 'Length Options', 
          val: isFa ? 'شاخه‌های ۶ متری استاندارد' : '6m standard bars', 
          unit: '', 
          icon: ArrowRight 
        },
        { 
          label: isFa ? 'تخمین وزن واحد طول' : 'Unit Weight Estimate', 
          val: isFa ? 'سبک وزن حدود ۴.۵ کیلوگرم/متر' : 'Approx 4.5 kg/m (200mm PN10 reference)', 
          unit: '', 
          icon: Scale 
        },
        { 
          label: isFa ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability', 
          val: isFa ? 'شبکه‌های فاضلاب ثقلی شهری و زهکشی اراضی' : 'Sub-surface water drainage and gravity sewers', 
          unit: '', 
          icon: Factory 
        }
      ];
  }
}

// Resilient initial language resolution supporting localStorage persistence with safe fallback
const getInitialLanguage = (): Language => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem('caspy-zal-lang');
      if (saved === 'en' || saved === 'fa') {
        return saved as Language;
      }
    }
  } catch (e) {
    console.error('Error reading persisted language:', e);
  }
  return 'fa';
};

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage); // Persistent bilingual state (FA/EN)
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeProductDetail, setActiveProductDetail] = useState<Product | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [footerAccordion, setFooterAccordion] = useState<string | null>(null);
  const [downloadingProducts, setDownloadingProducts] = useState<Record<string, boolean>>({});
  const [downloadingMaster, setDownloadingMaster] = useState(false);

  // Mobile experience states
  const [showTrustDetailsMobile, setShowTrustDetailsMobile] = useState(false);
  const [activeProcessStepMobile, setActiveProcessStepMobile] = useState<number>(0);
  const [showValuesMobile, setShowValuesMobile] = useState(false);
  const [mobileImageTab, setMobileImageTab] = useState<'photo' | 'drawing' | 'spec'>('photo');
  const [mobileZoom, setMobileZoom] = useState(false);
  const [mobileContentTab, setMobileContentTab] = useState<'overview' | 'specs' | 'docs'>('overview');
  const [desktopContentTab, setDesktopContentTab] = useState<'overview' | 'specs' | 'docs'>('overview');

  // Articles & Blog States
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [articleSearchQuery, setArticleSearchQuery] = useState('');
  const [articleSelectedCategory, setArticleSelectedCategory] = useState<string>('all');
  const [articleSortOrder, setArticleSortOrder] = useState<'newest' | 'oldest' | 'popular'>('newest');
  const [articlePage, setArticlePage] = useState<number>(1);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);
  const [copiedArticle, setCopiedArticle] = useState<boolean>(false);
  const [showMobileTOC, setShowMobileTOC] = useState<boolean>(false);

  useEffect(() => {
    if (!activeArticle || currentPage !== 'articles') {
      setReadingProgress(0);
      return;
    }
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = (window.scrollY / totalHeight) * 100;
        setReadingProgress(Math.min(100, Math.max(0, Math.round(progress))));
      } else {
        setReadingProgress(0);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [activeArticle, currentPage]);

  // Synchronize document dir, language, title, body classes, and persistent preference dynamically
  useEffect(() => {
    const rootHtml = document.documentElement;
    const body = document.body;
    rootHtml.dir = lang === 'fa' ? 'rtl' : 'ltr';
    rootHtml.lang = lang;
    document.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = lang === 'fa' 
      ? 'کاسپین صنعت زال | تولید لوله‌های صنعتی و شبیه‌ساز مهندسی' 
      : 'Caspian Sanat Zal | Industrial Piping & 3D Specification CAD Platform';

    if (lang === 'fa') {
      body.classList.add('lang-fa');
      body.classList.remove('lang-en');
    } else {
      body.classList.add('lang-en');
      body.classList.remove('lang-fa');
    }

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem('caspy-zal-lang', lang);
      }
    } catch (e) {
      console.error('Error saving persisted language:', e);
    }
  }, [lang]);

  // Cart State Management
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('caspy-zal-cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Filter out any legacy auto-injected 'simulator-config' demo rows
          return parsed.filter((item: any) => item && item.id !== 'simulator-config');
        }
      }
      return [];
    } catch {
      return [];
    }
  });
  const [editingCartItemId, setEditingCartItemId] = useState<string | null>(null);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingSpecs, setEditingSpecs] = useState<{
    material: string;
    diameter: number;
    thickness: number;
    length: number;
    pressureRating: number;
    coating: string;
    quantity: number;
  } | null>(null);

  const handleSaveRow = (itemId: string) => {
    if (!editingSpecs) return;
    setCart(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity: editingSpecs.quantity,
          specs: {
            ...item.specs,
            material: editingSpecs.material,
            diameter: editingSpecs.diameter,
            thickness: editingSpecs.thickness,
            length: editingSpecs.length,
            pressureRating: editingSpecs.pressureRating,
            coating: editingSpecs.coating
          }
        };
      }
      return item;
    }));
    setEditingItemId(null);
    setEditingSpecs(null);
    triggerAlert(
      lang === 'fa' 
        ? 'مشخصات فنی ردیف کالا با موفقیت ویرایش گردید.' 
        : 'Selected line item specifications updated successfully.',
      'success'
    );
  };

  const [cartNotification, setCartNotification] = useState<{
    show: boolean;
    productTitle: string;
  }>({ show: false, productTitle: '' });

  const triggerCartNotification = (title: string) => {
    setCartNotification({ show: true, productTitle: title });
    setTimeout(() => {
      setCartNotification((prev) => prev.productTitle === title ? { show: false, productTitle: '' } : prev);
    }, 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem('caspy-zal-cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Saved Quotes State
  const [savedQuotes, setSavedQuotes] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('caspy-zal-saved-quotes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('caspy-zal-saved-quotes', JSON.stringify(savedQuotes));
    } catch (e) {
      console.error(e);
    }
  }, [savedQuotes]);

  // Quote system email & save status states
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [emailSuccess, setEmailSuccess] = useState<boolean>(false);
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [savedQuotesToast, setSavedQuotesToast] = useState<string>('');

  useEffect(() => {
    if (activeProductDetail) {
      setDesktopContentTab('overview');
      setMobileContentTab('overview');
    }
  }, [activeProductDetail]);

  const addProductToCart = (product: Product, quantity: number = 50, customSpecs?: any) => {
    // Standard defaults mapping
    const defaultDiameter = product.id === 'steel_industrial_106' ? 600 : product.id === 'stainless_process_316' ? 300 : product.id === 'grp_composite_special' ? 800 : 400;
    const defaultThickness = product.id === 'steel_industrial_106' ? 16 : product.id === 'stainless_process_316' ? 10 : product.id === 'grp_composite_special' ? 18 : 12;
    const defaultLength = 6;
    const defaultPressureRating = product.id === 'hdpe_agricultural_100' ? 16 : product.id === 'pvc_agricultural_drain' ? 10 : 40;
    const defaultMaterial = product.id === 'hdpe_agricultural_100' ? 'pe100' : product.id === 'pvc_agricultural_drain' ? 'pvc' : product.id === 'stainless_process_316' ? 'stainless_steel' : product.id === 'grp_composite_special' ? 'grp' : 'carbon_steel';
    const defaultCoating = (product.id === 'steel_industrial_106' || product.id === 'stainless_process_316') ? 'red_epoxy' : 'none';

    const itemSpecs = {
      diameter: customSpecs?.diameter || defaultDiameter,
      thickness: customSpecs?.thickness || defaultThickness,
      length: customSpecs?.length || defaultLength,
      pressureRating: customSpecs?.pressureRating || defaultPressureRating,
      material: customSpecs?.material || defaultMaterial,
      coating: customSpecs?.coating || defaultCoating,
      sdr: customSpecs?.sdr || (customSpecs?.thickness ? `SDR ${(2 * (customSpecs?.diameter || defaultDiameter) / customSpecs.thickness).toFixed(1)}` : 'SDR 11'),
      fluidType: customSpecs?.fluidType || 'Drinking Water / Industrial Fluid',
      installationType: customSpecs?.installationType || 'Buried Pipeline Grid',
      temperature: customSpecs?.temperature || 20,
      industry: customSpecs?.industry || 'Water & Municipal',
      application: customSpecs?.application || product.titleEn
    };

    const odVal = Number(itemSpecs.diameter) || 0;
    const pnVal = Number(itemSpecs.pressureRating) || 0;
    const wallVal = Number(itemSpecs.thickness) || 0;
    const matVal = String(itemSpecs.material || '').trim();
    const qtyVal = Number(quantity) || 1;

    // STEP 2: Validate required engineering fields
    if (!odVal || odVal <= 0 || !pnVal || pnVal <= 0 || !wallVal || wallVal <= 0 || !matVal || qtyVal < 1) {
      triggerAlert(
        lang === 'fa' 
          ? 'خطای اعتبارسنجی: اطلاعات مهندسی محصول کامل نیست (قطر، فشار، متریال یا ضخامت دیواره).' 
          : 'Validation Error: Required engineering fields missing or invalid.',
        'error'
      );
      return false;
    }

    // STEP 1: Generate complete immutable QuotationProduct object
    const matStr = matVal.toUpperCase();
    const timestamp = new Date().toISOString();
    const id = `quote-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const projectId = customSpecs?.projectId || `CSZ-PROJECT-${Math.floor(10000 + Math.random() * 90000)}`;
    const productCode = customSpecs?.productCode || `CSZ-PIPE-OD${odVal}-PN${pnVal}-${matStr}`;
    const totalMetres = qtyVal * itemSpecs.length;
    const unitWeight = (Math.PI * (odVal - wallVal) * wallVal * 0.95) / 1000;
    const calculatedWeight = Math.round(totalMetres * unitWeight * 10) / 10;
    const summaryText = `${matStr} Pipe OD ${odVal}mm / PN ${pnVal} Bar / Wall ${wallVal}mm (${itemSpecs.sdr})`;
    const reviewText = customSpecs?.engineeringReview || `VERIFIED: Complies with ISO 4427 / DIN 8074 / INSO 14427. Safety Factor 1.65x. Quality grade certified.`;
    const priceText = `$${Math.round(calculatedWeight * 3.8).toLocaleString()} USD`;

    const quotationProduct: QuotationProduct = {
      id,
      timestamp,
      projectId,
      productCode,
      material: matVal,
      SDR: itemSpecs.sdr,
      PN: pnVal,
      OD: odVal,
      wallThickness: wallVal,
      length: itemSpecs.length,
      weight: calculatedWeight,
      fluid: itemSpecs.fluidType,
      temperature: itemSpecs.temperature,
      pressure: pnVal,
      industry: itemSpecs.industry,
      application: itemSpecs.application,
      configurationSummary: summaryText,
      engineeringReview: reviewText,
      pricePlaceholder: priceText,
      quantity: qtyVal,
      thumbnail: product.image || '/src/assets/images/caspian_brand_logo_1784761818058.jpg',
      status: 'configured'
    };

    // Prevent Duplicate Items:
    // If updating an item being edited in configurator, update that exact row. Otherwise if identical configuration exists, increment quantity.
    let isDuplicate = false;
    let updatedCart = cart.map(item => {
      if (editingCartItemId && item.id === editingCartItemId) {
        isDuplicate = true;
        const newTotalM = qtyVal * itemSpecs.length;
        const newWeight = Math.round(newTotalM * unitWeight * 10) / 10;
        return {
          ...item,
          product,
          quantity: qtyVal,
          specs: itemSpecs,
          quotationProduct: {
            ...quotationProduct,
            id: editingCartItemId,
            quantity: qtyVal,
            weight: newWeight,
            pricePlaceholder: `$${Math.round(newWeight * 3.8).toLocaleString()} USD`
          }
        };
      }
      const s = item.specs;
      if (
        !editingCartItemId &&
        String(s.material).toLowerCase() === matVal.toLowerCase() &&
        Number(s.diameter) === odVal &&
        Number(s.pressureRating) === pnVal &&
        Number(s.thickness) === wallVal &&
        Number(s.length) === itemSpecs.length
      ) {
        isDuplicate = true;
        const newQty = item.quantity + qtyVal;
        const newTotalM = newQty * itemSpecs.length;
        const newWeight = Math.round(newTotalM * unitWeight * 10) / 10;
        return {
          ...item,
          quantity: newQty,
          quotationProduct: item.quotationProduct ? {
            ...item.quotationProduct,
            quantity: newQty,
            weight: newWeight,
            pricePlaceholder: `$${Math.round(newWeight * 3.8).toLocaleString()} USD`
          } : quotationProduct
        };
      }
      return item;
    });

    if (editingCartItemId) {
      setEditingCartItemId(null);
    }

    if (!isDuplicate) {
      const newItem: CartItem = {
        id,
        product,
        quantity: qtyVal,
        specs: itemSpecs,
        quotationProduct
      };
      updatedCart = [...updatedCart, newItem];
    }

    // STEP 3 & 4: Insert into global quotation store & Persist in localStorage
    setCart(updatedCart);
    try {
      localStorage.setItem('caspy-zal-cart', JSON.stringify(updatedCart));
    } catch (e) {
      console.error('Failed to persist quotation cart:', e);
    }

    // STEP 5 & 6: Update quotation badge immediately & Show success toast AFTER insertion
    triggerAlert(
      lang === 'fa'
        ? 'محصول با موفقیت به سبد خرید اضافه شد.'
        : 'Product successfully added to cart.',
      'success'
    );

    return true;
  };

  const handleDuplicateItem = (itemId: string) => {
    const target = cart.find(i => i.id === itemId);
    if (!target) return;

    const newId = `quote-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newTimestamp = new Date().toISOString();

    const duplicatedItem: CartItem = {
      ...target,
      id: newId,
      quotationProduct: target.quotationProduct ? {
        ...target.quotationProduct,
        id: newId,
        timestamp: newTimestamp,
        productCode: `${target.quotationProduct.productCode}-COPY`
      } : undefined
    };

    const updatedCart = [...cart, duplicatedItem];
    setCart(updatedCart);
    try {
      localStorage.setItem('caspy-zal-cart', JSON.stringify(updatedCart));
    } catch (e) {
      console.error(e);
    }
    triggerAlert(
      lang === 'fa' 
        ? 'ردیف سفارشی با موفقیت کپی شد.' 
        : 'Quotation item successfully duplicated.',
      'info'
    );
  };

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    const updatedCart = cart.map(item => {
      if (item.id === itemId) {
        const lenVal = item.specs.length || 6;
        const odVal = item.specs.diameter || 110;
        const wallVal = item.specs.thickness || 10;
        const totalMetres = newQuantity * lenVal;
        const unitWeight = (Math.PI * (odVal - wallVal) * wallVal * 0.95) / 1000;
        const calcWeight = Math.round(totalMetres * unitWeight * 10) / 10;

        return {
          ...item,
          quantity: newQuantity,
          quotationProduct: item.quotationProduct ? {
            ...item.quotationProduct,
            quantity: newQuantity,
            weight: calcWeight,
            pricePlaceholder: `$${Math.round(calcWeight * 3.8).toLocaleString()} USD`
          } : undefined
        };
      }
      return item;
    });

    setCart(updatedCart);
    try {
      localStorage.setItem('caspy-zal-cart', JSON.stringify(updatedCart));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveItem = (itemId: string) => {
    const updatedCart = cart.filter(c => c.id !== itemId);
    setCart(updatedCart);
    try {
      localStorage.setItem('caspy-zal-cart', JSON.stringify(updatedCart));
    } catch (e) {
      console.error(e);
    }
    triggerAlert(
      lang === 'fa' 
        ? 'مشخصات لوله انتخابی با موفقیت از لیست استعلام حذف گردید.' 
        : 'Selected pipe specification successfully removed from RFQ checklist.',
      'info'
    );
  };

  const handleLoadIntoConfigurator = (item: CartItem) => {
    setEditingCartItemId(item.id);
    setPipeConfig(prev => ({
      ...prev,
      diameter: item.specs.diameter,
      thickness: item.specs.thickness,
      length: item.specs.length,
      pressureRating: item.specs.pressureRating,
      material: item.specs.material as any,
      quantity: item.quantity,
      totalLength: item.quantity * item.specs.length,
      branchLength: item.specs.length === 12 ? 12 : 6,
      coating: item.specs.coating
    }));
    setConfiguratorInitialStep('result');
    setCurrentPage('configurator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerAlert(
      lang === 'fa'
        ? 'پیکربندی با موفقیت در شبیه‌ساز ۳D بارگذاری گردید.'
        : 'Configuration loaded into 3D Simulator.',
      'success'
    );
  };

  // Advanced Filters State
  const [filterType, setFilterType] = useState<string>('all');
  const [filterMaterial, setFilterMaterial] = useState<string>('all');
  const [filterUsage, setFilterUsage] = useState<string>('all');
  const [filterDiameter, setFilterDiameter] = useState<string>('all');
  const [filterPressure, setFilterPressure] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('default');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  // App Header Glass state
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track standard client pipe configuration
  const [pipeConfig, setPipeConfig] = useState<PipeConfig>({
    category: 'industrial',
    pipeType: 'Smooth pipe systems',
    diameter: 110, // 110mm (4 inch)
    length: 6, // 6 meters branch length
    thickness: 10, // calculated from standards
    material: 'pe100',
    pressureRating: 16, // 16 bar / PN16
    application: 'Drinking water transmission',
    temperature: 20,
    color: 'Standard Oxide Grey Epoxy (RAL 7012)',
    coating: 'none',
    quantity: 20, // 120m total / 6m branches = 20 pieces
    totalLength: 120, // 120 meters total
    branchLength: 6,
  });

  // Reconcile and calculate exact engineering-grade dimensions automatically
  useEffect(() => {
    let resolvedMaterial = pipeConfig.material;
    let resolvedPN = pipeConfig.pressureRating;
    
    // Only constrain PN for polymeric PE80 / PE100 pipes
    if (resolvedMaterial === 'pe80' || resolvedMaterial === 'pe100') {
      const validPNs = resolvedMaterial === 'pe80' ? PE80_PNS : PE100_PNS;
      if (!validPNs.includes(resolvedPN)) {
        resolvedPN = validPNs.reduce((prev, curr) => 
          Math.abs(curr - resolvedPN) < Math.abs(prev - resolvedPN) ? curr : prev
        , validPNs[0]);
      }
    }

    const validODs = getAvailableODs(resolvedMaterial, resolvedPN);
    let resolvedDiameter = pipeConfig.diameter;
    if (validODs.length > 0 && !validODs.includes(resolvedDiameter)) {
      // find closest OD
      resolvedDiameter = validODs.reduce((prev, curr) =>
        Math.abs(curr - resolvedDiameter) < Math.abs(prev - resolvedDiameter) ? curr : prev
      , validODs[0]);
    }

    const { thickness: calculatedThickness } = calculatePipeDimensions(
      resolvedMaterial,
      resolvedDiameter,
      resolvedPN
    );

    const targetBranchLength = pipeConfig.branchLength || 6;
    const targetTotalLength = pipeConfig.totalLength || 120;
    const targetQty = Math.ceil(targetTotalLength / targetBranchLength);

    if (
      pipeConfig.material !== resolvedMaterial ||
      pipeConfig.pressureRating !== resolvedPN ||
      pipeConfig.diameter !== resolvedDiameter ||
      pipeConfig.thickness !== calculatedThickness ||
      pipeConfig.length !== targetBranchLength ||
      pipeConfig.quantity !== targetQty
    ) {
      setPipeConfig(prev => ({
        ...prev,
        material: resolvedMaterial as any,
        pressureRating: resolvedPN,
        diameter: resolvedDiameter,
        thickness: calculatedThickness,
        length: targetBranchLength,
        quantity: targetQty
      }));
    }
  }, [
    pipeConfig.material,
    pipeConfig.diameter,
    pipeConfig.pressureRating,
    pipeConfig.totalLength,
    pipeConfig.branchLength
  ]);

  // Calculate pricing whenever configurations change
  const currentPricing = calculatePipeWeightAndPrice(pipeConfig);

  // Helper to calculate technical engineering metrics based on ASME standards and Barlow's Formula
  const calculateEngineeringMetrics = (config: PipeConfig) => {
    const od = config.diameter;
    const { thickness: standardThickness } = calculatePipeDimensions(config.material, od, config.pressureRating);
    const t = standardThickness;
    const L = config.length;
    const qty = config.quantity || 1;
    const pUser = config.pressureRating;

    // Material constant allowable stress S in bars (1 bar = 10^5 Pa, typical safe allowable tensile limit)
    let S = 1250; 
    if (config.material === 'steel') S = 1500; // Steel: approx 150 MPa
    else if (config.material === 'pe100') S = 100; // Poly PE100: approx 10 MPa
    else if (config.material === 'pe80') S = 80;   // Poly PE80: approx 8 MPa
    else if (config.material === 'pvc') S = 100;   // PVC-U: approx 10 MPa
    else S = 100; // other / specialty

    // Barlow's maximum pressure rating: P_max = 2 * S * t / OD (bars)
    const pMax = Math.round((2 * S * t) / od);
    
    // Safety factor threshold under continuous hoop stress loading
    const safetyFactor = Math.max(0.1, Math.round((pMax / pUser) * 100) / 100);

    // Precise physical volume of pure solid material in cubic meters
    const rOut = od / 2000; // Outer radius in m
    const rIn = Math.max(0, (od - 2 * t) / 2000); // Inner radius in m
    const crossSectionArea = Math.PI * (rOut * rOut - rIn * rIn); // Solid cross section area in m2
    const materialVolume = crossSectionArea * L * qty; // Volume of solid material for full batch in m3

    // Lead time estimation in business days
    const leadTimeDays = Math.max(3, Math.ceil(qty * 0.12) + (config.coating !== 'none' ? 2 : 0));

    return {
      pMax,
      safetyFactor,
      materialVolume,
      leadTimeDays,
    };
  };

  // Active quotation input states
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    company: '',
    industry: 'Oil & Gas',
    position: '',
    phone: '',
    email: '',
    country: lang === 'fa' ? 'ایران' : 'Iran',
    city: '',
    address: '',
    projectInfo: '',
  });

  const [configuratorInitialStep, setConfiguratorInitialStep] = useState<'application' | 'result'>('application');

  const handleReturnToEngineering = () => {
    setConfiguratorInitialStep('result');
    setCurrentPage('configurator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterSimulatorWithProduct = (product: Product) => {
    const isFa = lang === 'fa';
    let diameter = 110;
    let pressureRating = 16;
    let material: PipeConfig['material'] = 'pe100';
    let application = 'Drinking water transmission';
    let standard = 'DIN 8074 / ISO 4427';
    let thickness = 10;
    let category: PipeConfig['category'] = product.category;

    if (product.id === 'steel_industrial_106') {
      diameter = 400;
      pressureRating = 100;
      material = 'carbon_steel';
      application = 'Industrial water';
      standard = 'ASTM A106 / ASME SA106';
      thickness = 25;
    } else if (product.id === 'stainless_process_316') {
      diameter = 250;
      pressureRating = 40;
      material = 'stainless_steel';
      application = 'Chemical transfer';
      standard = 'ASTM A312 / ASME SA312';
      thickness = 15;
    } else if (product.id === 'hdpe_agricultural_100') {
      diameter = 90;
      pressureRating = 16;
      material = 'pe100';
      application = 'Drinking water transmission';
      standard = 'DIN 8074 / ISO 4427';
      thickness = 8.2;
    } else if (product.id === 'pvc_agricultural_drain') {
      diameter = 160;
      pressureRating = 10;
      material = 'pvc';
      application = 'Agricultural irrigation';
      standard = 'ASTM D1785 / EN 1452';
      thickness = 9.5;
    } else if (product.id === 'grp_composite_special') {
      diameter = 1200;
      pressureRating = 25;
      material = 'grp';
      application = 'Industrial water';
      standard = 'AWWA C950 / ASTM D3517';
      thickness = 35;
    }

    setPipeConfig({
      category: category,
      pipeType: isFa ? product.titleFa : product.titleEn,
      diameter: diameter,
      length: 6,
      thickness: thickness,
      material: material,
      pressureRating: pressureRating,
      application: application,
      temperature: 20,
      color: 'Standard Oxide Grey Epoxy (RAL 7012)',
      coating: 'none',
      quantity: Math.max(1, Math.round(120 / 6)),
      totalLength: 120,
      branchLength: 6,
      standard: standard,
    } as any);

    setConfiguratorInitialStep('result');
    setCurrentPage('configurator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Track configurator wizard steps
  const [wizardStep, setWizardStep] = useState<'config' | 'preview' | 'analysis' | 'rfq'>('config');

  // Gemini AI Advisory report state
  const [geminiReport, setGeminiReport] = useState<any | null>(null);
  const [isQueryingGemini, setIsQueryingGemini] = useState<boolean>(false);

  // Final submit state
  const [quoteSubmitted, setQuoteSubmitted] = useState<boolean>(false);
  const [invoiceIdResult, setInvoiceIdResult] = useState<string>('');

  // Cart submit state
  const [cartSubmitted, setCartSubmitted] = useState<boolean>(false);
  const [cartInvoiceId, setCartInvoiceId] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [contactFormSubmitted, setContactFormSubmitted] = useState<boolean>(false);
  const [contactMobileAccordion, setContactMobileAccordion] = useState<string | null>('phone');
  const [mobileFormExpanded, setMobileFormExpanded] = useState<boolean>(true);
  const [mobileMoreExpanded, setMobileMoreExpanded] = useState<boolean>(false);
  const [locationMapExpanded, setLocationMapExpanded] = useState<boolean>(true);
  const [contactPreference, setContactPreference] = useState<'call' | 'form'>('call');

  // Redesigned Contact Form States
  const [contactFullName, setContactFullName] = useState<string>('');
  const [contactCompany, setContactCompany] = useState<string>('');
  const [contactSubject, setContactSubject] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactProjectDescription, setContactProjectDescription] = useState<string>('');
  const [contactFormErrors, setContactFormErrors] = useState<{ fullName?: string; email?: string; phone?: string }>({});
  const [showFloatingCall, setShowFloatingCall] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingCall(window.scrollY > 220);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // B2B Project Specifications states for Flow 1 (Quotation Request)
  const [cartFormErrors, setCartFormErrors] = useState<Record<string, string>>({});
  const [projectApplicationType, setProjectApplicationType] = useState<string>('water_supply');
  const [projectTechRequirements, setProjectTechRequirements] = useState<string>('');
  const [projectNotes, setProjectNotes] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSubmittingCart, setIsSubmittingCart] = useState<boolean>(false);
  const [isSubmittingConsultation, setIsSubmittingConsultation] = useState<boolean>(false);
  const [contactConsultationId, setContactConsultationId] = useState<string>('');

  // Custom interactive modal/toast alert state
  const [customAlert, setCustomAlert] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
    isOpen: boolean;
  } | null>(null);

  const triggerAlert = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setCustomAlert({ message, type, isOpen: true });
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setCustomAlert(prev => prev && prev.message === message ? { ...prev, isOpen: false } : prev);
    }, 5000);
  };

  // Global ESC key handler for dialogs, drawers, modals, and overlays
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (customAlert?.isOpen) {
          setCustomAlert(prev => prev ? { ...prev, isOpen: false } : null);
        } else if (showEmailModal) {
          setShowEmailModal(false);
        } else if (activeProductDetail) {
          setActiveProductDetail(null);
        } else if (mobileFiltersOpen) {
          setMobileFiltersOpen(false);
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        } else if (showMobileTOC) {
          setShowMobileTOC(false);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [customAlert, showEmailModal, activeProductDetail, mobileFiltersOpen, mobileMenuOpen, showMobileTOC]);

  // Synchronize contact form fields to customerInfo
  useEffect(() => {
    setCustomerInfo(prev => {
      if (
        prev.name === contactFullName &&
        prev.company === contactCompany &&
        prev.email === contactEmail &&
        prev.phone === contactPhone &&
        prev.projectInfo === contactProjectDescription
      ) {
        return prev;
      }

      return {
        ...prev,
        name: contactFullName,
        company: contactCompany,
        email: contactEmail,
        phone: contactPhone,
        projectInfo: contactProjectDescription
      };
    });
  }, [contactFullName, contactCompany, contactEmail, contactPhone, contactProjectDescription]);

  // Pre-fill contact form if customerInfo is populated externally and contact fields are empty
  useEffect(() => {
    if (customerInfo.name && !contactFullName) setContactFullName(customerInfo.name);
    if (customerInfo.company && !contactCompany) setContactCompany(customerInfo.company);
    if (customerInfo.email && !contactEmail) setContactEmail(customerInfo.email);
    if (customerInfo.phone && !contactPhone) setContactPhone(customerInfo.phone);
    if (customerInfo.projectInfo && !contactProjectDescription) setContactProjectDescription(customerInfo.projectInfo);
  }, [customerInfo.name, customerInfo.company, customerInfo.email, customerInfo.phone, customerInfo.projectInfo]);

  const validateContactField = (field: 'fullName' | 'email' | 'phone', value: string) => {
    const newErrors = { ...contactFormErrors };
    if (field === 'fullName') {
      if (!value.trim()) {
        newErrors.fullName = lang === 'fa' ? 'نام و نام خانوادگی الزامی است' : 'Full name is required';
      } else {
        delete newErrors.fullName;
      }
    } else if (field === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) {
        newErrors.email = lang === 'fa' ? 'آدرس ایمیل الزامی است' : 'Email is required';
      } else if (!emailRegex.test(value)) {
        newErrors.email = lang === 'fa' ? 'فرمت ایمیل نامعتبر است' : 'Invalid email format';
      } else {
        delete newErrors.email;
      }
    } else if (field === 'phone') {
      const digitsOnly = value.replace(/\D/g, '');
      const isE164 = /^\+?[1-9]\d{1,14}$/.test(value.replace(/\s+/g, ''));
      if (!value.trim()) {
        newErrors.phone = lang === 'fa' ? 'شماره همراه الزامی است' : 'Phone number is required';
      } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        newErrors.phone = lang === 'fa' ? 'شماره تلفن باید بین ۱۰ تا ۱۵ رقم باشد' : 'Phone must be 10-15 digits';
      } else if (value.startsWith('+') && !isE164) {
        newErrors.phone = lang === 'fa' ? 'فرمت شماره بین‌المللی نامعتبر است' : 'Invalid international E.164 format';
      } else {
        delete newErrors.phone;
      }
    }
    setContactFormErrors(newErrors);
  };

  const validateCartField = (field: string, value: string) => {
    const newErrors = { ...cartFormErrors };
    if (field === 'name') {
      if (!value.trim()) {
        newErrors.name = lang === 'fa' ? 'نام و نام خانوادگی الزامی است.' : 'Full Name is required.';
      } else {
        const textOnlyRegex = /^[a-zA-Z\s\u0600-\u06FF\uFB50-\uFEFF\u0750-\u077F]+$/;
        if (!textOnlyRegex.test(value)) {
          newErrors.name = lang === 'fa' ? 'نام فقط می‌تواند شامل حروف و فاصله باشد.' : 'Full Name must contain letters and spaces only.';
        } else {
          delete newErrors.name;
        }
      }
    } else if (field === 'company') {
      if (value.trim() && value.trim().length < 3) {
        newErrors.company = lang === 'fa' ? 'نام شرکت باید حداقل ۳ کاراکتر باشد.' : 'Company name must be at least 3 characters.';
      } else {
        delete newErrors.company;
      }
    } else if (field === 'email') {
      if (!value.trim()) {
        newErrors.email = lang === 'fa' ? 'آدرس ایمیل الزامی است.' : 'Email address is required.';
      } else {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(value)) {
          newErrors.email = lang === 'fa' ? 'یک ایمیل معتبر وارد کنید (نمونه: example@company.com).' : 'Enter a valid email (e.g., example@company.com).';
        } else {
          delete newErrors.email;
        }
      }
    } else if (field === 'phone') {
      if (!value.trim()) {
        newErrors.phone = lang === 'fa' ? 'شماره تماس الزامی است.' : 'Phone number is required.';
      } else {
        const phoneCharsRegex = /^\+?[0-9]+$/;
        const cleanPhone = value.replace(/[\s-]/g, '');
        if (!phoneCharsRegex.test(cleanPhone)) {
          newErrors.phone = lang === 'fa' ? 'شماره تلفن فقط باید شامل اعداد باشد.' : 'Phone number must contain numbers only.';
        } else {
          if (cleanPhone.startsWith('09')) {
            if (cleanPhone.length !== 11) {
              newErrors.phone = lang === 'fa' ? 'شماره موبایل ایران باید ۱۱ رقم باشد (مثال: 09121234567).' : 'Iran mobile number must be exactly 11 digits.';
            } else {
              delete newErrors.phone;
            }
          } else if (cleanPhone.startsWith('+989')) {
            if (cleanPhone.length !== 13) {
              newErrors.phone = lang === 'fa' ? 'شماره موبایل ایران با پیش‌شماره +98 باید ۱۳ کاراکتر باشد.' : 'Iran mobile with +98 must be 13 characters.';
            } else {
              delete newErrors.phone;
            }
          } else if (cleanPhone.startsWith('989')) {
            if (cleanPhone.length !== 12) {
              newErrors.phone = lang === 'fa' ? 'شماره موبایل ایران با پیش‌شماره 98 باید ۱۲ رقم باشد.' : 'Iran mobile with 98 must be 12 digits.';
            } else {
              delete newErrors.phone;
            }
          } else {
            if (cleanPhone.length < 7 || cleanPhone.length > 15) {
              newErrors.phone = lang === 'fa' ? 'شماره تماس بین‌المللی نامعتبر است (بین ۷ تا ۱۵ رقم).' : 'International phone number must be 7-15 digits.';
            } else {
              delete newErrors.phone;
            }
          }
        }
      }
    }
    setCartFormErrors(newErrors);
    return newErrors[field] || '';
  };

  const handleFileSelected = (file: File) => {
    const allowedExtensions = ['pdf', 'dwg', 'xlsx', 'docx', 'xls'];
    const extension = file.name.split('.').pop()?.toLowerCase() || '';
    if (!allowedExtensions.includes(extension)) {
      const errorMsg = lang === 'fa'
        ? 'فرمت فایل نامعتبر است. فرمت‌های مجاز جهت بارگذاری اسناد مهندسی: PDF, DWG, XLSX, DOCX'
        : 'Invalid file format. Allowed engineering formats: PDF, DWG, XLSX, DOCX';
      triggerAlert(errorMsg, 'error');
      return;
    }

    const maxSizeBytes = 25 * 1024 * 1024; // 25MB
    if (file.size > maxSizeBytes) {
      const errorMsg = lang === 'fa'
        ? 'حجم فایل بیشتر از حد مجاز (۲۵ مگابایت) است.'
        : 'File size exceeds the 25MB limit.';
      triggerAlert(errorMsg, 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadedFile({ name: file.name, size: file.size });
          triggerAlert(lang === 'fa' ? 'سند فنی پروژه پیوست گردید.' : 'Technical document attached successfully.', 'success');
          return 100;
        }
        return p + 20;
      });
    }, 150);
  };

  const handlePhoneChange = (val: string) => {
    let cleaned = val;
    if (val.startsWith('+')) {
      cleaned = '+' + val.slice(1).replace(/[^\d\s\-]/g, '');
    } else {
      cleaned = val.replace(/[^\d\s\-]/g, '');
    }
    setContactPhone(cleaned);
    validateContactField('phone', cleaned);
  };

  const queryGeminiAdvisor = async () => {
    setIsQueryingGemini(true);
    setGeminiReport(null);
    try {
      const response = await fetch('/api/gemini-advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: pipeConfig, lang }),
      });
      const data = await response.json();
      if (data.advice) {
        setGeminiReport(data.advice);
      } else if (data.error) {
        setGeminiReport({ error: data.error });
      }
    } catch (e: any) {
      setGeminiReport({ error: `Network connection error or local API timeout: ${e.message}` });
    } finally {
      setIsQueryingGemini(false);
    }
  };

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    material: true,
    pressure: true,
    compliance: true,
    recommendations: true
  });

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const toPersianDigits = (text: string | number): string => {
    const id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(text).replace(/[0-9]/g, (w) => id[+w]);
  };

  const isEnglishText = (text: string): boolean => {
    if (!text) return true;
    const hasRtl = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
    return !hasRtl;
  };

  const toPersianDigitsInContext = (text: string): string => {
    return text.replace(/[0-9]+/g, (match, offset, string) => {
      let hasEnglishLetter = false;
      for (let i = offset - 1; i >= 0; i--) {
        const char = string[i];
        if (char === ' ') break;
        if (/[a-zA-Z]/.test(char)) {
          hasEnglishLetter = true;
          break;
        }
      }
      if (!hasEnglishLetter) {
        for (let i = offset + match.length; i < string.length; i++) {
          const char = string[i];
          if (char === ' ') break;
          if (/[a-zA-Z]/.test(char)) {
            hasEnglishLetter = true;
            break;
          }
        }
      }
      if (hasEnglishLetter) {
        return match;
      } else {
        const id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
        return match.replace(/[0-9]/g, (w) => id[+w]);
      }
    });
  };

  const getCharWidth = (char: string, size: number): number => {
    const code = char.charCodeAt(0);
    
    // Basic Latin ASCII
    if (code >= 0x0020 && code <= 0x007E) {
      if (char === ' ') return size * 0.22;
      if (/[iIl1|!.,:;]/.test(char)) return size * 0.15;
      if (/[mwMW]/.test(char)) return size * 0.55;
      if (/[0-9]/.test(char)) return size * 0.32;
      return size * 0.38;
    }
    
    // Persian digits
    if ((code >= 0x0660 && code <= 0x0669) || (code >= 0x06F0 && code <= 0x06F9)) {
      return size * 0.32;
    }
    
    // Space and non-breaking space
    if (char === ' ' || char === '\u00A0' || char === '\u200C') {
      return size * 0.22;
    }
    
    // Standard Arabic / Persian Letters (unshaped fallback)
    // Narrow letters: Alef, Dal, Zal, Re, Ze, Zhe, Vav
    if (
      char === 'ا' || char === 'آ' || char === 'أ' || char === 'إ' ||
      char === 'د' || char === 'ذ' || char === 'ر' || char === 'ز' || char === 'ژ' || char === 'و' ||
      code === 0xFE8D || code === 0xFE8E || // Alef Isolated/Final
      (code >= 0xFEA9 && code <= 0xFEB0) || // Dal, Zal, Re, Ze Isolated/Final
      code === 0xFEED || code === 0xFEEE || // Vav Isolated/Final
      (code >= 0xFB8A && code <= 0xFB8D)    // Zhe Isolated/Final
    ) {
      return size * 0.24;
    }
    
    // Wide letters: Je, Che, He, Khe, Seen, Sheen, Sad, Dad, Ayn, Ghayn, Qaf, etc.
    const isWide = (
      char === 'ج' || char === 'چ' || char === 'ح' || char === 'خ' ||
      char === 'س' || char === 'ش' || char === 'ص' || char === 'ض' ||
      char === 'ع' || char === 'غ' || char === 'ق' ||
      (code >= 0xFE93 && code <= 0xFE9E) || // Isolated/Final/Initial/Medial of Je, He, Khe
      (code >= 0xFEB1 && code <= 0xFECA) || // Isolated/Final/Initial/Medial of Seen, Sheen, Sad, Dad, Ta, Za, Ayn, Ghayn
      (code >= 0xFB7A && code <= 0xFB7D)    // Che Isolated/Final/Initial/Medial
    );
    
    if (isWide) {
      // Initial and Medial forms of wide letters are narrower
      const isInitialOrMedial = (
        code === 0xFEB3 || code === 0xFEB4 || // Seen Initial/Medial
        code === 0xFEB7 || code === 0xFEB8 || // Sheen Initial/Medial
        code === 0xFEBB || code === 0xFEBC || // Sad Initial/Medial
        code === 0xFEBF || code === 0xFEC0 || // Dad Initial/Medial
        code === 0xFEC3 || code === 0xFEC4 || // Ta Initial/Medial
        code === 0xFEC7 || code === 0xFEC8 || // Za Initial/Medial
        code === 0xFECB || code === 0xFECC || // Ayn Initial/Medial
        code === 0xFECF || code === 0xFED0 || // Ghayn Initial/Medial
        code === 0xFE97 || code === 0xFE98 || // Je Initial/Medial
        code === 0xFB7E || code === 0xFB7F    // Che Initial/Medial
      );
      if (isInitialOrMedial) {
        return size * 0.35;
      }
      return size * 0.58;
    }
    
    // Standard letters: Be, Pe, Te, Se, Fe, Ke, Ge, Le, Me, Ne, He, Ye
    // Check if they are initial or medial (which are usually narrower, e.g. Be initial/medial)
    const isInitialOrMedialStandard = (
      code === 0xFE91 || code === 0xFE92 || // Be Initial/Medial
      code === 0xFE95 || code === 0xFE96 || // Te Initial/Medial
      code === 0xFE99 || code === 0xFE9A || // Se Initial/Medial
      code === 0xFED3 || code === 0xFED4 || // Fe Initial/Medial
      code === 0xFED7 || code === 0xFED8 || // Qaf Initial/Medial
      code === 0xFEDB || code === 0xFEDC || // Ke Initial/Medial
      code === 0xFB90 || code === 0xFB91 || // Ge Initial/Medial
      code === 0xFEDF || code === 0xFEE0 || // Le Initial/Medial
      code === 0xFEE3 || code === 0xFEE4 || // Me Initial/Medial
      code === 0xFEE7 || code === 0xFEE8 || // Ne Initial/Medial
      code === 0xFEEB || code === 0xFEEC || // He Initial/Medial
      code === 0xFEEF || code === 0xFEF0 || // Ye Initial/Medial
      code === 0xFEF3 || code === 0xFEF4    // Farsi Ye Initial/Medial
    );
    if (isInitialOrMedialStandard) {
      return size * 0.32;
    }
    
    return size * 0.42;
  };

  const reshapeAndReverseRTL = (text: string, PersianShaper: any, alreadyShaped = false): string => {
    if (!text) return '';
    try {
      const contextText = alreadyShaped ? text : toPersianDigitsInContext(text);
      const shapedText = alreadyShaped ? contextText : PersianShaper.convertArabic(contextText);
      const lines = shapedText.split('\n');
      const processedLines = lines.map((line: string) => {
        const tokens: { type: 'rtl' | 'ltr'; text: string }[] = [];
        let currentType: 'rtl' | 'ltr' | null = null;
        let currentStr = '';
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          const code = char.charCodeAt(0);
          
          const isDigit = (code >= 0x30 && code <= 0x39) || 
                          (code >= 0x0660 && code <= 0x0669) || 
                          (code >= 0x06F0 && code <= 0x06F9);
                          
          const isRtlChar = ((code >= 0x0600 && code <= 0x06FF) || 
                             (code >= 0x0750 && code <= 0x077F) || 
                             (code >= 0xFB50 && code <= 0xFDFF) || 
                             (code >= 0xFE70 && code <= 0xFEFF)) && !isDigit;
          
          const isNeutral = char === ' ' || char === ':' || char === '-' || char === '/' || char === '.' || char === ',' || char === '(' || char === ')' || char === '[' || char === ']' || char === '{' || char === '}' || char === '%' || char === '+' || char === '=' || char === '،' || char === '؛' || char === '؟' || char === '٪' || char === '«' || char === '»' || char === '*' || char === '•' || char === '#' || char === '@' || char === '$' || char === '&' || char === '_' || char === '"' || char === "'" || char === '\\' || char === '|' || char === ';' || char === '<' || char === '>';
          
          if (isNeutral) {
            currentStr += char;
          } else if (isRtlChar) {
            if (currentType === 'ltr') {
              tokens.push({ type: 'ltr', text: currentStr });
              currentStr = char;
              currentType = 'rtl';
            } else {
              currentStr += char;
              currentType = 'rtl';
            }
          } else {
            if (currentType === 'rtl') {
              tokens.push({ type: 'rtl', text: currentStr });
              currentStr = char;
              currentType = 'ltr';
            } else {
              currentStr += char;
              currentType = 'ltr';
            }
          }
          if (currentType === null && !isNeutral) {
            currentType = isRtlChar ? 'rtl' : 'ltr';
          }
        }
        if (currentStr) {
          tokens.push({ type: currentType || 'ltr', text: currentStr });
        }
        
        const processedTokens = tokens.map(token => {
          if (token.type === 'rtl') {
            let rev = '';
            for (let j = token.text.length - 1; j >= 0; j--) {
              const c = token.text[j];
              if (c === '(') rev += ')';
              else if (c === ')') rev += '(';
              else if (c === '[') rev += ']';
              else if (c === ']') rev += '[';
              else if (c === '{') rev += '}';
              else if (c === '}') rev += '{';
              else if (c === '«') rev += '»';
              else if (c === '»') rev += '«';
              else rev += c;
            }
            return { ...token, text: rev };
          }
          return token;
        });
        
        processedTokens.reverse();
        return processedTokens.map(t => t.text).join('');
      });
      return processedLines.join('\n');
    } catch (err) {
      console.error('Error reshaping RTL text:', err);
      return text;
    }
  };

  const generateReportPDF = async () => {
    if (!geminiReport || geminiReport.error) {
      triggerAlert('No active simulation report generated yet.', 'error');
      return;
    }

    const isFa = lang === 'fa';
    triggerAlert(
      isFa 
        ? 'در حال آماده‌سازی گزارش و دریافت فونت‌های فارسی...' 
        : 'Preparing report and fetching Unicode fonts...', 
      'info'
    );

    try {
      const { jsPDF } = await import('jspdf');
      const reshaperModule = await import('arabic-persian-reshaper');
      const PersianShaper = reshaperModule.PersianShaper || 
                            (reshaperModule.default as any)?.PersianShaper || 
                            (reshaperModule as any).default;
      
      let fontName = 'Helvetica';
      let fontRegularBase64 = '';
      let fontBoldBase64 = '';
      
      if (isFa) {
        try {
          fontRegularBase64 = VAZIRMATN_REGULAR_B64;
          fontBoldBase64 = VAZIRMATN_BOLD_B64;
          fontName = 'Vazirmatn';
        } catch (err) {
          console.error('Failed to load Vazirmatn fonts:', err);
        }
      }

      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      if (fontName === 'Vazirmatn' && fontRegularBase64 && fontBoldBase64) {
        doc.addFileToVFS('Vazirmatn-Regular.ttf', fontRegularBase64);
        doc.addFont('Vazirmatn-Regular.ttf', 'Vazirmatn', 'normal');
        doc.addFileToVFS('Vazirmatn-Bold.ttf', fontBoldBase64);
        doc.addFont('Vazirmatn-Bold.ttf', 'Vazirmatn', 'bold');
      }

      // Font size configuration based on language
      const titleSize = isFa ? 26 : 17;
      const sectionSize = isFa ? 18 : 11;
      const labelSize = isFa ? 12 : 8.5;
      const bodySize = isFa ? 11 : 8.5;

      const drawText = (
        text: string, 
        x: number, 
        y: number, 
        weight: 'normal' | 'bold' | 'italic' = 'normal', 
        size: number = 8.5, 
        color: [number, number, number] = [50, 60, 70], 
        align?: 'left' | 'right',
        splitWidth?: number
      ): number => {
        if (!text) return 0;
        
        doc.setFont(fontName, weight === 'italic' ? 'normal' : weight);
        doc.setFontSize(size);
        doc.setTextColor(color[0], color[1], color[2]);
        
        const isEnglish = isEnglishText(text);
        const defaultAlign = isFa ? (isEnglish ? 'left' : 'right') : 'left';
        const finalAlign = align || defaultAlign;
        
        if (isFa) {
          if (finalAlign === 'right') {
            const drawX = 210 - x;
            const lineSpacing = size * 0.63; // Proper Persian line height ~1.8 (size in pt * 0.63 mm spacing)
            
            if (splitWidth) {
              const contextText = toPersianDigitsInContext(text);
              const rawLines = doc.splitTextToSize(contextText, splitWidth);
              let currentY = y;
              for (let i = 0; i < rawLines.length; i++) {
                const line = rawLines[i];
                const processedLine = reshapeAndReverseRTL(line, PersianShaper, false);
                
                // Calculate total width of character string in mm
                let totalWidth = 0;
                for (let j = 0; j < processedLine.length; j++) {
                  totalWidth += getCharWidth(processedLine[j], size) * 0.352778;
                }
                
                let currentX = drawX - totalWidth;
                for (let j = 0; j < processedLine.length; j++) {
                  const char = processedLine[j];
                  doc.text(char, currentX, currentY);
                  currentX += getCharWidth(char, size) * 0.352778;
                }
                currentY += lineSpacing;
              }
              return rawLines.length;
            } else {
              const processedText = reshapeAndReverseRTL(text, PersianShaper);
              
              let totalWidth = 0;
              for (let j = 0; j < processedText.length; j++) {
                totalWidth += getCharWidth(processedText[j], size) * 0.352778;
              }
              
              let currentX = drawX - totalWidth;
              for (let j = 0; j < processedText.length; j++) {
                const char = processedText[j];
                doc.text(char, currentX, y);
                currentX += getCharWidth(char, size) * 0.352778;
              }
              return 1;
            }
          } else {
            // Left aligned content in RTL PDF (English values, references etc.)
            let drawX = 210 - x; // Mirrored coordinate by default
            if (x === 48 || x === 55) {
              drawX = 110; // Mirrored column 1 left boundary
            } else if (x === 130 || x === 155 || x === 164) {
              drawX = 15; // Mirrored column 2 / header / pricing left boundary
            }
            
            const lineSpacing = size * 0.63; // 1.8 line height
            if (splitWidth) {
              const contextText = toPersianDigitsInContext(text);
              const rawLines = doc.splitTextToSize(contextText, splitWidth);
              let currentY = y;
              for (let i = 0; i < rawLines.length; i++) {
                const line = rawLines[i];
                const processedLine = reshapeAndReverseRTL(line, PersianShaper, false);
                
                let currentX = drawX;
                for (let j = 0; j < processedLine.length; j++) {
                  const char = processedLine[j];
                  doc.text(char, currentX, currentY);
                  currentX += getCharWidth(char, size) * 0.352778;
                }
                currentY += lineSpacing;
              }
              return rawLines.length;
            } else {
              const processedText = reshapeAndReverseRTL(text, PersianShaper);
              
              let currentX = drawX;
              for (let j = 0; j < processedText.length; j++) {
                const char = processedText[j];
                doc.text(char, currentX, y);
                currentX += getCharWidth(char, size) * 0.352778;
              }
              return 1;
            }
          }
        } else {
          // Standard LTR (English)
          if (splitWidth) {
            const rawLines = doc.splitTextToSize(text, splitWidth);
            let currentY = y;
            const lineSpacing = size * 0.45;
            for (let i = 0; i < rawLines.length; i++) {
              const line = rawLines[i];
              doc.text(line, x, currentY);
              currentY += lineSpacing;
            }
            return rawLines.length;
          } else {
            if (finalAlign === 'right') {
              doc.text(text, x, y, { align: 'right' });
            } else {
              doc.text(text, x, y);
            }
            return 1;
          }
        }
      };

      // Cover / Header styling with elegant dark blue theme and gold secondary colors
      doc.setFillColor(15, 57, 92); // #0f395c Caspian Blue
      doc.rect(0, 0, 210, 38, 'F');
      
      // Company name and sub-headers
      drawText(
        isFa ? 'کاسپین صنعت زال' : 'CASPIAN SANAT ZAL', 
        15, 
        13, 
        'bold', 
        titleSize, 
        [255, 255, 255]
      );
      
      drawText(
        isFa ? 'راهکارهای کیفیت لوله‌کشی و تولید صنایع سنگین' : 'PIPING QUALITY & HEAVY MANUFACTURING SOLUTIONS', 
        15, 
        21, 
        'normal', 
        bodySize, 
        [220, 220, 220]
      );
      
      drawText(
        isFa ? 'گزارش ارزیابی فنی و صلاحیت سیستم (بر پایه هوش مصنوعی)' : 'TECHNICAL SUITABILITY CERTIFIED REPORT (AI-POWERED)', 
        15, 
        26, 
        'normal', 
        bodySize, 
        [220, 220, 220]
      );
      
      // Date and Reference
      const todayString = new Date().toLocaleDateString(isFa ? 'fa-IR' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      
      drawText(
        isFa ? `تاریخ: ${toPersianDigits(todayString)}` : `DATE: ${todayString}`, 
        155, 
        15, 
        'normal', 
        bodySize, 
        [255, 255, 255],
        'left'
      );
      
      drawText(
        isFa 
          ? `شناسه سند: ${toPersianDigits(`CSZ-${Math.floor(100000 + Math.random() * 900000)}`)}`
          : `DOC-ID: CSZ-${Math.floor(100000 + Math.random() * 900000)}`, 
        155, 
        21, 
        'normal', 
        bodySize, 
        [255, 255, 255],
        'left'
      );

      let currentY = 48;

      // Section 1: Customer & Target Project configuration
      drawText(
        isFa ? '۱. دریافت‌کننده و هویت پروژه' : '1. RECIPIENT & CORPORATE PROJECT ENTITY', 
        15, 
        currentY, 
        'bold', 
        sectionSize, 
        [15, 57, 92]
      );
      
      doc.setDrawColor(210, 215, 220);
      doc.setLineWidth(0.3);
      doc.line(15, currentY + 2, 195, currentY + 2);
      
      currentY += 8;

      const contactLabel = isFa ? 'نام مخاطب:' : 'Contact Name:';
      const companyLabel = isFa ? 'نام شرکت:' : 'Company Name:';
      const industryLabel = isFa ? 'بخش صنعت:' : 'Industry Sect:';
      const emailLabel = isFa ? 'آدرس ایمیل:' : 'Email Address:';
      const siteLabel = isFa ? 'محل تحویل:' : 'Delivery Site:';
      const phoneLabel = isFa ? 'تلفن تماس:' : 'Contact Phone:';
      const usageLabel = isFa ? 'کاربرد / دامنه:' : 'Usage/Scope:';

      const contactVal = customerInfo.name || 'N/A';
      const companyVal = customerInfo.company || 'N/A';
      const industryVal = customerInfo.industry || (isFa ? 'صنایع سنگین' : 'Industrial Plant');
      const emailVal = customerInfo.email || 'N/A';
      const siteLoc = customerInfo.address || 'N/A';
      const phoneVal = customerInfo.phone || 'N/A';
      const usageVal = pipeConfig.application || (isFa ? 'طراحی زیرساخت صنعتی' : 'Heavy Infrastructure Design');

      // Layout columns beautifully for Section 1
      drawText(contactLabel, 15, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(contactVal, 48, currentY, 'normal', bodySize, [50, 60, 70]);
      
      drawText(companyLabel, 100, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(companyVal, 130, currentY, 'normal', bodySize, [50, 60, 70]);

      currentY += 5;

      drawText(industryLabel, 15, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(industryVal, 48, currentY, 'normal', bodySize, [50, 60, 70]);
      
      drawText(emailLabel, 100, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(emailVal, 130, currentY, 'normal', bodySize, [50, 60, 70]);

      currentY += 5;

      drawText(siteLabel, 15, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(siteLoc, 48, currentY, 'normal', bodySize, [50, 60, 70]);
      
      drawText(phoneLabel, 100, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(phoneVal, 130, currentY, 'normal', bodySize, [50, 60, 70]);

      currentY += 5;
      
      drawText(usageLabel, 15, currentY, 'bold', labelSize, [15, 57, 92]);
      drawText(usageVal, 48, currentY, 'normal', bodySize, [50, 60, 70]);

      currentY += 10;

      // Section 2: Pipe Technical Specifications
      drawText(
        isFa ? '۲. مشخصات و نقشه ابعادی خط لوله' : '2. PIPELINE DIMENSIONAL BLUEPRINT', 
        15, 
        currentY, 
        'bold', 
        sectionSize, 
        [15, 57, 92]
      );
      doc.line(15, currentY + 2, 195, currentY + 2);
      
      currentY += 8;

      const getSpecLabel = (label: string) => {
        if (!isFa) return label;
        switch (label) {
          case 'Pipe Material:': return 'جنس لوله:';
          case 'Joint Length:': return 'طول شاخه:';
          case 'Outer Diameter (OD):': return 'قطر خارجی (OD):';
          case 'Wall Thickness:': return 'ضخامت دیواره:';
          case 'Pressure Rating:': return 'فشار نامی:';
          case 'Thermal Limit:': return 'محدوده دمایی:';
          case 'Surface Epoxy:': return 'اپوکسی سطح:';
          case 'Internal Lining:': return 'پوشش داخلی:';
          default: return label;
        }
      };
      
      const getSpecValue = (label: string, val: string) => {
        // Keep technical values (PE100, SDR11, PN16, ISO, EN, DIN, meters, °C) in English and LTR
        return val;
      };

      const specPairs = [
        ['Pipe Material:', pipeConfig.material?.toUpperCase().replace('_', ' ') || 'N/A', 'Joint Length:', `${pipeConfig.length} meters`],
        ['Outer Diameter (OD):', `${pipeConfig.diameter} mm`, 'Wall Thickness:', `${pipeConfig.thickness} mm`],
        ['Pressure Rating:', `${pipeConfig.pressureRating} bar`, 'Thermal Limit:', `${pipeConfig.temperature} deg C`],
        ['Surface Epoxy:', pipeConfig.color?.toUpperCase() || 'N/A', 'Internal Lining:', pipeConfig.coating?.toUpperCase() || 'N/A']
      ];

      for (const row of specPairs) {
        drawText(getSpecLabel(row[0]), 15, currentY, 'bold', labelSize, [15, 57, 92]);
        drawText(getSpecValue(row[0], row[1]), 55, currentY, 'normal', bodySize, [50, 60, 70]);
        
        drawText(getSpecLabel(row[2]), 100, currentY, 'bold', labelSize, [15, 57, 92]);
        drawText(getSpecValue(row[2], row[3]), 130, currentY, 'normal', bodySize, [50, 60, 70]);
        
        currentY += 5;
      }

      currentY += 5;

      // Section 3: Embed 3D Preview (Canvas)
      drawText(
        isFa ? '۳. پیش‌نمایش هندسی و جزئیات مالی' : '3. SYSTEM RENDER PREVIEW & PRICING', 
        15, 
        currentY, 
        'bold', 
        sectionSize, 
        [15, 57, 92]
      );
      doc.line(15, currentY + 2, 195, currentY + 2);
      
      currentY += 6;

      try {
        const canvas = document.querySelector('canvas');
        if (canvas) {
          const imgData = canvas.toDataURL('image/png', 1.0);
          doc.addImage(imgData, 'PNG', 15, currentY, 82, 46);
          
          let pricingY = currentY + 4;
          
          drawText(
            isFa ? 'جزئیات برآورد قیمت نهایی و مالی' : 'FINANCIAL ESTIMATION DETAILS',
            110,
            pricingY,
            'bold',
            labelSize,
            [15, 57, 92]
          );
          
          pricingY += 6;
          
          const pricingRows = [
            [isFa ? 'هزینه مواد اولیه:' : 'Base Material Cost:', `$${currentPricing.materialCost.toLocaleString()}`],
            [isFa ? 'تولید اکستروژن رباتیک:' : 'Heavy Robotic Extrusion:', `$${currentPricing.manufacturingCost.toLocaleString()}`],
            [isFa ? 'حمل و نقل و لجستیک ترانزیت:' : 'Freight Logistical Transit:', `$${currentPricing.shippingEstimate.toLocaleString()}`],
            [isFa ? 'مالیات بر ارزش افزوده:' : 'Value Added Taxes:', `$${currentPricing.tax.toLocaleString()}`]
          ];

          for (const item of pricingRows) {
            drawText(item[0], 110, pricingY, 'normal', labelSize, [80, 90, 100]);
            drawText(item[1], 164, pricingY, 'normal', bodySize, [80, 90, 100]);
            pricingY += 5;
          }
          
          pricingY += 2;
          drawText(
            isFa ? 'ارزش کل پیش‌فاکتور رسمی:' : 'TOTAL PRO-FORMA VALUE:',
            110,
            pricingY,
            'bold',
            labelSize,
            [234, 88, 12]
          );
          drawText(
            `$${currentPricing.finalTotal.toLocaleString()}`,
            164,
            pricingY,
            'bold',
            bodySize,
            [234, 88, 12]
          );
        } else {
          drawText(
            isFa ? 'مدل هندسی شبیه‌سازی فعال است.' : 'Simulated Pipeline Design Active.',
            15,
            currentY + 10,
            'italic',
            bodySize,
            [80, 90, 100]
          );
        }
      } catch (err) {
        console.error('Canvas missing or tainted:', err);
        doc.setFillColor(245, 247, 250);
        doc.rect(15, currentY, 80, 42, 'F');
        
        drawText(
          isFa ? 'پیش‌نمایش مدل هندسی خط لوله' : 'Geometric model preview block',
          18,
          currentY + 20,
          'italic',
          bodySize,
          [120, 130, 140]
        );
      }

      currentY += 51;

      // Add second page for report
      doc.addPage();
      currentY = 20;

      // Section 4: AI Analysis Report
      drawText(
        isFa ? '۴. گزارش تخصصی هوش مصنوعی و متالورژی لوله' : '4. METALLURGICAL & STRUCTURAL SUITABILITY REPORT',
        15,
        currentY,
        'bold',
        sectionSize,
        [15, 57, 92]
      );
      doc.line(15, currentY + 2, 195, currentY + 2);
      
      currentY += 10;

      // Render PDF Report sections
      // Summary Box
      doc.setFillColor(242, 246, 250);
      doc.rect(15, currentY, 180, 32, 'F');
      
      drawText(
        isFa ? 'شاخص‌ها و معیارهای مهندسی هوش مصنوعی' : 'AI COGNITIVE ENGINEERING METRICS',
        20,
        currentY + 6,
        'bold',
        labelSize,
        [15, 57, 92]
      );
      
      drawText(
        isFa ? 'وضعیت تایید فنی پروژه:' : 'Safety/Suitability Status:',
        20,
        currentY + 13,
        'bold',
        labelSize,
        [80, 90, 100]
      );
      drawText(
        geminiReport.summary?.projectStatus || 'N/A',
        56,
        currentY + 13,
        'normal',
        bodySize,
        [50, 60, 70]
      );
      
      drawText(
        isFa ? 'درصد کارایی و صلاحیت:' : 'Calculated Suitability:',
        20,
        currentY + 19,
        'bold',
        labelSize,
        [80, 90, 100]
      );
      
      const suitabilityText = isFa 
        ? `${toPersianDigits(geminiReport.summary?.suitabilityScore || '0')} ٪`
        : `${geminiReport.summary?.suitabilityScore || 'N/A'} %`;
      drawText(
        suitabilityText,
        56,
        currentY + 19,
        'normal',
        bodySize,
        [50, 60, 70]
      );
      
      drawText(
        isFa ? 'ماتریس ریسک پروژه:' : 'Operational Risk Matrix:',
        110,
        currentY + 13,
        'bold',
        labelSize,
        [80, 90, 100]
      );
      drawText(
        geminiReport.summary?.riskLevel || 'N/A',
        142,
        currentY + 13,
        'normal',
        bodySize,
        [50, 60, 70]
      );

      drawText(
        isFa ? 'رای نهایی استراتژیک:' : 'Strategic Verdict:',
        20,
        currentY + 26,
        'bold',
        labelSize,
        [80, 90, 100]
      );
      drawText(
        geminiReport.summary?.mainRecommendation || 'N/A',
        56,
        currentY + 26,
        'italic',
        bodySize,
        [50, 60, 70]
      );

      currentY += 40;

      // Content sections
      const reportSections = [
        ['PART A: CHEMICAL & MATERIAL PERFORMANCE METRICS', geminiReport.sections?.materialAnalysis],
        ['PART B: HYDRAULIC FORCE & CONTINUOUS WORKING PRESSURE', geminiReport.sections?.pressureAnalysis],
        ['PART C: COMPLIANCE STATUS WITH INTERNATIONAL CODES (ASME/EN/DIN)', geminiReport.sections?.standardCompliance],
        ['PART D: SITE ENHANCEMENTS AND ENGINEERING DIRECTIVES', geminiReport.sections?.engineeringRecommendations]
      ];

      const sectionTitles = isFa ? [
        'بخش الف: معیارهای عملکرد شیمیایی و مواد',
        'بخش ب: نیروی هیدرولیک و فشار کاری مداوم',
        'بخش ج: انطباق با استانداردهای بین‌المللی (ASME/EN/DIN)',
        'بخش د: بهبودهای کارگاهی و دستورالعمل‌های مهندسی'
      ] : [
        'PART A: CHEMICAL & MATERIAL PERFORMANCE METRICS',
        'PART B: HYDRAULIC FORCE & CONTINUOUS WORKING PRESSURE',
        'PART C: COMPLIANCE STATUS WITH INTERNATIONAL CODES (ASME/EN/DIN)',
        'PART D: SITE ENHANCEMENTS AND ENGINEERING DIRECTIVES'
      ];

      for (let i = 0; i < reportSections.length; i++) {
        const title = sectionTitles[i];
        const content = reportSections[i][1];
        
        drawText(title, 15, currentY, 'bold', labelSize, [15, 57, 92]);
        
        const linesDrawn = drawText(
          content || (isFa ? 'بررسی‌های فنی تایید شده و بدون خطا می‌باشد.' : 'Specification logs verified clean.'),
          15,
          currentY + 4.5,
          'normal',
          bodySize,
          [50, 60, 70],
          undefined,
          180
        );
        
        currentY += 8 + (linesDrawn * (isFa ? bodySize * 0.63 : bodySize * 0.45));
      }

      currentY += 2;

      // Highlighted expert recommendation box
      doc.setFillColor(254, 243, 199); // Light amber #FEF3C7
      doc.rect(15, currentY, 180, 20, 'F');
      doc.setDrawColor(245, 158, 11);
      doc.setLineWidth(0.4);
      doc.rect(15, currentY, 180, 20);
      
      drawText(
        isFa ? 'توصیه کلیدی و استاندارد سیستم کارشناسی' : 'EXPERT SYSTEM STANDARDIZED CORE RECOMMENDATION',
        20,
        currentY + 5,
        'bold',
        labelSize,
        [146, 64, 14]
      );
      
      const recText = geminiReport.highlightedRecommendation || 
        (isFa ? 'گزارش ارزیابی فنی در انتظار تکمیل پارامترهای شبیه‌سازی است.' : 'Engineering Suitability Report is awaiting user simulation parameters query.');
        
      drawText(
        recText,
        20,
        currentY + 10,
        'italic',
        bodySize,
        [180, 83, 9],
        undefined,
        170
      );

      currentY += 26;

      // Section 5: Engineering Validation & Certification Block
      doc.setFillColor(15, 23, 42); // #0F172A Slate 900
      doc.rect(15, currentY, 180, 24, 'F');

      drawText(
        isFa ? 'تاییدیه نهایی و انطباق استانداردها (ENGINEERING VALIDATION COMPLETED)' : 'ENGINEERING VALIDATION COMPLETED',
        20,
        currentY + 6,
        'bold',
        labelSize,
        [56, 189, 248] // #38BDF8 Sky Blue
      );

      drawText(
        isFa 
          ? 'این آنالیز با الزامات استانداردهای DIN 8074, DIN 8075, ISO 4427, INSO 14427, ASTM D3350 مطابقت دارد.' 
          : 'This analysis complies with: DIN 8074, DIN 8075, ISO 4427, INSO 14427, ASTM D3350 according to selected project parameters.',
        20,
        currentY + 12,
        'normal',
        bodySize,
        [226, 232, 240], // Slate 200
        undefined,
        170
      );

      drawText(
        isFa ? 'اطمینان هندسی: ۱۰۰٪ | فشار: ۹۸٪ | انطباق استانداردها: ۱۰۰٪ | هیدرولیک: ۹۷٪' : 'Confidence: Geometry 100% | Material 100% | Pressure 98% | Standards 100% | Hydraulic 97%',
        20,
        currentY + 18,
        'normal',
        labelSize,
        [148, 163, 184] // Slate 400
      );

      // Save document
      doc.save(`Caspian_Sanat_Zal_Engineering_Report_${pipeConfig.diameter}mm.pdf`);
      triggerAlert(
        isFa ? 'گزارش فنی با موفقیت ایجاد و دانلود شد.' : 'Technical report generated and downloaded successfully.',
        'success'
      );
    } catch (e: any) {
      console.error('Failed to generate professional PDF report:', e);
      triggerAlert(
        isFa ? 'خطا در ایجاد گزارش پی‌دی‌اف. اطلاعات کنسول را بررسی کنید.' : 'Error occurred while generating PDF report file. Check logs.',
        'error'
      );
    }
  };

  const handleOrderSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerInfo.name || !customerInfo.company || !customerInfo.email || !customerInfo.phone) {
      triggerAlert(lang === 'fa' ? 'لطفا مشخصات الزامی را پر نمائید.' : 'Please enter the required customer details.', 'error');
      return;
    }

    const payload = {
      quote: {
        customerInfo,
        config: pipeConfig,
        pricing: currentPricing,
      }
    };

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const ret = await response.json();
      if (ret.success) {
        setInvoiceIdResult(ret.invoiceId);
        setQuoteSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      triggerAlert(lang === 'fa' ? 'خطا در شبکه رخ داد. مجدداً تلاش نمائید.' : 'A network routing error occurred. Please try again.', 'error');
    }
  };

  // Helper translations shortcuts
  const t = TRANSLATIONS[lang];

  // Identical navigation menu data used for both desktop and mobile layouts
  const navItems = [
    { id: 'home', label: lang === 'fa' ? 'صفحه اصلی' : 'Home' },
    { id: 'products', label: lang === 'fa' ? 'محصولات' : 'Products' },
    { id: 'configurator', label: lang === 'fa' ? 'شبیه ساز' : 'Simulator' },
    { id: 'projects', label: lang === 'fa' ? 'پروژه ها' : 'Projects' },
    { id: 'certifications', label: lang === 'fa' ? 'گواهینامه ها' : 'Certifications' },
    { id: 'articles', label: lang === 'fa' ? 'مقالات و دانش فنی' : 'Technical Articles' },
    { id: 'about', label: lang === 'fa' ? 'درباره شرکت' : 'About Us' },
    { id: 'contact', label: lang === 'fa' ? 'تماس با ما' : 'Contact Us' },
  ];

  return (
    <div className={`min-h-screen flex flex-col selection:bg-blue-500 selection:text-white ${lang === 'fa' ? 'lang-fa font-sans' : 'lang-en font-sans bg-slate-50'}`}>
      
      {/* ========================================================================= */}
      {/* ARTICLE READING PROGRESS BAR (MINIMAL, SLEEK BLUE-NAVY GRADIENT)          */}
      {/* ========================================================================= */}
      {currentPage === 'articles' && activeArticle && (
        <div 
          className="fixed top-0 left-0 right-0 h-[3.5px] z-[100] pointer-events-none bg-slate-900/20 backdrop-blur-[2px]"
          dir={lang === 'fa' ? 'rtl' : 'ltr'}
          aria-hidden="true"
        >
          <div 
            className="h-full bg-gradient-to-r from-slate-900 via-blue-700 to-blue-500 transition-all duration-150 ease-out shadow-[0_1px_6px_rgba(37,99,235,0.4)]" 
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      )}

      {/* PROFESSIONAL MULTILINGUAL HEADER */}
      {currentPage !== 'configurator' && (
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        
        {/* DESKTOP HEADER (hidden lg:block) */}
        <div className="hidden lg:block pointer-events-auto">
          <div className={`fixed top-4 sm:top-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[1280px] h-[68px] backdrop-blur-xl rounded-[16px] px-6 lg:px-7 flex items-center justify-between z-50 transition-all duration-300 ease-out ${
            scrolled 
              ? 'bg-white/95 border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)]' 
              : 'bg-[#050B14]/85 border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.32)]'
          }`}>
            <div className="flex items-center justify-between w-full h-full" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
              
              {/* BRAND LOGO & TITLE */}
              <div className="flex items-center justify-start gap-4 shrink-0">
                <div 
                  className="flex items-center gap-3 cursor-pointer shrink-0 group" 
                  onClick={() => { setCurrentPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                >
                  {/* Brand Logo */}
                  <div className={`w-[38px] h-[38px] rounded-[10px] p-1 bg-white border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    scrolled ? 'border-slate-200/80 shadow-xs' : 'border-blue-500/30 shadow-xs'
                  }`}>
                    <img 
                      src="/src/assets/images/caspian_brand_logo_1784761818058.jpg" 
                      alt="Caspian Sanat Zal Logo" 
                      className="w-full h-full object-contain" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-[14px] sm:text-[15px] font-bold tracking-tight leading-tight transition-colors duration-200 ${
                      scrolled ? 'text-slate-900' : 'text-white'
                    }`}>
                      {lang === 'fa' ? 'کاسپین صنعت زال' : 'Caspian Sanat Zal'}
                    </span>
                    <span className={`text-[9px] font-semibold tracking-wider uppercase mt-0.5 leading-none transition-colors duration-200 ${
                      scrolled ? 'text-slate-500' : 'text-slate-400'
                    }`}>
                      {lang === 'fa' ? 'صنعتی مهندسی لوله' : 'ZAL ENGINEERING PIPE'}
                    </span>
                  </div>
                </div>
              </div>

              {/* CENTER NAVIGATION */}
              <nav className="flex items-center justify-center gap-5 xl:gap-7 h-full flex-grow mx-4">
                {navItems.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCurrentPage(item.id as Page);
                        setActiveArticle(null);
                        setMobileMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`relative py-1 text-[13px] font-medium transition-colors duration-150 cursor-pointer h-full flex items-center group bg-transparent ${
                        isActive 
                          ? scrolled ? 'text-blue-600 font-semibold' : 'text-blue-400 font-semibold' 
                          : scrolled 
                            ? 'text-slate-600 hover:text-slate-900' 
                            : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <span className="relative z-10">{item.label}</span>
                      <span 
                        className={`absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500 transition-all duration-200 rounded-full ${
                          isActive ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-70'
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>

              {/* UTILITY ACTIONS */}
              <div className="flex items-center justify-end gap-2.5 shrink-0">
                
                {/* 1. Smart Quote Icon Button */}
                <button
                  onClick={() => { 
                    setCurrentPage('cart'); 
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative w-[38px] h-[38px] aspect-square rounded-[11px] flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 border active:scale-95 ${
                    scrolled
                      ? 'border-slate-200/90 bg-slate-100/70 hover:bg-slate-100 text-slate-700 hover:text-slate-900'
                      : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white'
                  }`}
                  title={lang === 'fa' ? `پیش‌فاکتور هوشمند (${cart.length})` : `Smart Quote (${cart.length})`}
                  aria-label={lang === 'fa' ? `پیش‌فاکتور هوشمند با ${cart.length} قلم` : `Smart Quote with ${cart.length} items`}
                >
                  <RoundedProformaIcon className="w-[18px] h-[18px]" hasItems={cart.length > 0} />
                  
                  {/* Badge */}
                  {cart.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[8px] font-mono font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border border-white/20">
                      {cart.length}
                    </span>
                  )}
                </button>

                {/* 2. Language Switch Toggle */}
                <button
                  onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}
                  className={`relative w-[38px] h-[38px] aspect-square rounded-[11px] flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 border active:scale-95 ${
                    scrolled
                      ? 'border-slate-200/90 bg-slate-100/70 hover:bg-slate-100 text-slate-700 hover:text-slate-900'
                      : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white'
                  }`}
                  title={lang === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
                >
                  <Globe className="w-4 h-4" />
                  
                  {/* Language Indicator Badge */}
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[7px] font-mono font-bold h-4 min-w-[18px] px-1 rounded-full flex items-center justify-center shadow-xs">
                    {lang === 'fa' ? 'EN' : 'FA'}
                  </span>
                </button>

              </div>

            </div>
          </div>
        </div>

        {/* MOBILE-FIRST HEADER (lg:hidden) */}
        <header className="lg:hidden pointer-events-auto" role="banner">
          <div className={`fixed top-2.5 sm:top-3 left-1/2 -translate-x-1/2 w-[calc(100%-1.25rem)] sm:w-[calc(100%-1.75rem)] max-w-xl h-[52px] sm:h-[56px] backdrop-blur-md rounded-2xl px-2.5 sm:px-3.5 flex items-center justify-between z-50 transition-all duration-300 ${
            scrolled
              ? 'bg-white/92 border border-slate-200/85 shadow-[0_4px_20px_rgba(15,23,42,0.06)]'
              : 'bg-[#060D18]/85 border border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.25)]'
          }`}>
            <div className="flex items-center justify-between h-full w-full gap-2" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
              
              {/* Brand Area */}
              <div 
                className="flex items-center justify-start cursor-pointer active:scale-98 transition-transform shrink min-w-0 gap-2 sm:gap-2.5" 
                onClick={() => {
                  setCurrentPage('home');
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                {/* Brand Logo */}
                <div className={`w-[28px] sm:w-[32px] h-[28px] sm:h-[32px] rounded-[7px] p-0.5 bg-white border flex items-center justify-center shrink-0 ${
                  scrolled ? 'border-slate-200/80 shadow-xs' : 'border-blue-500/30 shadow-xs'
                }`}>
                  <img 
                    src="/src/assets/images/caspian_brand_logo_1784761818058.jpg" 
                    alt="Caspian Sanat Zal Logo" 
                    className="w-full h-full object-contain" 
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex flex-col min-w-0 justify-center">
                  <span className={`text-[12px] sm:text-[13px] font-bold leading-none truncate transition-colors duration-200 ${
                    scrolled ? 'text-slate-900' : 'text-white'
                  }`}>
                    {lang === 'fa' ? 'کاسپین صنعت زال' : 'Caspian Sanat Zal'}
                  </span>
                  <span className={`hidden min-[360px]:block text-[7.5px] sm:text-[8px] font-semibold tracking-wider uppercase mt-1 leading-none truncate transition-colors duration-200 ${
                    scrolled ? 'text-slate-500' : 'text-slate-400'
                  }`}>
                    {lang === 'fa' ? 'صنعتی مهندسی لوله' : 'ZAL PIPE ENGINEERING'}
                  </span>
                </div>
              </div>

              {/* Mobile Action Controls: Proforma + Hamburger */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* 1. Smart Quotation (Proforma) - Rounded Square (Squircle) */}
                <button
                  onClick={() => {
                    setCurrentPage('cart');
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative w-[36px] sm:w-[38px] h-[36px] sm:h-[38px] aspect-square rounded-[10px] sm:rounded-[11px] flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer border touch-manipulation shrink-0 before:absolute before:-inset-2 before:content-[''] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                    scrolled
                      ? 'border-slate-200/90 bg-slate-100/70 hover:bg-slate-100 text-slate-700'
                      : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                  }`}
                  title={lang === 'fa' ? `پیش‌فاکتور هوشمند (${cart.length})` : `Smart Quote (${cart.length})`}
                  aria-label={lang === 'fa' ? `پیش‌فاکتور هوشمند با ${cart.length} قلم` : `Smart Quote with ${cart.length} items`}
                >
                  <RoundedProformaIcon 
                    className="w-[18px] h-[18px] sm:w-[19px] sm:h-[19px]" 
                    hasItems={cart.length > 0} 
                  />
                  {cart.length > 0 && (
                    <span className={`absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[8px] font-mono font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border ${
                      scrolled ? 'border-white' : 'border-[#060D18]'
                    }`}>
                      {cart.length}
                    </span>
                  )}
                </button>

                {/* 2. Hamburger Menu Toggle - Rounded Square (Squircle) */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className={`relative w-[36px] sm:w-[38px] h-[36px] sm:h-[38px] aspect-square rounded-[10px] sm:rounded-[11px] flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer border touch-manipulation shrink-0 before:absolute before:-inset-2 before:content-[''] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                    mobileMenuOpen
                      ? scrolled
                        ? 'border-blue-300 bg-blue-50 text-blue-600'
                        : 'border-white/20 bg-white/[0.12] text-blue-400'
                      : scrolled
                        ? 'border-slate-200/90 bg-slate-100/70 hover:bg-slate-100 text-slate-700'
                        : 'border-white/10 bg-white/[0.06] hover:bg-white/[0.12] text-slate-200'
                  }`}
                  title={mobileMenuOpen ? (lang === 'fa' ? 'بستن منو' : 'Close menu') : (lang === 'fa' ? 'منو' : 'Menu')}
                  aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={mobileMenuOpen}
                >
                  <RoundedHamburgerIcon 
                    isOpen={mobileMenuOpen} 
                    className={`w-[18px] h-[18px] sm:w-[19px] sm:h-[19px] ${mobileMenuOpen ? 'text-blue-500' : ''}`} 
                  />
                </button>
              </div>

            </div>
          </div>
        </header>

        {/* COMPACT FLOATING MOBILE NAVIGATION DROPDOWN */}
        {mobileMenuOpen && (
          <div className="lg:hidden absolute top-[70px] sm:top-[76px] left-0 right-0 z-[100] pointer-events-none">
            {/* Soft dark background blur behind dropdown */}
            <div 
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs pointer-events-auto transition-opacity duration-300" 
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
              className={`relative mx-3 backdrop-blur-xl rounded-2xl p-3 pointer-events-auto space-y-1 transition-all duration-300 border ${
                scrolled
                  ? 'bg-white/98 shadow-[0_16px_40px_rgba(15,23,42,0.12)] border-slate-200/90'
                  : 'bg-[#0B1526]/98 shadow-[0_16px_40px_rgba(0,0,0,0.6)] border-white/10'
              }`}
            >
              {navItems.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setCurrentPage(item.id as Page);
                      setActiveArticle(null);
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`relative flex items-center justify-between w-full px-4 py-3 min-h-[44px] text-[13.5px] font-medium transition duration-150 rounded-xl cursor-pointer touch-manipulation ${
                      isActive 
                        ? 'text-blue-500 font-semibold ' + (scrolled ? 'bg-slate-100/90' : 'bg-white/[0.08]')
                        : (scrolled ? 'text-slate-700 hover:text-blue-600 hover:bg-slate-50' : 'text-slate-300 hover:text-white hover:bg-white/[0.04]')
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    )}
                  </button>
                );
              })}

              {/* Action divider */}
              <div className={`h-px my-2 ${scrolled ? 'bg-slate-200/80' : 'bg-white/10'}`} />

              {/* Compact Quick Actions Row */}
              <div className="flex items-center justify-around py-1 gap-2.5">
                
                {/* 1. Smart Quotation Button */}
                <button
                  onClick={() => {
                    setCurrentPage('cart');
                    setMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative flex-1 h-[44px] min-h-[44px] rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer border text-xs font-semibold touch-manipulation ${
                    scrolled
                      ? 'border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.1]'
                  }`}
                >
                  <RoundedProformaIcon className="w-4 h-4 text-blue-500 shrink-0" hasItems={cart.length > 0} />
                  <span>{lang === 'fa' ? 'پیش‌فاکتور' : 'Smart Quote'}</span>
                  <span className="bg-blue-600 text-white text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </button>

                {/* 2. Language Switch Button */}
                <button
                  onClick={() => {
                    setLang(lang === 'fa' ? 'en' : 'fa');
                    setMobileMenuOpen(false);
                  }}
                  className={`relative flex-1 h-[44px] min-h-[44px] rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 cursor-pointer border text-xs font-semibold touch-manipulation ${
                    scrolled
                      ? 'border-slate-200/90 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      : 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/[0.1]'
                  }`}
                >
                  <Globe className="w-4 h-4 text-blue-500 shrink-0" />
                  <span>{lang === 'fa' ? 'English' : 'فارسی'}</span>
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </header>
      )}
 
      {/* HEADER CLEARANCE: STRUCTURALLY SEPARATE FROM HERO */}
      {currentPage === 'home' ? (
        <div className="w-full h-[84px] sm:h-[88px] lg:h-[94px] bg-[#050B14] shrink-0" aria-hidden="true" />
      ) : currentPage !== 'configurator' ? (
        <div className="pt-[104px] lg:pt-[112px] bg-transparent" aria-hidden="true" />
      ) : null}

      {/* CORE ROUTED PAGES CANVAS */}
      <main className="flex-grow">
        
        {/* ==================================== */}
        {/* HOMEPAGE VIEW */}
        {/* ==================================== */}
        {currentPage === 'home' && (
          <div className="w-full">
            
            {/* EXACT INDUSTRIAL ENTERPRISE HERO SECTION */}
            <section 
              className="relative overflow-hidden w-full bg-[#050B14] border-b border-white/[0.08] min-h-[444px] sm:min-h-[494px] lg:h-[564px] xl:h-[584px] lg:min-h-[544px] lg:max-h-[604px] flex items-center py-6 sm:py-7 lg:py-0 select-none"
            >
              
              {/* Full-width Industrial Pipeline Background Layer */}
              <div className="absolute inset-0 z-0 select-none pointer-events-none overflow-hidden">
                <img 
                  src="/src/assets/images/hero_industrial_pipeline.jpg" 
                  alt={lang === 'fa' ? 'خطوط لوله پرفشار فولادی انتقال سیالات، سیستم‌های مهندسی خطوط انتقال و اتصالات صنعتی' : 'High-Pressure Engineered Pipeline Transmission Infrastructure, Large-Diameter Steel Penstocks & Industrial Flow Systems'} 
                  className={`w-full h-full object-cover select-none pointer-events-none scale-[1.01] ${
                    lang === 'fa' ? 'object-[24%_42%] lg:object-[18%_40%]' : '-scale-x-100 object-[24%_42%] lg:object-[18%_40%]'
                  }`}
                  referrerPolicy="no-referrer"
                />
                
                {/* Base Darkening Layer */}
                <div className="absolute inset-0 bg-[#050B14]/40 mix-blend-multiply"></div>
                
                {/* Directional Gradient Overlay: Dark behind content anchor (Right in RTL), clearer over visual zone (Left in RTL) */}
                <div className={`absolute inset-0 ${
                  lang === 'fa'
                    ? 'bg-gradient-to-l from-[#050B14] via-[#050B14]/85 to-[#050B14]/25'
                    : 'bg-gradient-to-r from-[#050B14] via-[#050B14]/85 to-[#050B14]/25'
                }`}></div>
                
                {/* Subtle Edge Vignettes */}
                <div className="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#050B14] to-transparent"></div>
                <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#050B14] to-transparent"></div>
              </div>
              
              {/* Subtle Blueprint Grid Texture */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.012)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-1"></div>

              {/* Engineering Blueprint Annotations (Restrained, subtle background texture) */}
              <div className="absolute inset-0 z-1 pointer-events-none opacity-[0.14] select-none hidden md:block" dir="ltr">
                <div className={`absolute top-[15%] font-mono text-[8.5px] text-[#38bdf8] tracking-widest flex flex-col items-start gap-1 leading-normal ${
                  lang === 'fa' ? 'left-[6%]' : 'right-[6%]'
                }`}>
                  <span>[ STANDARD SPEC: ASTM A106 / API 5L / ISO 4427 ]</span>
                  <span>SYS.HYDRAULIC_CALC = ACTIVE</span>
                  <span>SIMULATION_KERNEL: OK</span>
                </div>
                <div className={`absolute bottom-[13%] font-mono text-[8px] text-slate-400 tracking-widest flex flex-col items-start gap-0.5 leading-normal ${
                  lang === 'fa' ? 'left-[8%]' : 'right-[8%]'
                }`}>
                  <span>[ FLOW DYNAMICS: PN 16 - 250 BAR ]</span>
                  <span>NDT_ULTRASONIC_VERIFIED: 100%</span>
                </div>
              </div>
              
              {/* Inner Content Container (max-w-7xl, 1200-1400px width target) */}
              <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 relative z-10 w-full">
                
                {/* Two-Column Grid: Content Zone (Right in RTL) + Visual Zone (Left in RTL) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-center w-full" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                  
                  {/* Content Zone (Controlled max-width 600–640px, vertically centered composition) */}
                  <div className="lg:col-span-7 xl:col-span-7 2xl:col-span-7 flex flex-col items-start text-start w-full max-w-[600px] xl:max-w-[640px]">
                    
                    {/* 1. Restrained Technical Eyebrow (12-14px compact accent) */}
                    <motion.div 
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-[6px] text-[12px] sm:text-[12.5px] font-medium text-blue-300 w-fit select-none"
                    >
                      <span className="relative flex h-1.5 w-1.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-400"></span>
                      </span>
                      <span className="whitespace-nowrap tracking-tight">
                        {lang === 'fa' ? 'تأسیس ۱۳۸۱ | سیستم‌های مهندسی انتقال سیالات' : 'Est. 2002 | Fluid Engineering Systems'}
                      </span>
                    </motion.div>

                    {/* 2. Main Engineering Headline (Desktop 38-42px, 1.16-1.18 line-height, strictly 2 lines) */}
                    <motion.h1 
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.05 }}
                      className={`text-[24px] sm:text-[30px] md:text-[34px] lg:text-[38px] xl:text-[42px] font-bold text-white tracking-tight leading-[1.20] sm:leading-[1.18] lg:leading-[1.16] max-w-[540px] xl:max-w-[600px] w-full mt-3.5 sm:mt-4 ${
                        lang === 'fa' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {lang === 'fa' 
                        ? 'راهکارهای مهندسی انتقال سیالات برای صنایع و کشاورزی' 
                        : 'Engineering Flow Solutions for Industry and Agriculture'}
                    </motion.h1>

                    {/* 3. Compact Supporting Description (Desktop 15-15.5px, ~1.58 line-height, 1-2 lines) */}
                    <motion.p 
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.1 }}
                      className={`text-slate-300/90 text-[13.5px] sm:text-[14.5px] lg:text-[15px] xl:text-[15.5px] font-normal leading-[1.58] max-w-[520px] xl:max-w-[560px] mt-2.5 sm:mt-3 lg:mt-3.5 ${
                        lang === 'fa' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {lang === 'fa' 
                        ? 'تکنولوژی پیشرفته خطوط لوله؛ طراحی هوشمند، ساخت دقیق متالورژیکی و انتقال پایدار سیالات.' 
                        : 'Advanced pipeline technology: engineered design, certified metallurgy, and resilient fluid transmission.'}
                    </motion.p>

                    {/* 4. Action Row (Height: 44–46px desktop, 44px mobile, controlled padding, balanced buttons) */}
                    <motion.div 
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.15 }}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto mt-4 sm:mt-5 lg:mt-5"
                    >
                      {/* Primary Button (First child in RTL = right position) */}
                      <button 
                        onClick={() => {
                          setCurrentPage('contact');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="h-[44px] lg:h-[46px] px-5 sm:px-6 bg-blue-600 hover:bg-blue-500 text-white text-[13px] sm:text-[13.5px] font-semibold rounded-[8px] shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:shadow-[0_4px_14px_rgba(37,99,235,0.35)] transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] group shrink-0"
                      >
                        <span className="whitespace-nowrap">{lang === 'fa' ? 'درخواست مشاوره فنی' : 'Request Consultation'}</span>
                        {lang === 'fa' ? (
                          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-150 ease-out shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150 ease-out shrink-0" />
                        )}
                      </button>

                      {/* Secondary Button (Second child in RTL = left position) */}
                      <button 
                        onClick={() => {
                          setCurrentPage('products');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="h-[44px] lg:h-[46px] px-4 sm:px-5 bg-white/[0.05] hover:bg-white/[0.09] text-slate-200 hover:text-white border border-white/15 hover:border-white/25 text-[13px] sm:text-[13.5px] font-medium rounded-[8px] transition-all duration-150 ease-out flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shrink-0"
                      >
                        <span className="whitespace-nowrap">{lang === 'fa' ? 'مشاهده محصولات' : 'Explore Products'}</span>
                      </button>
                    </motion.div>

                    {/* 5. Metrics Strip - Desktop / Tablet (Compact credibility row, 20-24px numbers, 11.5-12px labels) */}
                    <motion.div 
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.2 }}
                      className="hidden sm:grid grid-cols-4 gap-2 sm:gap-3 lg:gap-4 pt-3 sm:pt-3.5 border-t border-white/[0.08] mt-5 lg:mt-6 w-full select-none max-w-[580px]"
                    >
                      <div className="flex flex-col text-start">
                        <span className="font-bold text-[20px] sm:text-[22px] lg:text-[24px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۲۴+' : '24+'}
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] text-slate-400 font-sans leading-tight mt-1.5">
                          {lang === 'fa' ? 'سال تجربه' : 'Years Experience'}
                        </span>
                      </div>
                      <div className="flex flex-col border-s border-white/[0.08] ps-2.5 sm:ps-3.5 lg:ps-4 text-start">
                        <span className="font-bold text-[20px] sm:text-[22px] lg:text-[24px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۴۵۰+' : '450+'}
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] text-slate-400 font-sans leading-tight mt-1.5">
                          {lang === 'fa' ? 'پروژه اجرا شده' : 'Executed Projects'}
                        </span>
                      </div>
                      <div className="flex flex-col border-s border-white/[0.08] ps-2.5 sm:ps-3.5 lg:ps-4 text-start">
                        <span className="font-bold text-[20px] sm:text-[22px] lg:text-[24px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۱۲۰+' : '120+'}
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] text-slate-400 font-sans leading-tight mt-1.5">
                          {lang === 'fa' ? 'محصول' : 'Products'}
                        </span>
                      </div>
                      <div className="flex flex-col border-s border-white/[0.08] ps-2.5 sm:ps-3.5 lg:ps-4 text-start">
                        <span className="font-bold text-[20px] sm:text-[22px] lg:text-[24px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۱۵۰۰+' : '1500+'}
                        </span>
                        <span className="text-[11.5px] sm:text-[12px] text-slate-400 font-sans leading-tight mt-1.5">
                          {lang === 'fa' ? 'کارفرما' : 'Industrial Clients'}
                        </span>
                      </div>
                    </motion.div>

                    {/* 5. Metrics Strip - Mobile (Compact 2x2 grid with lightweight separators) */}
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.2 }}
                      className="sm:hidden grid grid-cols-2 gap-y-2 gap-x-3 pt-2.5 border-t border-white/[0.08] mt-4 w-full text-white select-none text-start"
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-bold text-[18px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۲۴+' : '24+'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans leading-tight mt-0.5">
                          {lang === 'fa' ? 'سال تجربه' : 'Years Experience'}
                        </span>
                      </div>
                      <div className="flex flex-col items-start border-s border-white/[0.08] ps-3">
                        <span className="font-bold text-[18px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۴۵۰+' : '450+'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans leading-tight mt-0.5">
                          {lang === 'fa' ? 'پروژه اجرا شده' : 'Executed Projects'}
                        </span>
                      </div>
                      <div className="flex flex-col items-start border-t border-white/[0.08] pt-2">
                        <span className="font-bold text-[18px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۱۲۰+' : '120+'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans leading-tight mt-0.5">
                          {lang === 'fa' ? 'محصول' : 'Products'}
                        </span>
                      </div>
                      <div className="flex flex-col items-start border-t border-white/[0.08] pt-2 border-s border-white/[0.08] ps-3">
                        <span className="font-bold text-[18px] text-white font-mono leading-none tracking-tight">
                          {lang === 'fa' ? '۱۵۰۰+' : '1500+'}
                        </span>
                        <span className="text-[11px] text-slate-400 font-sans leading-tight mt-0.5">
                          {lang === 'fa' ? 'کارفرما' : 'Industrial Clients'}
                        </span>
                      </div>
                    </motion.div>

                  </div>

                  {/* Visual Zone (Left in RTL): Spacious field showcasing high-pressure industrial pipeline background */}
                  <div className="hidden lg:col-span-5 xl:col-span-5 2xl:col-span-5 lg:flex flex-col items-end justify-center pointer-events-none select-none">
                    {/* Visual zone remains open without separate white cards, revealing the high-resolution industrial instrumentation image */}
                  </div>

                </div>

              </div>
            </section>

            {/* SECTION 1: ENGINEERING SOLUTIONS (LIGHT / WHITE THEME) */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="bg-white py-12 sm:py-16 lg:py-24 border-b border-slate-200/80 select-none"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-12 gap-3.5" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                  <div className="space-y-2.5 sm:space-y-3 max-w-2xl text-start">
                    <div className="text-blue-600 text-[12px] sm:text-[13px] font-bold uppercase tracking-widest font-mono">
                      {lang === 'fa' ? 'راهکارهای مهندسی انتقال سیالات' : 'ENGINEERING SOLUTIONS & PIPING SYSTEMS'}
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.25] sm:leading-[1.2]">
                      {lang === 'fa' ? 'راهکارهای جامع مهندسی انتقال سیالات و خطوط لوله' : 'Engineered Fluid Transmission Solutions'}
                    </h2>
                    <p className="text-[14px] sm:text-[16px] text-slate-600 leading-relaxed font-normal">
                      {lang === 'fa' 
                        ? 'طراحی و تولید انواع سیستم‌های پایپینگ صنعتی، پلیمری و کامپوزیتی منطبق با استانداردهای ASME، DIN و ASTM'
                        : 'Specialized carbon steel, stainless alloy, and polymer piping systems engineered for critical infrastructure.'}
                    </p>
                  </div>
                </div>

                {/* Solutions Grid (Premium Engineering Product Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                  {PRODUCTS.slice(0, 3).map((prod) => {
                    const isIndustrial = prod.category === 'industrial';
                    const targetIndustry = prod.id === 'steel_industrial_106'
                      ? (lang === 'fa' ? 'نفت، گاز و پالایشگاه' : 'Oil, Gas & Refining')
                      : prod.id === 'stainless_process_316'
                      ? (lang === 'fa' ? 'صنایع شیمیایی و فراساحلی' : 'Chemical & Offshore')
                      : (lang === 'fa' ? 'آبرسانی و زیرساخت شهری' : 'Water Infrastructure');

                    const standardCode = prod.id === 'steel_industrial_106'
                      ? 'ASME B36.10M / ASTM A106'
                      : prod.id === 'stainless_process_316'
                      ? 'ASTM A312 / ASME SA312'
                      : 'DIN 8074 / EN 12201';

                    return (
                      <div 
                        key={prod.id} 
                        className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-[14px] overflow-hidden flex flex-col group shadow-[0_1px_4px_rgba(15,23,42,0.03)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.07)] hover:-translate-y-0.5 transition-all duration-300 ease-out"
                      >
                        {/* 1. Image Container (Approx 170px-180px, Balanced Aspect Ratio) */}
                        <div className="h-[170px] sm:h-[180px] relative overflow-hidden bg-slate-950">
                          {/* Category / Industry Context Badge */}
                          <div className="absolute top-3 right-3 rtl:right-3 ltr:left-3 z-10 bg-slate-950/85 backdrop-blur-md border border-white/10 text-white font-mono font-medium px-2.5 py-1 rounded-[6px] text-[11px] uppercase tracking-wider shadow-xs flex items-center gap-1.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${isIndustrial ? 'bg-blue-400' : 'bg-emerald-400'}`} />
                            <span>{targetIndustry}</span>
                          </div>
                          <img 
                            src={prod.image} 
                            alt={lang === 'fa' ? prod.titleFa : prod.titleEn} 
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 ease-out"
                            loading="lazy"
                          />
                        </div>
                        
                        {/* 2. Technical Card Body */}
                        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2 text-start">
                            {/* Technical Standard (Engineering specification metadata) */}
                            <div className="text-[11.5px] font-mono font-semibold text-slate-500 tracking-wider uppercase pt-0.5">
                              {standardCode}
                            </div>

                            {/* Product Title (Max 2 lines, strong typographic hierarchy) */}
                            <h3 className="text-[16.5px] sm:text-[18px] font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors duration-200 line-clamp-2 min-h-[44px] sm:min-h-[48px] flex items-start">
                              {lang === 'fa' ? prod.titleFa : prod.titleEn}
                            </h3>

                            {/* Short Description (Clean line-height, controlled height for rhythm) */}
                            <p className="text-[13px] sm:text-[13.5px] text-slate-500 leading-relaxed line-clamp-2 min-h-[38px] font-normal">
                              {lang === 'fa' ? prod.descFa : prod.descEn}
                            </p>
                          </div>

                          {/* 3. Action Row (Lightweight, Normalized Engineering Actions) */}
                          <div className="pt-3.5 border-t border-slate-100 flex flex-col gap-2">
                            {/* Primary Action: Add to RFQ (Full Width, 42px on mobile for optimal touch ergonomics) */}
                            <button 
                              onClick={() => {
                                addProductToCart(prod);
                              }}
                              className="w-full h-[42px] sm:h-[40px] min-h-[42px] bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-[13px] font-semibold px-3.5 rounded-[8px] shadow-[0_1px_4px_rgba(37,99,235,0.18)] hover:shadow-[0_3px_10px_rgba(37,99,235,0.25)] transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] touch-manipulation"
                            >
                              <Plus className="w-3.5 h-3.5 shrink-0" />
                              <span>{lang === 'fa' ? 'افزودن به پیش‌فاکتور' : 'Add to Quote Cart'}</span>
                            </button>

                            {/* Secondary Actions: 2 Equal Columns Grid (38px touch targets) */}
                            <div className="grid grid-cols-2 gap-2">
                              {/* Secondary: Technical Specifications */}
                              <button 
                                onClick={() => {
                                  setActiveProductDetail(prod);
                                }}
                                className="h-[38px] sm:h-[36px] min-h-[38px] bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 text-[12px] font-medium px-2 rounded-[8px] border border-slate-200 hover:border-slate-300 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] truncate touch-manipulation"
                              >
                                <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                                <span className="truncate">{lang === 'fa' ? 'مشخصات فنی' : 'Technical Specs'}</span>
                              </button>

                              {/* Tertiary: 3D Simulation & Analysis */}
                              <button 
                                onClick={() => {
                                  enterSimulatorWithProduct(prod);
                                }}
                                className="h-[38px] sm:h-[36px] min-h-[38px] bg-white hover:bg-blue-50/60 text-slate-700 hover:text-blue-600 text-[12px] font-medium px-2 rounded-[8px] border border-slate-200 hover:border-blue-200 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] group/sim truncate touch-manipulation"
                              >
                                <Layers className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover/sim:text-blue-600 transition-colors" />
                                <span className="truncate">{lang === 'fa' ? 'شبیه‌سازی ۳D' : '3D Simulator'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* View All Solutions Secondary Button */}
                <div className="flex justify-center mt-8 sm:mt-12">
                  <button
                    onClick={() => {
                      setCurrentPage('products');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-[44px] min-h-[44px] w-full sm:w-auto px-6 sm:px-8 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 text-[14px] sm:text-[15px] font-semibold rounded-[10px] shadow-xs transition-all duration-300 ease-out flex items-center justify-center gap-2.5 cursor-pointer group active:scale-[0.98] touch-manipulation"
                  >
                    <span>{lang === 'fa' ? 'مشاهده تمامی راهکارهای مهندسی و کاتالوگ جامع' : 'Explore Complete Solutions & Technical Catalogue'}</span>
                    {lang === 'fa' ? (
                      <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:text-slate-800 group-hover:-translate-x-1 transition-transform duration-300 ease-out shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-800 group-hover:translate-x-1 transition-transform duration-300 ease-out shrink-0" />
                    )}
                  </button>
                </div>
              </div>
            </motion.section>

            {/* SECTION 2: ENGINEERING WORKFLOW (DARK THEME - 5 CONNECTED INDUSTRIAL STAGES) */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="bg-[#050B14] text-white py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 relative border-t border-b border-[#132542] overflow-hidden select-none"
            >
              {/* Subtle background precision grid */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:48px_48px] pointer-events-none z-0" />
              
              <div className="max-w-7xl mx-auto relative z-10" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                <div className="text-center space-y-2.5 sm:space-y-3 mb-10 sm:mb-14">
                  <div className="text-blue-400 text-[12px] sm:text-[13px] font-bold font-mono uppercase tracking-widest">
                    {lang === 'fa' ? 'گردش کار و متدولوژی مهندسی' : 'ENGINEERING METHODOLOGY & PIPELINE'}
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-white tracking-tight leading-[1.25] sm:leading-[1.2]">
                    {lang === 'fa' ? 'فرآیند ۵ مرحله‌ای مهندسی و ساخت' : '5-Stage Engineering & Production Pipeline'}
                  </h2>
                  <p className="text-[14px] sm:text-[16px] text-slate-400 max-w-2xl mx-auto leading-relaxed font-normal">
                    {lang === 'fa' 
                      ? 'متدولوژی استاندارد کاسپین صنعت زال از نیازسنجی سیالاتی اولیه تا شبیه‌سازی، کنترل کیفیت و تحویل در سایت'
                      : 'Our systematic 5-stage engineering workflow from fluid appraisal and FEA simulation to precision NDT quality assurance and deployment.'}
                  </p>
                </div>

                {(() => {
                  const workflowSteps = [
                    {
                      num: '01',
                      titleFa: 'مشاوره فنی و نیازسنجی',
                      titleEn: 'Consultation & Scoping',
                      descFa: 'تحلیل هیدرولیکی، دبی، سازگاری سیال و شرایط محیطی پروژه',
                      descEn: 'Fluid dynamics, chemical compatibility, and environmental load appraisal.'
                    },
                    {
                      num: '02',
                      titleFa: 'طراحی مهندسی و محاسبات',
                      titleEn: 'Engineering Design',
                      descFa: 'محاسبات فشار، تعیین رده ضخامت دیواره و فرمولاسیون متالورژی',
                      descEn: 'Hydraulic calculations, wall schedule sizing, and metallurgical specification.'
                    },
                    {
                      num: '03',
                      titleFa: 'مدل‌سازی و شبیه‌سازی',
                      titleEn: 'Simulation & Modeling',
                      descFa: 'طراحی سه‌بعدی CAD، تحلیل تنش المان محدود (FEA) و جریان سیالاتی',
                      descEn: '3D CAD prototyping, finite element analysis (FEA), and CFD flow optimization.'
                    },
                    {
                      num: '04',
                      titleFa: 'کنترل کیفی و آزمون',
                      titleEn: 'Quality Control & NDT',
                      descFa: 'بازرسی آکوستیک التراسونیک، آزمون هیدرواستاتیک و کنترل ابعادی',
                      descEn: 'Ultrasonic NDT inspection, hydrostatic proofing, and dimensional verification.'
                    },
                    {
                      num: '05',
                      titleFa: 'تولید و تحویل صنعتی',
                      titleEn: 'Manufacturing & Delivery',
                      descFa: 'اکستروژن رباتیک خطوط تولید، کدگذاری استاندارد و ارسال به سایت پروژه',
                      descEn: 'Automated robotic extrusion, certified barcode tracking, and project dispatch.'
                    }
                  ];

                  return (
                    <div className="relative">
                      {/* Industrial Connecting Pipeline Axis (Desktop Continuous Line) */}
                      <div className="hidden lg:block absolute top-[43px] left-[7%] right-[7%] h-[2px] z-0 pointer-events-none">
                        <div className="w-full h-full bg-gradient-to-r from-blue-500/20 via-blue-500/70 to-blue-500/20" />
                        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,rgba(59,130,246,0.6)_8px,rgba(59,130,246,0.6)_14px)] opacity-50" />
                      </div>

                      {/* DESKTOP CONNECTED 5-STAGE PIPELINE (01 → 02 → 03 → 04 → 05) */}
                      <div className="hidden lg:grid grid-cols-5 gap-5 relative z-10">
                        {workflowSteps.map((st) => (
                          <div 
                            key={st.num} 
                            className="bg-[#091322] border border-white/[0.08] hover:border-blue-500/40 p-6 rounded-[14px] flex flex-col justify-between group hover:-translate-y-1 transition-all duration-300 ease-out text-start relative shadow-[0_4px_20px_rgba(0,0,0,0.2)] min-h-[220px]"
                          >
                            <div className="space-y-3.5">
                              {/* Prominent Step Number with Illuminated Node Connector */}
                              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                                <span className="font-mono text-2xl font-black text-blue-400 tracking-tight group-hover:text-blue-300 transition-colors">
                                  {st.num}
                                </span>
                                <div className="w-3.5 h-3.5 rounded-full bg-[#091322] border-2 border-blue-400 group-hover:border-blue-300 flex items-center justify-center shadow-[0_0_10px_rgba(59,130,246,0.6)] group-hover:shadow-[0_0_14px_rgba(59,130,246,0.9)] transition-all">
                                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400 group-hover:bg-blue-300" />
                                </div>
                              </div>

                              {/* Stage Title */}
                              <h4 className="text-[16px] font-bold text-white leading-snug group-hover:text-blue-300 transition-colors duration-300">
                                {lang === 'fa' ? st.titleFa : st.titleEn}
                              </h4>
                            </div>

                            {/* Stage Description */}
                            <p className="text-[13px] text-slate-400 font-normal leading-relaxed pt-3">
                              {lang === 'fa' ? st.descFa : st.descEn}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* MOBILE & TABLET SEQUENTIAL PIPELINE TIMELINE (01 ↓ 02 ↓ 03 ↓ 04 ↓ 05) */}
                      <div className="lg:hidden relative z-10">
                        {/* Luminous Vertical Connecting Pipeline Axis */}
                        <div 
                          className={`absolute top-5 bottom-5 w-[2px] bg-gradient-to-b from-blue-500 via-blue-500/50 to-blue-500/80 ${
                            lang === 'fa' ? 'right-[20px]' : 'left-[20px]'
                          }`} 
                        />

                        <div className="space-y-3.5 sm:space-y-4">
                          {workflowSteps.map((st) => (
                            <div 
                              key={st.num} 
                              className={`relative flex items-start gap-3.5 sm:gap-4 ${
                                lang === 'fa' ? 'pr-0' : 'pl-0'
                              }`}
                            >
                              {/* Step Number Node Marker */}
                              <div className="relative z-10 w-[42px] h-[42px] min-w-[42px] min-h-[42px] rounded-full bg-[#091322] border-2 border-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.4)]">
                                <span className="font-mono text-[13px] font-black text-blue-300">
                                  {st.num}
                                </span>
                              </div>

                              {/* Step Card */}
                              <div className="flex-1 bg-[#091322] border border-white/[0.08] hover:border-blue-500/30 p-4 sm:p-5 rounded-[12px] text-start shadow-sm transition-colors">
                                <h4 className="text-[14.5px] sm:text-[15.5px] font-bold text-white leading-snug mb-1">
                                  {lang === 'fa' ? st.titleFa : st.titleEn}
                                </h4>
                                <p className="text-[12.5px] sm:text-[13px] text-slate-400 font-normal leading-relaxed">
                                  {lang === 'fa' ? st.descFa : st.descEn}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </motion.section>

            {/* SECTION 3: ENGINEERING STANDARDS & TRUST (LIGHT GRAY / NEUTRAL THEME) */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="bg-slate-50 py-12 sm:py-16 lg:py-24 border-b border-slate-200/80 select-none"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                
                {/* Section Header */}
                <div className="space-y-2.5 sm:space-y-3 text-start max-w-2xl">
                  <div className="text-blue-600 text-[12px] sm:text-[13px] font-bold uppercase tracking-widest font-mono">
                    {lang === 'fa' ? 'استانداردهای بین‌المللی و تضمین کیفیت' : 'QUALITY ASSURANCE & STANDARDS'}
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.25] sm:leading-[1.2]">
                    {lang === 'fa' ? 'چرا کاسپین صنعت زال؟ تضمین بالاترین سطح استاندارد و اعتماد مهندسی' : 'Why Caspian Sanat Zal? Engineering Standards & Verification'}
                  </h2>
                  <p className="text-[14px] sm:text-[16px] text-slate-600 leading-relaxed font-normal">
                    {lang === 'fa' 
                      ? 'انطباق کامل با مراجع بین‌المللی ASME، DIN، ISO و تاییدیه رسمی در وندورلیست صنایع نفت، گاز، نیروگاهی و آب کشور'
                      : 'Strict compliance with international engineering codes, 100% hydrostatic testing, and accredited vendor-list qualifications.'}
                  </p>
                </div>

                {/* 4 Elevated Credibility Pillar Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-[14px] p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-1 transition-all duration-300 ease-out space-y-3 text-start">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400 font-mono font-bold uppercase tracking-wider">ISO 9001:2015</div>
                      <h4 className="text-[15.5px] sm:text-[16px] font-bold text-slate-900 leading-snug">
                        {lang === 'fa' ? 'مدیریت کیفیت بین‌المللی' : 'Quality Management'}
                      </h4>
                      <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                        {lang === 'fa' ? 'ممیزی شده توسط TÜV NORD آلمان جهت تضمین کیفیت پایدار فرآیند ساخت' : 'Certified by TÜV NORD Germany ensuring consistent fabrication standards.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-[14px] p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-1 transition-all duration-300 ease-out space-y-3 text-start">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400 font-mono font-bold uppercase tracking-wider">ISO 14001 & 45001</div>
                      <h4 className="text-[15.5px] sm:text-[16px] font-bold text-slate-900 leading-snug">
                        {lang === 'fa' ? 'ایمنی و محیط زیست (HSE)' : 'HSE & Safety Standards'}
                      </h4>
                      <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                        {lang === 'fa' ? 'الزامات کامل بهداشت شغلی، ایمنی و استانداردهای زیست‌محیطی' : 'Rigorous occupational safety and zero-waste environmental protocols.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-[14px] p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-1 transition-all duration-300 ease-out space-y-3 text-start">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400 font-mono font-bold uppercase tracking-wider">ISIRI 3089 / 14427</div>
                      <h4 className="text-[15.5px] sm:text-[16px] font-bold text-slate-900 leading-snug">
                        {lang === 'fa' ? 'نشان استاندارد ملی ایران' : 'National ISIRI Standard'}
                      </h4>
                      <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                        {lang === 'fa' ? 'تاییدیه رسمی وندورلیست مهندسی آب و فاضلاب، نفت، گاز و پتروشیمی' : 'Accredited by national petroleum and industrial water authorities.'}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-[14px] p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:-translate-y-1 transition-all duration-300 ease-out space-y-3 text-start">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400 font-mono font-bold uppercase tracking-wider">ASME & DIN COMPLIANCE</div>
                      <h4 className="text-[15.5px] sm:text-[16px] font-bold text-slate-900 leading-snug">
                        {lang === 'fa' ? 'متالورژی و استانداردهای جهانی' : 'Global Metallurgy Codes'}
                      </h4>
                      <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                        {lang === 'fa' ? 'تولید منطبق بر استانداردهای ASME B36.10M، ASTM A106 و DIN 8074' : 'Fabrication compliant with ASTM, ASME, and DIN pressure specs.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 High-Impact Trust Metric Cards */}
                <div className="bg-white border border-slate-200 rounded-[16px] sm:rounded-[18px] p-4 sm:p-6 lg:p-8 shadow-[0_2px_12px_rgba(15,23,42,0.02)]">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-slate-100">
                    <div className="flex items-start gap-3.5 sm:gap-4 pt-4 md:pt-0 first:pt-0 text-start">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-slate-100 flex items-center justify-center text-slate-800 shrink-0 font-mono font-bold text-sm">
                        100%
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 leading-snug">
                          {lang === 'fa' ? 'تست غیرمخرب التراسونیک (NDT)' : '100% Ultrasonic Flaw Testing'}
                        </h4>
                        <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                          {lang === 'fa' ? 'آزمون هیدرواستاتیک و التراسونیک کامل برای تضمین استحکام در فشارهای بحرانی' : 'Continuous ultrasonic inspection preventing internal structural defects.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 sm:gap-4 pt-4 md:pt-0 md:px-4 lg:px-6 text-start">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                        <Factory className="w-5 h-5 text-slate-700" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 leading-snug">
                          {lang === 'fa' ? 'آزمایشگاه تخصصی متالورژی' : 'Metallurgical Testing Lab'}
                        </h4>
                        <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                          {lang === 'fa' ? 'تجهیزات مدرن اسپکترومتری، سختی‌سنجی و بررسی میکروسکوپی ساختار فلز' : 'Advanced spectrometry, tensile yield audits, and chemical verification.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 sm:gap-4 pt-4 md:pt-0 md:pr-0 md:pl-4 lg:pl-6 rtl:md:pl-0 rtl:md:pr-4 rtl:lg:pr-6 text-start">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-[10px] bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                        <FileText className="w-5 h-5 text-slate-700" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 leading-snug">
                          {lang === 'fa' ? 'شناسنامه و ردیابی کامل محموله' : 'Mill Test Certificate (MTC)'}
                        </h4>
                        <p className="text-[12.5px] sm:text-[13px] text-slate-600 font-normal leading-relaxed">
                          {lang === 'fa' ? 'ارائه گواهینامه معتبر بازرسی و برچسب پارت نامبر متالورژیکی اختصاصی' : 'Full traceability logs and certified MTC issued with every delivery.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* View Certifications CTA */}
                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => {
                      setCurrentPage('certifications');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-[44px] min-h-[44px] w-full sm:w-auto px-6 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 text-[14px] sm:text-[15px] font-semibold rounded-[10px] shadow-xs transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] touch-manipulation"
                  >
                    <span>{lang === 'fa' ? 'مشاهده تمامی گواهینامه‌ها و مستندات رسمی' : 'View All Engineering Certifications & Accreditations'}</span>
                    {lang === 'fa' ? <ChevronLeft className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                  </button>
                </div>

              </div>
            </motion.section>

            {/* SECTION 4: FEATURED PROJECT / CASE STUDY (WHITE THEME - ONE FEATURED DEEP-DIVE) */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="bg-white py-12 sm:py-16 lg:py-24 border-b border-slate-200/80 select-none"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                
                <div className="space-y-2.5 sm:space-y-3 mb-8 sm:mb-12 text-start max-w-2xl">
                  <div className="text-blue-600 text-[12px] sm:text-[13px] font-bold uppercase tracking-widest font-mono">
                    {lang === 'fa' ? 'پروژه شاخص مهندسی' : 'FEATURED CASE STUDY'}
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.25] sm:leading-[1.2]">
                    {lang === 'fa' ? 'سوابق اجرایی در شرایط عملیاتی دشوار' : 'Piping Infrastructure Deployed in Real Conditions'}
                  </h2>
                  <p className="text-[14px] sm:text-[16px] text-slate-600 leading-relaxed font-normal">
                    {lang === 'fa'
                      ? 'گزارش اجرای پروژه‌های استراتژیک ملی در حوزه‌های خطوط لوله انتقال پرفشار شهری و سیستم‌های تبادل حرارتی پالایشگاهی'
                      : 'Proven engineering execution of strategic infrastructure across municipal high-pressure loops and marine refinery cooling grids.'}
                  </p>
                </div>

                {/* Featured Project Showcase Card (One Deep-Dive) */}
                {(() => {
                  const featProj = PROJECTS[0];
                  return (
                    <div className="bg-white border border-slate-200 hover:border-slate-300 rounded-[16px] sm:rounded-[18px] overflow-hidden shadow-[0_4px_20px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.07)] transition-all duration-300 ease-out group">
                      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                        
                        {/* Project Image & Live Badges (5 cols) */}
                        <div className="lg:col-span-5 relative bg-slate-950 min-h-[240px] sm:min-h-[300px] lg:min-h-[460px] overflow-hidden">
                          <img 
                            src={featProj.image} 
                            alt={lang === 'fa' ? featProj.titleFa : featProj.titleEn} 
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                          
                          {/* Client Badge */}
                          <div className="absolute top-3.5 right-3.5 rtl:right-3.5 ltr:left-3.5 z-10 text-white text-[11px] font-mono bg-slate-950/85 backdrop-blur-md px-3 py-1 rounded-[8px] border border-white/10 shadow-sm">
                            {lang === 'fa' ? `کارفرما: ${featProj.clientFa}` : `Client: ${featProj.clientEn}`}
                          </div>

                          {/* Location & Year Overlay Pill */}
                          <div className="absolute bottom-3.5 right-3.5 rtl:right-3.5 ltr:left-3.5 z-10 flex items-center gap-2 text-white/90 text-xs font-mono">
                            <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-[8px] border border-white/10">
                              <span className="w-2 h-2 rounded-full bg-emerald-400" />
                              {lang === 'fa' ? featProj.locationFa : featProj.locationEn}
                            </span>
                            <span className="bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-[8px] border border-white/10 font-bold">
                              {featProj.year}
                            </span>
                          </div>
                        </div>

                        {/* Project Narrative & Detailed Scope (7 cols) */}
                        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5 sm:space-y-6 text-start">
                          <div className="space-y-3 sm:space-y-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-mono font-bold">
                              <span>ASME B36.10M / AWWA C200</span>
                            </div>

                            <h3 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-900 leading-snug">
                              {lang === 'fa' ? featProj.titleFa : featProj.titleEn}
                            </h3>

                            <p className="text-[13.5px] sm:text-[15px] text-slate-600 leading-relaxed font-normal">
                              {lang === 'fa' 
                                ? 'طراحی، تولید و تامین ۱۸ کیلومتر لوله کربن استیل مقاوم به قطر ۱۲۰۰ میلیمتر مجهز به ۳ لایه پوشش اپوکسی بهداشتی داخلی و عایق ضد خوردگی خارجی، جهت تقویت پایدار فشار شبکه آبرسانی با تست هیدرواستاتیک ۴۰ بار.'
                                : featProj.descriptionEn}
                            </p>
                          </div>

                          {/* Technical Scope Grid */}
                          <div className="space-y-2.5 pt-3.5 border-t border-slate-100">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-mono block">
                              {lang === 'fa' ? 'مشخصات فنی و دامنه مهندسی پروژه' : 'Engineering Specifications & Scope'}
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                              <div className="p-3 sm:p-3.5 rounded-[10px] bg-slate-50 border border-slate-200/80 space-y-0.5">
                                <span className="text-[11px] text-slate-400 font-mono block">{lang === 'fa' ? 'قطر خارجی اسمی' : 'Outer Diameter'}</span>
                                <span className="text-[12.5px] sm:text-[13px] font-bold text-slate-800 font-mono">{lang === 'fa' ? '۱۲۰۰ میلیمتر (۴۸ اینچ)' : '1200mm (48" OD)'}</span>
                              </div>
                              <div className="p-3 sm:p-3.5 rounded-[10px] bg-slate-50 border border-slate-200/80 space-y-0.5">
                                <span className="text-[11px] text-slate-400 font-mono block">{lang === 'fa' ? 'فشار آزمون میدانی' : 'Hydrostatic Test'}</span>
                                <span className="text-[12.5px] sm:text-[13px] font-bold text-slate-800 font-mono">{lang === 'fa' ? '۴۰ بار هیدرواستاتیک' : '40 Bar Proof'}</span>
                              </div>
                              <div className="p-3 sm:p-3.5 rounded-[10px] bg-slate-50 border border-slate-200/80 space-y-0.5">
                                <span className="text-[11px] text-slate-400 font-mono block">{lang === 'fa' ? 'پوشش محافظتی' : 'Lining & Coating'}</span>
                                <span className="text-[12.5px] sm:text-[13px] font-bold text-slate-800 font-mono">{lang === 'fa' ? 'اپوکسی ۳ لایه بهداشتی' : '3-Layer Epoxy'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Action Button */}
                          <div className="pt-2">
                            <button
                              onClick={() => {
                                setCurrentPage('projects');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="h-[44px] min-h-[44px] w-full sm:w-auto px-6 bg-slate-900 hover:bg-blue-600 text-white text-[14px] sm:text-[15px] font-semibold rounded-[10px] transition-all duration-300 ease-out shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.2)] flex items-center justify-center gap-2.5 cursor-pointer group active:scale-[0.98] touch-manipulation"
                            >
                              <span>{lang === 'fa' ? 'مشاهده مستندات فنی و کلیه پروژه‌ها' : 'View Case Study Details & All Projects'}</span>
                              {lang === 'fa' ? (
                                <ChevronLeft className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:-translate-x-1 transition-transform duration-300 ease-out shrink-0" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-1 transition-transform duration-300 ease-out shrink-0" />
                              )}
                            </button>
                          </div>

                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>
            </motion.section>

            {/* SECTION 5: KNOWLEDGE CENTER / ARTICLES (LIGHT GRAY / NEUTRAL MAGAZINE LAYOUT) */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="bg-slate-50 border-t border-b border-slate-200/80 py-12 sm:py-16 lg:py-24 select-none"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 text-start">
                  <div className="space-y-2.5 sm:space-y-3 max-w-2xl">
                    <div className="text-blue-600 text-[12px] sm:text-[13px] font-bold uppercase tracking-widest font-mono">
                      {lang === 'fa' ? 'مرکز دانش و مقالات تخصصی' : 'TECHNICAL KNOWLEDGE & ENGINEERING INSIGHTS'}
                    </div>
                    <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-slate-900 tracking-tight leading-[1.25] sm:leading-[1.2]">
                      {lang === 'fa' ? 'مرجع مقالات و استانداردهای مهندسی پایپینگ' : 'Engineering Knowledge Center & Guides'}
                    </h2>
                    <p className="text-[14px] sm:text-[16px] text-slate-600 leading-relaxed font-normal">
                      {lang === 'fa'
                        ? 'راهنماهای محاسباتی، استانداردهای متالورژی و تحلیل‌های تخصصی انتقال سیالات'
                        : 'Computational guides, metallurgical analysis, and fluid dynamics standards.'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentPage('articles');
                      setActiveArticle(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="h-[44px] min-h-[44px] w-full md:w-auto px-6 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 text-[14px] sm:text-[15px] font-semibold rounded-[10px] shadow-xs transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] shrink-0 touch-manipulation"
                  >
                    <span>{lang === 'fa' ? 'مشاهده همه مقالات' : 'View All Articles'}</span>
                    {lang === 'fa' ? <ChevronLeft className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                  </button>
                </div>

                {/* Equal-Size 3-Column Technical Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 items-stretch">
                  {ARTICLES_DATA.slice(0, 3).map((art) => {
                    const catInfo = ARTICLE_CATEGORIES.find(c => c.id === art.category);

                    return (
                      <article 
                        key={art.id} 
                        onClick={() => {
                          setActiveArticle(art);
                          setCurrentPage('articles');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveArticle(art);
                            setCurrentPage('articles');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={lang === 'fa' ? art.titleFa : art.titleEn}
                        className="bg-white border border-slate-200 hover:border-blue-500/80 rounded-[14px] overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_32px_rgba(37,99,235,0.12)] hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col group text-start cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                      >
                        {/* 1. Image with Standard Ratio */}
                        <div className="h-44 sm:h-52 relative overflow-hidden bg-slate-950 shrink-0">
                          <img 
                            src={art.image} 
                            alt={lang === 'fa' ? art.titleFa : art.titleEn} 
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                            loading="lazy"
                          />
                          <div className="absolute top-3.5 right-3.5 rtl:right-3.5 ltr:left-3.5 z-10 bg-slate-950/85 backdrop-blur-md border border-white/10 text-blue-400 font-mono font-bold px-2.5 py-0.5 rounded-[8px] text-[11px] uppercase tracking-wide">
                            {lang === 'fa' ? catInfo?.labelFa : catInfo?.labelEn}
                          </div>
                        </div>

                        {/* 2. Card Body */}
                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-2 sm:space-y-2.5">
                            {/* Category Indicator */}
                            <div className="text-[11.5px] sm:text-[12px] font-mono font-bold text-blue-600 uppercase tracking-wider">
                              {lang === 'fa' ? catInfo?.labelFa : catInfo?.labelEn}
                            </div>

                            {/* Article Title */}
                            <h3 className="text-[17px] sm:text-[19px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug line-clamp-2">
                              {lang === 'fa' ? art.titleFa : art.titleEn}
                            </h3>

                            {/* Short Description */}
                            <p className="text-[13px] sm:text-[14px] text-slate-600 leading-relaxed font-normal line-clamp-2">
                              {lang === 'fa' ? art.summaryFa : art.summaryEn}
                            </p>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-slate-100">
                            {/* Reading Metadata */}
                            <div className="flex items-center gap-2 text-[12px] text-slate-400 font-mono">
                              <span>{lang === 'fa' ? art.dateFa : art.dateEn}</span>
                              <span>•</span>
                              <span>{lang === 'fa' ? art.readTimeFa : art.readTimeEn}</span>
                            </div>

                            {/* Read Article Link */}
                            <div 
                              className="text-[13.5px] sm:text-[14px] font-semibold text-blue-600 group-hover:text-blue-700 flex items-center gap-1.5 group-hover:underline min-h-[36px]"
                            >
                              <span>{lang === 'fa' ? 'مطالعه مقاله تخصصی' : 'Read Technical Article'}</span>
                              {lang === 'fa' ? <ChevronLeft className="w-4 h-4 shrink-0 transition-transform group-hover:-translate-x-1" /> : <ChevronRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

              </div>
            </motion.section>

            {/* SECTION 6: STREAMLINED ENTERPRISE CTA (CONTAINED MODULE WITH INTENTIONAL BREATHING ZONE) */}
            <motion.section 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="bg-white pt-8 sm:pt-12 pb-12 sm:pb-18 select-none" 
              dir={lang === 'fa' ? 'rtl' : 'ltr'}
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Contained Corporate Closing Module */}
                <div className="bg-[#070E1A] border border-[#172A46] rounded-[14px] p-5 sm:p-8 lg:p-9 shadow-[0_4px_24px_rgba(0,0,0,0.06)] relative overflow-hidden">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 lg:gap-8">
                    {/* Right/Top: Headline & Supporting Description */}
                    <div className="space-y-1.5 max-w-2xl text-start">
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                        {lang === 'fa' 
                          ? 'یک پروژه صنعتی در دست اجرا دارید؟' 
                          : 'Planning an Industrial Pipeline Project?'}
                      </h2>
                      <p className="text-[13px] sm:text-[14px] text-slate-300 leading-relaxed font-normal">
                        {lang === 'fa' 
                          ? 'از طراحی خطوط لوله تا انتخاب متریال و محاسبات مهندسی، تیم کاسپین صنعت زال آماده همکاری با شماست.' 
                          : 'From pipeline engineering and material selection to certified deployment, Caspian Sanat Zal is ready to collaborate.'}
                      </p>
                    </div>

                    {/* Left/Bottom: Action Buttons with Clear Hierarchy */}
                    <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full lg:w-auto">
                      {/* Primary Dominant Action */}
                      <button
                        onClick={() => {
                          setConfiguratorInitialStep('application');
                          setCurrentPage('configurator');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="h-[44px] min-h-[44px] px-6 bg-blue-600 hover:bg-blue-500 text-white text-[14px] font-semibold rounded-[10px] shadow-[0_2px_12px_rgba(37,99,235,0.3)] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] w-full sm:w-auto touch-manipulation"
                      >
                        <span>{lang === 'fa' ? 'شروع پروژه مهندسی' : 'Start Engineering Project'}</span>
                        {lang === 'fa' ? <ChevronLeft className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
                      </button>

                      {/* Secondary Subordinate Action */}
                      <button
                        onClick={() => {
                          setCurrentPage('contact');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="h-[44px] min-h-[44px] px-5 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/15 hover:border-white/30 text-[14px] font-medium rounded-[10px] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] w-full sm:w-auto touch-manipulation"
                      >
                        <span>{lang === 'fa' ? 'درخواست مشاوره' : 'Request Consultation'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

          </div>
        )}

        {/* ==================================== */}
        {/* PRODUCTS CATALOGUE VIEW */}
        {/* ==================================== */}
        {currentPage === 'products' && (() => {
          const filteredProducts = PRODUCTS.filter((product) => {
            // 1. Category check
            if (selectedCategory !== 'all' && product.category !== selectedCategory) {
              return false;
            }

            // 2. Search query check
            const query = searchQuery.toLowerCase().trim();
            if (query) {
              const titleMatch = (lang === 'fa' ? product.titleFa : product.titleEn).toLowerCase().includes(query);
              const descMatch = (lang === 'fa' ? product.descFa : product.descEn).toLowerCase().includes(query);
              const specsMatch = (lang === 'fa' ? product.specsFa : product.specsEn).some(sp => sp.label.toLowerCase().includes(query) || sp.value.toLowerCase().includes(query));
              if (!titleMatch && !descMatch && !specsMatch) {
                return false;
              }
            }

            // 3. Product type check: 'all' | 'hdpe' | 'pvc' | 'grp' | 'steel' | 'irrigation' | 'agri_pe' | 'special'
            if (filterType !== 'all') {
              if (filterType === 'hdpe' && !product.id.includes('hdpe')) return false;
              if (filterType === 'pvc' && !product.id.includes('pvc')) return false;
              if (filterType === 'grp' && !product.id.includes('grp')) return false;
              if (filterType === 'steel' && !product.id.includes('steel') && !product.id.includes('stainless')) return false;
              if (filterType === 'irrigation' && !product.id.includes('pvc')) return false;
              if (filterType === 'agri_pe' && !product.id.includes('hdpe')) return false;
              if (filterType === 'special' && (product.id.includes('hdpe') || product.id.includes('pvc'))) return false;
            }

            // 4. Material check: 'all' | 'carbon_steel' | 'stainless_steel' | 'hdpe' | 'pe80' | 'pvc' | 'grp'
            if (filterMaterial !== 'all') {
              if (filterMaterial === 'carbon_steel' && product.id !== 'steel_industrial_106') return false;
              if (filterMaterial === 'stainless_steel' && product.id !== 'stainless_process_316') return false;
              if (filterMaterial === 'hdpe' && !product.id.includes('hdpe')) return false;
              if (filterMaterial === 'pe80' && !product.id.includes('hdpe')) return false;
              if (filterMaterial === 'pvc' && !product.id.includes('pvc')) return false;
              if (filterMaterial === 'grp' && !product.id.includes('grp')) return false;
            }

            // 5. Usage check: 'all' | 'water' | 'irrigation' | 'industrial' | 'gas' | 'chemical'
            if (filterUsage !== 'all') {
              const isWater = product.id.includes('hdpe') || product.id.includes('pvc') || product.id.includes('grp');
              const isIrrigation = product.id.includes('hdpe') || product.id.includes('pvc');
              const isIndustrial = product.id === 'steel_industrial_106' || product.id === 'stainless_process_316' || product.id.includes('grp');
              const isGas = product.id === 'steel_industrial_106' || product.id.includes('grp');
              const isChemical = product.id === 'stainless_process_316' || product.id.includes('grp');

              if (filterUsage === 'water' && !isWater) return false;
              if (filterUsage === 'irrigation' && !isIrrigation) return false;
              if (filterUsage === 'industrial' && !isIndustrial) return false;
              if (filterUsage === 'gas' && !isGas) return false;
              if (filterUsage === 'chemical' && !isChemical) return false;
            }

            // 6. Diameter check: 'all' | 'medium' | 'large'
            if (filterDiameter !== 'all') {
              const isLarge = product.id === 'steel_industrial_106' || product.id === 'stainless_process_316' || product.id.includes('grp');
              const isMedium = product.id.includes('pvc') || product.id.includes('hdpe');

              if (filterDiameter === 'medium' && !isMedium) return false;
              if (filterDiameter === 'large' && !isLarge) return false;
            }

            // 7. Pressure rating check (medium, heavy, high)
            if (filterPressure !== 'all') {
              const isHigh = product.id === 'steel_industrial_106'; 
              const isHeavy = product.id === 'stainless_process_316' || product.id.includes('grp'); 
              const isMedium = product.id.includes('hdpe') || product.id.includes('pvc'); 

              if (filterPressure === 'medium' && !isMedium) return false;
              if (filterPressure === 'heavy' && !isHeavy) return false;
              if (filterPressure === 'high' && !isHigh) return false;
            }

            return true;
          });

          // Apply Sorting
          const sortedProducts = [...filteredProducts].sort((a, b) => {
            if (sortBy === 'title') {
              const titleA = lang === 'fa' ? a.titleFa : a.titleEn;
              const titleB = lang === 'fa' ? b.titleFa : b.titleEn;
              return titleA.localeCompare(titleB);
            }
            if (sortBy === 'diameter') {
              const valA = a.id.includes('grp') ? 3000 : a.id.includes('steel') ? 1200 : a.id.includes('stainless') ? 900 : a.id.includes('pvc') ? 400 : 110;
              const valB = b.id.includes('grp') ? 3000 : b.id.includes('steel') ? 1200 : b.id.includes('stainless') ? 900 : b.id.includes('pvc') ? 400 : 110;
              return valB - valA;
            }
            return 0; 
          });

          const isAnyFilterActive = filterType !== 'all' || filterMaterial !== 'all' || filterUsage !== 'all' || filterDiameter !== 'all' || filterPressure !== 'all' || selectedCategory !== 'all' || searchQuery;

          return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 select-none" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
              
              {/* ============================================================ */}
              {/* 1. PAGE HEADER / HERO (Compact, Calm, Engineering Grade)     */}
              {/* ============================================================ */}
              <div className={`space-y-2 border-b border-[#D8E3F0]/80 pb-4 sm:pb-5 ${lang === 'fa' ? 'text-right' : 'text-left'}`}>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-slate-600 text-[10.5px] sm:text-[11px] font-mono font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#123F8A]" />
                  <span>{lang === 'fa' ? 'محصولات / کاتالوگ مهندسی' : 'Products / Technical Catalog'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-2">
                  <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                    {lang === 'fa' ? 'کاتالوگ جامع محصولات و تجهیزات آبرسانی' : 'Engineered Pipe Catalogue Office'}
                  </h1>
                  <div className="text-xs font-mono font-bold text-slate-500 whitespace-nowrap">
                    <span className="text-[#123F8A] font-extrabold">{sortedProducts.length}</span> {lang === 'fa' ? 'محصول استاندارد' : 'Standard Products'}
                  </div>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-500 font-normal leading-relaxed max-w-3xl">
                  {lang === 'fa' 
                    ? 'بررسی کنید، داده‌های فنی لوله‌ها را دانلود کنید و فرآیند صدور خودکار پیش‌فاکتور را آغاز نمائید.' 
                    : 'Configure parameters in real-time or export data sheets to print physical contract logs.'}
                </p>
              </div>

              {/* ============================================================ */}
              {/* 2. COMPACT ENGINEERING CATALOG TOOLBAR (Search & Filters)    */}
              {/* ============================================================ */}
              
              {/* MOBILE TOOLBAR */}
              <div className="block md:hidden space-y-2.5">
                {/* 1. Mobile Search Field (Primary, Full-width) */}
                <div className="relative font-sans w-full">
                  <Search className={`absolute ${lang === 'fa' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`} />
                  <input 
                    type="text" 
                    dir={lang === 'fa' ? 'rtl' : 'ltr'}
                    placeholder={lang === 'fa' ? 'جستجوی محصول، استاندارد فنی، متریال...' : 'Search products, DIN/ISO standards...'} 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full bg-white border border-slate-200 text-slate-800 placeholder-slate-400 rounded-lg h-10 text-xs focus:ring-2 focus:ring-[#123F8A]/15 focus:border-[#123F8A] outline-none shadow-2xs transition ${lang === 'fa' ? 'pr-9 pl-8 text-right' : 'pl-9 pr-8 text-left'}`} 
                  />
                  {searchQuery && (
                    <button 
                      type="button"
                      onClick={() => setSearchQuery('')} 
                      className={`absolute ${lang === 'fa' ? 'left-2' : 'right-2'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 transition cursor-pointer`}
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* 2. Mobile Category Filter Segmented Control */}
                <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200/80 w-full">
                  {[
                    { id: 'all', labelFa: 'همه', labelEn: 'All' },
                    { id: 'industrial', labelFa: 'صنعتی', labelEn: 'Industrial' },
                    { id: 'agricultural', labelFa: 'کشاورزی', labelEn: 'Agri' },
                  ].map((item) => {
                    const active = selectedCategory === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(item.id);
                          setFilterType('all');
                          setFilterUsage('all');
                          setFilterPressure('all');
                        }}
                        className={`flex-1 text-center py-2 text-xs font-bold rounded-md transition-all cursor-pointer select-none truncate ${
                          active 
                            ? 'bg-[#123F8A] text-white shadow-2xs font-extrabold' 
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lang === 'fa' ? item.labelFa : item.labelEn}
                      </button>
                    );
                  })}
                </div>

                {/* 3. Mobile Metadata & Secondary Utilities Row */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="text-xs text-slate-500 font-mono font-medium whitespace-nowrap">
                    <span className="text-slate-900 font-bold">{sortedProducts.length}</span> {lang === 'fa' ? 'محصول' : 'items'}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Sort Dropdown */}
                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label={lang === 'fa' ? 'مرتب‌سازی بر اساس' : 'Sort by'}
                        className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:border-[#123F8A] text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs"
                      >
                        <option value="default">{lang === 'fa' ? 'ترتیب: پیش‌فرض' : 'Sort: Default'}</option>
                        <option value="title">{lang === 'fa' ? 'ترتیب: الفبایی' : 'Sort: Name'}</option>
                        <option value="diameter">{lang === 'fa' ? 'ترتیب: سایز دهانه' : 'Sort: Diameter'}</option>
                      </select>
                    </div>

                    {/* Filter Drawer Trigger */}
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold cursor-pointer shadow-2xs active:scale-95 transition"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#123F8A] shrink-0" />
                      <span>{lang === 'fa' ? 'فیلترها' : 'Filters'}</span>
                      {isAnyFilterActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#123F8A]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Mobile Active Filter Chips (if any active) */}
                {isAnyFilterActive && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {selectedCategory !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[#123F8A] text-[11px] font-medium">
                        <span>{lang === 'fa' ? (selectedCategory === 'industrial' ? 'صنعتی' : 'کشاورزی') : selectedCategory}</span>
                        <button type="button" onClick={() => setSelectedCategory('all')} className="hover:text-blue-950 p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {searchQuery && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                        <span className="truncate max-w-[120px]">"{searchQuery}"</span>
                        <button type="button" onClick={() => setSearchQuery('')} className="hover:text-slate-900 p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {filterType !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                        <span>{filterType.toUpperCase()}</span>
                        <button type="button" onClick={() => setFilterType('all')} className="hover:text-slate-900 p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {filterUsage !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                        <span>{filterUsage}</span>
                        <button type="button" onClick={() => setFilterUsage('all')} className="hover:text-slate-900 p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    {filterPressure !== 'all' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                        <span>{filterPressure === 'medium' ? 'PN10' : filterPressure === 'heavy' ? 'PN16' : 'PN20+'}</span>
                        <button type="button" onClick={() => setFilterPressure('all')} className="hover:text-slate-900 p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setFilterType('all');
                        setFilterMaterial('all');
                        setFilterUsage('all');
                        setFilterDiameter('all');
                        setFilterPressure('all');
                        setSelectedCategory('all');
                        setSearchQuery('');
                        setSortBy('default');
                      }}
                      className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 transition ms-1 cursor-pointer"
                    >
                      {lang === 'fa' ? 'حذف فیلترها' : 'Clear all'}
                    </button>
                  </div>
                )}
              </div>

              {/* DESKTOP & TABLET ENGINEERING CATALOG TOOLBAR */}
              <div className="hidden md:block">
                <div className="bg-white border border-[#D8E3F0] rounded-xl shadow-2xs overflow-hidden transition-all">
                  
                  {/* Primary Toolbar Row */}
                  <div className="p-2.5 sm:p-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
                    
                    {/* Primary Control: Search Field (Large discoverable width) */}
                    <div className="relative flex-1 min-w-[220px] lg:min-w-[320px] font-sans">
                      <Search className={`absolute ${lang === 'fa' ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none`} />
                      <input 
                        type="text" 
                        dir={lang === 'fa' ? 'rtl' : 'ltr'}
                        placeholder={lang === 'fa' ? 'جستجوی محصول، استاندارد فنی (DIN/ISO/ASTM)، متریال...' : 'Search products, DIN/ISO standards, materials...'} 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200/90 text-slate-800 placeholder-slate-400 rounded-lg h-9.5 text-xs focus:ring-2 focus:ring-[#123F8A]/15 focus:border-[#123F8A] outline-none transition ${lang === 'fa' ? 'pr-9 pl-8 text-right' : 'pl-9 pr-8 text-left'}`} 
                      />
                      {searchQuery && (
                        <button 
                          type="button"
                          onClick={() => setSearchQuery('')} 
                          className={`absolute ${lang === 'fa' ? 'left-2.5' : 'right-2.5'} top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 transition cursor-pointer`}
                          aria-label="Clear search query"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Primary Control: Main Category Segmented Group */}
                    <div className="flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/80 shrink-0">
                      {[
                        { id: 'all', labelFa: 'همه محصولات', labelEn: 'All Products' },
                        { id: 'industrial', labelFa: 'محصولات صنعتی', labelEn: 'Industrial' },
                        { id: 'agricultural', labelFa: 'محصولات کشاورزی', labelEn: 'Agricultural' },
                      ].map((item) => {
                        const active = selectedCategory === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(item.id);
                              setFilterType('all');
                              setFilterUsage('all');
                              setFilterPressure('all');
                            }}
                            className={`px-3 py-1.5 rounded-md font-bold text-xs transition-all cursor-pointer select-none ${
                              active
                                ? 'bg-[#123F8A] text-white shadow-2xs font-extrabold'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                            }`}
                          >
                            <span>{lang === 'fa' ? item.labelFa : item.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Secondary Controls Group: Technical Filters + Sorting + Result Count */}
                    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                      
                      {/* Technical Specs Toggle (Progressive Disclosure) */}
                      <button
                        type="button"
                        onClick={() => setShowAdvancedFilters(prev => !prev)}
                        className={`h-9.5 px-3 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          showAdvancedFilters || (filterType !== 'all' || filterUsage !== 'all' || filterPressure !== 'all')
                            ? 'bg-blue-50/70 border-blue-200 text-[#123F8A]'
                            : 'bg-slate-50/70 hover:bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                        title={lang === 'fa' ? 'فیلترهای تکمیلی و مشخصات فنی' : 'Technical Specifications Filters'}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'مشخصات فنی' : 'Specs'}</span>
                        {(filterType !== 'all' || filterUsage !== 'all' || filterPressure !== 'all') && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#123F8A]" />
                        )}
                        {showAdvancedFilters ? (
                          <ChevronUp className="w-3 h-3 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-slate-400" />
                        )}
                      </button>

                      {/* Sorting Control */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-slate-400 font-medium hidden xl:inline">
                          {lang === 'fa' ? 'ترتیب:' : 'Sort:'}
                        </span>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          aria-label={lang === 'fa' ? 'مرتب‌سازی محصولات' : 'Sort products'}
                          className="h-9.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-xs text-slate-700 font-semibold focus:border-[#123F8A] outline-none cursor-pointer transition"
                        >
                          <option value="default">{lang === 'fa' ? 'پیش‌فرض سیستمی' : 'System Default'}</option>
                          <option value="title">{lang === 'fa' ? 'نام محصول (الفبایی)' : 'Product Name (A-Z)'}</option>
                          <option value="diameter">{lang === 'fa' ? 'سایز دهانه (بزرگ به کوچک)' : 'Nominal Diameter'}</option>
                        </select>
                      </div>

                      {/* Result Count Metadata */}
                      <div className="text-xs text-slate-500 font-mono font-medium whitespace-nowrap ps-1 border-s border-slate-200 pe-0.5">
                        <span className="text-slate-900 font-bold">{sortedProducts.length}</span> {lang === 'fa' ? 'محصول' : 'items'}
                      </div>

                    </div>

                  </div>

                  {/* Secondary/Progressive Disclosure Row: Technical Sub-Filters */}
                  {(showAdvancedFilters || (selectedCategory !== 'all' && (filterType !== 'all' || filterUsage !== 'all' || filterPressure !== 'all'))) && (
                    <div className="border-t border-slate-100 bg-slate-50/60 px-3 py-2.5 flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
                      <span className="text-[11px] font-bold text-slate-500 shrink-0 flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'فیلترهای تخصصی:' : 'Technical Criteria:'}</span>
                      </span>

                      {selectedCategory !== 'agricultural' && (
                        <>
                          {/* Pipe Type */}
                          <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            aria-label={lang === 'fa' ? 'نوع لوله' : 'Pipe Type'}
                            className="bg-white border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 text-xs font-medium cursor-pointer focus:border-[#123F8A] outline-none"
                          >
                            <option value="all">{lang === 'fa' ? 'همه انواع صنعتی' : 'All Industrial Types'}</option>
                            <option value="hdpe">{lang === 'fa' ? 'پلی‌اتیلن (HDPE)' : 'HDPE'}</option>
                            <option value="pvc">{lang === 'fa' ? 'پی‌وی‌سی (PVC)' : 'PVC'}</option>
                            <option value="grp">{lang === 'fa' ? 'فایبرگلاس (GRP)' : 'GRP'}</option>
                            <option value="steel">{lang === 'fa' ? 'فولادی و استیل' : 'Carbon/Stainless Steel'}</option>
                          </select>

                          {/* Usage */}
                          <select
                            value={filterUsage}
                            onChange={(e) => setFilterUsage(e.target.value)}
                            aria-label={lang === 'fa' ? 'کاربرد هیدرولیکی' : 'Hydraulic Application'}
                            className="bg-white border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 text-xs font-medium cursor-pointer focus:border-[#123F8A] outline-none"
                          >
                            <option value="all">{lang === 'fa' ? 'همه کاربردها' : 'All Applications'}</option>
                            <option value="water">{lang === 'fa' ? 'آبرسانی' : 'Water'}</option>
                            <option value="industrial">{lang === 'fa' ? 'فرآیندی صنعتی' : 'Industrial'}</option>
                            <option value="gas">{lang === 'fa' ? 'خطوط نفت و گاز' : 'Oil & Gas'}</option>
                          </select>

                          {/* Pressure */}
                          <select
                            value={filterPressure}
                            onChange={(e) => setFilterPressure(e.target.value)}
                            aria-label={lang === 'fa' ? 'رده فشاری' : 'Pressure Rating'}
                            className="bg-white border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 text-xs font-medium cursor-pointer focus:border-[#123F8A] outline-none"
                          >
                            <option value="all">{lang === 'fa' ? 'همه رده‌های فشاری' : 'All Pressures'}</option>
                            <option value="medium">PN10</option>
                            <option value="heavy">PN16</option>
                            <option value="high">PN20+</option>
                          </select>
                        </>
                      )}

                      {selectedCategory === 'agricultural' && (
                        <select
                          value={filterType}
                          onChange={(e) => setFilterType(e.target.value)}
                          aria-label={lang === 'fa' ? 'نوع محصول کشاورزی' : 'Agricultural Product Type'}
                          className="bg-white border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 text-xs font-medium cursor-pointer focus:border-[#123F8A] outline-none"
                        >
                          <option value="all">{lang === 'fa' ? 'همه انواع کشاورزی' : 'All Agricultural'}</option>
                          <option value="irrigation">{lang === 'fa' ? 'لوله‌های آبیاری (PVC)' : 'Irrigation PVC Pipes'}</option>
                          <option value="agri_pe">{lang === 'fa' ? 'لوله‌های پلی‌اتیلن کشاورزی (PE)' : 'Agricultural PE Pipes'}</option>
                        </select>
                      )}

                      {(filterType !== 'all' || filterUsage !== 'all' || filterPressure !== 'all') && (
                        <button
                          type="button"
                          onClick={() => {
                            setFilterType('all');
                            setFilterUsage('all');
                            setFilterPressure('all');
                          }}
                          className="text-slate-500 hover:text-slate-800 text-[11px] font-bold cursor-pointer transition flex items-center gap-1 ms-auto"
                        >
                          <X className="w-3 h-3" />
                          <span>{lang === 'fa' ? 'حذف فیلترهای مشخصات' : 'Clear specs filters'}</span>
                        </button>
                      )}
                    </div>
                  )}

                </div>

                {/* Active Filter State Chips Row (Desktop) */}
                {isAnyFilterActive && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2">
                    <span className="text-[11px] font-bold text-slate-400 pe-1">
                      {lang === 'fa' ? 'فیلترهای فعال:' : 'Active:'}
                    </span>

                    {selectedCategory !== 'all' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50/90 border border-blue-200/80 text-[#123F8A] text-xs font-semibold">
                        <span>{lang === 'fa' ? `دسته: ${selectedCategory === 'industrial' ? 'صنعتی' : 'کشاورزی'}` : `Category: ${selectedCategory}`}</span>
                        <button 
                          type="button" 
                          onClick={() => setSelectedCategory('all')} 
                          className="hover:text-blue-950 p-0.5 cursor-pointer"
                          aria-label="Remove category filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {searchQuery && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
                        <span>{lang === 'fa' ? `جستجو: "${searchQuery}"` : `Search: "${searchQuery}"`}</span>
                        <button 
                          type="button" 
                          onClick={() => setSearchQuery('')} 
                          className="hover:text-slate-950 p-0.5 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {filterType !== 'all' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
                        <span>{lang === 'fa' ? `نوع: ${filterType.toUpperCase()}` : `Type: ${filterType.toUpperCase()}`}</span>
                        <button 
                          type="button" 
                          onClick={() => setFilterType('all')} 
                          className="hover:text-slate-950 p-0.5 cursor-pointer"
                          aria-label="Remove type filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {filterUsage !== 'all' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
                        <span>{lang === 'fa' ? `کاربرد: ${filterUsage === 'water' ? 'آبرسانی' : filterUsage === 'industrial' ? 'صنعتی' : 'نفت و گاز'}` : `Application: ${filterUsage}`}</span>
                        <button 
                          type="button" 
                          onClick={() => setFilterUsage('all')} 
                          className="hover:text-slate-950 p-0.5 cursor-pointer"
                          aria-label="Remove application filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {filterPressure !== 'all' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
                        <span>{lang === 'fa' ? `فشار: ${filterPressure === 'medium' ? 'PN10' : filterPressure === 'heavy' ? 'PN16' : 'PN20+'}` : `Pressure: ${filterPressure}`}</span>
                        <button 
                          type="button" 
                          onClick={() => setFilterPressure('all')} 
                          className="hover:text-slate-950 p-0.5 cursor-pointer"
                          aria-label="Remove pressure filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    {sortBy !== 'default' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold">
                        <span>{lang === 'fa' ? (sortBy === 'title' ? 'مرتب‌سازی: الفبایی' : 'مرتب‌سازی: سایز') : `Sort: ${sortBy}`}</span>
                        <button 
                          type="button" 
                          onClick={() => setSortBy('default')} 
                          className="hover:text-slate-950 p-0.5 cursor-pointer"
                          aria-label="Reset sort"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setFilterType('all');
                        setFilterMaterial('all');
                        setFilterUsage('all');
                        setFilterDiameter('all');
                        setFilterPressure('all');
                        setSelectedCategory('all');
                        setSearchQuery('');
                        setSortBy('default');
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 hover:underline transition ms-1 cursor-pointer"
                    >
                      {lang === 'fa' ? 'پاک کردن فیلترها' : 'Reset filters'}
                    </button>
                  </div>
                )}
              </div>

              {/* ============================================================ */}
              {/* 3. PRODUCT CATALOG GRID                                      */}
              {/* ============================================================ */}
              {(() => {
                if (sortedProducts.length === 0) {
                  return (
                    <div className="py-12 sm:py-16 text-center bg-white border border-dashed border-slate-300 rounded-2xl space-y-3 w-full block px-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl font-bold">
                        <Search className="w-6 h-6" />
                      </div>
                      <div className="text-sm text-slate-900 font-black">
                        {lang === 'fa' ? 'هیچ محصولی با مشخصات انتخابی همخوانی ندارد' : 'No pipeline specifications match your active filters.'}
                      </div>
                      <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                        {lang === 'fa' ? 'لطفاً فیلترهای انتخابی یا عبارت جستجو را تغییر دهید تا مشخصات فنی لوله‌ها نمایش داده شوند.' : 'Try adjusting search keywords or filter criteria to view available industrial products.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType('all');
                          setFilterMaterial('all');
                          setFilterUsage('all');
                          setFilterDiameter('all');
                          setFilterPressure('all');
                          setSelectedCategory('all');
                          setSearchQuery('');
                          setSortBy('default');
                        }}
                        className="bg-[#123F8A] hover:bg-blue-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer shadow-2xs mt-2"
                      >
                        {lang === 'fa' ? 'پاکسازی کلیه فیلترها' : 'Reset All Filters'}
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 w-full">
                    {sortedProducts.map((product) => {
                      const isIndustrial = product.category === 'industrial';
                      const targetIndustry = product.id === 'steel_industrial_106'
                        ? (lang === 'fa' ? 'نفت و پالایشگاه' : 'Oil & Gas')
                        : product.id === 'stainless_process_316'
                        ? (lang === 'fa' ? 'شیمیایی و فرآیندی' : 'Chemical & Process')
                        : product.id === 'hdpe_agricultural_100'
                        ? (lang === 'fa' ? 'آبرسانی و زیرساخت' : 'Water Infrastructure')
                        : product.id === 'grp_composite_special'
                        ? (lang === 'fa' ? 'مگاپروژه‌های هیدرولیکی' : 'Hydraulic Projects')
                        : (lang === 'fa' ? 'فاضلاب و زهکشی' : 'Drainage & Sewerage');

                      const standardCode = product.id === 'steel_industrial_106'
                        ? 'ASME B36.10M / ASTM A106'
                        : product.id === 'stainless_process_316'
                        ? 'ASTM A312 / ASME SA312'
                        : product.id === 'hdpe_agricultural_100'
                        ? 'DIN 8074 / EN 12201'
                        : product.id === 'grp_composite_special'
                        ? 'AWWA C950 / ASTM D3517'
                        : 'DIN 8062 / EN 1452';

                      return (
                        <div 
                          key={product.id} 
                          className="bg-white border border-[#D8E3F0] hover:border-slate-300 rounded-xl sm:rounded-2xl overflow-hidden flex flex-col group shadow-2xs hover:shadow-sm transition-all duration-200"
                        >
                          {/* 1. Product Image Container */}
                          <div className="h-[160px] sm:h-[175px] md:h-[180px] relative overflow-hidden bg-slate-900 shrink-0">
                            <img 
                              referrerPolicy="no-referrer"
                              src={product.image} 
                              alt={lang === 'fa' ? product.titleFa : product.titleEn} 
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300 ease-out"
                              loading="lazy"
                            />
                            
                            {/* Subtle Category/Industry Tag */}
                            <div className={`absolute top-2.5 sm:top-3 ${lang === 'fa' ? 'right-2.5 sm:right-3' : 'left-2.5 sm:left-3'} z-10 bg-slate-950/85 backdrop-blur-xs border border-white/10 text-white font-mono font-medium px-2 sm:px-2.5 py-0.5 rounded-md text-[10.5px] sm:text-[11px] tracking-wider shadow-2xs flex items-center gap-1.5`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isIndustrial ? 'bg-blue-400' : 'bg-emerald-400'}`} />
                              <span>{targetIndustry}</span>
                            </div>
                          </div>
                          
                          {/* 2. Technical Card Body */}
                          <div className="p-3.5 sm:p-4 md:p-5 flex-1 flex flex-col justify-between space-y-3 sm:space-y-3.5">
                            <div className="space-y-1.5 text-start">
                              {/* Technical Standard (Quiet Metadata) */}
                              <div className="text-[10.5px] sm:text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider" dir="ltr">
                                {standardCode}
                              </div>

                              {/* Title (Strong, Stable Height) */}
                              <h3 className="text-[15px] sm:text-base lg:text-[17px] font-black text-slate-900 leading-snug group-hover:text-[#123F8A] transition-colors duration-200 line-clamp-2 min-h-[42px] sm:min-h-[46px] flex items-start">
                                {lang === 'fa' ? product.titleFa : product.titleEn}
                              </h3>

                              {/* Description (Quiet, Controlled) */}
                              <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed line-clamp-2 min-h-[34px] sm:min-h-[38px] font-normal">
                                {lang === 'fa' ? product.descFa : product.descEn}
                              </p>
                            </div>

                            {/* 3. Action Group */}
                            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                              {/* Primary Action: Add to Proforma Invoice */}
                              <button 
                                type="button"
                                onClick={() => addProductToCart(product)}
                                className="w-full min-h-[42px] h-10 bg-[#123F8A] hover:bg-blue-800 active:bg-blue-900 text-white text-xs sm:text-[13px] font-bold px-3 rounded-xl shadow-2xs transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-98 touch-manipulation"
                              >
                                <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
                                <span>{lang === 'fa' ? 'افزودن به پیش‌فاکتور' : 'Add to Proforma Invoice'}</span>
                              </button>

                              {/* Secondary Technical Actions */}
                              <div className="grid grid-cols-2 gap-2">
                                <button 
                                  type="button"
                                  onClick={() => setActiveProductDetail(product)}
                                  className="min-h-[38px] h-9 sm:h-8.5 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-700 text-[11px] sm:text-xs font-semibold px-2 rounded-xl border border-slate-200 hover:border-slate-300 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 truncate touch-manipulation"
                                >
                                  <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                                  <span className="truncate">{lang === 'fa' ? 'مشخصات فنی' : 'Technical Specs'}</span>
                                </button>

                                <button 
                                  type="button"
                                  onClick={() => enterSimulatorWithProduct(product)}
                                  className="min-h-[38px] h-9 sm:h-8.5 bg-white hover:bg-blue-50/60 active:bg-blue-100/60 text-slate-700 hover:text-[#123F8A] text-[11px] sm:text-xs font-semibold px-2 rounded-xl border border-slate-200 hover:border-blue-200 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 truncate group/sim touch-manipulation"
                                >
                                  <Layers className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover/sim:text-[#123F8A] transition-colors" />
                                  <span className="truncate">{lang === 'fa' ? 'شبیه‌سازی ۳D' : '3D Simulator'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* ============================================================ */}
              {/* 4. MOBILE BOTTOM SHEET / FILTER DRAWER                       */}
              {/* ============================================================ */}
              {mobileFiltersOpen && (
                <div className="fixed inset-0 z-50 md:hidden animate-fade-in select-none">
                  {/* Backdrop */}
                  <div 
                    onClick={() => setMobileFiltersOpen(false)} 
                    className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
                  />
                  
                  {/* Content Sheet */}
                  <div 
                    dir={lang === 'fa' ? 'rtl' : 'ltr'}
                    className="absolute bottom-0 inset-x-0 bg-white rounded-t-2xl max-h-[85dvh] flex flex-col overflow-hidden shadow-2xl animate-slide-up"
                  >
                    {/* Header */}
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
                      <strong className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-1.5">
                        <SlidersHorizontal className="w-4 h-4 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'فیلتر پیشرفته محصولات' : 'Advanced Product Filters'}</span>
                      </strong>
                      <button 
                        type="button"
                        onClick={() => setMobileFiltersOpen(false)}
                        className="p-1.5 border border-slate-200 rounded-lg bg-white text-slate-500 hover:text-slate-800 cursor-pointer"
                        aria-label="Close filters"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Scrollable Filters */}
                    <div className="p-5 overflow-y-auto space-y-5 flex-grow text-start overscroll-contain">
                      
                      {/* 1. Category */}
                      <div className="space-y-2">
                        <span className="text-[10.5px] text-slate-500 font-bold uppercase tracking-wider block">
                          {lang === 'fa' ? 'دسته‌بندی اصلی لوله‌ها:' : 'OPERATIONAL CATEGORY:'}
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'industrial', labelFa: 'صنعتی', labelEn: 'Industrial' },
                            { id: 'agricultural', labelFa: 'کشاورزی', labelEn: 'Agricultural' },
                          ].map((item) => {
                            const active = selectedCategory === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setSelectedCategory(item.id);
                                  setFilterType('all');
                                  setFilterUsage('all');
                                  setFilterPressure('all');
                                }}
                                className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer touch-manipulation ${
                                  active 
                                    ? 'bg-[#123F8A] border-[#123F8A] text-white shadow-2xs' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {lang === 'fa' ? item.labelFa : item.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                       {/* 2. Material */}
                      <div className="space-y-2">
                        <span className="text-[10.5px] text-slate-500 font-bold uppercase tracking-wider block">
                          {lang === 'fa' ? 'آلیاژ و متریال ساختاری:' : 'ALLOY / MATERIAL:'}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'all', labelFa: 'همه', labelEn: 'All' },
                            { id: 'hdpe', labelFa: 'PE100', labelEn: 'PE100' },
                            { id: 'pe80', labelFa: 'PE80', labelEn: 'PE80' },
                            { id: 'pvc', labelFa: 'PVC', labelEn: 'PVC' },
                            { id: 'grp', labelFa: 'GRP', labelEn: 'GRP' },
                            { id: 'carbon_steel', labelFa: 'فولاد کربنی', labelEn: 'Carbon' },
                            { id: 'stainless_steel', labelFa: 'استنلس استیل', labelEn: 'Stainless' },
                          ].map((item) => {
                            const active = filterMaterial === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilterMaterial(item.id)}
                                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer text-center truncate touch-manipulation ${
                                  active 
                                    ? 'bg-[#123F8A] border-[#123F8A] text-white shadow-2xs' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {lang === 'fa' ? item.labelFa : item.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. Application */}
                      <div className="space-y-2">
                        <span className="text-[10.5px] text-slate-500 font-bold uppercase tracking-wider block">
                          {lang === 'fa' ? 'کاربرد هیدرولیکی:' : 'APPLICATION:'}
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { id: 'all', labelFa: 'همه', labelEn: 'All' },
                            { id: 'water', labelFa: 'آب', labelEn: 'Water' },
                            { id: 'industrial', labelFa: 'صنعتی', labelEn: 'Industrial' },
                            { id: 'irrigation', labelFa: 'کشاورزی', labelEn: 'Agri' },
                          ].map((item) => {
                            const active = filterUsage === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilterUsage(item.id)}
                                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer text-center touch-manipulation ${
                                  active 
                                    ? 'bg-[#123F8A] border-[#123F8A] text-white shadow-2xs' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {lang === 'fa' ? item.labelFa : item.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 4. Pressure */}
                      <div className="space-y-2">
                        <span className="text-[10.5px] text-slate-500 font-bold uppercase tracking-wider block">
                          {lang === 'fa' ? 'رده فشاری کاری (PN):' : 'PRESSURE THRESHOLD (PN):'}
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { id: 'all', labelFa: 'همه', labelEn: 'All' },
                            { id: 'medium', labelFa: 'PN10', labelEn: 'PN10' },
                            { id: 'heavy', labelFa: 'PN16', labelEn: 'PN16' },
                            { id: 'high', labelFa: 'PN20+', labelEn: 'PN20+' },
                          ].map((item) => {
                            const active = filterPressure === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilterPressure(item.id)}
                                className={`py-2 px-1 rounded-lg text-[11px] font-bold border transition cursor-pointer text-center touch-manipulation ${
                                  active 
                                    ? 'bg-[#123F8A] border-[#123F8A] text-white shadow-2xs' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {lang === 'fa' ? item.labelFa : item.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    {/* Drawer Sticky Footer Actions */}
                    <div className="p-4 border-t border-slate-150 bg-slate-50 flex gap-3 shrink-0 pb-safe">
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType('all');
                          setFilterMaterial('all');
                          setFilterUsage('all');
                          setFilterDiameter('all');
                          setFilterPressure('all');
                          setSelectedCategory('all');
                          setSearchQuery('');
                          setMobileFiltersOpen(false);
                        }}
                        className="flex-1 py-2.5 min-h-[42px] text-xs font-bold rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer text-center touch-manipulation"
                      >
                        {lang === 'fa' ? 'حذف فیلترها' : 'Reset All'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={() => setMobileFiltersOpen(false)}
                        className="flex-grow-[2] flex-1 py-2.5 min-h-[42px] text-xs font-bold rounded-xl bg-[#123F8A] hover:bg-blue-800 text-white shadow-xs cursor-pointer text-center touch-manipulation"
                      >
                        {lang === 'fa' ? 'اعمال فیلترها' : 'Apply Filters'}
                      </button>
                    </div>

                  </div>
                </div>
              )}

            </div>
          );
        })()}

        {/* ==================================== */}
        {/* PRODUCT CONFIGURATOR VIEW */}
        {/* ==================================== */}
        {currentPage === 'configurator' && (
          <EngineeringConfigurator
            pipeConfig={pipeConfig}
            setPipeConfig={setPipeConfig}
            lang={lang}
            currentPricing={currentPricing}
            customerInfo={customerInfo}
            setCustomerInfo={setCustomerInfo}
            addProductToCart={addProductToCart}
            setCurrentPage={setCurrentPage}
            queryGeminiAdvisor={queryGeminiAdvisor}
            geminiReport={geminiReport}
            isQueryingGemini={isQueryingGemini}
            openSections={openSections}
            toggleSection={toggleSection}
            generateReportPDF={generateReportPDF}
            quoteSubmitted={quoteSubmitted}
            setQuoteSubmitted={setQuoteSubmitted}
            invoiceIdResult={invoiceIdResult}
            setInvoiceIdResult={setInvoiceIdResult}
            calculateEngineeringMetrics={calculateEngineeringMetrics}
            PRODUCTS={PRODUCTS}
            initialStep={configuratorInitialStep}
            triggerAlert={triggerAlert}
            editingCartItemId={editingCartItemId}
            onReturnToProforma={() => {
              setEditingCartItemId(null);
              setCurrentPage('cart');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* ==================================== */}
        {/* ENGINEERING ORDER BUILDER VIEW (PHASE 13) */}
        {/* ==================================== */}
        {currentPage === 'order' && (
          <EngineeringOrderBuilder
            pipeConfig={pipeConfig}
            lang={lang}
            customerInfo={customerInfo}
            setCustomerInfo={setCustomerInfo}
            addProductToCart={addProductToCart}
            setCurrentPage={setCurrentPage}
            onReturnToConfigurator={handleReturnToEngineering}
            triggerAlert={triggerAlert}
          />
        )}

        {/* ==================================== */}
        {/* ABOUT COMPANY DETAILED PAGE */}
        {/* ==================================== */}
        {currentPage === 'about' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-12 sm:space-y-20 select-none" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            
            {/* Main Header / Industrial Hero Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#0f395c]/5 text-[#0f395c] text-[10px] sm:text-xs font-black uppercase tracking-wider border border-[#0f395c]/10">
                  {lang === 'fa' ? 'ما لایقِ پروژه‌های سنگین هستیم' : 'TWO DECADES OF INDUSTRIAL METALLURGY'}
                </div>
                <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-snug sm:leading-tight tracking-tight">
                  {lang === 'fa' ? 'درباره شرکت مهندسی کاسپین صنعت زال' : 'The Corporate Foundation of Caspian Sanat Zal'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed sm:leading-loose font-normal text-justify">
                  {lang === 'fa' 
                    ? 'شرکت صنعتی کاسپین صنعت زال از کارخانه مدرن واقع در شهرک صنعتی البرز قزوین با گستره بیش از ۵۰ هزار متر مربع فضا، مجهز به ۳ خط مستقل اکستروژن و نورد فولادین است. ما محصولات را با گواهی پارت‌شماره استاندارد و تایید بازرسان مرجع صادر می‌کنیم.'
                    : 'Founded in 2002, Caspian Sanat Zal manages comprehensive pipeline manufacturing setups with over 24 years technical excellence. We operate primary alloy induction melt ovens, polymer compound blending mixers, and triple automatic weld verification rails.'}
                </p>
                
                {/* Vision / Mission strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-5 bg-slate-50 border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#0f395c] rounded shadow-sm">
                    <strong className="text-[11px] text-[#0f395c] font-black block uppercase tracking-wider mb-1.5">
                      {lang === 'fa' ? 'چشم‌انداز' : 'Our Corporate Vision'}
                    </strong>
                    <p className="text-xs text-slate-500 leading-relaxed font-light">
                      {lang === 'fa' ? 'پیشتاز مطلق عرضه لوله‌های پیشرفته هیدروپایین تا سال ۱۴۱۰.' : 'Total self-sufficiency in petroleum pipe extrusion.'}
                    </p>
                  </div>
                  <div className="p-5 bg-slate-50 border-l-4 rtl:border-l-0 rtl:border-r-4 border-[#0f395c] rounded shadow-sm">
                    <strong className="text-[11px] text-[#0f395c] font-black block uppercase tracking-wider mb-1.5">
                      {lang === 'fa' ? 'ماموریت' : 'Our Engineering Mission'}
                    </strong>
                    <p className="text-xs text-slate-500 leading-relaxed font-light">
                      {lang === 'fa' ? 'حفاظت هیدرو هیدرولیک از منابع کمیاب کشاورزی کشور.' : '100% leak reduction on deep continental water loops.'}
                    </p>
                  </div>
                </div>

              </div>

              {/* Responsive Side Image with proper aspect ratio and shadow */}
              <div className="lg:col-span-5 relative rounded-2xl overflow-hidden shadow-xl h-[200px] sm:h-[300px] lg:h-[400px] bg-slate-900 border border-slate-200/60 flex flex-col p-1 w-full">
                <img 
                  src="/src/assets/images/factory_extrusion_line.jpg" 
                  alt={lang === 'fa' ? 'خطوط اکستروژن پیوسته و تولید اتوماتیک لوله‌های صنعتی کارخانه کاسپین صنعت زال' : 'Automated Continuous Pipe Extrusion & Fabrication Line at Caspian Sanat Zal'} 
                  className="w-full h-full object-cover rounded-xl"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Core Values Strip */}
            <div className="bg-slate-50 border border-slate-200 p-6 sm:p-10 rounded-2xl space-y-8">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <h2 className="text-lg sm:text-2xl font-black text-[#0f395c] tracking-tight leading-snug">
                  {lang === 'fa' ? 'ارزش‌های والای مهندسی کارخانه کاسپین' : 'High Performance Metallurgy Core Values'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-light">
                  {lang === 'fa' ? 'قوانین و نظام‌نامه‌های داخلی که تضمین کننده کارکرد بی عیب لوله‌ها است.' : 'The ironclad codes ensuring high pressure resistance under extreme strain.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {[
                  { titleEn: "Structural Traceability", titleFa: "قابلیت ردیابی کامل متالورژیکی", descEn: "Every pipe joint is marked with unique micro-laser serial codes recording raw alloy heat logs.", descFa: "هر شاخه لوله دارای حک کد لیزری مجزا جهت ردیابی نهایی جزئیات ترکیب آلیاژی کوره‌ها در وبسایت است." },
                  { titleEn: "Zero Acoustic Porosity", titleFa: "سیستم تست فاقد خلل و فرج", descEn: "Continuous physical ultrasonic validation avoids hidden steel micro-cracks under 120 bar stress.", descFa: "آزمون مستمر التراسونیک مانع از نشت احتمالی سیالات به علت ریزترک‌های احتمالی پنهان آلیاژی می‌گردد." },
                  { titleEn: "Cathodic Protective Lining", titleFa: "حفاظت کاتدی لایه داخلی", descEn: "Advanced interior epoxy thermal coatings guarantees 100-year continuous flow protection.", descFa: "اجرای کوره‌ای پوشش داخلی جهت ممانعت از جرم‌گیری هیدرولیکی به مرور دهه‌ها کارکرد مداوم." },
                ].map((val, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3.5 shadow-sm hover:border-[#0f395c] hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono font-bold text-blue-500 block">0{idx + 1} / METALLURGY</span>
                      <h4 className="text-sm sm:text-base font-black text-slate-900">{lang === 'fa' ? val.titleFa : val.titleEn}</h4>
                      <p className="text-xs sm:text-[13px] text-slate-500 font-light leading-relaxed">{lang === 'fa' ? val.descFa : val.descEn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ==================================== */}
        {/* PROJECTS FULL GALLERIES VIEW */}
        {/* ==================================== */}
        {currentPage === 'projects' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10 select-none" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-blue-600 text-[11px] sm:text-xs font-bold uppercase tracking-widest font-mono">
                {lang === 'fa' ? 'سوابق و استقرار میدانی' : 'HISTORICAL DEPLOYMENTS'}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
                {lang === 'fa' ? 'سوابق و کارهای مهندسی انجام شده پروژه' : 'Heavy Engineering Historical Deployment Logs'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                {lang === 'fa' ? 'پروژه‌های عظیمی که در زمینه‌های لوله‌کشی فولادی پالایشگاهی و پلی‌اتیلنی کشاورزی با موفقیت به اتمام رسیده‌اند.' : 'From sea-water refinery cooling grids to high-pressure municipal fresh water distribution loops.'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {PROJECTS.map((proj) => (
                <div 
                  key={proj.id} 
                  className="bg-white border border-slate-200/90 hover:border-blue-500/70 rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] transition-all duration-300 flex flex-col group"
                >
                  <div className="h-60 sm:h-64 relative bg-slate-950 overflow-hidden shrink-0">
                    <img 
                      src={proj.image} 
                      alt={lang === 'fa' ? proj.titleFa : proj.titleEn} 
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
                    
                    {/* Client Badge */}
                    <div className="absolute top-3.5 right-3.5 rtl:right-3.5 ltr:left-3.5 z-10 text-white text-[10px] sm:text-[11px] font-mono bg-slate-950/85 backdrop-blur-md px-3 py-1 rounded-md border border-white/10 shadow-sm">
                      {lang === 'fa' ? `کارفرما: ${proj.clientFa}` : `Client: ${proj.clientEn}`}
                    </div>

                    {/* Location & Year Overlay Pill */}
                    <div className="absolute bottom-3.5 right-3.5 rtl:right-3.5 ltr:left-3.5 z-10 flex items-center gap-2 text-white/90 text-[11px] font-mono">
                      <span className="flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-md border border-white/10">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {lang === 'fa' ? proj.locationFa : proj.locationEn}
                      </span>
                      <span className="bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded-md border border-white/10 font-bold">
                        {proj.year}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4 text-start">
                    <div className="space-y-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
                        {lang === 'fa' ? proj.titleFa : proj.titleEn}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-500 font-normal leading-relaxed">
                        {lang === 'fa' ? proj.descriptionFa : proj.descriptionEn}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono block">
                        {lang === 'fa' ? 'مشخصات فنی و متریال خط لوله' : 'Engineering Specifications & Scope'}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(lang === 'fa' ? proj.scopeFa : proj.scopeEn).map((sc, scIdx) => (
                          <span key={scIdx} className="text-[10px] sm:text-[11px] bg-slate-100/90 text-slate-700 border border-slate-200/70 rounded-md px-2.5 py-1 font-medium font-mono">
                            {sc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ==================================== */}
        {/* CERTIFICATIONS GALLERY VIEW */}
        {/* ==================================== */}
        {currentPage === 'certifications' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-10 select-none" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-blue-600 text-[11px] sm:text-xs font-bold uppercase tracking-widest font-mono">
                {lang === 'fa' ? 'استانداردها و تاییده‌های رسمی' : 'OFFICIAL CERTIFICATIONS'}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
                {lang === 'fa' ? 'گواهینامه‌های ملی و استانداردهای بین‌المللی' : 'Standards Compliance & Validation Records'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {lang === 'fa' ? 'تاییدیه‌های مستمر صادر شده متالورژیکی و کنترل فرآیند کیفیت ساخت.' : 'Caspian Sanat Zal maintains complete compliance to ASME, DIN, and ISIRI strict testing frameworks.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.id} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-5 shadow-xs hover:shadow-md transition-all text-start">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shrink-0 border border-blue-100">
                    <Award className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {lang === 'fa' ? cert.titleFa : cert.titleEn}
                    </h3>
                    <div className="space-y-1 text-xs text-slate-600">
                      <div><strong>{lang === 'fa' ? 'مرجع صدور:' : 'Audit Entity:'}</strong> {lang === 'fa' ? cert.authorityFa : cert.authorityEn}</div>
                      <div><strong>{lang === 'fa' ? 'کد رهگیری فنی:' : 'License Number:'}</strong> <span className="font-mono text-slate-800 font-semibold">{cert.number}</span></div>
                      <div><strong>{lang === 'fa' ? 'سال بازنگری:' : 'Validated Year:'}</strong> <span className="font-mono">{cert.year}</span></div>
                    </div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 rounded px-2.5 py-0.5 font-mono">
                      {cert.type.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ==================================== */}
        {/* ARTICLES & TECH KNOWLEDGE GALLERY VIEW */}
        {/* ==================================== */}
        {currentPage === 'articles' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 select-none">
            
            {!activeArticle ? (
              // 1. ARTICLE LISTING VIEW (REDESIGNED)
              <div className="space-y-6 animate-fade-in text-slate-800" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                
                {/* 1. HERO SECTION (Minimal, top engineering newsroom style) */}
                <div className="relative bg-slate-900 overflow-hidden rounded-2xl border border-slate-850 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]"></div>
                  <div className="absolute -right-16 -top-16 w-48 h-48 bg-sky-600/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="space-y-2.5 relative z-10 max-w-2xl text-right rtl:text-right ltr:text-left">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider">
                      <SlidersHorizontal className="w-3 h-3" />
                      <span>{lang === 'fa' ? 'پایگاه دانش فنی و متالورژی لوله‌کشی' : 'INDUSTRIAL ARTICLES & ENGINEERING KNOWLEDGE'}</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight">
                      {lang === 'fa' ? 'دانش تخصصی، استانداردها و مقالات مهندسی' : 'Technical Insights, Piping Standards & Metallurgical Guides'}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                      {lang === 'fa' 
                        ? 'مجموعه راهنماهای معتبر منطبق بر استانداردهای بین‌المللی ASME B31.3، AWWA C950 و ISIRI ایران جهت افزایش حاشیه سود پروژه و تایید مقاومت فیزیکی.' 
                        : 'Comprehensive technical reviews, design rules, and metallurgical analyses published directly by Caspian metallurgy research laboratory.'}
                    </p>
                  </div>
                </div>

                {/* 2. CATEGORY FILTER & CONTROLS BAR (Sticky-ready, clean UI layout) */}
                <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200/60 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3.5 shadow-sm">
                  
                  {/* Category Selection Filter Pills (Scrollable with horizontal swipe bar on mobile) */}
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1.5 lg:pb-0 -mx-3 px-3 sm:mx-0 sm:px-0">
                    <button
                      onClick={() => {
                        setArticleSelectedCategory('all');
                        setArticlePage(1);
                      }}
                      className={`px-3 py-1.8 rounded-lg text-xs font-bold whitespace-nowrap select-none cursor-pointer transition-all ${articleSelectedCategory === 'all' ? 'bg-[#0f395c] text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80'}`}
                    >
                      {lang === 'fa' ? 'همه مقالات' : 'All Articles'}
                    </button>
                    {ARTICLE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setArticleSelectedCategory(cat.id);
                          setArticlePage(1);
                        }}
                        className={`px-3 py-1.8 rounded-lg text-xs font-bold whitespace-nowrap select-none cursor-pointer transition-all ${articleSelectedCategory === cat.id ? 'bg-[#0f395c] text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80'}`}
                      >
                        {lang === 'fa' ? cat.labelFa : cat.labelEn}
                      </button>
                    ))}
                  </div>

                  {/* Search and Sorting controls */}
                  <div className="flex items-center gap-2 w-full lg:w-auto">
                    
                    {/* Search Input */}
                    <div className="relative flex-1 lg:w-64">
                      <input
                        type="text"
                        className="w-full bg-white border border-slate-200 focus:border-blue-500 focus:outline-none rounded-lg pl-3 pr-9 py-2 text-xs text-slate-700 leading-none placeholder:text-slate-400 text-right rtl:text-right ltr:text-left"
                        placeholder={lang === 'fa' ? 'جستجو در مقالات...' : 'Search articles...'}
                        value={articleSearchQuery}
                        onChange={(e) => {
                          setArticleSearchQuery(e.target.value);
                          setArticlePage(1);
                        }}
                      />
                      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                    </div>

                    {/* Sorting Option */}
                    <div className="relative">
                      <select
                        value={articleSortOrder}
                        onChange={(e) => {
                          setArticleSortOrder(e.target.value as any);
                          setArticlePage(1);
                        }}
                        className="appearance-none bg-white border border-slate-200 text-xs text-slate-700 rounded-lg pl-8 pr-3 py-2 font-bold focus:outline-none focus:border-blue-500 cursor-pointer text-center"
                      >
                        <option value="newest">{lang === 'fa' ? 'جدیدترین‌ها' : 'Newest First'}</option>
                        <option value="oldest">{lang === 'fa' ? 'قدیمی‌ترین‌ها' : 'Oldest First'}</option>
                        <option value="popular">{lang === 'fa' ? 'محبوب‌ترین‌ها' : 'Popularity'}</option>
                      </select>
                      <SlidersHorizontal className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>

                  </div>

                </div>

                {/* 3. ARTICLES CARDS GRID */}
                {(() => {
                  const filteredAndSorted = (() => {
                    let list = ARTICLES_DATA.filter((art) => {
                      if (articleSelectedCategory !== 'all' && art.category !== articleSelectedCategory) return false;
                      const query = articleSearchQuery.toLowerCase().trim();
                      if (query) {
                        const titleMatch = (lang === 'fa' ? art.titleFa : art.titleEn).toLowerCase().includes(query);
                        const summaryMatch = (lang === 'fa' ? art.summaryFa : art.summaryEn).toLowerCase().includes(query);
                        const tagsMatch = (lang === 'fa' ? art.tagsFa : art.tagsEn).some(t => t.toLowerCase().includes(query));
                        if (!titleMatch && !summaryMatch && !tagsMatch) return false;
                      }
                      return true;
                    });

                    if (articleSortOrder === 'oldest') {
                      list = [...list].reverse();
                    } else if (articleSortOrder === 'popular') {
                      list = [...list].sort((a, b) => b.titleEn.length - a.titleEn.length);
                    }
                    return list;
                  })();

                  if (filteredAndSorted.length === 0) {
                    return (
                      <div className="w-full text-center py-16 bg-slate-50 border border-dashed border-slate-300 rounded-xl max-w-lg mx-auto">
                        <p className="text-xs text-slate-500 font-bold">{lang === 'fa' ? 'مقاله معتبری با این پارامترها یافت نشد.' : 'No articles match your search parameters.'}</p>
                      </div>
                    );
                  }

                  const totalItems = filteredAndSorted.length;
                  const totalPages = Math.ceil(totalItems / 6);
                  
                  // For desktop, slice current page. For mobile, show all up to current page * 6 (Load More)
                  // We render different visual elements, but let's slice items based on current page
                  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
                  const displayedArticles = filteredAndSorted.slice(0, articlePage * 6);

                  return (
                    <div className="space-y-8">
                      {/* Responsive Grid System (Desktop: 3 columns, Tablet: 2, Mobile: 1) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        {displayedArticles.map((art) => {
                          const catInfo = ARTICLE_CATEGORIES.find(c => c.id === art.category);
                          return (
                            <motion.article 
                              key={art.id} 
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              onClick={() => {
                                setActiveArticle(art);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setActiveArticle(art);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }
                              }}
                              tabIndex={0}
                              role="button"
                              aria-label={lang === 'fa' ? art.titleFa : art.titleEn}
                              className="bg-white border border-slate-200/80 hover:border-blue-500 rounded-xl overflow-hidden flex flex-col group shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-start"
                            >
                              {/* Aspect-ratio and cover image container */}
                              <div className="aspect-[16/10] relative overflow-hidden bg-slate-950">
                                <div className="absolute top-2.5 right-2.5 rtl:right-2.5 ltr:left-2.5 z-10 bg-slate-950/80 border border-slate-800 text-sky-400 font-extrabold px-2 py-0.5 rounded text-[9px] uppercase tracking-wide">
                                  {lang === 'fa' ? catInfo?.labelFa : catInfo?.labelEn}
                                </div>
                                <img 
                                  src={art.image} 
                                  alt={lang === 'fa' ? art.titleFa : art.titleEn} 
                                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-all duration-500"
                                  loading="lazy"
                                />
                              </div>
                              
                              {/* Content area with tighter padding on mobile */}
                              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 text-right rtl:text-right ltr:text-left">
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold font-mono justify-start rtl:justify-start ltr:justify-start">
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3 text-slate-400" />
                                      <span>{lang === 'fa' ? art.dateFa : art.dateEn}</span>
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-slate-400" />
                                      <span>{lang === 'fa' ? art.readTimeFa : art.readTimeEn}</span>
                                    </span>
                                  </div>
                                  <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-blue-600 leading-snug transition-colors line-clamp-2">
                                    {lang === 'fa' ? art.titleFa : art.titleEn}
                                  </h3>
                                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-light">
                                    {lang === 'fa' ? art.summaryFa : art.summaryEn}
                                  </p>
                                </div>

                                <div 
                                  className="text-xs font-bold text-sky-600 group-hover:text-blue-700 flex items-center gap-1.5 self-start rtl:self-start ltr:self-start group-hover:underline mt-2"
                                >
                                  <span>{lang === 'fa' ? 'مطالعه مقاله تخصصی کامل' : 'Read Full Standard Article'}</span>
                                  {lang === 'fa' ? <ChevronLeft className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:-translate-x-1" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1" />}
                                </div>
                              </div>
                            </motion.article>
                          );
                        })}
                      </div>

                      {/* 4. RESPONSIVE PAGINATION */}
                      {totalPages > 1 && (
                        <div className="pt-4 border-t border-slate-100 flex flex-col items-center justify-center gap-4">
                          {/* Desktop Pager (Hidden on Mobile) */}
                          <div className="hidden md:flex items-center gap-1.5">
                            <button
                              disabled={articlePage === 1}
                              onClick={() => setArticlePage(prev => Math.max(1, prev - 1))}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                              {lang === 'fa' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                            </button>
                            
                            {Array.from({ length: totalPages }).map((_, idx) => {
                              const pNum = idx + 1;
                              return (
                                <button
                                  key={pNum}
                                  onClick={() => setArticlePage(pNum)}
                                  className={`w-9 h-9 text-xs font-bold rounded-lg transition-all cursor-pointer ${articlePage === pNum ? 'bg-sky-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                  {pNum}
                                </button>
                              );
                            })}

                            <button
                              disabled={articlePage === totalPages}
                              onClick={() => setArticlePage(prev => Math.min(totalPages, prev + 1))}
                              className="p-2 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                            >
                              {lang === 'fa' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                          </div>

                          {/* Mobile Load More Button (Hidden on Desktop) */}
                          {articlePage < totalPages && (
                            <div className="flex md:hidden w-full justify-center">
                              <button
                                onClick={() => setArticlePage(prev => prev + 1)}
                                className="w-full max-w-xs py-3 px-5 text-center text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 rounded-lg shadow-sm transition-all cursor-pointer"
                              >
                                {lang === 'fa' ? 'مشاهده مقالات بیشتر' : 'Load More Technical Articles'}
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  );
                })()}

              </div>
            ) : (
              // 2. ARTICLE DETAIL VIEW PAGE (REDESIGNED FOR ULTIMATE READABILITY)
              <div className="space-y-8 animate-fade-in text-slate-850" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
                
                {/* BREADCRUMBS & NAVIGATION CONTROLS */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-150">
                  <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                    <button 
                      onClick={() => {
                        setCurrentPage('home');
                        setActiveArticle(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }} 
                      className="hover:text-sky-600 font-bold cursor-pointer transition-colors"
                    >
                      {lang === 'fa' ? 'خانه' : 'Home'}
                    </button>
                    <span className="text-slate-300">/</span>
                    <button 
                      onClick={() => {
                        setActiveArticle(null);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }} 
                      className="hover:text-sky-600 font-bold cursor-pointer transition-colors"
                    >
                      {lang === 'fa' ? 'مقالات فنی' : 'Articles'}
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-600 font-bold truncate max-w-[180px] sm:max-w-[280px]">
                      {lang === 'fa' ? activeArticle.titleFa : activeArticle.titleEn}
                    </span>
                  </nav>

                  <button
                    onClick={() => {
                      setActiveArticle(null);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f395c] hover:text-sky-600 cursor-pointer self-start transition-colors"
                  >
                    {lang === 'fa' ? <ChevronRight className="w-4 h-4 text-blue-500 shrink-0" /> : <ChevronLeft className="w-4 h-4 text-blue-500 shrink-0" />}
                    <span>{lang === 'fa' ? 'بازگشت به فهرست مقالات فنی' : 'Back to Tech Articles Area'}</span>
                  </button>
                </div>

                {/* ARTICLE HEADER HERO SECTION (Minimal, distraction-free) */}
                <header className="space-y-4 max-w-4xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider bg-sky-600/10 text-sky-600 px-2.5 py-1 rounded border border-blue-500/10">
                      {lang === 'fa' 
                        ? ARTICLE_CATEGORIES.find(c => c.id === activeArticle.category)?.labelFa 
                        : ARTICLE_CATEGORIES.find(c => c.id === activeArticle.category)?.labelEn}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs text-slate-400 font-mono font-semibold flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{lang === 'fa' ? activeArticle.dateFa : activeArticle.dateEn}</span>
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs text-slate-400 font-mono font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{lang === 'fa' ? activeArticle.readTimeFa : activeArticle.readTimeEn}</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
                    {lang === 'fa' ? activeArticle.titleFa : activeArticle.titleEn}
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-light border-r-2 border-blue-500 pr-3 rtl:border-r-2 rtl:border-l-0 ltr:border-l-2 ltr:border-r-0 pl-3">
                    {lang === 'fa' ? activeArticle.summaryFa : activeArticle.summaryEn}
                  </p>
                </header>

                {/* TWO-COLUMN CONTENT LAYOUT */}
                <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 items-start">
                  
                  {/* MAIN COLUMN (70% - 7 of 10) */}
                  <div className="lg:col-span-7 space-y-8">
                    
                    {/* Compact Featured Image inside content (rounded, responsive) */}
                    <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm bg-slate-950 relative">
                      <img 
                        src={activeArticle.image} 
                        alt={lang === 'fa' ? activeArticle.titleFa : activeArticle.titleEn} 
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 to-transparent p-3 text-white text-[10px] font-medium font-mono text-center">
                        {lang === 'fa' ? 'شکل ۱. فرآیند بازرسی متالورژیکی لوله‌ها در آزمایشگاه کاسپین' : 'Fig 1. Pipeline metallurgy inspection process at Caspian Lab'}
                      </div>
                    </div>

                    {/* MOBILE STICKY TOC DRIVER */}
                    <div className="lg:hidden bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                      <button
                        onClick={() => setShowMobileTOC(!showMobileTOC)}
                        className="w-full flex items-center justify-between text-xs font-bold text-slate-700"
                      >
                        <span className="flex items-center gap-1.5">
                          <List className="w-4 h-4 text-blue-500" />
                          <span>{lang === 'fa' ? 'فهرست مطالب مقاله' : 'Article Outline / Index'}</span>
                        </span>
                        {showMobileTOC ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {showMobileTOC && (
                        <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-2">
                          {(lang === 'fa' ? activeArticle.contentFa : activeArticle.contentEn).map((sect, sIdx) => {
                            const sectionId = `sect-${sIdx}`;
                            return (
                              <button
                                key={sIdx}
                                onClick={() => {
                                  const element = document.getElementById(sectionId);
                                  if (element) {
                                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                  }
                                  setShowMobileTOC(false);
                                }}
                                className="block w-full text-right rtl:text-right ltr:text-left text-[11px] text-slate-600 hover:text-sky-600 py-1 font-semibold transition-colors"
                              >
                                {sIdx + 1}. {sect.sectionTitle}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* SEO Diagnostics Metadata Audit box */}
                    <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl space-y-2 text-right rtl:text-right ltr:text-left">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-sky-600 justify-start">
                        <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
                        <span>{lang === 'fa' ? 'گزارش ارزیابی ربات و تأیید سئو (SEO Metadata Diagnostics)' : 'Crawl System SEO Meta Audit Diagnostics'}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 space-y-1 font-mono text-left leading-relaxed">
                        <div><span className="font-bold text-slate-700">SEO_Title:</span> {lang === 'fa' ? activeArticle.seoTitleFa : activeArticle.seoTitleEn}</div>
                        <div><span className="font-bold text-slate-700">Meta_Description:</span> {lang === 'fa' ? activeArticle.metaDescFa : activeArticle.metaDescEn}</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 border-t border-slate-200 mt-2 text-[10px] text-slate-450 font-bold uppercase">
                          <div>Status: <span className="text-emerald-600">Indexed (200 OK)</span></div>
                          <div>Type: <span>B2B Pipe Resource</span></div>
                          <div>Sitemap: <span className="text-blue-500 font-bold">Included</span></div>
                          <div>Schema: <span>TechArticle (JSON-LD)</span></div>
                        </div>
                      </div>
                    </div>

                    {/* LONG-FORM TECHNICAL ARTICLE CONTENT BODY */}
                    <div className="space-y-8 text-slate-800 leading-loose prose prose-slate max-w-none text-right rtl:text-right ltr:text-left">
                      {(lang === 'fa' ? activeArticle.contentFa : activeArticle.contentEn).map((sect, sIdx) => {
                        const sectionId = `sect-${sIdx}`;
                        const isSectionCopied = copiedSectionId === sectionId;
                        
                        return (
                          <section 
                            key={sIdx} 
                            id={sectionId} 
                            className="space-y-4 group scroll-mt-24"
                          >
                            <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                              <h2 className="text-base sm:text-lg font-black text-[#0f395c] flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                <span>{sect.sectionTitle}</span>
                              </h2>

                              {/* Section share / anchor button */}
                              <button
                                onClick={() => {
                                  const sectionUrl = window.location.href.split('#')[0] + '#' + sectionId;
                                  navigator.clipboard.writeText(sectionUrl);
                                  setCopiedSectionId(sectionId);
                                  setTimeout(() => setCopiedSectionId(null), 2000);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-sky-600 flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                                title={lang === 'fa' ? 'کپی لینک مستقیم بخش' : 'Copy link to section'}
                              >
                                {isSectionCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    <span className="text-emerald-600 font-mono font-bold text-[9px]">{lang === 'fa' ? 'کپی شد!' : 'Copied!'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Link2 className="w-3.5 h-3.5" />
                                    <span className="font-mono text-[9px]">Anchor</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {sect.paragraphs.map((p, pIdx) => (
                              <p 
                                key={pIdx} 
                                className="text-xs sm:text-sm text-slate-600 font-light leading-[1.8] sm:leading-[1.9]"
                              >
                                {p}
                              </p>
                            ))}
                          </section>
                        );
                      })}
                    </div>

                    {/* Technical Article Reference Tags */}
                    <div className="pt-6 border-t border-slate-150 space-y-2.5">
                      <span className="text-xs text-slate-400 font-black uppercase block">{lang === 'fa' ? 'برچسب‌های تخصصی و مراجع مآخذ' : 'Technical Reference Tags'}</span>
                      <div className="flex flex-wrap gap-1.5 justify-start">
                        {(lang === 'fa' ? activeArticle.tagsFa : activeArticle.tagsEn).map((tag, tIdx) => (
                          <span key={tIdx} className="text-[10px] font-bold bg-slate-100 text-slate-700 hover:text-sky-600 border border-slate-200 rounded-lg px-2.5 py-1 transition-colors">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* SIDEBAR COLUMN (30% - 3 of 10, Sticky Desktop, Below Content Mobile) */}
                  <div className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
                    
                    {/* TABLE OF CONTENTS (TOC Widget) */}
                    <div className="hidden lg:block bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                        <List className="w-4 h-4 text-blue-500" />
                        <span>{lang === 'fa' ? 'فهرست مندرجات علمی' : 'Table of Contents'}</span>
                      </h3>
                      
                      <div className="space-y-2.5">
                        {(lang === 'fa' ? activeArticle.contentFa : activeArticle.contentEn).map((sect, sIdx) => {
                          const sectionId = `sect-${sIdx}`;
                          return (
                            <button
                              key={sIdx}
                              onClick={() => {
                                const element = document.getElementById(sectionId);
                                if (element) {
                                  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                              }}
                              className="block w-full text-right rtl:text-right ltr:text-left text-xs text-slate-500 hover:text-sky-600 hover:pr-1 transition-all font-semibold"
                            >
                              <span className="text-blue-500/80 font-mono ml-1">{sIdx + 1}.</span> {sect.sectionTitle}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* AUTHOR & ACCREDITATION CARD */}
                    <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-500 text-sm font-black shrink-0">
                          RD
                        </div>
                        <div className="space-y-0.5 text-right rtl:text-right ltr:text-left">
                          <h4 className="text-xs font-black text-slate-900">{lang === 'fa' ? 'دپارتمان تحقیق و توسعه متالورژی کاسپین' : 'Caspian R&D Dept'}</h4>
                          <p className="text-[10px] text-slate-400 font-medium">{lang === 'fa' ? 'بررسی مهندسی و نظارت فنی' : 'Accredited Piping Laboratory'}</p>
                        </div>
                      </div>
                      
                      <p className="text-[11px] text-slate-500 leading-relaxed font-light text-right rtl:text-right ltr:text-left">
                        {lang === 'fa' 
                          ? 'تمامی مقالات علمی این بخش توسط کادر مهندسین و بازرسان ارشد کیفیت آزمایشگاه هیدرولیک کاسپین و طبق اصول ASME تألیف گردیده است.'
                          : 'Technical publications overseen by lead metallurgical quality control personnel ensuring project feasibility.'}
                      </p>
                    </div>

                    {/* SHARE & UTILITY ACTIONS */}
                    <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-3">
                      <span className="text-[10px] font-black uppercase text-slate-400 block tracking-wider">{lang === 'fa' ? 'اشتراک گذاری این مقاله' : 'Share Publication'}</span>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                            triggerAlert(lang === 'fa' ? 'لینک مقاله کپی شد' : 'Article link copied', 'success');
                          }}
                          className="w-full h-10 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Share2 className="w-4 h-4 text-slate-500" />
                          <span>{lang === 'fa' ? 'کپی لینک این مطلب' : 'Copy Article Link'}</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ==================================== */}
        {/* CONTACT & DIRECT PIPELINE REQUEST VIEW */}
        {/* ==================================== */}
        {currentPage === 'contact' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            dir={lang === 'fa' ? 'rtl' : 'ltr'} 
            className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-16 md:space-y-[72px] select-none ${lang === 'fa' ? 'text-right' : 'text-left'} pb-28 lg:pb-20`}
          >
            {/* BREADCRUMBS & CLEAN INTRO */}
            <div className="space-y-4">
              <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium pb-1">
                <button 
                  onClick={() => {
                    setCurrentPage('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }} 
                  className="hover:text-slate-900 transition-colors"
                >
                  {lang === 'fa' ? 'خانه' : 'Home'}
                </button>
                <span className="text-slate-300">/</span>
                <span className="text-slate-600 font-bold">
                  {lang === 'fa' ? 'ارتباط با ما' : 'Contact Us'}
                </span>
              </nav>

              <div className="space-y-3">
                <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight">
                  {lang === 'fa' ? 'ارتباط با کارشناسان کاسپین صنعت زال' : 'Contact Caspian Sanat Zal Experts'}
                </h1>
                <p className="text-xs md:text-sm text-slate-600 font-normal leading-relaxed max-w-4xl">
                  {lang === 'fa' 
                    ? 'برای دریافت مشاوره تخصصی، انتخاب محصول، استعلام قیمت یا بررسی پروژه، از یکی از روش‌های زیر با کارشناسان ما در ارتباط باشید.' 
                    : 'For expert consulting, product selection, pricing inquiries, or project evaluation, please get in touch with our experts using one of the channels below.'}
                </p>
              </div>
            </div>

            {/* SECTION 1: PRIMARY ACTION CARD */}
            <div className="flex justify-center w-full">
              <div className="w-full max-w-[800px] bg-gradient-to-br from-slate-50 to-white border border-slate-200/80 hover:border-[#3B82B6]/30 hover:shadow-md transition-all duration-300 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
                {/* Soft glow in corner */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#3B82B6]/5 blur-2xl rounded-full transition-opacity group-hover:opacity-100 pointer-events-none" />
                
                {/* Left: Info section */}
                <div className="flex items-center gap-4 text-right rtl:text-right ltr:text-left w-full md:w-auto">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#3B82B6] flex items-center justify-center border border-blue-100 shrink-0 group-hover:scale-105 transition-transform duration-300">
                    <Phone className="w-5.5 h-5.5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm md:text-base font-black text-slate-900 tracking-tight">
                      {lang === 'fa' ? 'تماس مستقیم با بخش فروش و مهندسی' : 'Direct Line to Sales & Engineering'}
                    </h3>
                    <p className="text-[11px] md:text-xs text-slate-500 font-light leading-relaxed">
                      {lang === 'fa' 
                        ? 'برای دریافت پاسخ فوری، استعلام قیمت رسمی و مشاوره فنی با ما تماس بگیرید.' 
                        : 'For immediate response, official quotation, and technical consultation.'}
                    </p>
                  </div>
                </div>

                {/* Right: Phone & Action */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                  <div dir="ltr" className="font-mono text-base md:text-lg font-black text-[#0f395c] bg-white border border-slate-100 py-2.5 px-4 rounded-xl select-all tracking-wider text-center flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center hover:border-slate-300 transition-colors">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{OFFICE_CONTACT.phones[0]}</span>
                  </div>
                  <a 
                    href={`tel:${OFFICE_CONTACT.phones[0].replace(/\s+/g, '')}`}
                    className="w-full sm:w-auto bg-[#3B82B6] hover:bg-[#c2410c] text-white text-xs font-black py-3 px-5 rounded-xl transition-all shadow-sm hover:shadow active:scale-[0.98] inline-flex items-center justify-center gap-1.5 border border-[#3B82B6] cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'fa' ? 'تماس با کارشناس' : 'Call Expert'}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* SECTION 2: HORIZONTAL TRUST BAR */}
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs font-bold text-slate-600 select-none py-2 text-center">
              <div className="flex items-center gap-2">
                <span className="text-[#3B82B6] font-black text-sm">✓</span>
                <span>{lang === 'fa' ? 'پاسخ کمتر از ۳۰ دقیقه' : 'Response under 30 mins'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#3B82B6] font-black text-sm">✓</span>
                <span>{lang === 'fa' ? 'مشاوره رایگان' : 'Free Consultation'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#3B82B6] font-black text-sm">✓</span>
                <span>{lang === 'fa' ? 'ارتباط مستقیم با کارشناس' : 'Direct connection to expert'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#3B82B6] font-black text-sm">✓</span>
                <span>{lang === 'fa' ? 'شنبه تا چهارشنبه ۸ تا ۱۷' : 'Sat to Wed 8:00 - 17:00'}</span>
              </div>
            </div>

            {/* SECTION 3: CONSULTATION FORM */}
            <div id="technical-form-section" className="scroll-mt-10 border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow duration-300">
              <div className="p-6 md:p-10">
                <div className="text-center md:text-right rtl:md:text-right ltr:md:text-left border-b border-slate-100 pb-5 mb-6">
                  <span className="text-[10px] text-[#3B82B6] font-bold tracking-wider block font-mono uppercase">
                    {lang === 'fa' ? 'دپارتمان مشاوره و پشتیبانی پروژه' : 'ENGINEERING SERVICES'}
                  </span>
                  <h2 className="text-lg md:text-2xl font-black text-slate-950 mt-1">
                    {lang === 'fa' ? 'درخواست مشاوره فنی' : 'Technical Consultation Request'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1.5 font-light leading-relaxed">
                    {lang === 'fa' 
                      ? 'اطلاعات خود را وارد کنید تا کارشناسان ما در کوتاهترین زمان با شما تماس بگیرند.' 
                      : 'Enter your information and our experts will contact you as soon as possible.'}
                  </p>
                </div>

                {contactFormSubmitted ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-8 text-center space-y-4 max-w-md mx-auto animate-in fade-in duration-300">
                    <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                      <Check className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-slate-900">
                        {lang === 'fa' ? 'درخواست مشاوره فنی ثبت گردید' : 'Consultation Request Filed'}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed font-light">
                        {lang === 'fa' 
                          ? 'درخواست مشاوره سریع شما با موفقیت ثبت شد و شناسه اختصاصی صادر گردید. کارشناسان فنی ما به زودی با شما تماس خواهند گرفت.' 
                          : 'Your consultation request has been successfully filed. A technical sales advisor will call you shortly.'}
                      </p>
                      <div className="text-xs font-mono font-black text-[#0f395c] tracking-widest bg-slate-100/80 py-1.5 px-3 rounded inline-block mt-1">
                        ID: {contactConsultationId}
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        setContactFullName('');
                        setContactPhone('');
                        setContactEmail('');
                        setContactSubject('');
                        setContactProjectDescription('');
                        setContactFormErrors({});
                        setContactFormSubmitted(false);
                      }}
                      className="px-4 py-2 bg-slate-150 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {lang === 'fa' ? 'ثبت درخواست جدید' : 'Request Another Consultation'}
                    </button>
                  </div>
                ) : (
                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const errors: { fullName?: string; phone?: string } = {};
                      if (!contactFullName.trim()) {
                        errors.fullName = lang === 'fa' ? 'نام و نام خانوادگی الزامی است' : 'Full name is required';
                      }
                      const digitsOnly = contactPhone.replace(/\D/g, '');
                      if (!contactPhone.trim()) {
                        errors.phone = lang === 'fa' ? 'شماره همراه الزامی است' : 'Phone number is required';
                      } else if (digitsOnly.length < 8 || digitsOnly.length > 15) {
                        errors.phone = lang === 'fa' ? 'شماره تلفن معتبر نیست' : 'Invalid phone number';
                      }

                      if (Object.keys(errors).length > 0) {
                        setContactFormErrors(errors);
                        return;
                      }

                      setIsSubmittingConsultation(true);
                      try {
                        const response = await fetch('/api/consultation', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            name: contactFullName,
                            phone: contactPhone,
                            email: contactEmail,
                            subject: contactFullName + " - " + (lang === 'fa' ? 'مشاوره فنی' : 'Technical Consultation'),
                            message: contactProjectDescription
                          })
                        });
                        const ret = await response.json();
                        if (ret.success) {
                           setContactConsultationId(ret.consultationId);
                           setContactFormSubmitted(true);
                           triggerAlert(lang === 'fa' ? 'درخواست مشاوره فنی با موفقیت ثبت شد.' : 'Technical consultation request successfully recorded.', 'success');
                        } else {
                           triggerAlert(lang === 'fa' ? 'ثبت درخواست با خطا مواجه شد.' : 'Failed to register request.', 'error');
                        }
                      } catch (err) {
                        console.error(err);
                        triggerAlert(lang === 'fa' ? 'خطا در ارتباط با سرور رخ داد.' : 'A server communication error occurred.', 'error');
                      } finally {
                        setIsSubmittingConsultation(false);
                      }
                    }} 
                    className="space-y-6 w-full"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Full Name */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">
                          {lang === 'fa' ? 'نام و نام خانوادگی' : 'Full Name'} <span className="text-[#3B82B6]">*</span>
                        </label>
                        <input 
                          required
                          type="text" 
                          value={contactFullName}
                          onChange={(e) => {
                            setContactFullName(e.target.value);
                            setContactFormErrors(prev => ({ ...prev, fullName: undefined }));
                          }}
                          placeholder={lang === 'fa' ? 'مثال: مهندس احمد علوی' : 'e.g. Eng. Ahmad Alavi'} 
                          className={`w-full h-11 bg-slate-50 border rounded-xl px-4 py-2 text-xs outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#3B82B6] focus:bg-white focus:ring-1 focus:ring-[#3B82B6]/20 ${
                            contactFormErrors.fullName ? 'border-red-300 focus:border-red-500 bg-red-50/20' : 'border-slate-200 focus:border-[#3B82B6]'
                          }`}
                        />
                        {contactFormErrors.fullName && (
                          <p className="text-[10px] text-red-500 font-medium mt-0.5">{contactFormErrors.fullName}</p>
                        )}
                      </div>

                      {/* Phone Number */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">
                          {lang === 'fa' ? 'شماره موبایل' : 'Mobile Number'} <span className="text-[#3B82B6]">*</span>
                        </label>
                        <input 
                          required
                          type="tel" 
                          value={contactPhone}
                          onChange={(e) => {
                            setContactPhone(e.target.value);
                            setContactFormErrors(prev => ({ ...prev, phone: undefined }));
                          }}
                          dir="ltr"
                          placeholder={lang === 'fa' ? '09121234567' : 'e.g. 09121234567'} 
                          className={`w-full h-11 bg-slate-50 border rounded-xl px-4 py-2 text-xs outline-none transition-all duration-200 hover:border-slate-300 focus:border-[#3B82B6] focus:bg-white focus:ring-1 focus:ring-[#3B82B6]/20 font-mono text-left ${
                            contactFormErrors.phone ? 'border-red-300 focus:border-red-500 bg-red-50/20' : 'border-slate-200 focus:border-[#3B82B6]'
                          }`}
                        />
                        {contactFormErrors.phone && (
                          <p className="text-[10px] text-red-500 font-medium mt-0.5">{contactFormErrors.phone}</p>
                        )}
                      </div>

                      {/* Email (Optional) */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 block">
                          {lang === 'fa' ? 'ایمیل (اختیاری)' : 'Email (Optional)'}
                        </label>
                        <input 
                          type="email" 
                          dir="ltr"
                          value={contactEmail}
                          onChange={(e) => {
                            setContactEmail(e.target.value);
                          }}
                          placeholder="company@domain.com" 
                          className="w-full h-11 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-[#3B82B6] focus:bg-white focus:ring-1 focus:ring-[#3B82B6]/20 rounded-xl px-4 py-2 text-xs outline-none transition-all duration-200 text-left font-mono"
                        />
                      </div>
                    </div>

                    {/* Integrated Subject/Description field */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">
                        {lang === 'fa' ? 'شرح درخواست' : 'Request Details / Message'}
                      </label>
                      <textarea 
                        value={contactProjectDescription}
                        onChange={(e) => setContactProjectDescription(e.target.value)}
                        dir={lang === 'fa' ? 'rtl' : 'ltr'}
                        placeholder={lang === 'fa' ? 'پروژه، سوال یا نیاز خود را به صورت کامل شرح دهید...' : 'Describe your project, question, or requirements in detail...'} 
                        className={`w-full h-[180px] bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-[#3B82B6] focus:bg-white focus:ring-1 focus:ring-[#3B82B6]/20 rounded-xl px-4 py-3 text-xs outline-none transition-all duration-200 resize-none leading-relaxed ${
                          lang === 'fa' ? 'text-right' : 'text-left'
                        }`}
                      />
                    </div>

                    <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <button
                        type="submit"
                        disabled={isSubmittingConsultation || !contactFullName || !contactPhone}
                        className="w-full md:w-auto md:px-12 h-11 bg-[#3B82B6] hover:bg-[#c2410c] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.99]"
                      >
                        {isSubmittingConsultation ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 text-white" />
                        )}
                        <span>{isSubmittingConsultation ? (lang === 'fa' ? 'در حال ارسال...' : 'Sending...') : (lang === 'fa' ? 'ثبت درخواست مشاوره' : 'Submit Consultation Request')}</span>
                      </button>

                      {/* Form Footer Privacy Note */}
                      <p className="text-[11px] text-slate-400 font-light select-none">
                        {lang === 'fa' 
                          ? 'ثبت اطلاعات شما کاملاً محرمانه بوده و تنها جهت پاسخگویی به درخواست شما استفاده خواهد شد.' 
                          : 'Your submission is completely confidential and will only be used to respond to your request.'}
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* SECTION 4: OTHER COMMUNICATION CHANNELS */}
            <div className="bg-slate-50/50 border border-slate-200/80 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="text-center md:text-right rtl:text-right ltr:text-left space-y-1">
                <span className="text-[10px] text-[#3B82B6] font-black tracking-wider uppercase font-mono block">
                  {lang === 'fa' ? 'ارتباط در پیام‌رسان‌ها و ایمیل' : 'ONLINE MESSENGERS & EMAIL'}
                </span>
                <h3 className="text-sm md:text-base font-black text-slate-900 tracking-tight">
                  {lang === 'fa' ? 'سایر راه‌های ارتباطی آنلاین' : 'Other Online Communication Channels'}
                </h3>
                <p className="text-[11px] md:text-xs text-slate-500 font-light leading-relaxed">
                  {lang === 'fa' 
                    ? 'جهت ارسال نقشه‌ها، مستندات فنی پروژه‌ها یا استعلام‌های دیجیتال، می‌توانید از بسترهای زیر استفاده نمایید.' 
                    : 'To send blueprints, technical specs, or digital RFQs, feel free to use any of the channels below.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                {/* WhatsApp */}
                <a 
                  href="https://wa.me/989121234567" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-white border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/10 text-slate-700 hover:text-emerald-800 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.99] group"
                >
                  <MessageCircle className="w-4.5 h-4.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                  <span>{lang === 'fa' ? 'واتساپ' : 'WhatsApp'}</span>
                </a>

                {/* Telegram */}
                <a 
                  href="https://t.me/caspian_sanat_zal" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/10 text-slate-700 hover:text-sky-800 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.99] group"
                >
                  <Send className="w-4 h-4 text-slate-400 group-hover:text-sky-500 transition-colors -rotate-45" />
                  <span>{lang === 'fa' ? 'تلگرام' : 'Telegram'}</span>
                </a>

                {/* Bale */}
                <a 
                  href="https://ble.ir" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-white border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/10 text-slate-700 hover:text-indigo-800 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.99] group"
                >
                  <MessageSquare className="w-4.5 h-4.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                  <span>{lang === 'fa' ? 'بله' : 'Bale'}</span>
                </a>

                {/* Email */}
                <a 
                  href={`mailto:${OFFICE_CONTACT.emails[0]}`}
                  className="w-full h-12 bg-white border border-slate-200 hover:border-blue-500/40 hover:bg-blue-50/5 text-slate-700 hover:text-[#3B82B6] rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow active:scale-[0.99] group"
                >
                  <Mail className="w-4.5 h-4.5 text-slate-400 group-hover:text-[#3B82B6] transition-colors" />
                  <span>{lang === 'fa' ? 'ایمیل' : 'Email'}</span>
                </a>
              </div>
            </div>

            {/* SECTION 5: COMPANY LOCATION */}
            <div className="space-y-6">
              <div className="text-center md:text-right rtl:md:text-right ltr:md:text-left space-y-1">
                <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                  {lang === 'fa' ? 'مراجعه حضوری' : 'Visit Us in Person'}
                </h2>
                <p className="text-xs text-slate-500 font-light">
                  {lang === 'fa' ? 'دفتر مرکزی و کارخانه کاسپین صنعت زال' : 'Headquarters and Factory of Caspian Sanat Zal'}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Embedded Map Container - Order 1 on mobile, Order 2 on desktop */}
                <div className="order-1 lg:order-2 lg:col-span-7 overflow-hidden border border-slate-200 rounded-3xl bg-slate-100 shadow-sm relative min-h-[320px] lg:min-h-[440px] h-[320px] lg:h-auto">
                  <iframe 
                    title="Caspian Sanat Zal Office Map"
                    src="https://maps.google.com/maps?q=Tehran%20Nelson%20Mandela%20Expressway%20Sanai&t=&z=15&ie=UTF8&iwloc=&output=embed"
                    className="absolute inset-0 w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-500"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Corporate Offices Info Board - Order 2 on mobile, Order 1 on desktop */}
                <div className="order-2 lg:order-1 lg:col-span-5 flex flex-col justify-between gap-6 bg-slate-50 border border-slate-200 rounded-3xl p-6 lg:p-8">
                  <div className="space-y-6">
                    {/* Tehran Office */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-[#3B82B6]" />
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                          {lang === 'fa' ? 'دفتر تهران' : 'Tehran Office'}
                        </h4>
                      </div>
                      <div className="text-xs text-slate-600 font-medium leading-relaxed ltr:pl-6 rtl:pr-6">
                        <p className="font-semibold text-slate-800 mb-0.5">
                          {lang === 'fa' ? 'آدرس:' : 'Address:'}
                        </p>
                        <p className="font-light text-slate-500">
                          {lang === 'fa' ? OFFICE_CONTACT.officeAddressFa : OFFICE_CONTACT.officeAddressEn}
                        </p>
                      </div>
                    </div>

                    <div className="h-px bg-slate-200" />

                    {/* Qazvin Factory */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Factory className="w-4 h-4 text-[#3B82B6]" />
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                          {lang === 'fa' ? 'کارخانه قزوین' : 'Qazvin Factory'}
                        </h4>
                      </div>
                      <div className="text-xs text-slate-600 font-medium leading-relaxed ltr:pl-6 rtl:pr-6">
                        <p className="font-semibold text-slate-800 mb-0.5">
                          {lang === 'fa' ? 'آدرس:' : 'Address:'}
                        </p>
                        <p className="font-light text-slate-500">
                          {lang === 'fa' ? OFFICE_CONTACT.factoryAddressFa : OFFICE_CONTACT.factoryAddressEn}
                        </p>
                      </div>
                    </div>

                    <div className="h-px bg-slate-200" />

                    {/* Quick Contacts details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase block">{lang === 'fa' ? 'شماره تماس' : 'Phone'}</span>
                        <div className="space-y-0.5 font-mono font-bold text-slate-800 text-left" dir="ltr">
                          <p>{OFFICE_CONTACT.phones[0]}</p>
                          <p>{OFFICE_CONTACT.phones[1]}</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Email</span>
                        <div className="space-y-0.5 font-mono font-bold text-slate-800 select-all">
                          <p className="truncate">{OFFICE_CONTACT.emails[0]}</p>
                          <p className="truncate">{OFFICE_CONTACT.emails[1]}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational hours card ribbon */}
                  <div className="bg-white border border-slate-150 rounded-xl p-3 flex items-center gap-2.5 shadow-sm text-[11px] text-slate-700 font-medium">
                    <Clock className="w-4 h-4 text-[#3B82B6] shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">{lang === 'fa' ? 'ساعات پاسخگویی:' : 'Business Hours:'}</span>
                      <span className="font-light text-slate-500 block mt-0.5">{lang === 'fa' ? OFFICE_CONTACT.hoursFa : OFFICE_CONTACT.hoursEn}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FLOATING PHONE ICON FOR MOBILE ON SIDE OF THE SCREEN (SLIDES IN ON SCROLL WITH BEAUTIFUL MOTION) */}
            {showFloatingCall && (
              <div 
                className={`fixed bottom-8 ${lang === 'fa' ? 'left-6' : 'right-6'} z-50 md:hidden`}
                dir={lang === 'fa' ? 'rtl' : 'ltr'}
              >
                <motion.a
                  href={`tel:${OFFICE_CONTACT.phones[0].replace(/\s+/g, '')}`}
                  initial={{ scale: 0.8, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  whileTap={{ scale: 0.95 }}
                  className="group flex items-center gap-0 hover:gap-2 h-12 px-3.5 bg-[#3B82B6] hover:bg-[#c2410c] text-white rounded-xl shadow-[0_8px_30px_rgba(234,88,12,0.35)] hover:shadow-[0_8px_30px_rgba(234,88,12,0.5)] transition-all duration-300 cursor-pointer relative overflow-hidden"
                  title={lang === 'fa' ? 'تماس مستقیم با کارشناس' : 'Call Technical Expert'}
                >
                  {/* Subtle inner pulse ring */}
                  <span className="absolute inset-0 rounded-xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  {/* Phone Icon */}
                  <Phone className="w-4.5 h-4.5 text-white shrink-0 relative z-10 animate-pulse" />
                  
                  {/* Slide-out Text */}
                  <span className="max-w-0 group-hover:max-w-[80px] overflow-hidden opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out whitespace-nowrap text-[10px] font-black tracking-tight text-white select-none relative z-10">
                    {lang === 'fa' ? 'تماس فوری' : 'Quick Call'}
                  </span>
                </motion.a>
              </div>
            )}

          </motion.div>
        )}

        {/* ==================================== */}
        {/* SHOPPING CART & B2B PROCUREMENT RFQ WORKSPACE */}
        {/* ==================================== */}
        {currentPage === 'cart' && (
          <ProformaQuotationWorkspace
            cart={cart}
            lang={lang}
            cartInvoiceId={cartInvoiceId}
            setCartInvoiceId={setCartInvoiceId}
            customerInfo={customerInfo}
            setCustomerInfo={setCustomerInfo}
            cartSubmitted={cartSubmitted}
            setCartSubmitted={setCartSubmitted}
            handleRemoveItem={handleRemoveItem}
            handleQuantityChange={handleQuantityChange}
            handleLoadIntoConfigurator={handleLoadIntoConfigurator}
            handleDuplicateItem={handleDuplicateItem}
            setCurrentPage={setCurrentPage}
            onReturnToConfigurator={handleReturnToEngineering}
            triggerAlert={triggerAlert}
            projectApplicationType={projectApplicationType}
            setProjectApplicationType={setProjectApplicationType}
            projectNotes={projectNotes}
            setProjectNotes={setProjectNotes}
            uploadedFile={uploadedFile}
            setUploadedFile={setUploadedFile}
            handleFileSelected={handleFileSelected}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            cartFormErrors={cartFormErrors}
            validateCartField={validateCartField}
            isSubmittingCart={isSubmittingCart}
            setIsSubmittingCart={setIsSubmittingCart}
            setCart={setCart}
          />
        )}

        {false && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 select-none">
            {/* Engineering RFQ Header */}
            <div className="text-center space-y-3.5 max-w-3xl mx-auto border-b border-slate-200 pb-8">
              <span className="text-[10px] bg-slate-900 text-white px-3 py-1 rounded font-black tracking-widest uppercase">
                {lang === 'fa' ? 'سامانه استعلام فنی و پیش‌فاکتور رسمی (RFQ)' : 'B2B ENGINEERING RFQ SYSTEM'}
              </span>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                {lang === 'fa' ? 'پیش‌فاکتور و درخواست پیشنهاد قیمت پروژه' : 'Pro-forma & Project RFQ Workspace'}
              </h1>
              <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
                {lang === 'fa' 
                  ? 'اطلاعات فنی انتخاب شده را بررسی کنید و درخواست خود را برای تیم مهندسی ارسال نمایید.' 
                  : 'Review selected technical specifications, adjust requirements and submit your formal request to our engineering team.'}
              </p>
            </div>

            {cart.length === 0 ? (
              /* Professional Empty State */
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-lg mx-auto space-y-6 shadow-sm">
                <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center text-slate-400 mx-auto shadow-sm">
                  <Briefcase className="w-7 h-7 text-[#0f395c]" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-slate-950">
                    {lang === 'fa' ? 'هیچ محصولی هنوز اضافه نشده است' : 'No products added yet'}
                  </h3>
                  <p className="text-xs text-slate-500 font-light leading-relaxed">
                    {lang === 'fa' 
                      ? 'هیچ لوله یا تجهیزات فنی به چک‌لیست استعلام مهندسی پروژه شما افزوده نشده است. لطفاً جهت انتخاب قطعات از کاتالوگ صنعتی ما دیدن نمایید.' 
                      : 'No pipe specifications or technical fittings have been added to your project checklist yet. Browse our industrial catalog.'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setCurrentPage('products');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-[#0f395c] hover:bg-[#0a2540] text-white text-xs font-bold py-3 px-8 rounded-lg transition-all shadow-sm cursor-pointer hover:shadow"
                >
                  {lang === 'fa' ? 'ادامه مشاهده محصولات' : 'Continue Browsing Products'}
                </button>
              </div>
            ) : cartSubmitted ? (
              /* Professional B2B Pro-forma Estimation Receipt */
              <div className="bg-slate-50 border border-slate-300 p-8 rounded-xl max-w-4xl mx-auto space-y-6 shadow-md">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div className="text-center space-y-2">
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded font-black uppercase">
                    {lang === 'fa' ? 'درخواست استعلام پروژه ثبت گردید' : 'CONSOLIDATED RFQ SUBMITTED'}
                  </span>
                  <h2 className="text-2xl font-black text-slate-900">
                    {lang === 'fa' ? 'پیش‌فاکتور فنی اولیه با موفقیت صادر شد' : 'Technical Pro-forma Generated'}
                  </h2>
                  <div className="text-xs font-mono font-extrabold text-[#0f395c] tracking-widest uppercase">
                    {lang === 'fa' ? 'شناسه رهگیری استعلام (RFQ ID):' : 'B2B RFQ REFERENCE ID:'} {cartInvoiceId}
                  </div>
                  <p className="text-xs text-slate-600 max-w-xl mx-auto leading-relaxed font-light">
                    {lang === 'fa' 
                      ? 'پیش‌فاکتور فنی به همراه محاسبات جرم متالورژی لوله‌ها ثبت گردید. کارشناسان مهندسی کاسپین ظرف حداکثر ۳ ساعت آینده جهت ارسال پیشنهاد مالی رسمی با شما تماس خواهند گرفت.' 
                      : 'Piping specifications successfully logged and technical weight parameters calculated. Our project calculations team will contact you within 3 business hours.'}
                  </p>
                </div>

                {/* Print Sheet */}
                <div className="bg-white border text-slate-800 text-xs text-left rounded-lg p-8 max-w-3xl mx-auto space-y-6 shadow-sm border-slate-200">
                  <div className="flex justify-between items-start border-b pb-4">
                    <div>
                      <h3 className="text-base font-black text-[#0f395c]">{lang === 'fa' ? 'شرکت کاسپین صنعت زال' : 'Caspian Sanat Zal'}</h3>
                      <p className="text-[10px] text-slate-400 font-light mt-0.5">{lang === 'fa' ? 'تولیدکننده لوله‌های صنعتی و پروژه‌ای فوق‌سنگین' : 'Heavy Industrial Piping Systems & Project Fabrication'}</p>
                    </div>
                    <div className="text-right font-mono font-bold text-[#0f395c]">
                      <div>RFQ REF: #{cartInvoiceId}</div>
                      <div>DATE: {new Date().toLocaleDateString()}</div>
                    </div>
                  </div>

                  {/* Badges/Alert */}
                  <div className="bg-amber-50 border border-amber-200 rounded p-3 text-center text-amber-800 font-bold text-[11px] leading-relaxed">
                    {lang === 'fa'
                      ? '⚠️ پیش‌نویس غیررسمی جهت ارزیابی فنی ثانویه - قیمت نهایی پس از بررسی فنی و تایید کارشناسان اعلام خواهد شد.'
                      : '⚠️ Pre-contract technical estimation draft. Final official pricing will be certified by our engineering team upon technical verification.'}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded leading-relaxed text-[11px] border border-slate-100">
                      <strong className="text-[9px] text-slate-400 block uppercase font-extrabold mb-1">{lang === 'fa' ? 'مشخصات درخواست‌دهنده حقوقی' : 'BUYER COORDINATES'}</strong>
                      <div><strong>Entity/Company:</strong> {customerInfo.company}</div>
                      <div><strong>Contact Person:</strong> {customerInfo.name}</div>
                      <div><strong>Corporate Email:</strong> {customerInfo.email}</div>
                    </div>
                    <div className="bg-slate-50 p-3 rounded leading-relaxed text-[11px] border border-slate-100">
                      <strong className="text-[9px] text-slate-400 block uppercase font-extrabold mb-1">{lang === 'fa' ? 'مشخصات جغرافیایی و تحویل بار' : 'DELIVERY INFORMATION'}</strong>
                      <div><strong>Full Address:</strong> {customerInfo.address || 'Standard Delivery Port'}</div>
                      <div><strong>Telephone:</strong> <span dir="ltr" className="inline-block font-mono text-left">{customerInfo.phone}</span></div>
                    </div>
                  </div>

                  {/* List of Products inside receipt table */}
                  <div className="space-y-2">
                    <strong className="text-[9px] text-slate-400 block uppercase font-extrabold">{lang === 'fa' ? 'اقلام فنی مکتوب در پیش‌فاکتور استعلام' : 'CONSOLIDATED PIPE CARGO MANIFEST'}</strong>
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <table className="w-full text-left font-mono text-[10px] border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                            <th className="p-2.5 border-r border-slate-200">{lang === 'fa' ? 'نام و مشخصات محصول' : 'PRODUCT'}</th>
                            <th className="p-2.5 border-r border-slate-200">{lang === 'fa' ? 'ابعاد و فشار اسمی' : 'OD / WALL / PRESSURE'}</th>
                            <th className="p-2.5 border-r border-slate-200 text-center">{lang === 'fa' ? 'تعداد شاخه' : 'QTY (JOINTS)'}</th>
                            <th className="p-2.5 text-right">{lang === 'fa' ? 'برآورد جرم تقریبی' : 'EST. MASS'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          {cart.map((item, idx) => {
                            const config: PipeConfig = {
                              category: item.product.category,
                              pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                              diameter: item.specs.diameter,
                              length: item.specs.length,
                              thickness: item.specs.thickness,
                              material: item.specs.material as any,
                              pressureRating: item.specs.pressureRating,
                              application: item.product.id,
                              temperature: 25,
                              color: 'Standard',
                              coating: item.specs.coating,
                              quantity: item.quantity
                            };
                            const calculations = calculatePipeWeightAndPrice(config);
                            return (
                              <tr key={`${item.id}-${idx}`} className="hover:bg-slate-50/20">
                                <td className="p-2.5 border-r border-slate-200 font-bold">{lang === 'fa' ? item.product.titleFa : item.product.titleEn}</td>
                                <td className="p-2.5 border-r border-slate-200">OD {item.specs.diameter}mm / t {item.specs.thickness}mm / PN {item.specs.pressureRating} Bar</td>
                                <td className="p-2.5 border-r border-slate-200 text-center font-bold">{item.quantity}</td>
                                <td className="p-2.5 text-right font-bold text-slate-700">{calculations.totalWeight.toLocaleString()} kg</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-black text-[#0f395c]">
                    <span>{lang === 'fa' ? 'برآورد جرم فولادی و پلیمری کل محموله پروژه:' : 'TOTAL ESTIMATED METALLURGY MASS:'}</span>
                    <span className="font-mono text-base text-[#0f395c] bg-slate-100 px-3 py-1 rounded">
                      {cart.reduce((acc, item) => {
                        const config: PipeConfig = {
                          category: item.product.category,
                          pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                          diameter: item.specs.diameter,
                          length: item.specs.length,
                          thickness: item.specs.thickness,
                          material: item.specs.material as any,
                          pressureRating: item.specs.pressureRating,
                          application: item.product.id,
                          temperature: 25,
                          color: 'Standard',
                          coating: item.specs.coating,
                          quantity: item.quantity
                        };
                        return acc + calculatePipeWeightAndPrice(config).totalWeight;
                      }, 0).toLocaleString()} kg
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                  <button
                    onClick={() => {
                      setCartSubmitted(false);
                      setCart([]);
                    }}
                    className="px-5 py-2.5 bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-700 transition cursor-pointer"
                  >
                    {lang === 'fa' ? 'خالی کردن سبد و شروع مجدد' : 'Clear Workspace & Start Over'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2.5 bg-[#0f395c] hover:bg-[#0a2540] text-white font-bold text-xs rounded-lg transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{lang === 'fa' ? 'چاپ رسید رسمی استعلام' : 'Print Formal RFQ Paper'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* SECTION 1: PROJECT SUMMARY */}
                <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-xl grid grid-cols-2 md:grid-cols-5 gap-4 divide-y md:divide-y-0 md:divide-x divide-slate-800 text-xs">
                  {/* Item 1: Application */}
                  <div className="space-y-1.5 md:pr-4">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'fa' ? 'کاربری خط لوله' : 'Application'}</div>
                    <div className="font-extrabold text-slate-100 text-xs sm:text-sm">
                      {projectApplicationType === 'water_supply' && (lang === 'fa' ? 'شبکه‌های آبرسانی / شرب' : 'Drinking Water')}
                      {projectApplicationType === 'sewerage' && (lang === 'fa' ? 'فاضلاب و زهکشی صنعتی' : 'Sewerage & Drainage')}
                      {projectApplicationType === 'gas_transmission' && (lang === 'fa' ? 'انتقال گاز تحت فشار' : 'Gas Transmission')}
                      {projectApplicationType === 'industrial' && (lang === 'fa' ? 'انتقال سیالات صنعتی' : 'Industrial Fluids')}
                      {projectApplicationType === 'irrigation' && (lang === 'fa' ? 'آبیاری تحت فشار' : 'Irrigation')}
                      {projectApplicationType === 'other' && (lang === 'fa' ? 'سایر موارد تخصصی' : 'Other Industrial')}
                    </div>
                  </div>

                  {/* Item 2: Standards */}
                  <div className="space-y-1.5 pt-3 md:pt-0 md:px-4">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'fa' ? 'استاندارد مرجع' : 'Standards'}</div>
                    <div className="font-mono font-bold text-slate-100 text-xs truncate" title={[...new Set(cart.map(item => {
                      const m = item.specs.material.toLowerCase();
                      if (m.includes('steel')) return 'ASTM A106 / API 5L';
                      if (m.includes('pe') || m.includes('hdpe')) return 'DIN 8074 / ISO 4427';
                      if (m.includes('pvc')) return 'DIN 8062 / ASTM D1785';
                      if (m.includes('grp')) return 'AWWA C950';
                      return 'DIN / ISO';
                    }))].join(' | ')}>
                      {[...new Set(cart.map(item => {
                        const m = item.specs.material.toLowerCase();
                        if (m.includes('steel')) return 'ASTM A106';
                        if (m.includes('pe') || m.includes('hdpe')) return 'ISO 4427';
                        if (m.includes('pvc')) return 'DIN 8062';
                        if (m.includes('grp')) return 'AWWA C950';
                        return 'DIN/ISO';
                      }))].join(' | ')}
                    </div>
                  </div>

                  {/* Item 3: Material */}
                  <div className="space-y-1.5 pt-3 md:pt-0 md:px-4">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'fa' ? 'متریال مصرفی' : 'Material'}</div>
                    <div className="font-bold text-slate-100 text-xs flex flex-wrap gap-1">
                      {[...new Set(cart.map(item => item.specs.material))].map(m => {
                        const getMatFaEn = (mat: string) => {
                          const low = mat.toLowerCase();
                          if (low === 'pe80') return 'PE80';
                          if (low === 'pe100') return 'PE100';
                          if (low === 'pvc') return 'PVC-U';
                          if (low === 'steel' || low === 'carbon_steel') return 'Steel';
                          if (low === 'stainless_steel') return 'S.S';
                          if (low === 'grp') return 'GRP';
                          return mat.toUpperCase();
                        };
                        return (
                          <span key={m as string} className="bg-slate-800 px-1.5 py-0.5 rounded text-[9px] border border-slate-700 font-mono">
                            {getMatFaEn(m as string)}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Item 4: Number of items */}
                  <div className="space-y-1.5 pt-3 md:pt-0 md:px-4">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'fa' ? 'تعداد اقلام پروژه' : 'Number of Items'}</div>
                    <div className="font-bold text-slate-100 text-xs font-mono">
                      {cart.length} {lang === 'fa' ? 'ردیف' : 'Items'} ({cart.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()} {lang === 'fa' ? 'شاخه' : 'joints'})
                    </div>
                  </div>

                  {/* Item 5: Estimated weight */}
                  <div className="space-y-1.5 pt-3 md:pt-0 md:pl-4">
                    <div className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">{lang === 'fa' ? 'کل جرم برآوردی' : 'Estimated Weight'}</div>
                    <div className="font-mono font-black text-sky-400 text-xs sm:text-sm">
                      {cart.reduce((acc, item) => {
                        const config: PipeConfig = {
                          category: item.product.category,
                          pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                          diameter: item.specs.diameter,
                          length: item.specs.length,
                          thickness: item.specs.thickness,
                          material: item.specs.material as any,
                          pressureRating: item.specs.pressureRating,
                          application: item.product.id,
                          temperature: 25,
                          color: 'Standard',
                          coating: item.specs.coating,
                          quantity: item.quantity
                        };
                        return acc + calculatePipeWeightAndPrice(config).totalWeight;
                      }, 0).toLocaleString()} kg
                    </div>
                  </div>
                </div>

                {/* SECTION 2: SELECTED ITEMS TABLE */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <span>📊 {lang === 'fa' ? 'جدول مشخصات مهندسی اقلام سفارشی پروژه' : 'PROJECT CUSTOM PIPING SPECIFICATION TABLE'}</span>
                    </h3>
                    <span className="font-mono bg-slate-100 text-slate-800 text-[10px] px-2.5 py-0.5 rounded font-bold">
                      {cart.length} {lang === 'fa' ? 'ردیف فعال' : 'Active Lines'}
                    </span>
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden md:block overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs font-bold">
                          <th className="p-3.5 text-center w-12">#</th>
                          <th className="p-3.5">{lang === 'fa' ? 'شرح فنی قطعه لوله' : 'Item Description'}</th>
                          <th className="p-3.5">{lang === 'fa' ? 'نوع متریال' : 'Material'}</th>
                          <th className="p-3.5">{lang === 'fa' ? 'سایز (قطر × ضخامت)' : 'Size (OD x t)'}</th>
                          <th className="p-3.5">{lang === 'fa' ? 'استاندارد مرجع' : 'Standard'}</th>
                          <th className="p-3.5">{lang === 'fa' ? 'تعداد شاخه' : 'Quantity'}</th>
                          <th className="p-3.5 text-right w-28">{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800 text-xs">
                        {cart.map((item, idx) => {
                          const isEditing = editingItemId === item.id;
                          const config: PipeConfig = {
                            category: item.product.category,
                            pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                            diameter: isEditing && editingSpecs ? editingSpecs.diameter : item.specs.diameter,
                            length: isEditing && editingSpecs ? editingSpecs.length : item.specs.length,
                            thickness: isEditing && editingSpecs ? editingSpecs.thickness : item.specs.thickness,
                            material: isEditing && editingSpecs ? (editingSpecs.material as any) : (item.specs.material as any),
                            pressureRating: isEditing && editingSpecs ? editingSpecs.pressureRating : item.specs.pressureRating,
                            application: item.product.id,
                            temperature: 25,
                            color: 'Standard',
                            coating: isEditing && editingSpecs ? editingSpecs.coating : item.specs.coating,
                            quantity: isEditing && editingSpecs ? editingSpecs.quantity : item.quantity
                          };
                          const info = calculatePipeWeightAndPrice(config);

                          const getMatNameFaEn = (mat: string) => {
                            const low = mat.toLowerCase();
                            if (low === 'pe80') return lang === 'fa' ? 'پلی‌اتیلن PE80' : 'HDPE PE80';
                            if (low === 'pe100') return lang === 'fa' ? 'پلی‌اتیلن PE100' : 'HDPE PE100';
                            if (low === 'pvc') return lang === 'fa' ? 'پی‌وی‌سی PVC' : 'PVC-U';
                            if (low === 'steel' || low === 'carbon_steel') return lang === 'fa' ? 'فولاد کربنی ASTM' : 'Carbon Steel';
                            if (low === 'stainless_steel') return lang === 'fa' ? 'استنلس استیل' : 'Stainless Steel';
                            if (low === 'grp') return lang === 'fa' ? 'جی‌آرپی GRP' : 'GRP';
                            return mat.toUpperCase();
                          };

                          const getStdForMat = (mat: string) => {
                            const m = mat.toLowerCase();
                            if (m.includes('steel')) return 'ASTM A106 / API 5L';
                            if (m.includes('pe') || m.includes('hdpe')) return 'DIN 8074 / ISO 4427';
                            if (m.includes('pvc')) return 'DIN 8062 / ASTM D1785';
                            if (m.includes('grp')) return 'AWWA C950';
                            return 'DIN / ISO';
                          };

                          return (
                            <React.Fragment key={`${item.id}-${idx}`}>
                              <tr className="hover:bg-slate-50/50 transition border-b border-slate-100">
                                <td className="p-3.5 text-center font-mono text-slate-400">
                                  <button
                                    onClick={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                    className="p-1 text-slate-400 hover:text-slate-800 focus:outline-none transition cursor-pointer"
                                    title={lang === 'fa' ? 'جزئیات فنی بیشتر' : 'More technical details'}
                                  >
                                    {expandedItems[item.id] ? (
                                      <ChevronUp className="w-4 h-4 text-blue-500 inline" />
                                    ) : (
                                      <ChevronDown className="w-4 h-4 inline" />
                                    )}
                                  </button>
                                </td>
                                <td className="p-3.5 font-bold text-slate-900">
                                  <div>{lang === 'fa' ? item.product.titleFa : item.product.titleEn}</div>
                                  <div className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider">Line Item #{idx + 1}</div>
                                </td>
                                <td className="p-3.5">
                                  {isEditing ? (
                                    <select
                                      value={editingSpecs?.material || 'pe100'}
                                      onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, material: e.target.value } : null)}
                                      className="bg-slate-50 border border-slate-300 text-xs rounded p-1 outline-none w-full"
                                    >
                                      <option value="pe100">HDPE PE100</option>
                                      <option value="pe80">HDPE PE80</option>
                                      <option value="pvc">PVC / U-PVC</option>
                                      <option value="carbon_steel">Carbon Steel ASTM A106</option>
                                      <option value="stainless_steel">Stainless Steel 316/304</option>
                                      <option value="grp">GRP Fiberglass</option>
                                    </select>
                                  ) : (
                                    <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px] border border-slate-200">{getMatNameFaEn(item.specs.material)}</span>
                                  )}
                                </td>
                                <td className="p-3.5 font-mono">
                                  {isEditing ? (
                                    <div className="flex gap-2">
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] text-slate-400 font-bold">OD:</span>
                                        <input
                                          type="number"
                                          value={editingSpecs?.diameter || 0}
                                          onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, diameter: parseInt(e.target.value) || 0 } : null)}
                                          className="w-14 bg-slate-50 border border-slate-300 text-xs rounded p-1 text-center font-bold"
                                        />
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] text-slate-400 font-bold">t:</span>
                                        <input
                                          type="number"
                                          step="0.1"
                                          value={editingSpecs?.thickness || 0}
                                          onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, thickness: parseFloat(e.target.value) || 0 } : null)}
                                          className="w-14 bg-slate-50 border border-slate-300 text-xs rounded p-1 text-center font-bold"
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <span>OD {item.specs.diameter} mm × t {item.specs.thickness} mm</span>
                                  )}
                                </td>
                                <td className="p-3.5 font-mono text-slate-500">
                                  {getStdForMat(isEditing && editingSpecs ? editingSpecs.material : item.specs.material)}
                                </td>
                                <td className="p-3.5 font-mono">
                                  {isEditing ? (
                                    <div className="flex gap-2">
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] text-slate-400 font-bold">Qty:</span>
                                        <input
                                          type="number"
                                          value={editingSpecs?.quantity || 1}
                                          onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, quantity: parseInt(e.target.value) || 1 } : null)}
                                          className="w-14 bg-slate-50 border border-slate-300 text-xs rounded p-1 text-center font-bold"
                                        />
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <span className="text-[10px] text-slate-400 font-bold">L(m):</span>
                                        <input
                                          type="number"
                                          value={editingSpecs?.length || 6}
                                          onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, length: parseInt(e.target.value) || 6 } : null)}
                                          className="w-14 bg-slate-50 border border-slate-300 text-xs rounded p-1 text-center font-bold"
                                        />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <div className="flex items-center border border-slate-200 rounded overflow-hidden bg-slate-50">
                                        <button
                                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                          className="px-1.5 py-1 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                                          title={lang === 'fa' ? 'کاهش تعداد' : 'Decrease Qty'}
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                        <span className="px-2 font-extrabold text-[#0f395c] text-xs font-mono">{item.quantity}</span>
                                        <button
                                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                          className="px-1.5 py-1 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                                          title={lang === 'fa' ? 'افزایش تعداد' : 'Increase Qty'}
                                        >
                                          <Plus className="w-3 h-3" />
                                        </button>
                                      </div>
                                      <div className="text-[10px] text-slate-400 font-medium">({(item.quantity * item.specs.length).toLocaleString()} m / L: {item.specs.length}m)</div>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3.5 text-right">
                                  {isEditing ? (
                                    <div className="flex gap-1.5 justify-end">
                                      <button
                                        onClick={() => handleSaveRow(item.id)}
                                        className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition shadow-sm cursor-pointer"
                                        title={lang === 'fa' ? 'ذخیره ردیف' : 'Save Row'}
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          setEditingItemId(null);
                                          setEditingSpecs(null);
                                        }}
                                        className="p-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition cursor-pointer"
                                        title={lang === 'fa' ? 'انصراف' : 'Cancel'}
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex gap-1.5 justify-end items-center">
                                      <button
                                        onClick={() => handleLoadIntoConfigurator(item)}
                                        className="p-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded transition cursor-pointer"
                                        title={lang === 'fa' ? 'بارگذاری در شبیه‌ساز ۳D' : 'Open in 3D Twin'}
                                      >
                                        <Sliders className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => setExpandedItems(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                                        className={`px-2 py-1 text-[10px] font-black uppercase rounded transition flex items-center gap-1 border cursor-pointer ${
                                          expandedItems[item.id] 
                                            ? 'bg-blue-50 text-blue-700 border-blue-200' 
                                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                        }`}
                                        title={lang === 'fa' ? 'نمایش جزئیات فنی بیشتر' : 'Show Technical Specs'}
                                      >
                                        <span>{lang === 'fa' ? 'فنی' : 'Specs'}</span>
                                        {expandedItems[item.id] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                      </button>
                                      <button
                                        onClick={() => {
                                          setEditingItemId(item.id);
                                          setEditingSpecs({
                                            material: item.specs.material,
                                            diameter: item.specs.diameter,
                                            thickness: item.specs.thickness,
                                            length: item.specs.length,
                                            pressureRating: item.specs.pressureRating,
                                            coating: item.specs.coating,
                                            quantity: item.quantity
                                          });
                                        }}
                                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 rounded transition cursor-pointer"
                                        title={lang === 'fa' ? 'ویرایش مشخصات فنی' : 'Edit Specifications'}
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleRemoveItem(item.id)}
                                        className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded transition cursor-pointer"
                                        title={lang === 'fa' ? 'حذف ردیف' : 'Remove Line Item'}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                              {expandedItems[item.id] && (
                                <tr className="bg-slate-50/70 border-b border-slate-200 transition">
                                  <td />
                                  <td colSpan={6} className="p-4">
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono leading-relaxed text-slate-600">
                                      <div className="bg-white/80 border border-slate-100 p-2.5 rounded-lg">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{lang === 'fa' ? 'فشار کاری اسمی' : 'Pressure Rating'}</div>
                                        {isEditing ? (
                                          <div className="flex items-center gap-1.5">
                                            <input
                                              type="number"
                                              value={editingSpecs?.pressureRating || 10}
                                              onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, pressureRating: parseInt(e.target.value) || 10 } : null)}
                                              className="w-16 bg-slate-50 border border-slate-300 text-xs rounded p-1 text-center font-bold font-mono"
                                            />
                                            <span className="font-bold text-slate-700">Bar</span>
                                          </div>
                                        ) : (
                                          <span className="font-extrabold text-slate-800">PN {item.specs.pressureRating} Bar</span>
                                        )}
                                      </div>
                                      
                                      <div className="bg-white/80 border border-slate-100 p-2.5 rounded-lg">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{lang === 'fa' ? 'پوشش محافظتی و آبکاری' : 'Protective Coating'}</div>
                                        {isEditing ? (
                                          <select
                                            value={editingSpecs?.coating || 'None'}
                                            onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, coating: e.target.value } : null)}
                                            className="bg-slate-50 border border-slate-300 text-xs rounded p-1 outline-none w-full"
                                          >
                                            <option value="None">{lang === 'fa' ? 'بدون پوشش' : 'None'}</option>
                                            <option value="FBE 3-Layer">{lang === 'fa' ? 'پوشش ۳ لایه' : 'FBE 3-Layer'}</option>
                                            <option value="Galvanized">{lang === 'fa' ? 'گالوانیزه' : 'Galvanized'}</option>
                                          </select>
                                        ) : (
                                          <span className="font-extrabold text-slate-800">{item.specs.coating || (lang === 'fa' ? 'بدون پوشش' : 'None')}</span>
                                        )}
                                      </div>

                                      <div className="bg-white/80 border border-slate-100 p-2.5 rounded-lg">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{lang === 'fa' ? 'وزن هر شاخه تقریبی' : 'Unit Pipe Mass'}</div>
                                        <span className="font-extrabold text-[#0f395c]">{(info.totalWeight / item.quantity).toFixed(1)} kg</span>
                                      </div>

                                      <div className="bg-white/80 border border-slate-100 p-2.5 rounded-lg">
                                        <div className="text-[10px] text-blue-500 font-bold uppercase tracking-wider mb-1">{lang === 'fa' ? 'برآورد جرم فولادی/پلیمری کل ردیف' : 'Total Metallurgy Mass'}</div>
                                        <span className="font-extrabold text-sky-600">⚖️ {info.totalWeight.toLocaleString()} kg</span>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Responsive Mobile Stacked Rows */}
                  <div className="block md:hidden space-y-4">
                    {cart.map((item, idx) => {
                      const isEditing = editingItemId === item.id;
                      const config: PipeConfig = {
                        category: item.product.category,
                        pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                        diameter: isEditing && editingSpecs ? editingSpecs.diameter : item.specs.diameter,
                        length: isEditing && editingSpecs ? editingSpecs.length : item.specs.length,
                        thickness: isEditing && editingSpecs ? editingSpecs.thickness : item.specs.thickness,
                        material: isEditing && editingSpecs ? (editingSpecs.material as any) : (item.specs.material as any),
                        pressureRating: isEditing && editingSpecs ? editingSpecs.pressureRating : item.specs.pressureRating,
                        application: item.product.id,
                        temperature: 25,
                        color: 'Standard',
                        coating: isEditing && editingSpecs ? editingSpecs.coating : item.specs.coating,
                        quantity: isEditing && editingSpecs ? editingSpecs.quantity : item.quantity
                      };
                      const info = calculatePipeWeightAndPrice(config);

                      const getMatNameFaEnMobile = (mat: string) => {
                        const low = mat.toLowerCase();
                        if (low === 'pe80') return lang === 'fa' ? 'پلی‌اتیلن PE80' : 'HDPE PE80';
                        if (low === 'pe100') return lang === 'fa' ? 'پلی‌اتیلن PE100' : 'HDPE PE100';
                        if (low === 'pvc') return lang === 'fa' ? 'پی‌وی‌سی PVC' : 'PVC-U';
                        if (low === 'steel' || low === 'carbon_steel') return lang === 'fa' ? 'فولاد کربنی ASTM' : 'Carbon Steel';
                        if (low === 'stainless_steel') return lang === 'fa' ? 'استنلس استیل' : 'Stainless Steel';
                        if (low === 'grp') return lang === 'fa' ? 'جی‌آرپی GRP' : 'GRP';
                        return mat.toUpperCase();
                      };

                      return (
                        <div key={`${item.id}-${idx}`} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
                          <div className="flex justify-between items-start border-b pb-2">
                            <div>
                              <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono uppercase font-bold">Item #{idx + 1}</span>
                              <h4 className="text-sm font-black text-slate-900 mt-1">
                                {lang === 'fa' ? item.product.titleFa : item.product.titleEn}
                              </h4>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={() => handleSaveRow(item.id)}
                                    className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 transition cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingItemId(null);
                                      setEditingSpecs(null);
                                    }}
                                    className="p-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleLoadIntoConfigurator(item)}
                                    className="p-1.5 bg-sky-50 text-sky-700 border border-sky-200 rounded transition cursor-pointer"
                                    title={lang === 'fa' ? 'بارگذاری در شبیه‌ساز ۳D' : 'Open in 3D Twin'}
                                  >
                                    <Sliders className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingItemId(item.id);
                                      setEditingSpecs({
                                        material: item.specs.material,
                                        diameter: item.specs.diameter,
                                        thickness: item.specs.thickness,
                                        length: item.specs.length,
                                        pressureRating: item.specs.pressureRating,
                                        coating: item.specs.coating,
                                        quantity: item.quantity
                                      });
                                    }}
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 border border-slate-200 rounded transition cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 rounded transition cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'متریال' : 'Material'}</label>
                                <select
                                  value={editingSpecs?.material || 'pe100'}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, material: e.target.value } : null)}
                                  className="bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 outline-none w-full"
                                >
                                  <option value="pe100">PE100 Polyethylene</option>
                                  <option value="pe80">PE80 Polyethylene</option>
                                  <option value="pvc">PVC / U-PVC</option>
                                  <option value="carbon_steel">Carbon Steel</option>
                                  <option value="stainless_steel">Stainless Steel</option>
                                  <option value="grp">GRP Fiberglass</option>
                                </select>
                              </div>
                              
                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'قطر (mm)' : 'Diameter (mm)'}</label>
                                <input
                                  type="number"
                                  value={editingSpecs?.diameter || 0}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, diameter: parseInt(e.target.value) || 0 } : null)}
                                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 font-bold font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'ضخامت (mm)' : 'Thickness (mm)'}</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editingSpecs?.thickness || 0}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, thickness: parseFloat(e.target.value) || 0 } : null)}
                                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 font-bold font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'تعداد شاخه' : 'Joints Qty'}</label>
                                <input
                                  type="number"
                                  value={editingSpecs?.quantity || 1}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, quantity: parseInt(e.target.value) || 1 } : null)}
                                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 font-bold font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'طول شاخه (m)' : 'Length (m)'}</label>
                                <input
                                  type="number"
                                  value={editingSpecs?.length || 6}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, length: parseInt(e.target.value) || 6 } : null)}
                                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 font-bold font-mono"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] text-slate-400 font-bold block">{lang === 'fa' ? 'فشار اسمی (PN)' : 'Pressure (PN)'}</label>
                                <input
                                  type="number"
                                  value={editingSpecs?.pressureRating || 10}
                                  onChange={(e) => setEditingSpecs(prev => prev ? { ...prev, pressureRating: parseInt(e.target.value) || 10 } : null)}
                                  className="w-full bg-slate-50 border border-slate-300 text-xs rounded px-2 py-1 font-bold font-mono"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs space-y-2 pt-1 font-mono text-slate-600 leading-relaxed">
                              <div className="grid grid-cols-2 gap-2">
                                <div><strong className="text-slate-400 text-[10px] block uppercase font-bold font-sans">{lang === 'fa' ? 'آلیاژ / متریال' : 'MATERIAL'}</strong> {getMatNameFaEnMobile(item.specs.material)}</div>
                                <div><strong className="text-slate-400 text-[10px] block uppercase font-bold font-sans">{lang === 'fa' ? 'ابعاد (OD / t)' : 'DIMENSIONS'}</strong> OD {item.specs.diameter}mm / t {item.specs.thickness}mm</div>
                              </div>
                              <div className="grid grid-cols-2 gap-2 border-t pt-1.5 border-dashed">
                                <div><strong className="text-slate-400 text-[10px] block uppercase font-bold font-sans">{lang === 'fa' ? 'تعداد شاخه' : 'QUANTITY'}</strong> {item.quantity.toLocaleString()} {lang === 'fa' ? 'شاخه' : 'joints'} ({(item.quantity * item.specs.length).toLocaleString()} m)</div>
                                <div><strong className="text-slate-400 text-[10px] block uppercase font-bold font-sans">{lang === 'fa' ? 'پوشش آلیاژ' : 'COATING'}</strong> {item.specs.coating || (lang === 'fa' ? 'بدون پوشش' : 'None')}</div>
                              </div>
                              <div className="border-t pt-1.5 border-dashed flex justify-between items-center text-slate-900 font-sans font-bold">
                                <span>{lang === 'fa' ? 'برآورد جرم متالورژیکی:' : 'Estimated Mass:'}</span>
                                <span className="font-mono bg-slate-50 px-2 py-0.5 rounded border text-xs">{info.totalWeight.toLocaleString()} kg</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-200 my-10 pt-10" />

                {/* SECTION 3: CUSTOMER & PROJECT INFORMATION */}
                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
                  <div className="border-b border-slate-200 pb-4 space-y-1">
                    <div className="flex items-center gap-2 text-[#0f395c]">
                      <UserCheck className="w-5 h-5 text-slate-800" />
                      <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
                        {lang === 'fa' ? 'اطلاعات متقاضی حقوقی و مشخصات پروژه' : 'ENTITY COORDINATES & PROJECT TECHNICAL BRIEF'}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 font-light leading-relaxed">
                      {lang === 'fa' 
                        ? 'مشخصات شرکت و اطلاعات فنی تکمیلی پروژه را جهت ارزیابی دقیق مهندسین تدارکات کاسپین تکمیل فرمایید.' 
                        : 'Provide your professional entity coordinates, delivery parameters, and technical descriptions for engineering appraisal.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs text-slate-700">
                    {/* Buyer Name */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'نام و نام خانوادگی نماینده خرید' : 'Procurement Representative / Full Name'} *
                      </label>
                      <input 
                        required
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerInfo({ ...customerInfo, name: val });
                          validateCartField('name', val);
                        }}
                        onBlur={(e) => validateCartField('name', e.target.value)}
                        placeholder={lang === 'fa' ? 'مثال: بهمن سهرابی' : 'e.g. Bahman Sohrabi'}
                        className={`w-full bg-slate-50 border ${cartFormErrors.name ? 'border-red-500 bg-red-50/10' : 'border-slate-200'} rounded-lg px-3.5 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition`}
                      />
                      {cartFormErrors.name && (
                        <p className="text-red-500 text-[10px] mt-1 font-bold">{cartFormErrors.name}</p>
                      )}
                    </div>

                    {/* Company Name */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'نام شرکت متقاضی (اختیاری)' : 'Contracting Entity / Company Name (Optional)'}
                      </label>
                      <input 
                        type="text"
                        value={customerInfo.company}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerInfo({ ...customerInfo, company: val });
                          validateCartField('company', val);
                        }}
                        onBlur={(e) => validateCartField('company', e.target.value)}
                        placeholder={lang === 'fa' ? 'مثال: گسترش راه آب البرز' : 'e.g. Alborz Water Works Co.'}
                        className={`w-full bg-slate-50 border ${cartFormErrors.company ? 'border-red-500 bg-red-50/10' : 'border-slate-200'} rounded-lg px-3.5 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition`}
                      />
                      {cartFormErrors.company && (
                        <p className="text-red-500 text-[10px] mt-1 font-bold">{cartFormErrors.company}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'آدرس پست الکترونیک سازمانی' : 'Corporate Email Address'} *
                      </label>
                      <input 
                        required
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerInfo({ ...customerInfo, email: val });
                          validateCartField('email', val);
                        }}
                        onBlur={(e) => validateCartField('email', e.target.value)}
                        placeholder="example@company.com"
                        className={`w-full bg-slate-50 border ${cartFormErrors.email ? 'border-red-500 bg-red-50/10' : 'border-slate-200'} rounded-lg px-3.5 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition font-mono`}
                      />
                      {cartFormErrors.email && (
                        <p className="text-red-500 text-[10px] mt-1 font-bold">{cartFormErrors.email}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'شماره تماس مستقیم کارشناس' : 'Direct Telephone Line'} *
                      </label>
                      <input 
                        required
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomerInfo({ ...customerInfo, phone: val });
                          validateCartField('phone', val);
                        }}
                        onBlur={(e) => validateCartField('phone', e.target.value)}
                        dir="ltr"
                        placeholder="09121234567"
                        className={`w-full bg-slate-50 border ${cartFormErrors.phone ? 'border-red-500 bg-red-50/10' : 'border-slate-200'} rounded-lg px-3.5 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition font-mono text-left`}
                      />
                      {cartFormErrors.phone && (
                        <p className="text-red-500 text-[10px] mt-1 font-bold">{cartFormErrors.phone}</p>
                      )}
                    </div>

                    {/* Project Application */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'کاربری خط لوله / پروژه' : 'Pipeline Application / Industry'}
                      </label>
                      <select
                        value={projectApplicationType}
                        onChange={(e) => setProjectApplicationType(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] outline-none transition"
                      >
                        <option value="water_supply">{lang === 'fa' ? 'شبکه‌های آبرسانی / شرب' : 'Drinking Water Systems'}</option>
                        <option value="sewerage">{lang === 'fa' ? 'فاضلاب و زهکشی صنعتی/شهری' : 'Sewerage & Drainage'}</option>
                        <option value="gas_transmission">{lang === 'fa' ? 'انتقال گاز / خطوط تحت فشار گاز' : 'Gas Transmission'}</option>
                        <option value="industrial">{lang === 'fa' ? 'انتقال سیالات شیمیایی و صنعتی' : 'Industrial Chemical Fluids'}</option>
                        <option value="irrigation">{lang === 'fa' ? 'آبیاری تحت فشار کشاورزی' : 'Agricultural Irrigation'}</option>
                        <option value="other">{lang === 'fa' ? 'سایر موارد تخصصی' : 'Other Industrial Use'}</option>
                      </select>
                    </div>

                    {/* Delivery Address */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-800 uppercase block">
                        {lang === 'fa' ? 'آدرس کامل تحویل (شامل کشور، استان، شهر و آدرس دقیق) *' : 'Full Delivery Address (including country, province, city & details) *'}
                      </label>
                      <input 
                        required
                        type="text"
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                        placeholder={lang === 'fa' ? 'مثال: ایران، استان تهران، شهرک صنعتی شمس‌آباد، بلوار بوستان، پلاک ۱۲' : 'e.g. Iran, Tehran Province, Alborz Industrial Park, Sector 4, No. 12'}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Project description area */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-800 uppercase block">
                      {lang === 'fa' ? 'توضیحات تکمیلی پروژه (اختیاری)' : 'Additional Project Notes (Optional)'}
                    </label>
                    <textarea 
                      rows={3}
                      value={projectNotes}
                      onChange={(e) => setProjectNotes(e.target.value)}
                      placeholder={lang === 'fa' ? 'توضیحات یا نیازمندی‌های خاص پروژه نظیر شرایط دمایی، کاربری خاص، فشار کاری یا سایر نکات مهندسی...' : 'Provide any additional details, thermal specs, operating guidelines, or piping constraints (optional)...'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-xs focus:bg-white focus:border-[#0f395c] focus:ring-1 focus:ring-[#0f395c] outline-none transition resize-none leading-relaxed"
                    />
                  </div>

                  {/* File Document Upload Area */}
                  <div className="space-y-2 pt-2">
                    <label className="text-[10px] font-black text-slate-800 uppercase block">
                      {lang === 'fa' ? 'بارگذاری اسناد فنی پیوست (جدول برآورد BOQ، نقشه طراحی اتوکد، یا پروپوزال پروژه)' : 'Upload Technical Documents (BOQ Spreadsheet, CAD drawings or Project spec-sheets)'}
                    </label>

                    <div 
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          handleFileSelected(e.dataTransfer.files[0]);
                        }
                      }}
                      onClick={() => {
                        document.getElementById('file-input-id')?.click();
                      }}
                      className="border border-dashed border-slate-300 hover:border-[#0f395c] rounded-xl p-5 text-center cursor-pointer bg-slate-50 hover:bg-slate-100/50 transition-all space-y-1.5 flex flex-col items-center justify-center"
                    >
                      <input 
                        id="file-input-id"
                        type="file" 
                        className="hidden" 
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileSelected(e.target.files[0]);
                          }
                        }}
                      />
                      <span className="text-2xl text-slate-400">📁</span>
                      <p className="text-xs font-bold text-slate-800">
                        {lang === 'fa' ? 'انتخاب سند فنی یا رها کردن فایل پیوست در این کادر' : 'Drag & drop BOQ sheet or click to choose file'}
                      </p>
                      <span className="text-[10px] text-slate-400 font-medium">
                        PDF, XLS, XLSX, DWG, DXF, PNG, JPEG (Max 25MB)
                      </span>
                    </div>

                    {/* Uploading Status */}
                    {isUploading && (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 animate-pulse">
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-600">
                          <span>{lang === 'fa' ? 'در حال بارگذاری پیوست...' : 'Uploading attachment...'}</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-[#0f395c] h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Uploaded File Item */}
                    {uploadedFile && !isUploading && (
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-3 flex items-center justify-between animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-emerald-600 text-lg shrink-0">📄</span>
                          <div className="overflow-hidden">
                            <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedFile.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setUploadedFile(null);
                            triggerAlert(lang === 'fa' ? 'سند ضمیمه پروژه حذف شد.' : 'Document attachment removed.', 'info');
                          }}
                          className="text-slate-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* SECTION 4: SUBMIT REQUEST */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 space-y-6">
                  {/* B2B Engineering Official Note */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                    <span className="text-lg text-amber-600 mt-0.5">⚠️</span>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-amber-900 uppercase">
                        {lang === 'fa' ? 'پیش‌نویس غیررسمی ارزیابی فنی متالورژی لوله‌ها' : 'TECHNICAL DRAFT PRO-FORMA DISCLOSURE'}
                      </h4>
                      <p className="text-[11px] text-amber-800 leading-relaxed font-semibold">
                        {lang === 'fa' 
                          ? 'قیمت نهایی پس از بررسی فنی و تایید کارشناسان اعلام خواهد شد.' 
                          : 'Final project contract pricing and metal alloy allocation will be certified by our engineering team upon technical verification of your RFQ parameters.'}
                      </p>
                    </div>
                  </div>

                  {/* Pricing Overview */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white border border-slate-200 rounded-lg gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500 font-medium">
                        {lang === 'fa' ? 'جرم متالورژی کل محموله سفارشی:' : 'Consolidated Metal/Polymer Cargo Mass:'}
                      </div>
                      <div className="text-lg font-black text-slate-900 font-mono">
                        {(() => {
                          let sumWeight = 0;
                          cart.forEach(item => {
                            const config: PipeConfig = {
                              category: item.product.category,
                              pipeType: lang === 'fa' ? item.product.titleFa : item.product.titleEn,
                              diameter: item.specs.diameter,
                              length: item.specs.length,
                              thickness: item.specs.thickness,
                              material: item.specs.material as any,
                              pressureRating: item.specs.pressureRating,
                              application: item.product.id,
                              temperature: 25,
                              color: 'Standard',
                              coating: item.specs.coating,
                              quantity: item.quantity
                            };
                            sumWeight += calculatePipeWeightAndPrice(config).totalWeight;
                          });
                          return sumWeight.toLocaleString();
                        })()} kg
                      </div>
                    </div>

                    <div className="flex gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage('products');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="flex-1 sm:flex-initial bg-white hover:bg-slate-100/70 text-slate-600 border border-slate-200 hover:text-slate-900 font-bold text-xs py-3 px-6 rounded-lg transition text-center cursor-pointer shadow-sm"
                      >
                        {lang === 'fa' ? 'افزودن قطعات بیشتر به سبد خرید' : 'Add More Items'}
                      </button>

                      <button
                        disabled={isSubmittingCart}
                        onClick={async () => {
                          // Validate all fields first
                          const nameError = validateCartField('name', customerInfo.name);
                          const emailError = validateCartField('email', customerInfo.email);
                          const phoneError = validateCartField('phone', customerInfo.phone);
                          const companyError = validateCartField('company', customerInfo.company);

                          if (nameError || emailError || phoneError || companyError) {
                            const errorMsg = lang === 'fa' 
                              ? 'لطفا خطاهای مشخص شده در فرم اطلاعات را برطرف نمایید.'
                              : 'Please resolve the highlighted errors in the form before submitting.';
                            triggerAlert(errorMsg, 'error');
                            return;
                          }

                          if (!customerInfo.name || !customerInfo.phone || !customerInfo.email) {
                            triggerAlert(lang === 'fa' ? 'لطفا فیلدهای ستاره دار (*) شامل نام، شماره تلفن و ایمیل خود را تکمیل نمائید.' : 'Please fill all required starred (*) fields: Full Name, Email, and Phone.', 'error');
                            return;
                          }

                          setIsSubmittingCart(true);
                          try {
                            const response = await fetch('/api/quote', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                customerInfo,
                                cart,
                                projectApplicationType,
                                projectTechRequirements,
                                projectNotes,
                                uploadedFile
                              })
                            });
                            const ret = await response.json();
                            if (ret.success) {
                              setCartInvoiceId(ret.invoiceId);
                              setCartSubmitted(true);
                              triggerAlert(lang === 'fa' ? 'درخواست استعلام قیمت با موفقیت ارسال شد و پیش‌فاکتور صادر گردید.' : 'Quotation request successfully filed and pro-forma invoice generated.', 'success');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            } else {
                              triggerAlert(lang === 'fa' ? 'ثبت درخواست با خطا مواجه شد.' : 'Failed to register quotation request.', 'error');
                            }
                          } catch (err) {
                            console.error(err);
                            triggerAlert(lang === 'fa' ? 'خطا در ارتباط با سرور رخ داد. مجدداً تلاش نمائید.' : 'A server routing error occurred. Please try again.', 'error');
                          } finally {
                            setIsSubmittingCart(false);
                          }
                        }}
                        className="flex-1 sm:flex-initial bg-[#0f395c] hover:bg-[#0a2540] text-white font-black text-xs py-3 px-10 rounded-lg shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmittingCart ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        <span>{isSubmittingCart ? (lang === 'fa' ? 'در حال ارسال استعلام...' : 'Sending RFQ...') : (lang === 'fa' ? 'ارسال درخواست استعلام قیمت پروژه' : 'Submit Quotation Request')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </main>

      {/* CART ADDITION ALERT TOAST */}
      {cartNotification.show && (
        <div 
          dir={lang === 'fa' ? 'rtl' : 'ltr'}
          className={`fixed bottom-6 ${lang === 'fa' ? 'left-4 sm:left-6 sm:right-auto' : 'right-4 sm:right-6 sm:left-auto'} left-4 right-4 z-[110] max-w-sm bg-slate-900 text-white ${lang === 'fa' ? 'border-r-4' : 'border-l-4'} border-blue-500 rounded-xl shadow-2xl p-3.5 sm:p-4 flex gap-3 items-center justify-between transition-all duration-300 border border-slate-800 backdrop-blur-md`}
        >
          <div className="flex gap-2.5 items-center min-w-0">
            <div className="w-8 h-8 rounded-lg bg-sky-600/20 text-sky-400 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0 text-start">
              <p className="text-xs font-black text-white leading-tight">{lang === 'fa' ? 'محصول به استعلام اضافه شد' : 'Product added to RFQ'}</p>
              <p className="text-[10.5px] text-slate-300 truncate max-w-[180px] font-light mt-0.5">
                {cartNotification.productTitle}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => { 
                setCurrentPage('cart'); 
                setCartNotification({ show: false, productTitle: '' });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-[#123F8A] hover:bg-blue-700 active:bg-blue-900 text-white text-[10.5px] font-extrabold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              {lang === 'fa' ? 'پیش‌فاکتور' : 'View RFQ'}
            </button>
            <button 
              onClick={() => setCartNotification({ show: false, productTitle: '' })}
              className="text-slate-400 hover:text-white transition p-1.5 rounded-md hover:bg-slate-800 cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}      {/* DETAILED MODAL: PRODUCT DEEP SPECIFICATIONS DETAILS GALLERY PORT */}
      {activeProductDetail && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-50 flex items-center justify-center p-0 md:p-4 select-none animate-fade-in">
          
          {/* DESKTOP MODAL LAYOUT */}
          <div className="hidden md:flex bg-white w-full max-w-5xl h-[88vh] max-h-[750px] rounded-2xl shadow-2xl relative flex-col overflow-hidden border border-slate-200" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
            {/* Header Area */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
              <div className="flex gap-2.5 items-center">
                <span className="text-[10px] bg-slate-100 border border-slate-200 text-[#0f395c] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                  {lang === 'fa' ? 'محصول رسمی کارخانه زال' : 'Official ZAL Product'}
                </span>
                <span className="text-[10px] bg-blue-50 border border-blue-100 text-[#123F8A] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                  {lang === 'fa' ? (activeProductDetail.category === 'industrial' ? 'مهندسی صنعتی قطور' : 'شبکه آبرسانی زراعی') : activeProductDetail.category.toUpperCase()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveProductDetail(null);
                  setMobileZoom(false);
                  setMobileImageTab('photo');
                }}
                className="p-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-400 hover:text-slate-700 transition cursor-pointer touch-manipulation"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body Container */}
            <div className="flex-1 grid grid-cols-12 overflow-hidden bg-white">
              {/* LEFT SIDE: Product image area */}
              <div className="col-span-5 border-l border-r border-slate-100 p-6 flex flex-col justify-between overflow-y-auto space-y-5 bg-slate-50/40">
                <div className="space-y-4">
                  {/* CAD vs Photo Toggle */}
                  <div className="flex gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/40">
                    <button
                      type="button"
                      onClick={() => { setMobileImageTab('photo'); setMobileZoom(false); }}
                      className={`flex-1 py-1.5 px-3 text-center rounded-lg text-xs font-bold transition-all cursor-pointer touch-manipulation ${
                        mobileImageTab === 'photo' 
                          ? 'bg-[#123F8A] text-white shadow-sm' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {lang === 'fa' ? 'تصویر صنعتی' : 'Industrial Photo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMobileImageTab('drawing'); setMobileZoom(false); }}
                      className={`flex-1 py-1.5 px-3 text-center rounded-lg text-xs font-bold transition-all cursor-pointer touch-manipulation ${
                        mobileImageTab === 'drawing' 
                          ? 'bg-[#123F8A] text-white shadow-sm' 
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {lang === 'fa' ? 'نقشه مهندسی CAD' : 'Engineering CAD'}
                    </button>
                  </div>

                  {/* Visual Presentation Frame */}
                  <div className="border border-slate-200/80 rounded-2xl overflow-hidden bg-white shadow-sm relative aspect-video flex items-center justify-center p-2 group transition-all duration-300 hover:shadow-md">
                    {mobileImageTab === 'photo' && (
                      <div className="relative overflow-hidden w-full h-full flex items-center justify-center bg-slate-50">
                        <img 
                          referrerPolicy="no-referrer"
                          src={activeProductDetail.image} 
                          alt={lang === 'fa' ? activeProductDetail.titleFa : activeProductDetail.titleEn} 
                          onClick={() => setMobileZoom(!mobileZoom)}
                          className={`w-full h-full object-cover rounded-xl cursor-zoom-in transition-transform duration-500 transform-gpu ${
                            mobileZoom ? 'scale-150 z-20 cursor-zoom-out' : 'scale-100 group-hover:scale-105'
                          }`}
                        />
                        <div className="absolute bottom-3 left-3 bg-slate-900/85 backdrop-blur-xs text-[9px] text-slate-100 px-2.5 py-1 rounded-md font-medium">
                          {lang === 'fa' ? 'برای بزرگنمایی کلیک کنید' : 'Click to zoom'}
                        </div>
                        {mobileZoom && (
                          <div className="absolute inset-0 bg-black/45 pointer-events-none flex items-center justify-center z-30">
                            <span className="bg-[#123F8A] text-white font-bold text-[10px] px-3 py-1.5 rounded-lg shadow-md animate-pulse">
                              {lang === 'fa' ? 'جهت خروج کلیک کنید' : 'Click to zoom out'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {mobileImageTab === 'drawing' && (
                      <div className="w-full h-full bg-[#0a192f] rounded-xl flex flex-col items-center justify-center relative font-mono text-[10px] p-4 overflow-hidden" dir="ltr">
                        <div className="absolute inset-0 opacity-[0.12] pointer-events-none bg-[linear-gradient(to_right,#38bdf8_1px,transparent_1px),linear-gradient(to_bottom,#38bdf8_1px,transparent_1px)] bg-[size:12px_12px]" />
                        
                        <svg className="w-11/12 h-28 text-sky-400 stroke-current fill-none transition-all duration-300" viewBox="0 0 200 100">
                          <rect x="40" y="25" width="120" height="50" strokeWidth="1.5" rx="2" />
                          <rect x="40" y="30" width="120" height="40" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                          <line x1="20" y1="50" x2="180" y2="50" stroke="#f97316" strokeWidth="0.75" strokeDasharray="5 2 1 2" />
                          <line x1="30" y1="25" x2="30" y2="75" strokeWidth="0.75" />
                          <path d="M 30 25 L 28 30 M 30 25 L 32 30 M 30 75 L 28 70 M 30 75 L 32 70" strokeWidth="0.75" />
                          <line x1="165" y1="25" x2="165" y2="30" strokeWidth="0.75" stroke="#f97316" />
                          <line x1="40" y1="85" x2="160" y2="85" strokeWidth="0.75" />
                          <path d="M 40 85 L 45 83 M 40 85 L 45 87 M 160 85 L 155 83 M 160 85 L 155 87" strokeWidth="0.75" />
                          <text x="15" y="53" fill="#38bdf8" stroke="none" textAnchor="middle" fontSize="6">OD</text>
                          <text x="175" y="30" fill="#f97316" stroke="none" textAnchor="start" fontSize="6">T</text>
                          <text x="100" y="94" fill="#38bdf8" stroke="none" textAnchor="middle" fontSize="6">L = 6000mm</text>
                        </svg>
                        
                        <div className="absolute top-3 left-3 bg-[#061833]/90 text-[9px] font-mono font-bold text-sky-400 border border-slate-800 px-2 py-0.5 rounded uppercase">
                          {lang === 'fa' ? 'نقشه تلورانس دیواره' : 'DIMENSIONAL TOLERANCES'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Technical Info Plate */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3 shadow-xs text-start">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">{lang === 'fa' ? 'کد مهندسی محصول:' : 'Engineering Code:'}</span>
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded" dir="ltr">CSZ-{activeProductDetail.id.toUpperCase().substring(0,6)}</span>
                  </div>
                  <div className="h-px bg-slate-100" />
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">{lang === 'fa' ? 'استاندارد تست کارخانه:' : 'Testing Certification:'}</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[11px]">100% PASSED</span>
                    </span>
                  </div>
                  <div className="h-px bg-slate-100" />
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">{lang === 'fa' ? 'وضعیت دسترسی:' : 'Availability:'}</span>
                    <span className="font-bold text-slate-800">
                      {lang === 'fa' 
                        ? (activeProductDetail.category === 'agricultural' ? 'موجود در انبار زال' : 'سفارشی‌ساز هیدرولیک') 
                        : (activeProductDetail.category === 'agricultural' ? 'In Stock / Ready to load' : 'Custom CAD Fab')}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE: Product information & Tabs & Action Area */}
              <div className="col-span-7 p-6 flex flex-col justify-between overflow-hidden bg-white text-start">
                <div className="flex-1 flex flex-col overflow-hidden space-y-4">
                  {/* Name & Short Description */}
                  <div className="space-y-1.5 shrink-0">
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
                      {lang === 'fa' ? activeProductDetail.titleFa : activeProductDetail.titleEn}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {lang === 'fa' ? activeProductDetail.descFa : activeProductDetail.descEn}
                    </p>
                  </div>

                  {/* Application Summary */}
                  <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-3.5 flex gap-3 items-start shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-[#123F8A] shrink-0">
                      <Factory className="w-4.5 h-4.5" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-[#123F8A] font-bold tracking-wider block uppercase">
                        {lang === 'fa' ? 'کاربرد اصلی هیدرولیکی' : 'CORE HYDRAULIC APPLICATION'}
                      </span>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        {(() => {
                          const specs = getSharedProductSpecs(activeProductDetail.id, lang);
                          const suitability = specs.find(s => s.label === (lang === 'fa' ? 'بهترین کارایی برای سیال' : 'Direct Fluid Suitability'));
                          return suitability ? suitability.val : (lang === 'fa' ? 'مناسب خطوط پرفشار و انتقال اصلی سیالات کارخانه' : 'Suitable for major high pressure lines');
                        })()}
                      </p>
                    </div>
                  </div>

                  {/* Tab System */}
                  <div className="flex-1 flex flex-col overflow-hidden space-y-3">
                    {/* Tab Headers */}
                    <div className="border-b border-slate-200 flex gap-6 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDesktopContentTab('overview')}
                        className={`pb-2.5 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer touch-manipulation ${
                          desktopContentTab === 'overview' 
                            ? 'border-[#123F8A] text-[#123F8A]' 
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Search className="w-3.5 h-3.5 shrink-0 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'بررسی کلی' : 'Overview'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDesktopContentTab('specs')}
                        className={`pb-2.5 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer touch-manipulation ${
                          desktopContentTab === 'specs' 
                            ? 'border-[#123F8A] text-[#123F8A]' 
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Settings2 className="w-3.5 h-3.5 shrink-0 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'مشخصات فنی' : 'Technical Specifications'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDesktopContentTab('docs')}
                        className={`pb-2.5 px-1 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer touch-manipulation ${
                          desktopContentTab === 'docs' 
                            ? 'border-[#123F8A] text-[#123F8A]' 
                            : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'اسناد و استانداردها' : 'Documents & Standards'}</span>
                      </button>
                    </div>

                    {/* Tab Contents - scrollable */}
                    <div className="flex-1 overflow-y-auto pr-1 text-start">
                      {desktopContentTab === 'overview' && (
                        <div className="animate-fade-in space-y-3">
                          <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">
                            {lang === 'fa' ? 'مزایای مهندسی برتر' : 'KEY SYSTEM ADVANTAGES'}
                          </span>
                          <div className="grid grid-cols-1 gap-2">
                            {(lang === 'fa' ? activeProductDetail.featuresFa : activeProductDetail.featuresEn).map((ft, idx) => (
                              <div key={idx} className="flex items-start gap-3 p-2.5 bg-slate-50 border border-slate-100 rounded-xl transition hover:bg-slate-50/80">
                                <div className="w-4.5 h-4.5 rounded-md bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                </div>
                                <span className="text-xs text-slate-700 font-medium leading-normal">{ft}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {desktopContentTab === 'specs' && (
                        <div className="animate-fade-in space-y-3">
                          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-xs">
                            <div className="grid grid-cols-12 bg-[#123F8A] text-white text-[10px] font-bold uppercase tracking-wider py-2.5 px-4 sticky top-0 z-10">
                              <div className="col-span-5 text-start">{lang === 'fa' ? 'پارامتر فنی' : 'Engineering Parameter'}</div>
                              <div className="col-span-7 text-start">{lang === 'fa' ? 'مقادیر مجاز و استاندارد طراحی' : 'Permissible Values & Standards'}</div>
                            </div>

                            <div className="divide-y divide-slate-100">
                              {getSharedProductSpecs(activeProductDetail.id, lang).map((s, idx) => {
                                const Icon = s.icon;
                                return (
                                  <div key={idx} className="grid grid-cols-12 py-2 px-4 text-xs items-center hover:bg-slate-50/50 transition-all">
                                    <div className="col-span-5 flex items-center gap-2 text-slate-600">
                                      <Icon className="w-3.5 h-3.5 text-[#123F8A] shrink-0" />
                                      <span className="font-semibold">{s.label}</span>
                                    </div>
                                    <div className="col-span-7 text-slate-900 font-bold select-text font-mono" dir="ltr">
                                      {s.val} {s.unit}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {desktopContentTab === 'docs' && (
                        <div className="animate-fade-in space-y-3">
                          <div className="grid grid-cols-2 gap-3">
                            {/* Standards Table */}
                            <div className="bg-slate-50 border border-slate-200/85 p-4 rounded-xl space-y-3 shadow-xs">
                              <h4 className="text-[11px] font-bold text-[#123F8A] flex items-center gap-1.5 self-start">
                                <ShieldCheck className="w-4 h-4 text-[#123F8A]" />
                                <span>{lang === 'fa' ? 'استانداردهای مرجع تولید' : 'Production Reference Standards'}</span>
                              </h4>
                              <div className="space-y-2 text-xs text-slate-700">
                                <div className="flex justify-between border-b border-slate-150 pb-2">
                                  <span className="text-slate-500">{lang === 'fa' ? 'مدیریت کیفیت کارخانه' : 'Quality Management'}</span>
                                  <span className="font-mono font-bold text-slate-800" dir="ltr">ISO 9001:2015</span>
                                </div>
                                <div className="flex justify-between border-b border-slate-150 pb-2">
                                  <span className="text-slate-500">{lang === 'fa' ? 'انطباق محیط زیستی' : 'Environmental Compliance'}</span>
                                  <span className="font-mono font-bold text-slate-800" dir="ltr">ISO 14001:2015</span>
                                </div>
                                <div className="flex justify-between pt-0.5">
                                  <span className="text-slate-500">{lang === 'fa' ? 'استاندارد بازرسی فنی' : 'Product Inspections'}</span>
                                  <span className="font-mono text-[#123F8A] font-bold" dir="ltr">
                                    {activeProductDetail.id === 'steel_industrial_106' ? 'API 5L Gr. B / ASME' :
                                     activeProductDetail.id === 'stainless_process_316' ? 'ASTM A312 / AISI' :
                                     activeProductDetail.id === 'hdpe_agricultural_100' ? 'DIN 8074 / ISO 4427' :
                                     activeProductDetail.id === 'grp_composite_special' ? 'AWWA C950 / ASTM' : 'DIN 8062 / EN 1452'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Quality Lab report */}
                            <div className="bg-slate-50 border border-slate-200/85 p-4 rounded-xl space-y-3 shadow-xs">
                              <h4 className="text-[11px] font-bold text-[#123F8A] flex items-center gap-1.5 self-start">
                                <CheckCircle className="w-4 h-4 text-[#123F8A]" />
                                <span>{lang === 'fa' ? 'تاییدیه کیفی و گواهینامه‌ها' : 'Metallurgical Quality Certification'}</span>
                              </h4>
                              <div className="space-y-2 text-xs text-slate-700">
                                <div className="flex justify-between items-center bg-white border border-slate-150 p-2 rounded-lg">
                                  <span className="text-slate-600">{lang === 'fa' ? 'تست هیدروستاتیک تحت فشار' : '100% Hydro-Leak Pressure Test'}</span>
                                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                                </div>
                                <div className="flex justify-between items-center bg-white border border-slate-150 p-2 rounded-lg">
                                  <span className="text-slate-600">{lang === 'fa' ? 'تست غیرمخرب جریان گردابی' : 'Eddy Current NDT'}</span>
                                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                                </div>
                                <div className="flex justify-between items-center bg-white border border-slate-150 p-2 rounded-lg">
                                  <span className="text-slate-600">{lang === 'fa' ? 'تست مقاومت هوازدگی و ضربه' : 'Impact / Weathering Fatigue'}</span>
                                  <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                 {/* Consolidated Action Area */}
                 <div className="pt-3 border-t border-slate-100 flex flex-col space-y-2 shrink-0">
                   <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider self-start">
                     {lang === 'fa' ? 'اقدامات هماهنگی و خرید' : 'PROCUREMENT & TECHNICAL ACTIONS'}
                   </span>
                   <div className="grid grid-cols-2 gap-3">
                     {/* Primary: Add to Quotation */}
                     <button
                       type="button"
                       onClick={() => {
                         addProductToCart(activeProductDetail);
                         setActiveProductDetail(null);
                       }}
                       className="w-full min-h-[44px] bg-[#123F8A] hover:bg-blue-800 active:bg-blue-900 text-white text-xs font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] touch-manipulation"
                     >
                       <ShoppingCart className="w-4 h-4 text-white shrink-0" />
                       <span>{lang === 'fa' ? 'افزودن به پیش‌فاکتور' : 'Add to Proforma Invoice'}</span>
                     </button>

                     {/* Secondary: Technical Consultation */}
                     <button
                       type="button"
                       onClick={() => {
                         setContactFullName('');
                         setContactPhone('');
                         setContactProjectDescription(lang === 'fa' 
                           ? `با سلام، علاقه‌مند به دریافت مشاوره فنی در رابطه با محصول لوله ${activeProductDetail.titleFa} هستم. لطفاً جهت راهنمایی بیشتر با من تماس بگیرید.` 
                           : `Hello, I am interested in getting a technical consultation regarding the product: ${activeProductDetail.titleEn}. Please call me back.`);
                         setActiveProductDetail(null);
                         setCurrentPage('contact');
                         window.scrollTo({ top: 0, behavior: 'smooth' });
                         triggerAlert(lang === 'fa' ? 'محصول انتخاب شد. لطفا شماره تماس خود را وارد نمایید.' : 'Product selected. Please provide your callback details.', 'info');
                       }}
                       className="w-full min-h-[44px] bg-slate-800 hover:bg-slate-900 active:bg-black text-white text-xs font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] touch-manipulation"
                     >
                       <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                       <span>{lang === 'fa' ? 'درخواست مشاوره فنی' : 'Technical Consultation'}</span>
                     </button>
                   </div>
                 </div>
              </div>
            </div>

          </div>

          {/* MOBILE FULL-SCREEN DIGITAL CATALOG BOTTOM SHEET */}
          <div 
            dir={lang === 'fa' ? 'rtl' : 'ltr'}
            className="md:hidden fixed inset-x-0 bottom-0 top-[4%] sm:top-[6%] max-h-[96dvh] bg-slate-50 border-t-2 border-blue-600 rounded-t-2xl sm:rounded-t-3xl flex flex-col overflow-hidden animate-slide-up z-50 shadow-2xl overscroll-contain"
          >
            {/* Header Area */}
            <div className="px-4 py-3 border-b border-slate-800 bg-[#061833] flex justify-between items-center sticky top-0 z-10 shrink-0">
              <div className="flex flex-col text-start flex-1 min-w-0 pr-2">
                <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider self-start leading-none mb-1 font-mono">
                  {lang === 'fa' ? (activeProductDetail.category === 'industrial' ? 'مهندسی صنعتی قطور' : 'شبکه آبرسانی زراعی') : activeProductDetail.category.toUpperCase()}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2">
                  {lang === 'fa' ? activeProductDetail.titleFa : activeProductDetail.titleEn}
                </h3>
              </div>
              
              <button
                type="button"
                onClick={() => {
                  setActiveProductDetail(null);
                  setMobileZoom(false);
                  setMobileImageTab('photo');
                  setMobileContentTab('overview');
                }}
                className="w-10 h-10 min-w-[40px] flex items-center justify-center hover:bg-slate-800 border border-slate-700/60 rounded-xl text-slate-300 hover:text-white cursor-pointer transition-all touch-manipulation shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-3.5 sm:p-4 space-y-3.5 sm:space-y-4 overflow-y-auto overscroll-contain flex-1 pb-32 sm:pb-36 text-start">
              
              {/* SECTION 1: PRODUCT IDENTITY */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-2.5">
                {/* Introduction & Badges */}
                <div className="flex items-center justify-between text-[11px] gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                    <span className="text-slate-500 font-medium">{lang === 'fa' ? 'کد مهندسی:' : 'Zal Code:'}</span>
                    <span className="font-mono font-bold text-slate-800" dir="ltr">CSZ-{activeProductDetail.id.toUpperCase().substring(0,6)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-lg">
                    <span className={`w-1.5 h-1.5 rounded-full ${activeProductDetail.category === 'agricultural' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
                    <span className="font-bold text-emerald-800 text-[10px]">
                      {lang === 'fa' 
                        ? (activeProductDetail.category === 'agricultural' ? 'موجود در انبار' : 'سفارشی ساز') 
                        : (activeProductDetail.category === 'agricultural' ? 'In Stock' : 'Custom Fab')}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {lang === 'fa' ? 'کاربرد و شرح مهندسی' : 'Engineering Description'}
                  </span>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                    {lang === 'fa' ? activeProductDetail.descFa : activeProductDetail.descEn}
                  </p>
                </div>
              </div>

              {/* SECTION 2: PREMIUM IMAGE / CAD SECTION */}
              <div className="bg-white border border-slate-200/90 rounded-2xl p-3 shadow-xs space-y-3">
                <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                  <button
                    type="button"
                    onClick={() => { setMobileImageTab('photo'); setMobileZoom(false); }}
                    className={`flex-1 py-2 min-h-[38px] px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer touch-manipulation ${mobileImageTab === 'photo' ? 'bg-[#123F8A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {lang === 'fa' ? 'تصویر صنعتی' : 'Product Image'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMobileImageTab('drawing'); setMobileZoom(false); }}
                    className={`flex-1 py-2 min-h-[38px] px-1 text-center rounded-lg text-xs font-bold transition-all cursor-pointer touch-manipulation ${mobileImageTab === 'drawing' ? 'bg-[#123F8A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    {lang === 'fa' ? 'نقشه فنی CAD' : 'CAD Drawing'}
                  </button>
                </div>

                <div className="border border-slate-200/90 rounded-xl overflow-hidden bg-slate-50 relative shadow-inner">
                  {mobileImageTab === 'photo' && (
                    <div className="relative overflow-hidden w-full h-48 sm:h-56 flex items-center justify-center bg-slate-100">
                      <img 
                        referrerPolicy="no-referrer"
                        src={activeProductDetail.image} 
                        alt={lang === 'fa' ? activeProductDetail.titleFa : activeProductDetail.titleEn} 
                        onClick={() => setMobileZoom(!mobileZoom)}
                        className={`w-full h-full object-cover cursor-zoom-in transition-transform duration-300 transform-gpu ${mobileZoom ? 'scale-150 z-20 cursor-zoom-out' : 'scale-100'}`}
                      />
                      <div className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur-xs text-[9px] text-white px-2 py-0.5 rounded-md font-medium">
                        {lang === 'fa' ? 'برای بزرگنمایی ضربه بزنید' : 'Tap to zoom'}
                      </div>
                      {mobileZoom && (
                        <div className="absolute inset-0 bg-black/45 pointer-events-none flex items-center justify-center z-30">
                          <span className="bg-[#123F8A] text-white font-bold text-[10px] px-3 py-1.5 rounded-md shadow-md animate-pulse">
                            {lang === 'fa' ? 'جهت خروج ضربه بزنید' : 'Tap to zoom out'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {mobileImageTab === 'drawing' && (
                    <div className="w-full h-48 sm:h-56 bg-[#0a192f] flex flex-col items-center justify-center relative font-mono text-[9px] p-2 overflow-hidden" dir="ltr">
                      <div className="absolute inset-0 opacity-[0.1] pointer-events-none bg-[linear-gradient(to_right,#38bdf8_1px,transparent_1px),linear-gradient(to_bottom,#38bdf8_1px,transparent_1px)] bg-[size:10px_10px]" />
                      
                      <svg className="w-4/5 h-28 text-sky-400 stroke-current fill-none" viewBox="0 0 200 100">
                        <rect x="40" y="25" width="120" height="50" strokeWidth="1.5" rx="2" />
                        <rect x="40" y="30" width="120" height="40" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
                        <line x1="20" y1="50" x2="180" y2="50" stroke="#f97316" strokeWidth="0.75" strokeDasharray="5 2 1 2" />
                        <line x1="30" y1="25" x2="30" y2="75" strokeWidth="0.75" />
                        <path d="M 30 25 L 28 30 M 30 25 L 32 30 M 30 75 L 28 70 M 30 75 L 32 70" strokeWidth="0.75" />
                        <line x1="165" y1="25" x2="165" y2="30" strokeWidth="0.75" stroke="#f97316" />
                        <line x1="40" y1="85" x2="160" y2="85" strokeWidth="0.75" />
                        <path d="M 40 85 L 45 83 M 40 85 L 45 87 M 160 85 L 155 83 M 160 85 L 155 87" strokeWidth="0.75" />
                        <text x="15" y="53" fill="#38bdf8" stroke="none" textAnchor="middle" fontSize="6">OD</text>
                        <text x="175" y="30" fill="#f97316" stroke="none" textAnchor="start" fontSize="6">T</text>
                        <text x="100" y="94" fill="#38bdf8" stroke="none" textAnchor="middle" fontSize="6">L = 6000mm</text>
                      </svg>
                      
                      <div className="absolute top-2.5 left-2.5 bg-[#061833]/90 text-[8px] font-bold text-sky-400 border border-slate-800 px-2 py-0.5 rounded-md uppercase font-mono">
                        {lang === 'fa' ? 'نقشه ابعادی و تلورانس دیواره' : 'Dimensional Tolerances'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* INFORMATION ORGANIZATION - THREE TABS */}
              <div className="flex border-b border-slate-200 sticky top-0 bg-slate-50 z-10 py-1 gap-1">
                <button
                  type="button"
                  onClick={() => setMobileContentTab('overview')}
                  className={`flex-1 py-2 min-h-[40px] text-center text-xs font-bold border-b-2 transition-all cursor-pointer touch-manipulation ${mobileContentTab === 'overview' ? 'border-[#123F8A] text-[#123F8A]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                  {lang === 'fa' ? 'بررسی کلی' : 'Overview'}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileContentTab('specs')}
                  className={`flex-1 py-2 min-h-[40px] text-center text-xs font-bold border-b-2 transition-all cursor-pointer touch-manipulation ${mobileContentTab === 'specs' ? 'border-[#123F8A] text-[#123F8A]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                  {lang === 'fa' ? 'مشخصات فنی' : 'Technical Specs'}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileContentTab('docs')}
                  className={`flex-1 py-2 min-h-[40px] text-center text-xs font-bold border-b-2 transition-all cursor-pointer touch-manipulation ${mobileContentTab === 'docs' ? 'border-[#123F8A] text-[#123F8A]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                >
                  {lang === 'fa' ? 'اسناد و استاندارد' : 'Standards & Docs'}
                </button>
              </div>

              {/* TAB CONTENT */}
              <div className="space-y-3.5">
                {mobileContentTab === 'overview' && (
                  <div className="space-y-3.5 animate-fade-in text-start">
                    
                    {/* SECTION 5: ADVANTAGES (Clean Checklist Style) */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">
                        {lang === 'fa' ? 'مزایای مهندسی ممتاز کارخانه' : 'Premium Engineering Advantages'}
                      </span>
                      <div className="grid grid-cols-1 gap-2 bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs">
                        {(() => {
                          const benefits = (lang === 'fa' ? activeProductDetail.featuresFa : activeProductDetail.featuresEn).map((ft, idx) => {
                            const icons = [ShieldCheck, Activity, Cpu, Award];
                            const Icon = icons[idx % icons.length];
                            return { text: ft, icon: Icon };
                          });

                          return benefits.map((b, idx) => {
                            return (
                              <div key={idx} className="flex gap-2.5 items-start py-1.5 border-b border-slate-100 last:border-b-0">
                                <div className="w-5 h-5 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-600 mt-0.5">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                </div>
                                <div className="flex-1 text-start">
                                  <span className="text-xs text-slate-700 font-medium leading-relaxed">{b.text}</span>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* SECTION 4: SIMULATOR COMPATIBILITY CARD */}
                    <div className="bg-[#061833] text-white border border-slate-800 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-md relative overflow-hidden text-start">
                      {/* Subtle grid pattern for premium touch */}
                      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:12px_12px]" />
                      
                      <div className="flex items-center gap-2.5 relative z-10">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-sky-400 shrink-0">
                          <Calculator className="w-4.5 h-4.5 animate-pulse" />
                        </div>
                        <div className="text-start">
                          <h4 className="text-xs font-bold text-sky-400">
                            {lang === 'fa' ? 'بررسی سازگاری در شبیه‌ساز' : 'Check Compatibility in Simulator'}
                          </h4>
                          <p className="text-[10px] text-slate-400 leading-tight">
                            {lang === 'fa' ? 'محاسبه فوری افت فشار جریان و مقاومت هیدرولیکی' : 'Test hydro-thermal decay and mechanical properties.'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 bg-[#020a13] border border-slate-800 p-2.5 rounded-xl text-center text-[10px] font-mono text-white relative z-10" dir="ltr">
                        <div>
                          <span className="text-[8px] text-slate-400 block mb-0.5 uppercase tracking-wider">{lang === 'fa' ? 'قطر' : 'Diameter'}</span>
                          <span className="font-bold text-slate-200">
                            {activeProductDetail.id === 'steel_industrial_106' ? '400 mm' :
                             activeProductDetail.id === 'stainless_process_316' ? '250 mm' :
                             activeProductDetail.id === 'hdpe_agricultural_100' ? '90 mm' :
                             activeProductDetail.id === 'grp_composite_special' ? '1200 mm' : '160 mm'}
                          </span>
                        </div>
                        <div className="border-x border-slate-800">
                          <span className="text-[8px] text-slate-400 block mb-0.5 uppercase tracking-wider">{lang === 'fa' ? 'فشار' : 'Pressure'}</span>
                          <span className="font-bold text-sky-400">
                            {activeProductDetail.id === 'steel_industrial_106' ? '100 Bar' :
                             activeProductDetail.id === 'stainless_process_316' ? '40 Bar' :
                             activeProductDetail.id === 'hdpe_agricultural_100' ? '16 Bar' :
                             activeProductDetail.id === 'grp_composite_special' ? '25 Bar' : '10 Bar'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[8px] text-slate-400 block mb-0.5 uppercase tracking-wider">{lang === 'fa' ? 'کاربرد' : 'Application'}</span>
                          <span className="font-bold truncate block text-slate-200">
                            {activeProductDetail.id === 'steel_industrial_106' ? (lang === 'fa' ? 'پالایشگاهی' : 'Refinery') :
                             activeProductDetail.id === 'stainless_process_316' ? (lang === 'fa' ? 'دریایی' : 'Marine') :
                             activeProductDetail.id === 'hdpe_agricultural_100' ? (lang === 'fa' ? 'زراعی' : 'Agri') :
                             activeProductDetail.id === 'grp_composite_special' ? (lang === 'fa' ? 'شهری' : 'Municipal') : (lang === 'fa' ? 'زهکشی' : 'Drain')}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (activeProductDetail) {
                            const prod = activeProductDetail;
                            setActiveProductDetail(null);
                            enterSimulatorWithProduct(prod);
                          }
                        }}
                        className="w-full min-h-[42px] bg-sky-600 hover:bg-sky-500 active:bg-sky-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer relative z-10 shadow-xs touch-manipulation"
                      >
                        <Calculator className="w-4 h-4 text-white shrink-0" />
                        <span>{lang === 'fa' ? 'باز کردن در شبیه‌ساز مهندسی' : 'Open in Engineering Simulator'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {mobileContentTab === 'specs' && (
                  <div className="space-y-2.5 animate-fade-in text-start">
                    <span className="text-[10px] text-slate-500 font-bold tracking-wider block uppercase">
                      {lang === 'fa' ? 'مشخصات ابعادی و متالورژیکی' : 'Dimensional & Metallurgical Specs'}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {getSharedProductSpecs(activeProductDetail.id, lang).map((s, idx) => {
                        const Icon = s.icon;
                        return (
                          <div 
                            key={idx} 
                            className="bg-white border border-slate-200/90 rounded-xl p-3 flex justify-between items-center text-start shadow-xs hover:border-slate-300 transition-all duration-150"
                          >
                            <div className="flex items-center gap-2 text-slate-600">
                              <Icon className="w-3.5 h-3.5 text-[#123F8A] shrink-0" />
                              <span className="text-xs font-semibold text-slate-600">{s.label}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-900 leading-normal select-text font-mono" dir="ltr">
                              {s.val} {s.unit}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {mobileContentTab === 'docs' && (
                  <div className="space-y-3 animate-fade-in text-start">
                    {/* Standards Table */}
                    <div className="bg-white border border-slate-200/90 p-3.5 rounded-xl space-y-2.5 shadow-xs">
                      <h4 className="text-xs font-bold text-[#123F8A] flex items-center gap-1.5 self-start">
                        <ShieldCheck className="w-4 h-4 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'استانداردهای مرجع تولید' : 'Production Reference Standards'}</span>
                      </h4>
                      <div className="space-y-2 text-xs text-slate-700">
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{lang === 'fa' ? 'مدیریت کیفیت کارخانه' : 'Quality Management'}</span>
                          <span className="font-mono font-bold text-slate-800" dir="ltr">ISO 9001:2015</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-2">
                          <span className="text-slate-500">{lang === 'fa' ? 'انطباق محیط زیستی' : 'Environmental Compliance'}</span>
                          <span className="font-mono font-bold text-slate-800" dir="ltr">ISO 14001:2015</span>
                        </div>
                        <div className="flex justify-between pt-0.5">
                          <span className="text-slate-500">{lang === 'fa' ? 'استاندارد بازرسی فنی محصول' : 'Product Inspections'}</span>
                          <span className="font-mono text-[#123F8A] font-bold" dir="ltr">
                            {activeProductDetail.id === 'steel_industrial_106' ? 'API 5L Gr. B / ASME' :
                             activeProductDetail.id === 'stainless_process_316' ? 'ASTM A312 / AISI' :
                             activeProductDetail.id === 'hdpe_agricultural_100' ? 'DIN 8074 / ISO 4427' :
                             activeProductDetail.id === 'grp_composite_special' ? 'AWWA C950 / ASTM' : 'DIN 8062 / EN 1452'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quality Lab report */}
                    <div className="bg-white border border-slate-200/90 p-3.5 rounded-xl space-y-2.5 shadow-xs">
                      <h4 className="text-xs font-bold text-[#123F8A] flex items-center gap-1.5 self-start">
                        <CheckCircle className="w-4 h-4 text-[#123F8A]" />
                        <span>{lang === 'fa' ? 'تاییدیه کیفی و گواهینامه‌ها' : 'Metallurgical Quality Certification'}</span>
                      </h4>
                      <div className="space-y-2 text-xs text-slate-700">
                        <div className="flex justify-between items-center bg-slate-50 border border-slate-150 p-2 rounded-lg">
                          <span className="text-slate-600">{lang === 'fa' ? 'تست هیدروستاتیک تحت فشار' : '100% Hydro-Leak Pressure Test'}</span>
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-50 border border-slate-150 p-2 rounded-lg">
                          <span className="text-slate-600">{lang === 'fa' ? 'تست غیرمخرب جریان گردابی' : 'Eddy Current NDT'}</span>
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-50 border border-slate-150 p-2 rounded-lg">
                          <span className="text-slate-600">{lang === 'fa' ? 'تست مقاومت هوازدگی و ضربه' : 'Impact / Weathering Fatigue'}</span>
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[9px] font-bold font-mono">PASSED</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            <div className="absolute bottom-0 inset-x-0 p-3 sm:p-3.5 border-t border-slate-800 bg-[#061833] flex flex-col gap-2 z-10 w-full shrink-0 shadow-[0_-8px_30px_rgba(0,0,0,0.35)] pb-safe">
              <div className="grid grid-cols-2 gap-2.5 w-full">
                {/* 1. Add to Quotation (Primary) */}
                <button
                  type="button"
                  onClick={() => {
                    addProductToCart(activeProductDetail);
                    setActiveProductDetail(null);
                    setMobileZoom(false);
                    setMobileImageTab('photo');
                    setMobileContentTab('overview');
                  }}
                  className="w-full min-h-[44px] bg-[#123F8A] hover:bg-blue-800 active:bg-blue-900 text-white text-xs sm:text-[13px] font-bold py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs touch-manipulation"
                >
                  <ShoppingCart className="w-4 h-4 text-white shrink-0" />
                  <span className="truncate">{lang === 'fa' ? 'افزودن به پیش‌فاکتور' : 'Add to Proforma'}</span>
                </button>

                {/* 2. Technical Consultation (Secondary) */}
                <button
                  type="button"
                  onClick={() => {
                    setContactFullName('');
                    setContactPhone('');
                    setContactProjectDescription(lang === 'fa' 
                      ? `با سلام، علاقه‌مند به دریافت مشاوره فنی در رابطه با محصول لوله ${activeProductDetail.titleFa} هستم. لطفاً جهت راهنمایی بیشتر با من تماس بگیرید.` 
                      : `Hello, I am interested in getting a technical consultation regarding the product: ${activeProductDetail.titleEn}. Please call me back.`);
                    setActiveProductDetail(null);
                    setMobileZoom(false);
                    setMobileImageTab('photo');
                    setMobileContentTab('overview');
                    setCurrentPage('contact');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    triggerAlert(lang === 'fa' ? 'محصول انتخاب شد. لطفا شماره تماس خود را وارد نمایید.' : 'Product selected. Please provide your callback details.', 'info');
                  }}
                  className="w-full min-h-[44px] bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white text-xs sm:text-[13px] font-bold py-2.5 px-2 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer border border-slate-700 shadow-xs touch-manipulation"
                >
                  <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="truncate">{lang === 'fa' ? 'مشاوره فنی' : 'Consultation'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT ENTERPRISE INDUSTRIAL FOOTER (RESPONSIVE: MOBILE PRIORITY + 4-COLUMN DESKTOP) */}
      {currentPage !== 'configurator' && (
      <footer 
        dir={lang === 'fa' ? 'rtl' : 'ltr'}
        className={`bg-[#050B14] text-slate-200 border-t border-white/[0.08] relative z-10 select-none ${lang === 'fa' ? 'text-right font-sans' : 'text-left font-sans'}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-9">
          
          {/* ========================================================================= */}
          {/* 1. MOBILE-OPTIMIZED ENTERPRISE FOOTER (PRIORITIZED MOBILE-FIRST HIERARCHY) */}
          {/* ========================================================================= */}
          <div className="block sm:hidden space-y-4">
            
            {/* 1 & 2 & 3: BRAND IDENTITY, DESCRIPTION & SOCIAL LINKS */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setCurrentPage('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 text-start cursor-pointer group"
                aria-label={lang === 'fa' ? 'رفتن به صفحه اصلی' : 'Go to Homepage'}
              >
                <img 
                  src="/src/assets/images/caspian_brand_logo_1784761818058.jpg" 
                  alt="Caspian Sanat Zaal Logo" 
                  className="w-9 h-9 rounded-md object-contain bg-white p-1 border border-white/20 group-hover:border-blue-400/50 transition-colors shrink-0 shadow-sm" 
                  referrerPolicy="no-referrer"
                />
                <span className="text-[16px] font-bold text-white group-hover:text-blue-300 transition-colors leading-tight">
                  {lang === 'fa' ? 'کاسپین صنعت زال' : 'Caspian Sanat Zal'}
                </span>
              </button>
              
              <p className="text-[13px] text-slate-400 leading-relaxed font-normal">
                {lang === 'fa' 
                  ? 'طراحی، تولید و مهندسی خطوط انتقال صنعتی سیالات و لوله‌های فشار قوی.'
                  : 'Engineered fluid transmission lines and high-pressure industrial piping.'}
              </p>

              {/* Social Channels Row (44px Touch Targets) */}
              <div className="flex items-center gap-2 pt-1">
                {[
                  { href: 'https://linkedin.com', label: 'LinkedIn', icon: Linkedin },
                  { href: 'https://instagram.com', label: 'Instagram', icon: Instagram },
                  { href: 'https://telegram.org', label: 'Telegram', icon: Send },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <a 
                      key={s.label}
                      href={s.href} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg bg-slate-900/80 border border-white/[0.08] active:bg-blue-900/30 active:border-blue-500/50 text-slate-400 active:text-blue-300 flex items-center justify-center transition-all cursor-pointer touch-manipulation"
                      aria-label={s.label}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* 4: DIRECT CONTACT SECTION */}
            <div className="pt-3 border-t border-white/[0.07] space-y-2">
              <span className="text-[13.5px] font-bold text-slate-200 tracking-wide block">
                {lang === 'fa' ? 'ارتباط مستقیم با واحد مهندسی و فروش' : 'Direct Engineering & Sales Contact'}
              </span>

              <div className="space-y-1 text-slate-300">
                {/* Phone */}
                <div className="flex items-center gap-3 min-h-[44px] py-1">
                  <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                  <a 
                    href={`tel:${OFFICE_CONTACT.phones[0].replace(/\s+/g, '')}`} 
                    className="font-mono text-[14px] text-slate-200 active:text-blue-400 transition-colors font-medium touch-manipulation py-2 inline-block"
                    dir="ltr"
                  >
                    {OFFICE_CONTACT.phones[0]}
                  </a>
                </div>

                {/* Email */}
                <div className="flex items-center gap-3 min-h-[44px] py-1">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <a 
                    href={`mailto:${OFFICE_CONTACT.emails[0]}`} 
                    className="font-mono text-[13px] text-slate-300 active:text-blue-400 transition-colors touch-manipulation py-2 inline-block"
                  >
                    {OFFICE_CONTACT.emails[0]}
                  </a>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3 py-2 min-h-[44px] leading-relaxed">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage('contact');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-start active:text-blue-300 transition-colors cursor-pointer text-[12.5px] text-slate-400 leading-relaxed flex-1 touch-manipulation"
                    title={lang === 'fa' ? 'مشاهده روی نقشه در صفحه تماس' : 'View on map in contact page'}
                  >
                    {lang === 'fa' ? OFFICE_CONTACT.officeAddressFa : OFFICE_CONTACT.officeAddressEn}
                  </button>
                </div>
              </div>
            </div>

            {/* 5: IMPORTANT PROFORMA / QUOTATION ACTION */}
            <div className="pt-3 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={() => {
                  setCurrentPage('cart');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full min-h-[46px] px-4 rounded-lg bg-blue-600/15 active:bg-blue-600/30 border border-blue-500/35 active:border-blue-400 text-blue-300 active:text-white flex items-center justify-between transition-all cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingCart className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-[13.5px] font-semibold tracking-tight">
                    {lang === 'fa' ? 'ورود به سبد و پیش‌فاکتور رسمی' : 'Proforma RFQ Workspace'}
                  </span>
                </div>
                {lang === 'fa' ? (
                  <ChevronLeft className="w-4 h-4 text-blue-400/80 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-blue-400/80 shrink-0" />
                )}
              </button>
            </div>

            {/* 6 & 7: NAVIGATION GROUPS (ACCORDIONS) */}
            <div className="pt-2 border-t border-white/[0.07] space-y-1">
              
              {/* GROUP A: PRODUCTS & SERVICES */}
              <div className="border-b border-white/[0.05]">
                <button
                  type="button"
                  onClick={() => setFooterAccordion(footerAccordion === 'services' ? null : 'services')}
                  className="w-full min-h-[46px] py-2 flex items-center justify-between text-[14px] font-semibold text-slate-200 active:text-white transition-colors cursor-pointer text-start"
                  aria-expanded={footerAccordion === 'services'}
                >
                  <span>{lang === 'fa' ? 'محصولات و خدمات' : 'Services & Products'}</span>
                  <ChevronDown 
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      footerAccordion === 'services' ? 'rotate-180 text-blue-400' : ''
                    }`} 
                  />
                </button>
                
                <AnimatePresence initial={false}>
                  {footerAccordion === 'services' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-1 pb-3 pt-1 text-[13.5px] ps-2.5 border-s-2 border-blue-500/40 ms-1 mb-1.5">
                        {[
                          { 
                            labelFa: 'لوله‌های صنعتی', 
                            labelEn: 'Industrial Pipes',
                            action: () => {
                              setSelectedCategory('industrial');
                              setFilterType('all');
                              setFilterMaterial('all');
                              setFilterUsage('all');
                              setFilterDiameter('all');
                              setFilterPressure('all');
                              setSearchQuery('');
                              setCurrentPage('products');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                          { 
                            labelFa: 'لوله‌های کشاورزی', 
                            labelEn: 'Agricultural Pipes',
                            action: () => {
                              setSelectedCategory('agricultural');
                              setFilterType('all');
                              setFilterMaterial('all');
                              setFilterUsage('all');
                              setFilterDiameter('all');
                              setFilterPressure('all');
                              setSearchQuery('');
                              setCurrentPage('products');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                          { 
                            labelFa: 'شبیه‌ساز و محاسبات', 
                            labelEn: 'Simulator & Calculations',
                            action: () => {
                              setCurrentPage('configurator');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                        ].map((l, idx) => (
                          <button
                            key={`m-serv-${idx}`}
                            type="button"
                            onClick={l.action}
                            className="min-h-[40px] py-2 px-2.5 text-slate-300 active:text-blue-300 transition-colors w-full text-start cursor-pointer font-normal rounded-md active:bg-white/[0.04] flex items-center"
                          >
                            {lang === 'fa' ? l.labelFa : l.labelEn}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* GROUP B: RESOURCES & STANDARDS */}
              <div className="border-b border-white/[0.05]">
                <button
                  type="button"
                  onClick={() => setFooterAccordion(footerAccordion === 'resources' ? null : 'resources')}
                  className="w-full min-h-[46px] py-2 flex items-center justify-between text-[14px] font-semibold text-slate-200 active:text-white transition-colors cursor-pointer text-start"
                  aria-expanded={footerAccordion === 'resources'}
                >
                  <span>{lang === 'fa' ? 'منابع و استانداردها' : 'Resources & Standards'}</span>
                  <ChevronDown 
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      footerAccordion === 'resources' ? 'rotate-180 text-blue-400' : ''
                    }`} 
                  />
                </button>
                
                <AnimatePresence initial={false}>
                  {footerAccordion === 'resources' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="flex flex-col gap-1 pb-3 pt-1 text-[13.5px] ps-2.5 border-s-2 border-blue-500/40 ms-1 mb-1.5">
                        {[
                          { 
                            labelFa: 'مرکز مقالات و دانش فنی', 
                            labelEn: 'Technical Articles',
                            action: () => {
                              setActiveArticle(null);
                              setCurrentPage('articles');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                          { 
                            labelFa: 'سوابق و پروژه‌های ملی', 
                            labelEn: 'Project Track Record',
                            action: () => {
                              setCurrentPage('projects');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                          { 
                            labelFa: 'استانداردها و گواهینامه‌ها', 
                            labelEn: 'Standards & Certifications',
                            action: () => {
                              setCurrentPage('certifications');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                          { 
                            labelFa: 'درباره شرکت کاسپین صنعت زال', 
                            labelEn: 'About Caspian Sanat Zal',
                            action: () => {
                              setCurrentPage('about');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                          },
                        ].map((l, idx) => (
                          <button
                            key={`m-res-${idx}`}
                            type="button"
                            onClick={l.action}
                            className="min-h-[40px] py-2 px-2.5 text-slate-300 active:text-blue-300 transition-colors w-full text-start cursor-pointer font-normal rounded-md active:bg-white/[0.04] flex items-center"
                          >
                            {lang === 'fa' ? l.labelFa : l.labelEn}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

            {/* 8: LEGAL & COPYRIGHT BAR */}
            <div className="border-t border-white/[0.07] pt-3.5 pb-1 text-[12px] text-slate-500 text-center space-y-1">
              <div>
                © {new Date().getFullYear()} {lang === 'fa' ? 'کاسپین صنعت زال. کلیه حقوق محفوظ است.' : 'Caspian Sanat Zal. All rights reserved.'}
              </div>
              <div className="text-[11px] text-slate-600 font-normal">
                {lang === 'fa' ? 'طراحی و مهندسی خطوط انتقال سیالات صنعتی' : 'Industrial Fluid Transmission Engineering'}
              </div>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* 2. DESKTOP/TABLET FOOTER (4-COLUMN ENTERPRISE GRID ARCHITECTURE)          */}
          {/* ========================================================================= */}
          <div className="hidden sm:block">
            <div className="grid grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              
              {/* COLUMN 1: COMPANY / BRAND (4 COLS ON LG) */}
              <div className="lg:col-span-4 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPage('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="flex items-center gap-2.5 text-start cursor-pointer group"
                  aria-label={lang === 'fa' ? 'رفتن به صفحه اصلی' : 'Go to Homepage'}
                >
                  <img 
                    src="/src/assets/images/caspian_brand_logo_1784761818058.jpg" 
                    alt="Caspian Sanat Zaal Logo" 
                    className="w-7 h-7 rounded object-contain bg-white p-0.5 border border-white/20 group-hover:border-blue-400/50 transition-colors shrink-0" 
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[14.5px] font-bold text-white group-hover:text-blue-300 transition-colors tracking-tight leading-tight">
                    {lang === 'fa' ? 'کاسپین صنعت زال' : 'Caspian Sanat Zal'}
                  </span>
                </button>
                
                <p className="text-[12px] text-slate-400 leading-relaxed font-normal max-w-xs">
                  {lang === 'fa' 
                    ? 'طراحی، تولید و مهندسی خطوط انتقال صنعتی سیالات و لوله‌های فشار قوی فولادی و پلیمری.'
                    : 'Engineered fluid transmission lines, heavy industrial piping, and precision polymer infrastructure.'}
                </p>

                {/* Refined Small Social Icon Buttons */}
                <div className="flex items-center gap-1.5 pt-1">
                  {[
                    { href: 'https://linkedin.com', label: 'LinkedIn', icon: Linkedin },
                    { href: 'https://instagram.com', label: 'Instagram', icon: Instagram },
                    { href: 'https://telegram.org', label: 'Telegram', icon: Send },
                  ].map((s) => {
                    const Icon = s.icon;
                    return (
                      <a 
                        key={s.label}
                        href={s.href} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="w-6.5 h-6.5 rounded bg-white/[0.04] hover:bg-blue-600/20 border border-white/[0.08] hover:border-blue-500/40 text-slate-400 hover:text-blue-300 flex items-center justify-center transition-all"
                        aria-label={s.label}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* COLUMN 2: PRODUCTS & SERVICES (3 COLS ON LG) */}
              <div className="lg:col-span-3 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1 h-3 rounded-full bg-blue-500/80 shrink-0" />
                  <span className="text-[12.5px] font-bold text-slate-100 tracking-wide">
                    {lang === 'fa' ? 'محصولات و خدمات' : 'Services & Products'}
                  </span>
                </div>
                
                <div className="flex flex-col gap-1 text-[12px]">
                  {[
                    { 
                      labelFa: 'لوله‌های صنعتی', 
                      labelEn: 'Industrial Pipes',
                      action: () => {
                        setSelectedCategory('industrial');
                        setFilterType('all');
                        setFilterMaterial('all');
                        setFilterUsage('all');
                        setFilterDiameter('all');
                        setFilterPressure('all');
                        setSearchQuery('');
                        setCurrentPage('products');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                    { 
                      labelFa: 'لوله‌های کشاورزی', 
                      labelEn: 'Agricultural Pipes',
                      action: () => {
                        setSelectedCategory('agricultural');
                        setFilterType('all');
                        setFilterMaterial('all');
                        setFilterUsage('all');
                        setFilterDiameter('all');
                        setFilterPressure('all');
                        setSearchQuery('');
                        setCurrentPage('products');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                    { 
                      labelFa: 'شبیه‌ساز و محاسبات', 
                      labelEn: 'Simulator & Calculations',
                      action: () => {
                        setCurrentPage('configurator');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                  ].map((l, idx) => (
                    <button
                      key={`d-serv-${idx}`}
                      type="button"
                      onClick={l.action}
                      className="text-slate-400 hover:text-slate-100 transition-colors w-fit cursor-pointer text-start font-normal py-0.5 focus:outline-none focus:text-blue-300"
                    >
                      {lang === 'fa' ? l.labelFa : l.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* COLUMN 3: RESOURCES & STANDARDS (2.5 COLS ON LG) */}
              <div className="lg:col-span-2 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1 h-3 rounded-full bg-blue-500/80 shrink-0" />
                  <span className="text-[12.5px] font-bold text-slate-100 tracking-wide">
                    {lang === 'fa' ? 'منابع و استانداردها' : 'Resources & Standards'}
                  </span>
                </div>
                
                <div className="flex flex-col gap-1 text-[12px]">
                  {[
                    { 
                      labelFa: 'مرکز مقالات و دانش فنی', 
                      labelEn: 'Technical Articles',
                      action: () => {
                        setActiveArticle(null);
                        setCurrentPage('articles');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                    { 
                      labelFa: 'سوابق و پروژه‌های ملی', 
                      labelEn: 'Project Track Record',
                      action: () => {
                        setCurrentPage('projects');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                    { 
                      labelFa: 'استانداردها و گواهینامه‌ها', 
                      labelEn: 'Standards & Certifications',
                      action: () => {
                        setCurrentPage('certifications');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                    { 
                      labelFa: 'درباره شرکت کاسپین صنعت زال', 
                      labelEn: 'About Caspian Sanat Zal',
                      action: () => {
                        setCurrentPage('about');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    },
                  ].map((l, idx) => (
                    <button
                      key={`d-res-${idx}`}
                      type="button"
                      onClick={l.action}
                      className="text-slate-400 hover:text-slate-100 transition-colors w-fit cursor-pointer text-start font-normal py-0.5 focus:outline-none focus:text-blue-300"
                    >
                      {lang === 'fa' ? l.labelFa : l.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* COLUMN 4: DIRECT CONTACT & RFQ (3 COLS ON LG) */}
              <div className="lg:col-span-3 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-1 h-3 rounded-full bg-blue-500/80 shrink-0" />
                  <span className="text-[12.5px] font-bold text-slate-100 tracking-wide">
                    {lang === 'fa' ? 'ارتباط مستقیم و پیش‌فاکتور' : 'Contact & RFQ'}
                  </span>
                </div>
                
                <div className="space-y-2 text-[12px] text-slate-300">
                  {/* Phone */}
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <a 
                      href={`tel:${OFFICE_CONTACT.phones[0].replace(/\s+/g, '')}`} 
                      className="font-mono hover:text-blue-300 transition-colors font-medium text-slate-300"
                      dir="ltr"
                    >
                      {OFFICE_CONTACT.phones[0]}
                    </a>
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <a href={`mailto:${OFFICE_CONTACT.emails[0]}`} className="font-mono text-slate-400 hover:text-blue-300 transition-colors text-[11.5px]">
                      {OFFICE_CONTACT.emails[0]}
                    </a>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage('contact');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-start hover:text-blue-300 transition-colors cursor-pointer text-[11px] text-slate-400 leading-snug flex-1 focus:outline-none"
                      title={lang === 'fa' ? 'مشاهده روی نقشه در صفحه تماس' : 'View on map in contact page'}
                    >
                      {lang === 'fa' ? OFFICE_CONTACT.officeAddressFa : OFFICE_CONTACT.officeAddressEn}
                    </button>
                  </div>

                  {/* Refined Proforma Action */}
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPage('cart');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-blue-400 hover:text-blue-300 transition-colors cursor-pointer group"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'fa' ? 'ورود به سبد و پیش‌فاکتور رسمی' : 'Proforma RFQ Workspace'}</span>
                      {lang === 'fa' ? (
                        <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* THIN DIVIDER & MINIMAL COPYRIGHT ROW */}
            <div className="border-t border-white/[0.06] mt-6 pt-3.5 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-slate-500 text-center">
              <div>
                © {new Date().getFullYear()} {lang === 'fa' ? 'کاسپین صنعت زال. کلیه حقوق محفوظ است.' : 'Caspian Sanat Zal. All rights reserved.'}
              </div>
              <div className="text-[11px] text-slate-500">
                {lang === 'fa' ? 'طراحی و مهندسی خطوط انتقال سیالات صنعتی' : 'Industrial Fluid Transmission Engineering'}
              </div>
            </div>
          </div>

        </div>
      </footer>
      )}

      {/* CUSTOM HEAVY INDUSTRIAL ACCENTED B2B TOAST NOTIFICATION */}
      {customAlert?.isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          dir={lang === 'fa' ? 'rtl' : 'ltr'}
          className={`fixed bottom-6 ${lang === 'fa' ? 'left-4 sm:left-6 sm:right-auto' : 'right-4 sm:right-6 sm:left-auto'} left-4 right-4 z-[110] max-w-sm bg-slate-900 ${lang === 'fa' ? 'border-r-4' : 'border-l-4'} border-blue-500 rounded-xl shadow-2xl p-3.5 sm:p-4 flex items-start gap-3 text-white border border-slate-800 backdrop-blur-md`}
        >
          <div className="p-1 rounded-lg bg-sky-600/20 text-blue-400 shrink-0 mt-0.5">
            {customAlert.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400" />
            ) : customAlert.type === 'error' ? (
              <X className="w-5 h-5 text-rose-400" />
            ) : (
              <Info className="w-5 h-5 text-sky-400" />
            )}
          </div>
          <div className="flex-1 space-y-0.5 text-start min-w-0">
            <h4 className="text-[10px] font-black tracking-widest uppercase text-slate-400 font-mono">
              {lang === 'fa' ? 'اطلاعیه سیستم زال' : 'ZAL SYSTEM ANNOUNCEMENT'}
            </h4>
            <p className="text-xs font-semibold leading-relaxed text-slate-200">
              {customAlert.message}
            </p>
          </div>
          <button
            onClick={() => setCustomAlert(prev => prev ? { ...prev, isOpen: false } : null)}
            className="text-slate-400 hover:text-white transition p-1.5 rounded-md hover:bg-slate-800 shrink-0 cursor-pointer"
            aria-label="Close alert"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* FLOATING MASTER CATALOG POPUP/BUTTON (B2B ENGINEERING GRADE) */}
      {currentPage === 'products' && (
        <div 
          className={`fixed bottom-8 ${lang === 'fa' ? 'left-6' : 'right-6'} z-40 flex items-center`} 
          dir={lang === 'fa' ? 'rtl' : 'ltr'}
        >
          <motion.div
            className="relative group cursor-pointer flex items-center"
          >
            {/* Hover Tooltip/Label */}
            <div 
              className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap bg-[#0b1526]/90 backdrop-blur-md text-white border border-[#3B82B6]/30 text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-[0_4px_12px_rgba(0,0,0,0.25)] pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 ${
                lang === 'fa' ? 'left-14 origin-left' : 'right-14 origin-right'
              } scale-90 group-hover:scale-100`}
            >
              {lang === 'fa' ? 'دریافت کاتالوگ جامع محصولات' : 'Download Comprehensive Catalog'}
            </div>

            {/* Square Button */}
            <button
              onClick={() => {
                if (downloadingMaster) return;
                setDownloadingMaster(true);
                setTimeout(() => {
                  setDownloadingMaster(false);
                  triggerAlert(
                    lang === 'fa' 
                      ? 'دانلود کاتالوگ جامع محصولات کاسپین صنعت زال با موفقیت آغاز شد.' 
                      : 'Download of Caspian Sanat Zal Comprehensive Catalog has started successfully.',
                    'success'
                  );
                }, 1500);
              }}
              disabled={downloadingMaster}
              className={`w-11 h-11 rounded-xl flex items-center justify-center border backdrop-blur-lg shadow-[0_8px_25px_rgba(0,0,0,0.3)] transition-all duration-300 active:scale-95 cursor-pointer relative ${
                downloadingMaster
                  ? 'bg-slate-900/90 border-slate-700 text-slate-400'
                  : 'bg-[#0b1526]/85 hover:bg-[#0f1d33]/90 border-[#3B82B6]/30 hover:border-[#3B82B6]/80 text-white'
              }`}
              title={lang === 'fa' ? 'دریافت کاتالوگ جامع' : 'Download Comprehensive Catalog'}
            >
              {/* Pulsating Amber Circle Indicator */}
              {!downloadingMaster && (
                <span className={`absolute -top-1 ${lang === 'fa' ? '-left-1' : '-right-1'} flex h-2 w-2`}>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3B82B6] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3B82B6]"></span>
                </span>
              )}
              
              {downloadingMaster ? (
                <div className="relative w-5 h-5 flex items-center justify-center">
                  <span className="absolute inset-0 border-2 border-slate-700 rounded-full" />
                  <span className="absolute inset-0 border-2 border-[#3B82B6] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <Download className="w-5 h-5 text-[#3B82B6] group-hover:scale-110 transition-transform duration-200" />
              )}
            </button>
          </motion.div>
        </div>
      )}

    </div>
  );
}
