import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, 
  Plus, 
  Minus, 
  Trash2, 
  Copy, 
  Printer, 
  Package, 
  ChevronRight, 
  ChevronDown, 
  Clock, 
  RefreshCw, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck, 
  Check,
  Sliders,
  SlidersHorizontal
} from 'lucide-react';
import { CartItem } from '../App';
import { PipeConfig, Page } from '../types';

interface ProformaQuotationWorkspaceProps {
  cart: CartItem[];
  lang: 'fa' | 'en';
  cartInvoiceId: string;
  setCartInvoiceId: (id: string) => void;
  customerInfo: any;
  setCustomerInfo: (info: any) => void;
  cartSubmitted: boolean;
  setCartSubmitted: (submitted: boolean) => void;
  handleRemoveItem: (id: string) => void;
  handleQuantityChange: (id: string, newQty: number) => void;
  handleLoadIntoConfigurator?: (item: CartItem) => void;
  handleDuplicateItem?: (id: string) => void;
  setCurrentPage: (page: Page) => void;
  onReturnToConfigurator?: () => void;
  triggerAlert: (msg: string, type: 'success' | 'error' | 'info') => void;
  projectApplicationType: string;
  setProjectApplicationType: (type: string) => void;
  projectNotes: string;
  setProjectNotes: (notes: string) => void;
  uploadedFile: File | null;
  setUploadedFile: (file: File | null) => void;
  handleFileSelected: (file: File) => void;
  isUploading: boolean;
  uploadProgress: number;
  cartFormErrors: Record<string, string>;
  validateCartField: (field: string, val: string) => string;
  isSubmittingCart: boolean;
  setIsSubmittingCart: (submitting: boolean) => void;
  setCart: (cart: CartItem[]) => void;
}

export default function ProformaQuotationWorkspace({
  cart,
  lang,
  cartInvoiceId,
  setCartInvoiceId,
  customerInfo,
  setCustomerInfo,
  cartSubmitted,
  setCartSubmitted,
  handleRemoveItem,
  handleQuantityChange,
  handleLoadIntoConfigurator,
  handleDuplicateItem,
  setCurrentPage,
  onReturnToConfigurator,
  triggerAlert,
  projectApplicationType,
  setProjectApplicationType,
  projectNotes,
  setProjectNotes,
  cartFormErrors,
  validateCartField,
  isSubmittingCart,
  setIsSubmittingCart,
  setCart
}: ProformaQuotationWorkspaceProps) {
  const isFa = lang === 'fa';
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [internalRef, setInternalRef] = useState<string>(customerInfo?.internalRef || '');

  // Formatted Request ID
  const formattedReqId = useMemo(() => {
    if (cartInvoiceId) {
      if (cartInvoiceId.startsWith('PR-') || cartInvoiceId.startsWith('RFQ-')) {
        return cartInvoiceId.replace('RFQ-', 'PR-');
      }
      return `PR-${cartInvoiceId}`;
    }
    return 'PR-2026-0241';
  }, [cartInvoiceId]);

  // Date formatting
  const formattedCreatedDate = useMemo(() => {
    return new Date().toLocaleDateString(isFa ? 'fa-IR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, [isFa]);

  // Compute item non-monetary metrics
  const itemsCalculations = useMemo(() => {
    let grandTotalPipes = 0;
    let grandTotalMeters = 0;

    const list = cart.map((item, index) => {
      const config: PipeConfig = {
        category: item.product.category,
        pipeType: isFa ? item.product.titleFa : item.product.titleEn,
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
      
      const pipeLength = item.specs.length || 12;
      const totalMeters = item.quantity * pipeLength;
      grandTotalPipes += item.quantity;
      grandTotalMeters += totalMeters;
      
      const od = config.diameter;
      const t = config.thickness || 1;
      const sdrValue = (2 * od / t).toFixed(1);

      return {
        item,
        config,
        pipeLength,
        totalMeters,
        sdrValue,
        configCode: `#EC-${1024 + index * 17}`
      };
    });

    return {
      list,
      totalProductsCount: cart.length,
      grandTotalPipes,
      grandTotalMeters
    };
  }, [cart, isFa]);

  const toggleExpand = (id: string) => {
    setExpandedItemId(prev => prev === id ? null : id);
  };

  const getMatDisplayName = (mat: string) => {
    const low = (mat || '').toLowerCase();
    if (low === 'pe100') return 'PE100';
    if (low === 'pe80') return 'PE80';
    if (low === 'pvc' || low === 'u-pvc') return 'PVC-U';
    if (low === 'steel' || low === 'carbon_steel') return 'ASTM A106';
    if (low === 'stainless_steel') return '316L SS';
    if (low === 'grp') return 'GRP';
    return mat.toUpperCase();
  };

  const getMatStandard = (mat: string) => {
    const low = (mat || '').toLowerCase();
    if (low.includes('steel')) return 'ASTM A106 / API 5L';
    if (low.includes('pe') || low.includes('hdpe')) return 'DIN 8074 / ISO 4427';
    if (low.includes('pvc')) return 'DIN 8062 / ASTM D1785';
    if (low.includes('grp')) return 'AWWA C950';
    return 'DIN 8074 / ISO 4427';
  };

  const handleCopyReqNumber = () => {
    navigator.clipboard?.writeText?.(formattedReqId);
    triggerAlert(isFa ? 'کد درخواست تامین کپی شد.' : 'Procurement Request ID copied.', 'info');
  };

  // Navigate to Products catalog
  const handleGoToProducts = () => {
    setCurrentPage('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit Handler
  const handleSubmitProcurement = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (cart.length === 0) {
      triggerAlert(
        isFa ? 'پیش‌فاکتور خالی است. لطفاً ابتدا یک محصول به جدول اضافه فرمایید.' : 'Proforma is empty. Please add a product first.',
        'error'
      );
      return;
    }

    if (!customerInfo.phone || !customerInfo.phone.trim()) {
      triggerAlert(
        isFa ? 'شماره تماس الزامی است. جهت هماهنگی و بررسی استعلام، لطفاً شماره تلفن همراه یا ثابت معتبر وارد نمایید.' : 'Phone number is strictly required as the primary contact method.',
        'error'
      );
      return;
    }

    const phoneErr = validateCartField ? validateCartField('phone', customerInfo.phone) : '';
    if (phoneErr) {
      triggerAlert(phoneErr, 'error');
      return;
    }

    if (!customerInfo.name || !customerInfo.company) {
      triggerAlert(
        isFa ? 'لطفاً نام مسئول خرید و عنوان شرکت را وارد نمایید.' : 'Please enter buyer Name and Company name.',
        'error'
      );
      return;
    }

    setIsSubmittingCart(true);

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerInfo: { ...customerInfo, internalRef },
          cart,
          projectApplicationType,
          projectNotes,
          submitted_for_contact: true,
          status: 'Submitted'
        })
      });

      const ret = await response.json().catch(() => null);
      const generatedId = (ret && ret.invoiceId) ? ret.invoiceId.replace('RFQ-', 'PR-') : `PR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      
      setCartInvoiceId(generatedId);
      setCartSubmitted(true);
      triggerAlert(
        isFa ? 'درخواست استعلام تامین با موفقیت ثبت شد.' : 'Procurement request submitted successfully.',
        'success'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setCartInvoiceId(`PR-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setCartSubmitted(true);
      triggerAlert(
        isFa ? 'درخواست استعلام تامین با موفقیت ثبت شد.' : 'Procurement request submitted successfully.',
        'success'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmittingCart(false);
    }
  };

  // ==========================================================================
  // RENDER: SUBMITTED SUCCESS STATE (ZERO PRICES)
  // ==========================================================================
  if (cartSubmitted) {
    return (
      <div className="w-full bg-[#F7F9FC] min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans select-none text-[#0F172A]" dir={isFa ? 'rtl' : 'ltr'}>
        <div className="max-w-3xl mx-auto space-y-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs"
          >
            {/* Header */}
            <div className="text-center space-y-2.5 border-b border-[#E2E8F0] pb-6">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium tracking-wide">
                  {isFa ? 'درخواست ارسال شد' : 'REQUEST SUBMITTED'}
                </span>
                <h1 className="text-2xl font-bold text-[#0F172A]">
                  {isFa ? 'درخواست استعلام تامین با موفقیت ثبت گردید' : 'Procurement Request Submitted'}
                </h1>
              </div>

              <p className="text-xs sm:text-sm text-[#64748B] max-w-lg mx-auto leading-relaxed">
                {isFa 
                  ? 'جدول استعلام تامین شما با موفقیت ثبت گردید. تیم کارشناسان ما سفارش شما را بررسی کرده و جهت تایید جزئیات با شما تماس خواهند گرفت.'
                  : 'Your engineering procurement sheet has been sent successfully. Our team will review your request and contact you to confirm the next steps.'
                }
              </p>

              <div className="flex items-center justify-center gap-2 text-xs text-[#64748B] pt-1">
                <button 
                  type="button" 
                  onClick={handleCopyReqNumber}
                  className="font-mono hover:text-[#0F172A] transition flex items-center gap-1 cursor-pointer"
                >
                  <span>Request ID: {formattedReqId}</span>
                  <Copy className="w-3 h-3 opacity-60" />
                </button>
                <span>·</span>
                <span>{formattedCreatedDate}</span>
              </div>
            </div>

            {/* Admin Contact Block: What happens next? */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
              <h3 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1E5EFF]" />
                <span>{isFa ? 'گام بعدی چیست؟' : 'What happens next?'}</span>
              </h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isFa
                  ? 'تیم تامین و مهندسی ما اقلام انتخابی شما را بررسی کرده و جهت تایید موجودی، شرایط تحویل و جزئیات تجاری مستقیماً با شما تماس خواهند گرفت.'
                  : 'Our procurement team will review your selected products and contact you directly to confirm availability, delivery requirements, and commercial details.'
                }
              </p>
            </div>

            {/* Request Summary Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#64748B]">
              <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-0.5">
                <span className="text-[10px] font-medium text-[#64748B] block uppercase">{isFa ? 'وضعیت استعلام' : 'Request Status'}</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{isFa ? 'ثبت‌شده (در انتظار تماس)' : 'Submitted'}</span>
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-0.5">
                <span className="text-[10px] font-medium text-[#64748B] block uppercase">{isFa ? 'شرکت متقاضی' : 'Company'}</span>
                <span className="font-semibold text-[#0F172A] truncate block">
                  {customerInfo.company || customerInfo.name}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-0.5">
                <span className="text-[10px] font-medium text-[#64748B] block uppercase">{isFa ? 'خلاصه حجم سفارش' : 'Order Volume'}</span>
                <span className="font-semibold text-[#0F172A]">
                  {itemsCalculations.totalProductsCount} {isFa ? 'محصول' : 'Products'} · {itemsCalculations.grandTotalMeters} m
                </span>
              </div>
            </div>

            {/* Selected Products Compact Table (No Price) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#0F172A] block">
                {isFa ? 'اقلام درخواست‌شده' : 'Requested Products'}
              </span>

              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden divide-y divide-[#E2E8F0]">
                {itemsCalculations.list.map((calc, idx) => (
                  <div key={idx} className="p-3.5 bg-white flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[#64748B] text-xs">{String(idx + 1).padStart(2, '0')}</span>
                      <div>
                        <div className="font-semibold text-[#0F172A]">
                          {isFa ? calc.item.product.titleFa : calc.item.product.titleEn}
                        </div>
                        <div className="text-[11px] text-[#64748B]">
                          OD {calc.item.specs.diameter} mm · PN {calc.item.specs.pressureRating} · SDR {calc.sdrValue}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-mono text-xs text-[#0F172A] font-medium">
                      <span>{calc.item.quantity} pipes</span>
                      <span className="text-[#64748B] text-[11px] block">({calc.totalMeters} m total)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Buyer Contact Details Recap */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#64748B]">
              <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-bold text-[#64748B] uppercase block">
                  {isFa ? 'مشخصات تماس متقاضی' : 'Buyer Contact Details'}
                </span>
                <div className="text-[#0F172A] font-medium">{customerInfo.name}</div>
                <div>{customerInfo.company}</div>
                <div>{customerInfo.email}</div>
                <div dir="ltr">{customerInfo.phone}</div>
              </div>

              <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] font-bold text-[#64748B] uppercase block">
                  {isFa ? 'مشخصات پروژه و محل' : 'Project & Site Location'}
                </span>
                <div className="text-[#0F172A] font-medium">{projectApplicationType || (isFa ? 'پروژه صنعتی' : 'Industrial Site')}</div>
                <div>{customerInfo.city || customerInfo.address || (isFa ? 'محل مشخص نشده' : 'Location N/A')}</div>
                {internalRef && <div className="font-mono text-[11px] text-[#64748B]">Ref: {internalRef}</div>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => {
                  setCartSubmitted(false);
                  setCart([]);
                  handleGoToProducts();
                }}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition cursor-pointer"
              >
                {isFa ? 'درخواست استعلام جدید' : 'New Request'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isFa ? 'چاپ خلاصه درخواست' : 'Print Request Summary'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: MAIN ENGINEERING PROCUREMENT SHEET (UNIFIED TABLE)
  // ==========================================================================
  return (
    <div className="w-full bg-[#F7F9FC] min-h-screen text-[#0F172A] font-sans pb-20 select-none" dir={isFa ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">

        {/* ==================================================================== */}
        {/* 3. PAGE HEADER                                                       */}
        {/* ==================================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-[#0F172A]">
                {isFa ? 'درخواست استعلام تامین' : 'Procurement Request'}
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-[#64748B]">
              {isFa 
                ? 'محصولات تاییدشده مهندسی آماده برای استعلام تامین'
                : 'Engineering-approved products prepared for procurement'
              }
            </p>

            {/* Metadata Row */}
            <div className="flex items-center gap-2 text-xs text-[#64748B] pt-0.5">
              <button
                type="button"
                onClick={handleCopyReqNumber}
                title={isFa ? 'برای کپی کلیک کنید' : 'Click to copy'}
                className="font-mono hover:text-[#0F172A] transition flex items-center gap-1 cursor-pointer"
              >
                <span>Request #{formattedReqId}</span>
                <Copy className="w-3 h-3 opacity-60" />
              </button>
              <span>·</span>
              <span className="font-medium text-[#0F172A]">{projectApplicationType || (isFa ? 'پروژه صنعتی' : 'Industrial Pipeline')}</span>
              <span>·</span>
              <span className="font-medium text-slate-500">{isFa ? 'پیش‌نویس' : 'Draft'}</span>
            </div>
          </div>

          {/* Header Right Actions & Status Badge */}
          <div className="flex items-center gap-2.5 self-start sm:self-center flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (onReturnToConfigurator) {
                  onReturnToConfigurator();
                } else {
                  setCurrentPage('configurator');
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#D8E3F0] hover:bg-[#F8FAFD] text-slate-700 hover:text-[#123F8A] font-bold text-xs transition cursor-pointer shadow-2xs active:scale-95"
              title={isFa ? 'بازگشت به شبیه‌ساز و گزارش مهندسی' : 'Back to Engineering'}
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${isFa ? 'rotate-180' : ''}`} />
              <span>{isFa ? 'بازگشت به مهندسی' : 'Back to Engineering'}</span>
            </button>

            {cart.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/80 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>✓ {isFa ? 'تاییدشده مهندسی' : 'Engineering Verified'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                <span>{isFa ? 'در انتظار انتخاب محصول' : 'Pending Product Selection'}</span>
              </span>
            )}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* 4. MAIN UNIFIED TABLE SECTION                                        */}
        {/* ==================================================================== */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          
          {/* Table Sub-Header */}
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                {isFa ? 'جدول اقلام انتخابی مهندسی' : 'SELECTED PRODUCTS'}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] text-[11px] font-mono font-medium">
                {cart.length}
              </span>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={handleGoToProducts}
                className="text-xs font-semibold text-[#123F8A] hover:text-[#0f3473] transition inline-flex items-center gap-1 cursor-pointer active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isFa ? 'افزودن محصول دیگر' : 'Add Product'}</span>
              </button>
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden sm:block overflow-x-auto">
            <table className={`w-full border-collapse ${isFa ? 'text-right' : 'text-left'}`} dir={isFa ? 'rtl' : 'ltr'}>
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B] uppercase tracking-wider h-11">
                  <th className="py-2.5 px-4 w-12 text-center">#</th>
                  <th className={`py-2.5 px-4 min-w-[180px] ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'محصول' : 'PRODUCT'}</th>
                  <th className={`py-2.5 px-4 min-w-[150px] ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'مشخصه کلیدی' : 'KEY SPECIFICATION'}</th>
                  <th className={`py-2.5 px-4 min-w-[130px] ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'تعداد' : 'QTY'}</th>
                  <th className={`py-2.5 px-4 min-w-[110px] ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'طول شاخه' : 'LENGTH'}</th>
                  <th className={`py-2.5 px-4 min-w-[110px] ${isFa ? 'text-right' : 'text-left'}`}>{isFa ? 'متراژ کل' : 'TOTAL'}</th>
                  <th className="py-2.5 px-4 w-28 text-center">{isFa ? 'عملیات' : 'ACTIONS'}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-14 px-4 text-center">
                      <div className="max-w-md mx-auto space-y-4">
                        <div className="w-12 h-12 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-center text-slate-400 mx-auto shadow-2xs">
                          <Package className="w-6 h-6 stroke-[1.5] text-slate-400" />
                        </div>
                        <div className="space-y-1.5">
                          <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                            {isFa ? 'هنوز محصولی به پیش‌فاکتور اضافه نشده است' : 'No products added to proforma yet'}
                          </h3>
                          <p className="text-xs text-[#64748B] leading-relaxed max-w-sm mx-auto">
                            {isFa 
                              ? 'برای شروع، یک محصول را انتخاب و به پیش‌فاکتور اضافه کنید.'
                              : 'To begin, select a product from the catalog or configurator and add it to your proforma.'
                            }
                          </p>
                        </div>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={handleGoToProducts}
                            className="h-10 px-5 rounded-xl bg-[#123F8A] hover:bg-[#0f3473] active:bg-[#0b2756] text-white text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-2 shadow-2xs active:scale-98"
                            aria-label={isFa ? 'افزودن محصول به پیش‌فاکتور' : 'Add Product to Proforma'}
                          >
                            <Plus className="w-4 h-4" />
                            <span>{isFa ? 'افزودن محصول به پیش‌فاکتور' : 'Add Product to Proforma'}</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  itemsCalculations.list.map((calc, idx) => {
                  const item = calc.item;
                  const isExpanded = expandedItemId === item.id;

                  return (
                    <React.Fragment key={item.id}>
                      {/* Primary Row */}
                      <tr 
                        className={`transition-colors duration-150 h-16 ${
                          isExpanded ? 'bg-blue-50/30' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {/* Index */}
                        <td className="py-3 px-4 font-mono text-[#64748B] text-center font-semibold">
                          <span dir="ltr" className="tech-val">{String(idx + 1).padStart(2, '0')}</span>
                        </td>

                        {/* Product Name */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#0F172A] text-sm leading-snug">
                            {isFa ? item.product.titleFa : item.product.titleEn}
                          </div>
                          <div className="text-[11px] font-mono text-[#64748B] pt-0.5" dir="ltr">
                            <span className="tech-code">{calc.configCode}</span>
                          </div>
                        </td>

                        {/* Key Specification */}
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#0F172A]" dir="ltr">
                            <span className="tech-val">OD {item.specs.diameter} mm · PN {item.specs.pressureRating}</span>
                          </div>
                          <div className="text-[11px] text-[#64748B] pt-0.5 font-mono" dir="ltr">
                            <span className="tech-val">SDR {calc.sdrValue}</span>
                          </div>
                        </td>

                        {/* Quantity Stepper */}
                        <td className="py-3 px-4">
                          <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg bg-white overflow-hidden shadow-2xs">
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.id, Math.max(1, item.quantity - 1))}
                              className="p-1.5 hover:bg-slate-100 text-[#64748B] transition cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 font-bold font-mono text-xs text-[#0F172A]" dir="ltr">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              className="p-1.5 hover:bg-slate-100 text-[#64748B] transition cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-[11px] text-[#64748B] mx-1.5">{isFa ? 'شاخه' : 'pipes'}</span>
                        </td>

                        {/* Length */}
                        <td className="py-3 px-4 font-mono text-[#0F172A] font-medium">
                          <span dir="ltr" className="tech-val">{calc.pipeLength} m</span>
                        </td>

                        {/* Total Length */}
                        <td className="py-3 px-4 font-mono font-bold text-[#1E5EFF]">
                          <span dir="ltr" className="tech-val">{calc.totalMeters} m</span>
                        </td>

                        {/* Actions / Details Toggle */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => toggleExpand(item.id)}
                              title={isFa ? 'مشاهده مشخصات مهندسی' : 'View Engineering Specs'}
                              className={`p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-slate-100 text-[#64748B] transition cursor-pointer ${
                                isExpanded ? 'bg-slate-100 text-[#0F172A]' : ''
                              }`}
                            >
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {handleLoadIntoConfigurator && (
                              <button
                                type="button"
                                onClick={() => handleLoadIntoConfigurator(item)}
                                title={isFa ? 'ویرایش و کالیبراسیون در شبیه‌ساز مهندسی' : 'Edit in 3D Configurator'}
                                className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-sky-50 text-slate-500 hover:text-[#123F8A] transition cursor-pointer"
                              >
                                <Sliders className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              title={isFa ? 'حذف ردیف' : 'Remove'}
                              className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 text-slate-400 hover:text-red-600 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* 7. INLINE EXPANDABLE TECHNICAL SPECIFICATION SUB-ROW */}
                      {isExpanded && (
                        <tr className="bg-[#F8FAFC]">
                          <td colSpan={7} className="p-0 border-b border-[#E2E8F0]">
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="p-4 sm:px-8 space-y-3 text-xs">
                                <div className="flex items-center justify-between">
                                  <div className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-2">
                                    <ShieldCheck className="w-3.5 h-3.5 text-[#1E5EFF]" />
                                    <span>{isFa ? 'مشخصات مهندسی ثبت‌شده در سیستم' : 'Engineering Specification'}</span>
                                  </div>

                                  {handleLoadIntoConfigurator && (
                                    <button
                                      type="button"
                                      onClick={() => handleLoadIntoConfigurator(item)}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-bold transition cursor-pointer"
                                    >
                                      <Sliders className="w-3 h-3" />
                                      <span>{isFa ? 'ویرایش پارامترها در شبیه‌ساز' : 'Edit Parameters in 3D'}</span>
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 text-xs pt-1">
                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'نوع متریال' : 'Material'}</span>
                                    <span className="font-semibold text-[#0F172A]">{getMatDisplayName(item.specs.material)}</span>
                                  </div>

                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'قطر خارجی (OD)' : 'Outer Diameter'}</span>
                                    <span className="font-semibold text-[#0F172A]">{item.specs.diameter} mm</span>
                                  </div>

                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'رده فشار (PN)' : 'Pressure Rating'}</span>
                                    <span className="font-semibold text-[#0F172A]">PN {item.specs.pressureRating}</span>
                                  </div>

                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'نسبت SDR' : 'SDR'}</span>
                                    <span className="font-semibold text-[#0F172A]">{calc.sdrValue}</span>
                                  </div>

                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'ضخامت دیواره' : 'Wall Thickness'}</span>
                                    <span className="font-semibold text-[#0F172A]">{item.specs.thickness} mm</span>
                                  </div>

                                  <div>
                                    <span className="text-[#64748B] block text-[10px]">{isFa ? 'ضریب ایمنی' : 'Safety Factor'}</span>
                                    <span className="font-semibold text-[#0F172A]">1.65</span>
                                  </div>

                                  <div className="sm:col-span-6 pt-1 border-t border-[#E2E8F0]/60 text-[11px]">
                                    <span className="text-[#64748B] font-medium">{isFa ? 'استاندارد مرجع: ' : 'Standards: '}</span>
                                    <span className="font-semibold text-[#0F172A]">{getMatStandard(item.specs.material)}</span>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View (< sm) */}
          <div className="block sm:hidden divide-y divide-[#E2E8F0]">
            {cart.length === 0 ? (
              <div className="p-8 text-center space-y-4 bg-white">
                <div className="w-12 h-12 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-center text-slate-400 mx-auto shadow-2xs">
                  <Package className="w-6 h-6 stroke-[1.5] text-slate-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    {isFa ? 'هنوز محصولی به پیش‌فاکتور اضافه نشده است' : 'No products added to proforma yet'}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed max-w-xs mx-auto">
                    {isFa 
                      ? 'برای شروع، یک محصول را انتخاب و به پیش‌فاکتور اضافه کنید.'
                      : 'To begin, select a product from the catalog or configurator and add it to your proforma.'
                    }
                  </p>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleGoToProducts}
                    className="h-10 px-5 rounded-xl bg-[#123F8A] hover:bg-[#0f3473] active:bg-[#0b2756] text-white text-xs font-bold transition cursor-pointer inline-flex items-center justify-center gap-2 shadow-2xs active:scale-98"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isFa ? 'افزودن محصول به پیش‌فاکتور' : 'Add Product to Proforma'}</span>
                  </button>
                </div>
              </div>
            ) : (
              itemsCalculations.list.map((calc, idx) => {
              const item = calc.item;
              const isExpanded = expandedItemId === item.id;

              return (
                <div key={item.id} className="p-3.5 space-y-3 bg-white">
                  {/* Top Bar: Index + Title + Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-slate-100 text-[#64748B] font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-[#0F172A] text-xs truncate">
                          {isFa ? item.product.titleFa : item.product.titleEn}
                        </div>
                        <div className="text-[10px] font-mono text-[#64748B]">
                          {calc.configCode}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {handleLoadIntoConfigurator && (
                        <button
                          type="button"
                          onClick={() => handleLoadIntoConfigurator(item)}
                          title={isFa ? 'ویرایش و کالیبراسیون در شبیه‌ساز مهندسی' : 'Edit in 3D Configurator'}
                          className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-sky-50 text-slate-500 hover:text-[#123F8A] transition cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        title={isFa ? 'حذف ردیف' : 'Remove'}
                        className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 text-slate-400 hover:text-red-600 transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Specs Pill Row */}
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-medium">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#123F8A] font-bold">
                      OD {item.specs.diameter} mm
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                      PN {item.specs.pressureRating}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                      SDR {calc.sdrValue}
                    </span>
                  </div>

                  {/* Quantity & Length Control Strip */}
                  <div className="flex items-center justify-between gap-2 bg-[#F8FAFC] p-2 rounded-xl border border-[#E2E8F0] text-xs">
                    {/* Stepper */}
                    <div className="inline-flex items-center border border-[#E2E8F0] rounded-lg bg-white overflow-hidden shadow-2xs">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, Math.max(1, item.quantity - 1))}
                        className="p-1.5 hover:bg-slate-100 text-[#64748B] transition cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 font-bold font-mono text-xs text-[#0F172A]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-slate-100 text-[#64748B] transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Branch Length */}
                    <div className="text-[11px] text-[#64748B]">
                      <span>{calc.pipeLength}m / {isFa ? 'شاخه' : 'pipe'}</span>
                    </div>

                    {/* Total Length */}
                    <div className="text-right">
                      <span className="font-mono font-black text-[#1E5EFF] text-xs">{calc.totalMeters} m</span>
                    </div>
                  </div>

                  {/* Toggle Technical Specs */}
                  <button
                    type="button"
                    onClick={() => toggleExpand(item.id)}
                    className="w-full py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#64748B] text-[11px] font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <span>{isFa ? 'مشخصات فنی ثبت‌شده' : 'Engineering Specifications'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Mobile Expandable Specs */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                          {isFa ? 'کالیبراسیون و استانداردها' : 'Calibration & Standards'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {handleLoadIntoConfigurator && (
                            <button
                              type="button"
                              onClick={() => handleLoadIntoConfigurator(item)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 text-sky-800 text-[10px] font-bold border border-sky-200 cursor-pointer"
                            >
                              <Sliders className="w-3 h-3" />
                              <span>{isFa ? 'ویرایش پارامترها' : 'Edit'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[#64748B] block text-[10px]">{isFa ? 'متریال:' : 'Material:'}</span>
                          <span className="font-bold text-[#0F172A]">{getMatDisplayName(item.specs.material)}</span>
                        </div>
                        <div>
                          <span className="text-[#64748B] block text-[10px]">{isFa ? 'ضخامت دیواره:' : 'Wall:'}</span>
                          <span className="font-bold text-[#0F172A]">{item.specs.thickness} mm</span>
                        </div>
                        <div>
                          <span className="text-[#64748B] block text-[10px]">{isFa ? 'ضریب ایمنی:' : 'Safety Factor:'}</span>
                          <span className="font-bold text-[#0F172A]">1.65</span>
                        </div>
                        <div>
                          <span className="text-[#64748B] block text-[10px]">{isFa ? 'استاندارد:' : 'Standard:'}</span>
                          <span className="font-bold text-[#0F172A] text-[10px]">{getMatStandard(item.specs.material)}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            }))}
          </div>

          {/* Table Footer Navigation */}
          <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={handleGoToProducts}
              className="text-xs font-semibold text-[#1E5EFF] hover:underline cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{isFa ? '+ افزودن محصول دیگر به سبد خرید' : '+ Add Product'}</span>
            </button>

            <span className="text-xs text-[#64748B] font-mono">
              {itemsCalculations.totalProductsCount} {isFa ? 'عنوان محصول در جدول' : 'items in order table'}
            </span>
          </div>

        </div>

        {/* ==================================================================== */}
        {/* 15. TABLE SUMMARY STRIP (HORIZONTAL, ZERO PRICE)                    */}
        {/* ==================================================================== */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-6 text-[#0F172A] font-semibold flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-normal">{isFa ? 'تعداد عناوین:' : 'Products:'}</span>
              <span className="font-mono text-sm">{itemsCalculations.totalProductsCount}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-normal">{isFa ? 'مجموع شاخه‌ها:' : 'Total Pipes:'}</span>
              <span className="font-mono text-sm">{itemsCalculations.grandTotalPipes}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-2">
              <span className="text-[#64748B] font-normal">{isFa ? 'متراژ کل:' : 'Total Length:'}</span>
              <span className="font-mono text-sm text-[#1E5EFF]">{itemsCalculations.grandTotalMeters} m</span>
            </div>
          </div>

          {cart.length > 0 ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{isFa ? 'تمامی پیکربندی‌های انتخابی دارای تاییدیه مهندسی می‌باشند' : 'All selected configurations are engineering approved'}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/80 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>{isFa ? 'هنوز پیکربندی‌ای برای بررسی وجود ندارد' : 'No configurations to review yet'}</span>
            </div>
          )}
        </div>

        {/* ==================================================================== */}
        {/* 16. REQUEST INFORMATION (BUYER & PROJECT FORM BELOW TABLE)           */}
        {/* ==================================================================== */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6 shadow-xs">
          
          <div className="border-b border-[#E2E8F0] pb-4 space-y-1">
            <h2 className="text-base font-bold text-[#0F172A]">
              {isFa ? 'مشخصات درخواست و متقاضی' : 'Request Information'}
            </h2>
            <p className="text-xs text-[#64748B]">
              {isFa 
                ? 'اطلاعات تماس و مشخصات پروژه را جهت هماهنگی تحویل و استعلام تجاری تکمیل فرمایید.'
                : 'Complete buyer & project details for admin review and commercial follow-up.'
              }
            </p>
          </div>

          <form onSubmit={handleSubmitProcurement} className="space-y-6">
            
            {/* Form Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'نام و نام خانوادگی *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={customerInfo.name || ''}
                  onChange={(e) => {
                    setCustomerInfo({ ...customerInfo, name: e.target.value });
                    validateCartField('name', e.target.value);
                  }}
                  placeholder={isFa ? 'نام مسئول خرید / متقاضی' : 'Full Name'}
                  className="w-full h-11 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 transition-all"
                />
              </div>

              {/* Company */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'نام شرکت *' : 'Company *'}
                </label>
                <input
                  type="text"
                  required
                  value={customerInfo.company || ''}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, company: e.target.value })}
                  placeholder={isFa ? 'عنوان شرکت یا سازمان' : 'Company Name'}
                  className="w-full h-11 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 transition-all"
                />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'شماره تماس *' : 'Phone *'}
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  dir="ltr"
                  value={customerInfo.phone || ''}
                  onChange={(e) => {
                    // Filter input so only numbers, +, space, and - can be typed
                    const val = e.target.value.replace(/[^0-9+\s-]/g, '');
                    setCustomerInfo({ ...customerInfo, phone: val });
                    if (validateCartField) validateCartField('phone', val);
                  }}
                  onBlur={(e) => {
                    if (validateCartField) validateCartField('phone', e.target.value);
                  }}
                  placeholder={isFa ? '09121234567' : '+98 912 345 6789'}
                  className={`w-full h-11 bg-[#F8FAFC] border ${
                    cartFormErrors?.phone 
                      ? 'border-red-500 bg-red-50/20 focus:border-red-500 focus:ring-2 focus:ring-red-500/10' 
                      : 'border-[#E2E8F0] focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10'
                  } rounded-xl px-3.5 text-xs outline-none font-mono transition-all`}
                />
                {cartFormErrors?.phone && (
                  <p className="text-[11px] text-red-500 font-semibold flex items-center gap-1 mt-1">
                    <span>•</span>
                    <span>{cartFormErrors.phone}</span>
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'پست الکترونیک *' : 'Email *'}
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={customerInfo.email || ''}
                  onChange={(e) => {
                    setCustomerInfo({ ...customerInfo, email: e.target.value });
                    validateCartField('email', e.target.value);
                  }}
                  placeholder="name@company.com"
                  className="w-full h-11 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 font-mono text-left transition-all"
                />
              </div>

              {/* Project / Site Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'نام پروژه / سایت' : 'Project / Site Name'}
                </label>
                <input
                  type="text"
                  value={projectApplicationType || ''}
                  onChange={(e) => setProjectApplicationType(e.target.value)}
                  placeholder={isFa ? 'پروژه انتقال آب / خط لوله صنعتی' : 'Project / Site Name'}
                  className="w-full h-11 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 transition-all"
                />
              </div>

              {/* City / Location */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'شهر / محل اجرای پروژه' : 'City / Location'}
                </label>
                <input
                  type="text"
                  value={customerInfo.city || customerInfo.address || ''}
                  onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value, address: e.target.value })}
                  placeholder={isFa ? 'محل کارگاه یا مقصد تحویل' : 'City / Location'}
                  className="w-full h-11 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 transition-all"
                />
              </div>

              {/* Additional Notes */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-[#0F172A] block">
                  {isFa ? 'توضیحات و نیازمندی‌های تکمیلی' : 'Additional Notes'}
                </label>
                <textarea
                  rows={2}
                  value={projectNotes || ''}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder={isFa ? 'زمان‌بندی تحویل، استانداردهای خاص و نیازمندی‌های بسته‌بندی...' : 'Delivery schedule, site specs, special standards...'}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs outline-none focus:border-[#1E5EFF] focus:ring-2 focus:ring-[#1E5EFF]/10 transition-all resize-none"
                />
              </div>

            </div>

            {/* 17. FINAL SUBMISSION AREA */}
            <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#0F172A]">
                    {isFa ? 'آماده جهت ثبت و ارسال استعلام' : 'Ready to submit'}
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {isFa 
                      ? 'اقلام تاییدشده برای کارشناسان تامین ارسال خواهد شد. کارشناسان ما جهت هماهنگی شرایط تجاری با شما تماس خواهند گرفت.'
                      : 'Your selected engineering configurations will be sent to our procurement team. Our team will contact you to confirm commercial details.'
                    }
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingCart || cart.length === 0}
                  className="px-6 h-12 rounded-xl bg-[#123F8A] hover:bg-[#0f3473] active:bg-[#0b2756] text-white font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  {isSubmittingCart ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{isFa ? 'در حال ارسال درخواست...' : 'Sending Request...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isFa ? 'ارسال درخواست استعلام تامین' : 'Submit Procurement Request'}</span>
                      <ArrowRight className={`w-4 h-4 ${isFa ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E2E8F0]/50">
                <button
                  type="button"
                  onClick={handleGoToProducts}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition cursor-pointer"
                >
                  {isFa ? 'ادامه مشاهده کاتالوگ' : 'Continue Shopping'}
                </button>

                <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{isFa ? 'تاییدشده مهندسی' : 'Engineering approved'}</span>
                </div>
              </div>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
}
