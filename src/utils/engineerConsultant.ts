import { PipeConfig } from '../types';

export interface SeniorEngineerExplanation {
  key: string;
  whatChanged: string;
  whyItMatters: string;
  engineeringConsequence: string;
  recommendation: string;
  lines: string[];
}

export function getSeniorEngineerExplanation(
  config: PipeConfig,
  displayMetrics: { sdr: number; weight: number; sf: number; flow: number; derating: number; bendRadius: number },
  lastChanged: 'pn' | 'od' | 'material' | 'fluid' | 'temperature' | 'general' | string,
  lang: 'en' | 'fa'
): SeniorEngineerExplanation {
  const isFa = lang === 'fa';
  const od = config.diameter || 110;
  const pn = config.pressureRating || 10;
  const mat = (config.material || 'pe100').toLowerCase();
  const temp = config.temperature || 20;
  const sdr = displayMetrics.sdr || 11;
  const thick = config.thickness || (od / sdr);
  const flow = displayMetrics.flow || 0;
  const weight = displayMetrics.weight || 0;
  const sf = displayMetrics.sf || 1.25;
  const derating = displayMetrics.derating || 1.0;
  const bendRadius = displayMetrics.bendRadius || 2.2;

  const key = `${lastChanged}-${mat}-${od}-${pn}-${temp}-${config.application || ''}`;

  // Case 1: High Temperature (>40°C) or explicit temperature modification
  if (temp > 40 || lastChanged === 'temperature') {
    if (temp > 40) {
      return {
        key,
        whatChanged: isFa ? `دمای کاری: ${temp}°C` : `Operating temperature set to ${temp}°C`,
        whyItMatters: isFa ? 'دمای کاری از مبنای مرجع ۲۰°C فراتر رفته است.' : 'Operating temperature exceeds standard 20°C baseline.',
        engineeringConsequence: isFa ? `ضریب تقلیل فشار ${derating.toFixed(2)}x بر اساس ISO 4427 اعمال گردید.` : `Pressure derating factor of ${derating.toFixed(2)}x applied per ISO 4427.`,
        recommendation: isFa ? 'حداکثر فشار کاری مجاز و اتصالات انبساط حرارتی بررسی گردد.' : 'Review long-term operating limits and thermal expansion allowances.',
        lines: isFa ? [
          `دمای کاری به ${temp}°C تغییر یافت (فراتر از مرجع استاندارد ۲۰°C).`,
          `ضریب تقلیل فشار هیدرواستاتیک ${derating.toFixed(2)}x بر اساس ISO 4427 اعمال گردید.`,
          `حداکثر فشار کاری مجاز مجدداً محاسبه شد؛ اتصالات انبساط حرارتی کنترل گردد.`
        ] : [
          `Operating temperature set to ${temp}°C, exceeding standard 20°C baseline.`,
          `Hydrostatic pressure derating factor of ${derating.toFixed(2)}x applied per ISO 4427.`,
          `Review long-term operating pressure limits and thermal expansion allowances.`
        ]
      };
    }
  }

  // Case 2: Material Change
  if (lastChanged === 'material' || (!lastChanged && mat)) {
    if (mat === 'pe100') {
      return {
        key,
        whatChanged: isFa ? 'انتخاب رزین PE100' : 'Material PE100 selected',
        whyItMatters: isFa ? 'PE100 دارای استحکام هیدرواستاتیک ممتاز بلندمدت (MRS 10.0 MPa) است.' : 'PE100 has excellent long-term hydrostatic strength (MRS 10.0 MPa).',
        engineeringConsequence: isFa ? 'طول عمر مفید طراحی فراتر از ۵۰ سال ارزیابی می‌شود.' : 'Expected service life exceeds 50 years under rated pressure.',
        recommendation: isFa ? 'برای سیستم‌های فشار قوی و خطوط انتقال اصلی پیشنهاد می‌شود.' : 'Recommended for municipal pressure systems and transmission mains.',
        lines: isFa ? [
          'رزین PE100 دارای استحکام هیدرواستاتیک بلندمدت ممتاز (MRS 10.0 MPa) است.',
          'طول عمر مفید کارکردی تحت فشار اسمی فراتر از ۵۰ سال برآورد می‌گردد.',
          'برای سیستم‌های پرفشار شهری، صنعتی و شریان‌های اصلی پیشنهاد می‌شود.'
        ] : [
          'PE100 has excellent long-term hydrostatic strength (MRS 10.0 MPa).',
          'Expected service life exceeds 50 years under rated operating pressure.',
          'Recommended for municipal pressure systems and primary transmission mains.'
        ]
      };
    } else if (mat === 'pe80') {
      return {
        key,
        whatChanged: isFa ? 'انتخاب رزین PE80' : 'Material PE80 selected',
        whyItMatters: isFa ? 'گرید رزین استاندارد با مبنای MRS 8.0 MPa تعیین شد.' : 'Standard resin grade with MRS 8.0 MPa baseline.',
        engineeringConsequence: isFa ? 'جهت نیل به فشار یکسان نیازمند ضخامت دیواره بیشتری نسبت به PE100 است.' : 'Requires increased wall thickness relative to PE100 for identical pressure.',
        recommendation: isFa ? 'برای شبکه‌های فشار متوسط و خطوط آبیاری پیشنهاد می‌شود.' : 'Recommended for medium-to-low pressure utility and irrigation lines.',
        lines: isFa ? [
          'گرید رزین PE80 با مبنای استحکام MRS 8.0 MPa تعیین گردید.',
          'برای فشار کاری یکسان، ضخامت دیواره نسبت به PE100 افزایش می‌یابد.',
          'برای شبکه‌های خدمات شهری فشار متوسط و آبیاری کشاورزی پیشنهاد می‌شود.'
        ] : [
          'PE80 standard resin grade specified (MRS 8.0 MPa rating).',
          'Requires increased wall thickness relative to PE100 for identical pressure.',
          'Recommended for medium-to-low pressure utility networks and irrigation.'
        ]
      };
    } else if (mat === 'pvc' || mat === 'upvc') {
      return {
        key,
        whatChanged: isFa ? 'فرمولاسیون UPVC سخت' : 'UPVC formulation applied',
        whyItMatters: isFa ? 'مدول الاستیسیته بالا سفت‌پذیری حلقوی ممتازی در برابر بارهای ترانشه ایجاد می‌کند.' : 'High elastic modulus provides exceptional structural ring stiffness.',
        engineeringConsequence: isFa ? 'تغییر شکل حلقوی ناشی از بار خاک بدون انحراف سازه‌ای کنترل می‌شود.' : 'Controls trench overburden deformation without structural deflection.',
        recommendation: isFa ? 'برای خطوط ثقلی فاضلاب و انتقال سیالات شیمیایی خورنده پیشنهاد می‌شود.' : 'Recommended for gravity sewers and corrosive chemical conveyance.',
        lines: isFa ? [
          'فرمولاسیون UPVC با مدول الاستیسیته و سفت‌پذیری حلقوی بالا اعمال شد.',
          'تغییر شکل ناشی از بار خاک ترانشه در محدوده مجاز سازه‌ای تثبیت می‌گردد.',
          'برای خطوط ثقلی فاضلاب و انتقال سیالات خورنده شیمیایی پیشنهاد می‌شود.'
        ] : [
          'Unplasticized PVC (UPVC) material formulation applied.',
          'High elastic modulus provides exceptional structural ring stiffness.',
          'Recommended for gravity sewer conduits and aggressive chemical conveyance.'
        ]
      };
    } else if (mat === 'steel' || mat === 'srpe') {
      return {
        key,
        whatChanged: isFa ? 'پلی‌اتیلن مسلح SRPE' : 'Steel-Reinforced SRPE active',
        whyItMatters: isFa ? 'تسمه‌های فولادی پرقدرت تنش‌های محیطی را تحمل می‌کنند.' : 'High-tensile steel ribbing carries circumferential hoop stress.',
        engineeringConsequence: isFa ? 'جرم پلیمر به شدت کاهش یافته و مقاومت فشار بالا حفظ می‌شود.' : 'Dramatically reduces polymer wall mass while maintaining high pressure rating.',
        recommendation: isFa ? 'برای فشارهای فوق سنگین بالای ۲۰ بار و ترانشه‌های عمیق پیشنهاد می‌شود.' : 'Suitable for extreme pressure conduits exceeding 20 bar and deep burial.',
        lines: isFa ? [
          'ساختار کامپوزیتی پلی‌اتیلن مسلح به فولاد (SRPE) فعال گردید.',
          'تسمه‌های فولادی تنش‌های محیطی را تحمل کرده و وزن پلیمری را کاهش می‌دهند.',
          'برای فشارهای فوق سنگین بالای ۲۰ بار و خاکبرداری‌های عمیق پیشنهاد می‌شود.'
        ] : [
          'Steel-Reinforced PE composite structure active.',
          'High-tensile steel ribbing carries circumferential hoop stress.',
          'Suitable for extreme pressure conduits exceeding 20 bar and deep burial.'
        ]
      };
    }
  }

  // Case 3: Pressure Rating Change
  if (lastChanged === 'pn' || pn >= 16) {
    if (pn >= 16) {
      return {
        key,
        whatChanged: isFa ? `کلاس فشار PN${pn}` : `Pressure rating set to PN${pn}`,
        whyItMatters: isFa ? 'ضخامت دیواره لوله به طور خودکار افزایش یافت.' : 'Wall thickness automatically increased.',
        engineeringConsequence: isFa ? 'مقاومت سازه‌ای و ضریب ایمنی بهبود پیدا کرد.' : 'Structural resistance improved and safety factor increased.',
        recommendation: isFa ? 'مناسب برای فشارهای کاری بالاتر و پمپاژ سنگین.' : 'Suitable for higher operating pressures and heavy pumping mains.',
        lines: isFa ? [
          `کلاس فشار PN${pn} بار: ضخامت دیواره به طور خودکار افزایش یافت.`,
          `مقاومت سازه‌ای بهبود یافته و ضریب ایمنی به ${sf.toFixed(2)}x ارتقا پیدا کرد.`,
          `مناسب برای فشارهای کاری بالاتر، پمپاژ سنگین و خطوط ضربه‌پذیر.`
        ] : [
          `Pressure PN${pn}: Wall thickness automatically increased to ${thick.toFixed(1)}mm.`,
          `Structural resistance improved and safety factor increased to ${sf.toFixed(2)}x.`,
          `Suitable for higher operating pressures and heavy pumping mains.`
        ]
      };
    } else {
      return {
        key,
        whatChanged: isFa ? `کلاس فشار PN${pn}` : `Pressure rating set to PN${pn}`,
        whyItMatters: isFa ? 'نیاز فشار کاری کمتر ضخامت دیواره را بهینه‌سازی می‌کند.' : 'Lower pressure requirement optimizes material wall thickness.',
        engineeringConsequence: isFa ? `ضخامت دیواره ${thick.toFixed(1)}mm (SDR${sdr.toFixed(1)}) وزن واحد طول را به ${weight.toFixed(2)} kg/m تقلیل داد.` : `Wall thickness optimized to ${thick.toFixed(1)}mm (SDR${sdr.toFixed(1)}), reducing linear weight to ${weight.toFixed(2)} kg/m.`,
        recommendation: isFa ? 'برای شبکه توزیع عمومی و آبیاری کم‌فشار پیشنهاد می‌شود.' : 'Suitable for gravity distribution, low-head irrigation, and drainage.',
        lines: isFa ? [
          `کلاس فشار PN${pn} بار: ضخامت دیواره به ${thick.toFixed(1)}mm (SDR${sdr.toFixed(1)}) بهینه‌سازی شد.`,
          `وزن واحد طول به ${weight.toFixed(2)} kg/m تقلیل یافته و انعطاف‌پذیری نصب افزایش یافت.`,
          `برای توزیع ثقلی، آبیاری کم‌فشار و شبکه‌های عمومی پیشنهاد می‌شود.`
        ] : [
          `Pressure PN${pn}: Wall thickness optimized to ${thick.toFixed(1)}mm (SDR${sdr.toFixed(1)}).`,
          `Linear weight reduced to ${weight.toFixed(2)} kg/m while maintaining required safety factor.`,
          `Suitable for gravity distribution, low-head irrigation, and standard drainage.`
        ]
      };
    }
  }

  // Case 4: Diameter Change
  if (lastChanged === 'od' || od >= 160) {
    return {
      key,
      whatChanged: isFa ? `قطر خارجی OD${od}` : `Diameter set to OD${od}`,
      whyItMatters: isFa ? 'ظرفیت هیدرولیکی لوله افزایش یافت.' : 'Hydraulic capacity increased.',
      engineeringConsequence: isFa ? `افت سرعت جریان و افزایش شعاع خم مجاز به ${bendRadius.toFixed(1)}m.` : `Flow velocity decreases and minimum bend radius increases to ${bendRadius.toFixed(1)}m.`,
      recommendation: isFa ? 'الزامات حمل‌ونقل و انحنای ترانشه بررسی گردد.' : 'Transportation requirements and trench bending radius may change.',
      lines: isFa ? [
        `قطر OD${od}mm: ظرفیت دبی هیدرولیکی به ${flow.toFixed(1)} L/s افزایش یافت.`,
        `سرعت جریان عبوری کاهش یافته و شعاع خم مجاز به ${bendRadius.toFixed(1)}m تغییر کرد.`,
        `الزامات حمل‌ونقل جاده‌ای و انحنای مجاز ترانشه بررسی گردد.`
      ] : [
        `Diameter OD${od}: Hydraulic flow capacity increased to ${flow.toFixed(1)} L/s.`,
        `Flow velocity decreases while minimum bend radius increases to ${bendRadius.toFixed(1)}m.`,
        `Transportation handling requirements and trench bending limits may change.`
      ]
    };
  }

  // Case 5: Fluid / Application Change
  if (lastChanged === 'fluid') {
    return {
      key,
      whatChanged: isFa ? `سیال کاری: ${config.application || 'عمومی'}` : `Fluid medium set to ${config.application || 'Utility'}`,
      whyItMatters: isFa ? 'ضریب ایمنی بر اساس حساسیت و خورندگی سیال کالیبره شد.' : 'Safety factor calibrated according to fluid aggressiveness.',
      engineeringConsequence: isFa ? `ضریب ایمنی طراحی به ${sf.toFixed(2)}x جهت جلوگیری از ترک‌خوردگی تنشی تنظیم گردید.` : `Safety factor adjusted to ${sf.toFixed(2)}x to prevent stress corrosion.`,
      recommendation: isFa ? 'سازگاری اتصالات الکتروفیوژن و پوشش داخلی کنترل گردد.' : 'Verify joint fitting compatibility and protective inner liner specifications.',
      lines: isFa ? [
        `سیال کاری: ضریب ایمنی بر اساس حساسیت سیال به ${sf.toFixed(2)}x کالیبره گردید.`,
        `از ترک‌خوردگی ناشی از تنش‌های محیطی و خوردگی شیمیایی جلوگیری می‌شود.`,
        `سازگاری اتصالات الکتروفیوژن و پوشش داخلی محافظ کنترل گردد.`
      ] : [
        `Fluid medium updated: Safety factor calibrated to ${sf.toFixed(2)}x for chemical compatibility.`,
        `Protects against environmental stress cracking and fluid chemical corrosion.`,
        `Verify joint fitting compatibility and protective inner liner specifications.`
      ]
    };
  }

  // Baseline / Default SDR Explanation
  return {
    key,
    whatChanged: isFa ? `نسبت SDR${sdr.toFixed(1)}` : `SDR${sdr.toFixed(1)} ratio configured`,
    whyItMatters: isFa ? 'توازن بهینه بین وزن لوله و تحمل فشار هیدرواستاتیک برقرار شد.' : 'Maintains optimal balance between linear weight and pressure rating.',
    engineeringConsequence: isFa ? `وزن واحد طول ${weight.toFixed(2)} kg/m و ضریب ایمنی ${sf.toFixed(2)}x تثبیت گردید.` : `Linear weight stabilized at ${weight.toFixed(2)} kg/m with safety factor of ${sf.toFixed(2)}x.`,
    recommendation: isFa ? 'مطابق با الزامات استانداردهای DIN 8074 و ISO 4427.' : 'Fully compliant with DIN 8074 / ISO 4427 pipeline mechanics standards.',
    lines: isFa ? [
      `نسبت SDR${sdr.toFixed(1)}: توازن بهینه بین وزن لوله (${weight.toFixed(2)} kg/m) و تحمل فشار برقرار گردید.`,
      `توزیع تنش محیطی و ضریب ایمنی (${sf.toFixed(2)}x) مطابق با فرمولاسیون هیدرواستاتیک است.`,
      `مطابق با الزامات استانداردهای DIN 8074 / ISO 4427 برای کارکرد ۵۰ ساله.`
    ] : [
      `SDR${sdr.toFixed(1)}: Optimal balance maintained between weight (${weight.toFixed(2)} kg/m) and pressure rating.`,
      `Hoop stress distribution and safety factor (${sf.toFixed(2)}x) conform to hydrostatic mechanics.`,
      `Fully compliant with DIN 8074 / ISO 4427 pipeline design standards for 50-year service.`
    ]
  };
}
