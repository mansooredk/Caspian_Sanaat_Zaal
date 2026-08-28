export interface Article {
  id: string;
  slug: string;
  category: 'pipe-engineering' | 'industrial-piping' | 'agricultural-irrigation' | 'standards' | 'technical-guides';
  titleEn: string;
  titleFa: string;
  summaryEn: string;
  summaryFa: string;
  dateEn: string;
  dateFa: string;
  readTimeEn: string;
  readTimeFa: string;
  image: string;
  seoTitleEn: string;
  seoTitleFa: string;
  metaDescEn: string;
  metaDescFa: string;
  tagsEn: string[];
  tagsFa: string[];
  contentEn: {
    sectionTitle: string;
    paragraphs: string[];
  }[];
  contentFa: {
    sectionTitle: string;
    paragraphs: string[];
  }[];
}

export const ARTICLE_CATEGORIES = [
  { id: 'pipe-engineering', labelEn: 'Pipe Engineering', labelFa: 'مهندسی لوله‌کشی' },
  { id: 'industrial-piping', labelEn: 'Industrial Piping', labelFa: 'پایپینگ صنعتی' },
  { id: 'agricultural-irrigation', labelEn: 'Agricultural Irrigation', labelFa: 'آبیاری کشاورزی' },
  { id: 'standards', labelEn: 'Standards', labelFa: 'استانداردها' },
  { id: 'technical-guides', labelEn: 'Technical Guides', labelFa: 'راهنماهای فنی' }
];

export const ARTICLES_DATA: Article[] = [
  {
    id: "asme-b313-hoop-stress",
    slug: "hoop-stress-asme-b313-pipeline-design",
    category: "pipe-engineering",
    titleEn: "The Critical Role of Hoop Stress Calculations in ASME B31.3 Piping Systems",
    titleFa: "نقش حیاتی محاسبات تنش حلقوی (Hoop Stress) در طراحی خطوط لوله ASME B31.3",
    summaryEn: "Discover the mathematical core of process piping calculations under high-pressure conditions. We analyze Barlow's formula and safe wall thickness tolerances.",
    summaryFa: "آشنایی با هسته محاسباتی خطوط انتقال تحت فشار هیدروستاتیک سنگین. در این مقاله به فرمول بارلو، ضرایب خوردگی در تنش تسلیم و انطباق با الزامات ASME B31.3 می‌پردازیم.",
    dateEn: "May 14, 2026",
    dateFa: "۲۴ اردیبهشت ۱۴۰۵",
    readTimeEn: "8 min read",
    readTimeFa: "مطالعه در ۸ دقیقه",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800",
    seoTitleEn: "Hoop stress & Barlow's Formula Calculations for ASME B31.3 - Caspian",
    seoTitleFa: "محاسبه تنش حلقوی و فرمول بارلو در استاندارد ASME B31.3 | کاسپین صنعت زال",
    metaDescEn: "An architectural engineering guide analyzing safe working pressure tolerances, allowable tensile stress, and mechanical wall thickness specifications according to ASME B31.3 guidelines.",
    metaDescFa: "راهنمای تخصصی مهندسی پایپینگ شامل روش‌های تضمین مقاومت مکانیکی، تنش تسلیم مجاز، آزمون‌های غیرمخرب هیدرواستاتیک و فرمول‌های ضخامت دیواره منطبق بر استاندارد بین‌المللی ASME B31.3.",
    tagsEn: ["ASME B31.3", "Hoop Stress", "Barlow's Formula", "Metallurgy", "Wall Thickness"],
    tagsFa: ["فرمول بارلو", "تنش مکانیکی لوله", "مهندسی پایپینگ", "ضخامت دیواره استاندارد", "کنترل کیفیت فولاد"],
    contentEn: [
      {
        sectionTitle: "Introduction to Dynamic Hoop Stress in Process Pipelines",
        paragraphs: [
          "In high-pressure refineries and industrial chemical plants, process piping designed to ASME B31.3 code must sustain severe mechanical forces. One of the most prevailing stresses is hoop stress (circumferential stress), which acts tangentially to the cylinder wall of the pipe under pressure.",
          "Failing to calculate this correctly under high-temperature loads could lead to structural yield failure, localized cracking, or catastrophic leakage of pressurized fluids. Therefore, a rigorous mathematical approach is required to guarantee structural stability."
        ]
      },
      {
        sectionTitle: "Barlow's Equation: The Mathematical Threshold",
        paragraphs: [
          "The universally used formula to estimate the maximum safe continuous pressure rating under pure elastic load is Barlow's Equation: P = (2 * S * t) / D. Where P is internal design gage pressure, S is safe allowable stress limit, t is nominal thickness, and D is the outside diameter.",
          "Our engineering laboratory at Caspian Sanat Zal ensures that all carbon steel and stainless steel alloys extruded from our mills undergo strict non-destructive acoustic tests to confirm uniform material density. This minimizes the risk of local thin spots that violate Barlow's assumptions."
        ]
      },
      {
        sectionTitle: "Allowable Stress and Corrosion Allowances",
        paragraphs: [
          "When designing a pipeline, structural engineers do not use raw material yield strength directly. Rather, a substantial safety factor is applied. ASME B31.3 dictates the 'allowable stress' limit (S) for every chemical composition based on temperature profiles.",
          "Furthermore, real-world infrastructure undergoes uniform and localized corrosion over its 50-year service life. Standard engineering directives prescribe adding a dedicated corrosion allowance (typically 1.5mm to 3.0mm) to the mathematically required wall thickness."
        ]
      }
    ],
    contentFa: [
      {
        sectionTitle: "مقدمه‌ای بر تنش‌های حلقوی پویا در شبکه پایپینگ فرآیندی",
        paragraphs: [
          "در پالایشگاه‌ها و واحدهای پیشرفته پتروشیمی تحت فشار بالا، خطوط لوله‌ای که بر اساس استاندارد مهندسی ASME B31.3 طراحی می‌شوند باید بتوانند در برابر تنش‌های شدید فیزیکی مقاومت کنند. تنش حلقوی (Hoop Stress) یا تنش پیرامونی، نیروی مکرری است که تحت تاثیر فشار داخلی سیال به سمت بیرون بر دیواره‌های سیلندری لوله اعمال می‌گردد.",
          "عدم محاسبه دقیق این تنش در دماهای بالا مسبب گسیختگی فیزیکی، ترک خوردگی بومی و در نهایت نشتی فاجعه‌بار سیالات داغ می‌گردد. از این رو، اعمال شیوه‌های دقیق محاسباتی برای اطمینان از ایمنی سیستم انتقال ضروری است."
        ]
      },
      {
        sectionTitle: "فرمول بارلو: تعیین کننده سقف فشار مجاز هیدرولیک",
        paragraphs: [
          "معادله جهانی مورد استفاده برای تخمین رابطه قطر، فشار و ضخامت دیواره در محدوده الاستیک، فرمول بارلو است: P = (2 * S * t) / D. جایی که P معرف فشار کاری داخلی خط، S تنش کششی مجاز فلز پایه، t ضخامت اسمی دیواره لوله و D قطر خارجی فیزیکی لوله است.",
          "دپارتمان متالورژی شرکت کاسپین صنعت زال با بکارگیری فرآیندهای نورد اتوماتیک پیشرفته تضمین می‌کند که تمامی لوله‌های فولادی تولیده شده دارای ضخامت دیواره یکنواخت و فاقد هرگونه ناپیوستگی ساختاری باشند تا فرضیات محاسباتی معتبر باقی بمانند."
        ]
      },
      {
        sectionTitle: "ضریب خوردگی مجاز و الزامات ایمنی نشت‌ناپذیری",
        paragraphs: [
          "در طراحی‌های مهندسی، هرگز از تنش تسلیم نهایی آلیاژ به عنوان معیار طراحی مستقیم استفاده نمی‌شود؛ بلکه ضریب ایمنی معتبری اعمال می‌گردد. همچنین برای جبران اثر فرسایشی سیالات اسیدی در درازمدت پدیده خوردگی یکنواخت، مهندسان ضخامت اضافه فداشونده‌ای (معمولاً بین ۱.۵ تا ۳ میلی‌متر مطابق استاندارد) به ضخامت نهایی محاسباتی اضافه می‌کنند."
        ]
      }
    ]
  },
  {
    id: "pe100-polyethylene-advantages",
    slug: "advantages-pe100-polyethylene-water-transmission",
    category: "industrial-piping",
    titleEn: "Advanced Advantages of PE100 Polyethylene Resin in Agricultural and Industrial Grids",
    titleFa: "مزایای برتر پلی‌اتیلن‌های فوق سنگین گرید PE100+ در مصارف انتقال آب زراعی و صنعتی",
    summaryEn: "Explore why modern engineering projects prefer high-density PE100 over legacy materials for extreme subsurface municipal and heavy-duty agricultural irrigation networks.",
    summaryFa: "بررسی همه‌جانبه خواص بیومکانیکی رزین‌های PE100+ در غلبه بر رانش‌های فصلی خاک، عدم سوراخ‌شدگی، ممانعت از انسداد رسوبی و بازدهی صدساله در آبرسانی کلان.",
    dateEn: "June 02, 2026",
    dateFa: "۱۲ خرداد ۱۴۰۵",
    readTimeEn: "6 min read",
    readTimeFa: "مطالعه در ۶ دقیقه",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800",
    seoTitleEn: "PE100 Polyethylene High-Density Pipe Advantages - Caspian Sanat Zal",
    seoTitleFa: "ویژگی‌های لوله پلی اتیلن PE100 برای آب‌رسانی مزارع | کاسپین صنعت زال",
    metaDescEn: "A complete B2B engineering article comparing HDPE PE100 properties: elastic modulus, physical weight advantages, weathering resistance, and leak-proof fusion joints.",
    metaDescFa: "تحلیل مقایسه‌ای پلیمر زنده پلی اتیلن سنگین گرید صد نسبت به بتن و فولاد در فرآیندهای نشت‌ناپذیری، مقاومت کامل در برابر تغییرات دمایی کویری و تضمین بهداشت آب آشامیدنی.",
    tagsEn: ["PE100", "Polyethylene", "Agricultural Irrigation", "Flexible Pipelines", "Hydraulics"],
    tagsFa: ["پلی اتیلن PE100", "لوله آبرسانی کشاورزی", "مقاومت هیدرولیکی", "جوش بات فیوژن", "کربن بلک فعال"],
    contentEn: [
      {
        sectionTitle: "The Material Science Evolution: From PE80 to PE100+",
        paragraphs: [
          "For decades, public infrastructure struggled with ground shifting, internal rust scaling, and massive friction head loss in steel or concrete water lines. The advent of modern High-Density Polyethylene (HDPE) changed the engineering landscape.",
          "PE100 features a bimodal molecular structure with a high-strength backbone. It provides a Minimum Required Strength (MRS) of 10 MPa at 50 years at 20°C, which allows for thinner wall dimensions than legacy PE80 formulations while guaranteeing the same pressure rating."
        ]
      },
      {
        sectionTitle: "Physical Customization & Joint Sealing Integrity",
        paragraphs: [
          "Unlike legacy materials that necessitate frequent coupling gaskets (which degrade over time), PE100 pipelines utilize seamless butt-fusion welding technology. Under local thermal fusing, the joint becomes structurally stronger than the pipe body itself.",
          "This zero-leak capability simplifies long-distance water transmission pipelines for agricultural desert reclamation areas. Carbon black additives further guarantee complete protection against ultraviolet degradation from direct desert sunlight."
        ]
      }
    ],
    contentFa: [
      {
        sectionTitle: "تکامل علم مواد: تحول مهندسی از PE80 به گرید مدرن PE100",
        paragraphs: [
          "برای چندین دهه، زیرساخت‌های آبرسانی در سراسر جهان با مشکلات جدی مانند رانش خاک بستر باری، تشکیل جلبک در جداره داخلی و پوسیدگی مواجه بودند. حضور پلی‌اتیلن‌های فوق‌سنگین با چگالی بالا (HDPE) این چشم‌انداز را دستخوش تغییری شگرف نمود.",
          "گرید PE100 با برخورداری از زنجیره مولکولی فشرده و منعطف، حداقل مقاومت نهایی متناوب (MRS) برابر با ۱۰ مگاپاسکال را ارائه می‌کند. این ضریب مقاومت بالا مسبب تولید لوله‌های پرقدرت و سبک‌تر همراه با طول عمر فراتر از صد سال در عمیق‌ترین زهکشی‌ها گردیده است."
        ]
      },
      {
        sectionTitle: "جوش حرارتی لب به لب (Butt-Fusion) و مصونیت در برابر اشعه فرابنفش",
        paragraphs: [
          "لوله‌های PE100 با استفاده از تکنولوژی پیشرفته همجوشی حرارتی لب‌به‌لب جوش فیزیکی یکپارچه می‌خورند که هیچ نوع منفذی برای فرار آب در فشارهای حتی بالایی چون ۲۵ بار باقی نمی‌گذارد. افزودن ترکیبات کربن بلک ویژه به رزین خام پلیمری در خطوط ساخت کاسپین صنعت زال، مقاومت صددرصدی لوله در برابر تابش شدید آفتاب گرم کویری را تامین می‌نماید."
        ]
      }
    ]
  },
  {
    id: "subterranean-pvc-irrigation-opt",
    slug: "agricultural-irrigation-pvc-pipe-optimization",
    category: "agricultural-irrigation",
    titleEn: "Optimizing Shallow Agricultural Water Conduits with Rigid UPVC Pipe Grids",
    titleFa: "بهینه‌سازی کانال‌های آبرسانی زیرزمینی کشاورزی با سیستم‌های لوله‌گذاری صلب یو‌پی‌وی‌سی (UPVC)",
    summaryEn: "A guide on selecting the correct stiffness modulus, pressure ratings, and gaskets for subterranean crop irrigation to withstand acidic fertilizers and ground traffic loads.",
    summaryFa: "راهنمای تخصصی طراحی سه‌بعدی و اجرای خطوط فرعی آبیاری اراضی وسیع کشاورزی با بهره‌گیری از خاصیت ضدکلسیته و سفت‌سختی بهینه لوله‌های یوپی‌وی‌سی.",
    dateEn: "April 29, 2026",
    dateFa: "۱۰ اردیبهشت ۱۴۰۵",
    readTimeEn: "5 min read",
    readTimeFa: "مطالعه در ۵ دقیقه",
    image: "https://images.unsplash.com/photo-1463123081488-729f555ee3f1?auto=format&fit=crop&q=80&w=800",
    seoTitleEn: "Rigid agricultural UPVC pressure pipelines sizing - Caspian",
    seoTitleFa: "بهینه‌سازی آبیاری با لوله‌های یوپی‌وی‌سی صلب | کاسپین صنعت زال",
    metaDescEn: "Subterranean agricultural water pipeline guidelines: How rigid UPVC prevents structural scale build-up, lowers energy pumping requirements, and handles liquid manure.",
    metaDescFa: "چگونگی بکارگیری سیستم‌های پایپینگ صلب پلیمری UPVC در مقاوم‌سازی مزارع گندم و صیفی‌جات کلان کشور در برابر آلاینده‌های کودهای حاوی اسید نیتریک و حفظ فشار هیدرولیکی مینی‌مم.",
    tagsEn: ["UPVC", "Agricultural Pipelines", "Crop Irrigation", "Anti-Calcification", "Fluid Flow"],
    tagsFa: ["لوله UPVC صلب", "آبیاری قطره‌ای زیر سطحی", "مقاومت به کود شیمیایی", "افت فشار جریان", "اورینگ فشاری"],
    contentEn: [
      {
        sectionTitle: "Why Rigid UPVC Offers Optimal Price-to-Performance",
        paragraphs: [
          "In large-scale farming, keeping capital expenditures low while maximizing fluid velocity is key to engineering profitability. Unplasticized PVC (UPVC) represents the most cost-effective alternative for pressurized agricultural networks up to PN16.",
          "With an extremely low Hazen-Williams friction coefficient (C=150), UPVC pipes have ultra-smooth walls that reduce fluid friction. This allows irrigation pumps to run at lower power ratings, directly saving electricity and reducing daily localized carbon outputs."
        ]
      },
      {
        sectionTitle: "Chemical Resistance in Liquid Fertilization Systems",
        paragraphs: [
          "Modern agriculture utilizes complex chemical solutions injected directly into the irrigation water (chemigation). Standard concrete or low-grade steel pipelines quickly degrade in contact with sulfuric, phosphoric, and nitric compounds. UPVC is entirely inert to these acids, preventing continuous metal leaching or corrosion-induced fractures."
        ]
      }
    ],
    contentFa: [
      {
        sectionTitle: "چرا لوله‌های یو‌پی‌وی‌سی مناسب‌ترین انتخاب هیدرولیکی مزارع هستند؟",
        paragraphs: [
          "در کشاورزی مدرن و مکانیزه، کنترل هزینه‌های سرمایه‌ای اولیه در کنار روان‌سازی جریان هیدرولیکی، تضمین‌کننده رونق و توجیه اقتصادی است. یوپی‌وی‌سی صلب (UPVC) متعادل‌ترین موازنه قیمت به کارایی را برای شبکه‌های توزیع فشار متوسط ارائه می‌نماید.",
          "با ضریب زبری بسیار ناچیز هیزن-ویلیامز، دیواره‌های درونی این لوله‌ها با پرهیز از اصطکاک بیهوده، مانع کارکرد بیش از حد پمپ‌های دورانی آب مزارع گشته و هزینه‌های سالانه برق مصرفی چاه‌ها را تا ۲۵ درصد تقلیل می‌دهد."
        ]
      },
      {
        sectionTitle: "مقاومت بیولوژیکی کامل در برابر اسیدهای غنی کودهای شیمیایی",
        paragraphs: [
          "سیستم‌های سنتی بتنی در تماس مداوم با انواع مکمل‌های شیمیایی نیترات‌دار رشد ذوب یا جلبک‌دهی فعال شده و مسدود می‌شوند. ترکیبات پی‌وی‌سی شرکت کاسپین صنعت زال از نظر شیمیایی کاملاً با این یون‌های کلر و اسیدها سازگار بوده و دچار پوسیدگی موضعی نمی‌شود."
        ]
      }
    ]
  },
  {
    id: "grp-filament-winding-seismic-standards",
    slug: "grp-composite-pipelines-engineering-filament-winding",
    category: "standards",
    titleEn: "Continuous Filament Winding GRP Pipe Standards and Seismic Resiliency",
    titleFa: "استانداردهای ساخت لوله‌های کامپوزیتی GRP به روش الیاف پیچشی و پاسخ لرزه‌ای بستر",
    summaryEn: "Understanding Glass-Reinforced Plastic structural integrity for heavy industrial cooling, desalination plants, and chemical sewage systems in earthquake-prone zones.",
    summaryFa: "واکاوی علمی توان لرزه‌پذیری و صلبیت حلقوی لوله‌های فوق‌قطور جی‌آرپی در نیروگاه‌های سیکل ترکیبی و پالایشگاه‌ها بر اساس استاندارد AWWA C950.",
    dateEn: "March 20, 2026",
    dateFa: "۳۰ اسفند ۱۴۰۴",
    readTimeEn: "7 min read",
    readTimeFa: "مطالعه در ۷ دقیقه",
    image: "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&q=80&w=800",
    seoTitleEn: "GRP Pipe standards AWWA C950 seismic tolerances - Caspian",
    seoTitleFa: "استاندارد لوله فایبرگلاس GRP و مقاومت لرزه‌ای | کاسپین صنعت زال",
    metaDescEn: "Learn how continuous filament glass winding technology gives GRP pipes exceptional multi-axial stress response, low weight, and absolute rust protection under seawater service.",
    metaDescFa: "تحلیل مقاومت لرزه‌ای لوله‌های کامپوزیتی فایبر گلاس بر اساس ساختار الیاف شیشه فشرده و رزین پلی‌استر ویژه نیروگاه‌های فلات قاره و عوارض زمین‌شناختی مرطوب.",
    tagsEn: ["GRP Pipes", "AWWA C950", "Desalination Networks", "Seismic Resilience", "Composites"],
    tagsFa: ["لوله GRP کامپوزیتی", "استاندارد AWWA C950", "استحکام حلقوی", "آب‌شیرین‌کن صنعتی", "نیروگاه حرارتی"],
    contentEn: [
      {
        sectionTitle: "Anisotropic Engineering: Glass and Thermosetting Resins",
        paragraphs: [
          "Glass-Reinforced Plastic (GRP) composites are engineered using specialized high-tension continuous filament winding machines. Unlike isotropic metals, GRP is anisotropic, meaning its structural stiffness can be customized in the exact direction of the calculated axial and circumferential stresses.",
          "Our structural design complies strictly with AWWA C950 standards, ensuring that Caspian Sanat Zal GRP products provide optimal hoop modulus for subterranean civil works and seawater cooling intake loops."
        ]
      },
      {
        sectionTitle: "Seismic Resiliency in Soft Clay Coastal Gaps",
        paragraphs: [
          "Seismic events cause massive longitudinal displacement in soils. Heavy, rigid steel pipes risk tearing at the joint interfaces under shearing forces. GRP combined with flexible dual-gasket coupling joints accommodates significant structural angular deflection (up to 3 degrees per joint) safeguarding the pipeline corridor."
        ]
      }
    ],
    contentFa: [
      {
        sectionTitle: "مهندسی ناهمسانگرد: الیاف شیشه پیوسته و رزین‌های دیرگداز",
        paragraphs: [
          "لوله‌های کامپوزیتی جی‌آرپی (GRP) با پیچش مستمر رشته الیاف شیشه به دور هسته‌ای فولادی با زوایای پیش‌بینی شده مهندسی ساخته می‌شوند. برخلاف فلزات همگن، سفت‌سختی ساختاری جی‌آرپی را می‌توان با تغییر زوایای قرارگیری الیاف شیشه دقیقاً در جهت موازنه تنش‌های محوری و برشی وارده به خط لوله تقویت نمود.",
          "تولیدات ما کاملاً منطبق بر شیوه محاسباتی مرجع استاندارد AWWA C950 برنامه‌ریزی گردیده تا تایلندی همیشگی برای پایداری کانال‌های اصلی زهکشی و نیروگاه‌ها ایجاد نماید."
        ]
      },
      {
        sectionTitle: "پایداری لرزه‌ای عالی در خاک‌های نمناک ساحلی فلات قاره",
        paragraphs: [
          "بروز تکان‌های لرزه‌ای و زلزله، همواره جابجایی توده‌های بزرگ خاک در خطوط انتقال را به دنبال دارد. لوله‌های GRP به علت دارا بودن انعطاف‌پذیری طولی منحصربه‌فرد، توانایی تغییر جهت موضعی تا سقف ۳ درجه در هر مفصل کوپلینگ را بدون هیچ‌گونه گسستگی بدنه دارا هستند."
        ]
      }
    ]
  },
  {
    id: "chemical-pipelines-safe-thermal-ranges",
    slug: "safe-operating-temperature-corrosives-pipelines",
    category: "technical-guides",
    titleEn: "Guide to Optimal Thermal Thresholds for Corrosive Industrial Pipelines",
    titleFa: "راهنمای مهندسی کارکرد حرارتی لوله‌های صنعتی انتقال مواد پیوسته اسیدی",
    summaryEn: "A comprehensive material comparison between austenitic SS316L, High-Density Polyethylene, and UPVC under heavy chemical steady-state processing cycles.",
    summaryFa: "جدول ارزیابی و راهنماهای کاربردی برای کنترل حرارت سیستم پی‌پینگ خطوط اسیدی با مقایسه آلیاژ ضدزنگ استیل ۳۱۶ و ساختارهای مهندسی پلیمری صلب.",
    dateEn: "February 12, 2026",
    dateFa: "۲۳ بهمن ۱۴۰۴",
    readTimeEn: "10 min read",
    readTimeFa: "مطالعه در ۱۰ دقیقه",
    image: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=800",
    seoTitleEn: "Safe operating temperature for chemical pipelines - Caspian",
    seoTitleFa: "محدوده دمای ایمن خطوط انتقال سیالات اسیدی | کاسپین صنعت زال",
    metaDescEn: "Explore safe pressure-reduction factors for plastic and metal pipes under extreme processing temperatures. Essential for oil & gas and heavy refinery plant engineers.",
    metaDescFa: "اصول موازنه ضرایب تضعیف فشار پلیمری ذاتا وابسته به افزایش حرارت مایعات و دستورالعمل‌های تست عایق حرارتی بدنه لوله‌ها در پالایشگاه‌ها.",
    tagsEn: ["Thermal Limits", "Chemical Pipelines", "SS316L", "HDPE Sizing", "Process Engineering"],
    tagsFa: ["ماتریس تحمل دما", "لوله استیل ۳۱۶L", "پلیمرهای صنعتی", "ضریب افت فشار", "مهندسی متالورژی"],
    contentEn: [
      {
        sectionTitle: "Thermodynamic Material Siting under Extreme Conditions",
        paragraphs: [
          "Every structural material exhibits localized physical degradation when subjected to steady thermal cycles. For industrial polymer systems like HDPE and UPVC, increasing operation temperatures from 20°C up to 50°C dramatically reduces the safe allowable pressure limits.",
          "Conversely, metallic alloys such as austenitic stainless steel SS316L retain over 90% of their mechanical structural yield limits at temperatures exceeding 250°C, making them irreplaceable for superheated heavy refinery lines."
        ]
      },
      {
        sectionTitle: "Determining Safe Pressure Derating Factors",
        paragraphs: [
          "When utilizing thermoplastics under high temperatures, engineers must multiply the nominal pressure (PN) by a specific thermal derating coefficient (f_t). At 40°C, a standard PE100 pipe designed for 16 Bar must be derated by a factor of 0.74, reducing its safe continuous working rating to 11.8 Bar.",
          "Our 3D Configurator tool automatically applies these factors dynamically, providing precise and reliable on-screen Barlow hoop stress metrics instantly to avoid dangerous under-estimations during contract design phases."
        ]
      }
    ],
    contentFa: [
      {
        sectionTitle: "تحلیل ترمودینامیکی پایداری مصالح لوله‌گذاری در چرخه‌های کارکرد",
        paragraphs: [
          "تمام متریال‌های جهان در صورت رویارویی مستمر با گرما دچار پدیده انقباض و کاهش استقامت مکانیکی می‌گردند. برای پلیمرهایی چون پلی‌اتیلن و یو‌پی‌وی‌سی، ارتقای دمای سیال عبوری حتی از محدوده ۲۰ درجه به ۵۰ درجه، آستانه مجاز فشار کاری لوله را به شدت تحت تاثیر قرار می‌دهد.",
          "در طرف دیگر، استیل ضد زنگ آلیاژی SS316L توانایی فوق العاده و ماندگاری بالای ۹۰ درصدی قدرت متالورژیکی خود را در حرارت‌های بالای ۲۵۰ درجه سانتی‌گراد محفوظ نگه داشته و به عنوان تنها انتخاب پالایشگاه‌های تقطیر بخار تایید می‌گردد."
        ]
      },
      {
        sectionTitle: "محاسبه ضرایب اصلاحی و افت فشار ناگهانی در دماهای مختلف",
        paragraphs: [
          "برای اطمینان از طول عمر خطوط پلیمری داغ، از ضریب تضعیف حرارتی استفاده می‌شود. به عنوان مثال، یک لوله PE100 با فشار اسمی ۱۶ بار در دمای ۴۰ درجه سانتی‌گراد، با ضرب در ضریب اصلاحی ۰.۷۴، توان کاری مداوم واقعی آن به ۱۱.۸ بار تقلیل می‌یابد که شبیه‌ساز ما این ارقام را به طور زنده محاسبه می‌کند."
        ]
      }
    ]
  }
];
