import type { Language } from '../i18n/LanguageContext';
import type { EstimatorCategory } from '../types/estimator';

/**
 * Bilingual copy for /estimate-your-project, kept out of src/i18n/translations (same convention as
 * content/whatsappMessages.ts) because it is specific to this one page, not site-wide vocabulary.
 *
 * Governorate list and English values MUST match backend/server/utils/commercial/regions.js's
 * GOVERNORATE_TO_REGION keys exactly (case-insensitive, but the spelling must match) - that is the
 * only way the chosen governorate resolves to a Rates matrix region. Irrigation method / tree type
 * codes must match backend/server/services/commercial/catalogData/pumpingExtras.js's
 * IRRIGATION_METHODS / TREE_TYPES keys exactly, for the same reason.
 */

export const EGYPT_GOVERNORATES: Array<{ value: string; label: Record<Language, string> }> = [
  { value: 'Cairo', label: { en: 'Cairo', ar: 'القاهرة' } },
  { value: 'Giza', label: { en: 'Giza', ar: 'الجيزة' } },
  { value: 'Qalyubia', label: { en: 'Qalyubia', ar: 'القليوبية' } },
  { value: 'Sharqia', label: { en: 'Sharqia', ar: 'الشرقية' } },
  { value: 'Ismailia', label: { en: 'Ismailia', ar: 'الإسماعيلية' } },
  { value: 'Suez', label: { en: 'Suez', ar: 'السويس' } },
  { value: 'Port Said', label: { en: 'Port Said', ar: 'بورسعيد' } },
  { value: 'North Sinai', label: { en: 'North Sinai', ar: 'شمال سيناء' } },
  { value: 'Gharbia', label: { en: 'Gharbia', ar: 'الغربية' } },
  { value: 'Menoufia', label: { en: 'Menoufia', ar: 'المنوفية' } },
  { value: 'Alexandria', label: { en: 'Alexandria', ar: 'الإسكندرية' } },
  { value: 'Beheira', label: { en: 'Beheira', ar: 'البحيرة' } },
  { value: 'Kafr El Sheikh', label: { en: 'Kafr El Sheikh', ar: 'كفر الشيخ' } },
  { value: 'Dakahlia', label: { en: 'Dakahlia', ar: 'الدقهلية' } },
  { value: 'Damietta', label: { en: 'Damietta', ar: 'دمياط' } },
  { value: 'Matrouh', label: { en: 'Matrouh', ar: 'مطروح' } },
  { value: 'Fayoum', label: { en: 'Fayoum', ar: 'الفيوم' } },
  { value: 'Beni Suef', label: { en: 'Beni Suef', ar: 'بني سويف' } },
  { value: 'Minya', label: { en: 'Minya', ar: 'المنيا' } },
  { value: 'Assiut', label: { en: 'Assiut', ar: 'أسيوط' } },
  { value: 'Sohag', label: { en: 'Sohag', ar: 'سوهاج' } },
  { value: 'Qena', label: { en: 'Qena', ar: 'قنا' } },
  { value: 'Luxor', label: { en: 'Luxor', ar: 'الأقصر' } },
  { value: 'Aswan', label: { en: 'Aswan', ar: 'أسوان' } },
  { value: 'Red Sea', label: { en: 'Red Sea', ar: 'البحر الأحمر' } },
  { value: 'South Sinai', label: { en: 'South Sinai', ar: 'جنوب سيناء' } },
  { value: 'New Valley', label: { en: 'New Valley', ar: 'الوادي الجديد' } },
];

export const IRRIGATION_METHODS: Array<{ code: number; label: Record<Language, string> }> = [
  { code: 1, label: { en: 'Flood', ar: 'غمر' } },
  { code: 2, label: { en: 'Drip', ar: 'تنقيط' } },
  { code: 3, label: { en: 'Sprinkler', ar: 'رش' } },
];

export const TREE_TYPES: Array<{ code: number; label: Record<Language, string> }> = [
  { code: 1, label: { en: 'Banana', ar: 'موز' } },
  { code: 2, label: { en: 'Olive', ar: 'زيتون' } },
  { code: 3, label: { en: 'Fig', ar: 'تين' } },
  { code: 4, label: { en: 'Palm', ar: 'نخيل' } },
  { code: 5, label: { en: 'Grapes', ar: 'عنب' } },
  { code: 6, label: { en: 'Citrus', ar: 'موالح' } },
  { code: 7, label: { en: 'Pomegranate / Apple', ar: 'رمان / تفاح' } },
];

export const CATEGORY_CARDS: Array<{ category: EstimatorCategory; title: Record<Language, string>; description: Record<Language, string> }> = [
  {
    category: 'On-Grid C&I',
    title: { en: 'On-Grid Solar System', ar: 'نظام شمسي متصل بالشبكة' },
    description: { en: 'Grid-tied solar for a home, business or facility that stays connected to the grid.', ar: 'طاقة شمسية متصلة بالشبكة لمنزل أو منشأة تجارية تظل متصلة بشبكة الكهرباء.' },
  },
  {
    category: 'Off-Grid',
    title: { en: 'Off-Grid Solar System', ar: 'نظام شمسي منفصل عن الشبكة' },
    description: { en: 'Fully independent solar and battery power for a site with no reliable grid connection.', ar: 'نظام شمسي وبطاريات مستقل تمامًا لموقع لا يملك اتصالًا موثوقًا بالشبكة.' },
  },
  {
    category: 'Hybrid',
    title: { en: 'Hybrid Solar System', ar: 'نظام شمسي هجين' },
    description: { en: 'Solar, battery and grid or generator backup together, for sites that need guaranteed backup power.', ar: 'طاقة شمسية وبطاريات مع دعم من الشبكة أو المولد، للمواقع التي تحتاج طاقة احتياطية مضمونة.' },
  },
  {
    category: 'Agriculture Pumping',
    title: { en: 'Solar Water Pumping', ar: 'ضخ المياه بالطاقة الشمسية' },
    description: { en: 'Solar-powered irrigation pumping, sized to your field and tree areas.', ar: 'ضخ مياه للري بالطاقة الشمسية، بحجم يناسب مساحة أرضك ومحاصيلك.' },
  },
];

export const copy: Record<Language, {
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  stepCategory: string;
  stepDetails: string;
  stepResult: string;
  chooseCategory: string;
  governorateLabel: string;
  governorateHint: string;
  back: string;
  calculate: string;
  calculating: string;
  recalculate: string;
  editInputs: string;
  startOver: string;
  resultTitle: string;
  capacityLabel: string;
  equipmentTitle: string;
  priceLabel: string;
  priceInclVatNote: string;
  disclaimer: string;
  limitationsTitle: string;
  limitationsBody: string;
  requestQuoteCta: string;
  unavailableTitle: string;
  unavailableBody: string;
  errorTitle: string;
  errorBody: string;
  tryAgain: string;
  // On-Grid
  onGridTargetKwp: string;
  onGridTargetKwpHint: string;
  onGridStructureType: string;
  onGridStructureRooftop: string;
  onGridStructureGround: string;
  onGridStructureHangar: string;
  onGridConsumption: string;
  onGridConsumptionHint: string;
  savingsTitle: string;
  paybackLabel: string;
  coverageLabel: string;
  // Off-Grid
  appliancesTitle: string;
  appliancesHint: string;
  applianceDescription: string;
  applianceQty: string;
  applianceWatts: string;
  applianceHoursPerDay: string;
  applianceDaytimeHours: string;
  addAppliance: string;
  removeAppliance: string;
  autonomyNights: string;
  autonomyNightsHint: string;
  dieselTitle: string;
  dieselBody: string;
  // Hybrid
  dailyEnergyKwh: string;
  peakLoadKw: string;
  criticalLoadKw: string;
  criticalLoadHint: string;
  nightSharePct: string;
  availableAreaM2: string;
  dataSourceLabel: string;
  dataSourceBills: string;
  dataSourceDiesel: string;
  dataSourceLoadLog: string;
  siteTypeLabel: string;
  siteTypeCommercial: string;
  siteTypeRemote: string;
  dieselPriceEgpPerLitre: string;
  generatorLitresPerKwh: string;
  generatorSizeKva: string;
  // Pumping
  fieldCropRowsTitle: string;
  treeRowsTitle: string;
  areaFeddan: string;
  irrigationMethod: string;
  treeType: string;
  intervalDays: string;
  sunHours: string;
  addRow: string;
  removeRow: string;
  waterLevelM: string;
  wellDepthM: string;
  // Quotation request
  requestTitle: string;
  requestLead: string;
  nameLabel: string;
  phoneLabel: string;
  emailLabel: string;
  emailOptional: string;
  locationLabel: string;
  detailsLabel: string;
  detailsOptional: string;
  consentNote: string;
  send: string;
  sending: string;
  sentTitle: string;
  sentBody: string;
  mockTitle: string;
  mockBody: string;
  failTitle: string;
}> = {
  en: {
    heroEyebrow: 'Estimate Your Solar Project',
    heroTitle: 'Estimate Your Solar Project',
    heroLead: "See an indicative price for your project, calculated by Reservia's own Deal Engine - the same engineering and pricing engine our team uses internally.",
    stepCategory: 'Project type',
    stepDetails: 'Project details',
    stepResult: 'Your estimate',
    chooseCategory: 'What kind of solar system are you looking for?',
    governorateLabel: 'Governorate',
    governorateHint: "Used to apply the correct installation and transport rates for your area.",
    back: 'Back',
    calculate: 'Calculate my estimate',
    calculating: 'Calculating your estimate…',
    recalculate: 'Recalculate',
    editInputs: 'Edit my inputs',
    startOver: 'Start a new estimate',
    resultTitle: 'Your Solar Project Estimate',
    capacityLabel: 'Estimated system capacity',
    equipmentTitle: 'Estimated equipment configuration',
    priceLabel: 'Estimated Total Project Value',
    priceInclVatNote: 'Incl. VAT',
    disclaimer: "This is an initial estimate based on the information provided. Final pricing and technical specifications are subject to site assessment and confirmation by Reservia's engineering team.",
    limitationsTitle: 'Important assumptions and limitations',
    limitationsBody: 'This estimate uses standard engineering assumptions (solar yield, installation rates, equipment selection) and the cheapest technically suitable equipment from our approved supplier list. A site visit may change the final system size, equipment and price.',
    requestQuoteCta: 'Request a Detailed Quotation',
    unavailableTitle: 'The estimator is temporarily unavailable',
    unavailableBody: "We couldn't reach the calculation service. Please try again shortly, or contact us directly for a quote.",
    errorTitle: "Couldn't calculate an estimate",
    errorBody: 'Please check your inputs and try again.',
    tryAgain: 'Try again',
    onGridTargetKwp: 'Desired system capacity (kWp)',
    onGridTargetKwpHint: "Not sure? As a rough guide, Egyptian homes and businesses often need about 1 kWp per 1,500-1,800 kWh of yearly consumption - or request a free site assessment for an exact recommendation.",
    onGridStructureType: 'Installation surface',
    onGridStructureRooftop: 'Rooftop',
    onGridStructureGround: 'Ground mounted',
    onGridStructureHangar: 'Hangar / shed roof',
    onGridConsumption: 'Annual electricity consumption (kWh) - optional',
    onGridConsumptionHint: 'Helps us estimate your potential savings and payback period.',
    savingsTitle: 'Estimated savings',
    paybackLabel: 'Estimated payback period',
    coverageLabel: 'Estimated coverage of your annual consumption',
    appliancesTitle: 'What will the system power?',
    appliancesHint: 'List your main appliances so we can size the battery correctly. We have pre-filled common examples - adjust or add your own.',
    applianceDescription: 'Appliance',
    applianceQty: 'Quantity',
    applianceWatts: 'Watts (each)',
    applianceHoursPerDay: 'Hours used per day',
    applianceDaytimeHours: 'Of which, daytime hours',
    addAppliance: '+ Add appliance',
    removeAppliance: 'Remove',
    autonomyNights: 'Backup nights needed (battery autonomy)',
    autonomyNightsHint: 'How many nights should the battery cover without sun?',
    dieselTitle: 'Estimated savings vs. a diesel generator',
    dieselBody: 'Based on standard diesel price and generator running-cost assumptions.',
    dailyEnergyKwh: 'Average daily energy use (kWh)',
    peakLoadKw: 'Peak load (kW)',
    criticalLoadKw: 'Critical load to keep running during an outage (kW)',
    criticalLoadHint: 'The equipment that must stay powered - e.g. essential lighting, servers, refrigeration.',
    nightSharePct: 'Share of daily energy used at night (%)',
    availableAreaM2: 'Available roof or ground area (m²)',
    dataSourceLabel: 'How did you estimate your energy use?',
    dataSourceBills: 'Electricity bills',
    dataSourceDiesel: 'Diesel generator records',
    dataSourceLoadLog: 'Load log / site survey',
    siteTypeLabel: 'Site type',
    siteTypeCommercial: 'Commercial site',
    siteTypeRemote: 'Remote camp',
    dieselPriceEgpPerLitre: 'Diesel price (EGP per litre)',
    generatorLitresPerKwh: 'Generator fuel use (litres per kWh)',
    generatorSizeKva: 'Generator size (kVA)',
    fieldCropRowsTitle: 'Field crops',
    treeRowsTitle: 'Tree crops',
    areaFeddan: 'Area (feddan)',
    irrigationMethod: 'Irrigation method',
    treeType: 'Tree type',
    intervalDays: 'Days between irrigations',
    sunHours: 'Sun hours per irrigation',
    addRow: '+ Add area',
    removeRow: 'Remove',
    waterLevelM: 'Water level depth (m)',
    wellDepthM: 'Well depth (m)',
    requestTitle: 'Request a Detailed Quotation',
    requestLead: "Share your contact details and Reservia's team will follow up with a confirmed quotation after reviewing your project.",
    nameLabel: 'Full name',
    phoneLabel: 'Phone number',
    emailLabel: 'Email address',
    emailOptional: '(optional)',
    locationLabel: 'Project location',
    detailsLabel: 'Additional project details',
    detailsOptional: '(optional)',
    consentNote: 'Submitting this form sends your information to Reservia so our team can follow up with you.',
    send: 'Send my request',
    sending: 'Sending…',
    sentTitle: 'Thank you!',
    sentBody: "We've received your request and will be in touch shortly.",
    mockTitle: 'Request received (preview mode)',
    mockBody: 'This preview build is not connected to the CRM - no request was actually sent.',
    failTitle: "Something went wrong - please try again or contact us directly.",
  },
  ar: {
    heroEyebrow: 'قدّر تكلفة مشروعك الشمسي',
    heroTitle: 'قدّر تكلفة مشروعك الشمسي',
    heroLead: 'اعرف السعر التقديري لمشروعك، محسوبًا بواسطة محرك التسعير الخاص بريزيرفيا - نفس المحرك الهندسي والتسعيري الذي يستخدمه فريقنا داخليًا.',
    stepCategory: 'نوع المشروع',
    stepDetails: 'تفاصيل المشروع',
    stepResult: 'التقدير الخاص بك',
    chooseCategory: 'ما نوع النظام الشمسي الذي تبحث عنه؟',
    governorateLabel: 'المحافظة',
    governorateHint: 'تُستخدم لتطبيق أسعار التركيب والنقل الصحيحة لمنطقتك.',
    back: 'رجوع',
    calculate: 'احسب تقديري',
    calculating: 'جارٍ حساب تقديرك…',
    recalculate: 'إعادة الحساب',
    editInputs: 'تعديل بياناتي',
    startOver: 'بدء تقدير جديد',
    resultTitle: 'تقدير مشروعك الشمسي',
    capacityLabel: 'سعة النظام التقديرية',
    equipmentTitle: 'تكوين المعدات التقديري',
    priceLabel: 'القيمة الإجمالية التقديرية للمشروع',
    priceInclVatNote: 'شامل الضريبة',
    disclaimer: 'هذا تقدير أولي بناءً على المعلومات المقدمة. التسعير النهائي والمواصفات الفنية تخضع لمعاينة الموقع وتأكيد فريق الهندسة في ريزيرفيا.',
    limitationsTitle: 'افتراضات وحدود مهمة',
    limitationsBody: 'يستخدم هذا التقدير افتراضات هندسية معيارية (إنتاجية الطاقة الشمسية، أسعار التركيب، اختيار المعدات) وأرخص معدات مناسبة تقنيًا من قائمة الموردين المعتمدة لدينا. قد تتغير سعة النظام النهائية والمعدات والسعر بعد معاينة الموقع.',
    requestQuoteCta: 'طلب عرض سعر تفصيلي',
    unavailableTitle: 'خدمة التقدير غير متاحة حاليًا',
    unavailableBody: 'تعذّر الوصول إلى خدمة الحساب. يرجى المحاولة مرة أخرى بعد قليل، أو التواصل معنا مباشرة للحصول على عرض سعر.',
    errorTitle: 'تعذّر حساب التقدير',
    errorBody: 'يرجى مراجعة البيانات المدخلة والمحاولة مرة أخرى.',
    tryAgain: 'حاول مرة أخرى',
    onGridTargetKwp: 'سعة النظام المطلوبة (كيلوواط-بيك)',
    onGridTargetKwpHint: 'غير متأكد؟ كدليل تقريبي، تحتاج المنازل والمنشآت المصرية غالبًا حوالي 1 كيلوواط-بيك لكل 1500-1800 كيلوواط ساعة من الاستهلاك السنوي - أو اطلب معاينة مجانية للموقع للحصول على توصية دقيقة.',
    onGridStructureType: 'سطح التركيب',
    onGridStructureRooftop: 'سطح المبنى',
    onGridStructureGround: 'تركيب أرضي',
    onGridStructureHangar: 'سقف هنجر / مظلة',
    onGridConsumption: 'الاستهلاك السنوي للكهرباء (كيلوواط ساعة) - اختياري',
    onGridConsumptionHint: 'يساعدنا في تقدير توفيرك المحتمل وفترة الاسترداد.',
    savingsTitle: 'التوفير التقديري',
    paybackLabel: 'فترة الاسترداد التقديرية',
    coverageLabel: 'نسبة التغطية التقديرية لاستهلاكك السنوي',
    appliancesTitle: 'ما الأجهزة التي سيشغّلها النظام؟',
    appliancesHint: 'اذكر أجهزتك الرئيسية لنتمكن من تحديد حجم البطارية بدقة. قمنا بتعبئة أمثلة شائعة مسبقًا - عدّلها أو أضف أجهزتك الخاصة.',
    applianceDescription: 'الجهاز',
    applianceQty: 'الكمية',
    applianceWatts: 'الواط (لكل جهاز)',
    applianceHoursPerDay: 'ساعات الاستخدام يوميًا',
    applianceDaytimeHours: 'منها، ساعات النهار',
    addAppliance: '+ إضافة جهاز',
    removeAppliance: 'حذف',
    autonomyNights: 'عدد الليالي الاحتياطية المطلوبة (استقلالية البطارية)',
    autonomyNightsHint: 'كم ليلة يجب أن تغطيها البطارية بدون شمس؟',
    dieselTitle: 'التوفير التقديري مقارنة بمولد ديزل',
    dieselBody: 'بناءً على افتراضات معيارية لسعر الديزل وتكلفة تشغيل المولد.',
    dailyEnergyKwh: 'متوسط استهلاك الطاقة اليومي (كيلوواط ساعة)',
    peakLoadKw: 'الحمل الأقصى (كيلوواط)',
    criticalLoadKw: 'الحمل الحرج المطلوب استمراره عند انقطاع الكهرباء (كيلوواط)',
    criticalLoadHint: 'المعدات التي يجب أن تبقى تعمل - مثل الإضاءة الأساسية أو السيرفرات أو التبريد.',
    nightSharePct: 'نسبة الطاقة المستخدمة ليلاً (%)',
    availableAreaM2: 'المساحة المتاحة على السطح أو الأرض (م²)',
    dataSourceLabel: 'كيف قدّرت استهلاكك للطاقة؟',
    dataSourceBills: 'فواتير الكهرباء',
    dataSourceDiesel: 'سجلات مولد الديزل',
    dataSourceLoadLog: 'سجل الأحمال / معاينة الموقع',
    siteTypeLabel: 'نوع الموقع',
    siteTypeCommercial: 'موقع تجاري',
    siteTypeRemote: 'موقع نائي',
    dieselPriceEgpPerLitre: 'سعر الديزل (جنيه للتر)',
    generatorLitresPerKwh: 'استهلاك وقود المولد (لتر لكل كيلوواط ساعة)',
    generatorSizeKva: 'حجم المولد (كيلو فولت أمبير)',
    fieldCropRowsTitle: 'المحاصيل الحقلية',
    treeRowsTitle: 'محاصيل الأشجار',
    areaFeddan: 'المساحة (فدان)',
    irrigationMethod: 'طريقة الري',
    treeType: 'نوع الشجرة',
    intervalDays: 'الأيام بين الريّات',
    sunHours: 'ساعات الشمس لكل ريّة',
    addRow: '+ إضافة مساحة',
    removeRow: 'حذف',
    waterLevelM: 'عمق منسوب المياه (م)',
    wellDepthM: 'عمق البئر (م)',
    requestTitle: 'طلب عرض سعر تفصيلي',
    requestLead: 'شاركنا بياناتك وسيتابع فريق ريزيرفيا معك بعرض سعر مؤكد بعد مراجعة مشروعك.',
    nameLabel: 'الاسم الكامل',
    phoneLabel: 'رقم الهاتف',
    emailLabel: 'البريد الإلكتروني',
    emailOptional: '(اختياري)',
    locationLabel: 'موقع المشروع',
    detailsLabel: 'تفاصيل إضافية عن المشروع',
    detailsOptional: '(اختياري)',
    consentNote: 'إرسال هذا النموذج يرسل بياناتك إلى ريزيرفيا حتى يتمكن فريقنا من التواصل معك.',
    send: 'إرسال طلبي',
    sending: 'جارٍ الإرسال…',
    sentTitle: 'شكرًا لك!',
    sentBody: 'استلمنا طلبك وسنتواصل معك قريبًا.',
    mockTitle: 'تم استلام الطلب (وضع المعاينة)',
    mockBody: 'نسخة المعاينة هذه غير متصلة بنظام إدارة العملاء - لم يتم إرسال أي طلب فعليًا.',
    failTitle: 'حدث خطأ ما - يرجى المحاولة مرة أخرى أو التواصل معنا مباشرة.',
  },
};
