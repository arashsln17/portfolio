// Static configuration, sample datasets, and Persian numeric formatters

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[parseInt(d, 10)]);
}

export function formatCompactMillions(amount) {
  const millions = amount / 1_000_000;
  const formatted = Number.isInteger(millions)
    ? String(millions)
    : millions.toFixed(1).replace(/\.0$/, '');
  return `${toPersianDigits(formatted)} م`;
}

export const ALL_SECTIONS = [
  { id: 'overview', label: 'داشبورد', icon: 'layoutDashboard' },
  { id: 'sales', label: 'فروش', icon: 'trendingUp' },
  { id: 'inventory', label: 'موجودی انبار', icon: 'package' },
  { id: 'customers', label: 'مشتریان', icon: 'users' },
  { id: 'accounts', label: 'حساب‌های مالی', icon: 'wallet' },
  { id: 'reports', label: 'گزارشات مالی', icon: 'barChart3' },
  { id: 'invoices', label: 'فاکتورها', icon: 'fileSpreadsheet' },
  { id: 'documents', label: 'اسناد', icon: 'folders' },
  { id: 'settings', label: 'تنظیمات', icon: 'settings' },
];

export const SIDEBAR_MAIN = ALL_SECTIONS.filter((s) => s.id !== 'settings');

export const MOBILE_DOCK_PRIMARY = [
  { id: 'overview', label: 'داشبورد', icon: 'layoutDashboard' },
  { id: 'sales', label: 'فروش', icon: 'trendingUp' },
  { id: 'inventory', label: 'انبار', icon: 'package' },
  { id: 'invoices', label: 'فاکتورها', icon: 'fileSpreadsheet' },
];

export const PAYMENT_OPTIONS = [
  { key: 'CASH', label: 'نقدی', color: '#2E9C9A' },
  { key: 'CARD', label: 'کارت‌خوان', color: '#1B4F9C' },
  { key: 'CHEQUE', label: 'چک', color: '#8B5CF6' },
  { key: 'CREDIT', label: 'نسیه', color: '#F59E0B' },
];

export const INITIAL_PRODUCTS = [
  { id: 'p1', code: 'DEMO-101', name: 'کالای نمونه اول', price: 48_500_000, stock: 5, damaged: 0 },
  { id: 'p2', code: 'DEMO-102', name: 'کالای نمونه دوم', price: 5_300_000, stock: 13, damaged: 0 },
  { id: 'p3', code: 'DEMO-104', name: 'کالای نمونه سوم', price: 2_025_000, stock: 2, damaged: 1 },
];

export const INITIAL_INVOICES = [
  {
    id: 'INV-1405-0018',
    customer: 'فروشگاه نمونه افق',
    date: '۱۴۰۵/۰۹/۱۷',
    status: 'PENDING',
    amount: '۱۵.۵ م',
  },
  {
    id: 'INV-1405-0016',
    customer: 'شرکت تجاری آلفا',
    date: '۱۴۰۵/۰۹/۱۱',
    status: 'PAID',
    amount: '۱۰.۱ م',
  },
  {
    id: 'INV-1405-0014',
    customer: 'مشتری فرضی ۳',
    date: '۱۴۰۵/۰۹/۱۰',
    status: 'CANCELLED',
    amount: '۹.۸ م',
  },
  {
    id: 'INV-1405-0012',
    customer: 'بازرگانی سپهر (نمونه)',
    date: '۱۴۰۵/۰۹/۰۸',
    status: 'PAID',
    amount: '۶.۲ م',
  },
];

export const INITIAL_CUSTOMERS = [
  { id: 'c1', name: 'مشتری فرضی ۱', invoicesCount: 2, balance: 2_025_000 },
  { id: 'c2', name: 'شرکت تجاری آلفا', invoicesCount: 3, balance: 0 },
  { id: 'c3', name: 'فروشگاه نمونه افق', invoicesCount: 2, balance: -4_000_000 },
  { id: 'c4', name: 'بازرگانی سپهر (نمونه)', invoicesCount: 1, balance: 0 },
];

export const INITIAL_SALES_ROWS = [
  {
    id: 'SAL-1405-0018',
    customer: 'فروشگاه نمونه افق',
    items: 1,
    method: 'نقدی',
    amount: '۱۲.۵ م',
    returned: false,
  },
  {
    id: 'SAL-1405-0016',
    customer: 'شرکت تجاری آلفا',
    items: 2,
    method: 'کارت‌خوان',
    amount: '۱۰.۱ م',
    returned: false,
  },
  {
    id: 'SAL-1405-0015',
    customer: 'مشتری فرضی ۱',
    items: 1,
    method: 'چک',
    amount: '۸.۵ م',
    returned: true,
  },
  {
    id: 'SAL-1405-0014',
    customer: 'بازرگانی سپهر (نمونه)',
    items: 1,
    method: 'نقدی',
    amount: '۶.۲ م',
    returned: false,
  },
];

export const MONTHLY_BARS_6M = [
  { label: 'مهر', height: 42, profitY: 42 },
  { label: 'آبان', height: 58, profitY: 32 },
  { label: 'آذر', height: 48, profitY: 36 },
  { label: 'دی', height: 72, profitY: 22 },
  { label: 'بهمن', height: 88, profitY: 13 },
  { label: 'اسفند', height: 64, profitY: 25 },
];

export const MONTHLY_BARS_FULL = [
  { label: 'فروردین', height: 32, profitY: 44 },
  { label: 'خرداد', height: 52, profitY: 34 },
  { label: 'مرداد', height: 46, profitY: 37 },
  { label: 'مهر', height: 68, profitY: 25 },
  { label: 'آذر', height: 84, profitY: 15 },
  { label: 'اسفند', height: 74, profitY: 21 },
];

export const DOC_FOLDERS = [
  { id: 'all', label: 'همه پوشه‌ها' },
  { id: 'receipts', label: 'رسیدها' },
  { id: 'invoices', label: 'فاکتورها' },
  { id: 'contracts', label: 'قراردادها' },
];

export const SAMPLE_DOCS = [
  {
    id: 'd1',
    name: 'فاکتور نمونه ۰۱',
    folder: 'فاکتورها',
    type: 'invoices',
    ext: 'PDF',
    size: '۱۸۰ کیلوبایت',
  },
  {
    id: 'd2',
    name: 'رسید واریز فرضی',
    folder: 'رسیدها',
    type: 'receipts',
    ext: 'JPG',
    size: '۲۱۰ کیلوبایت',
  },
  {
    id: 'd3',
    name: 'قرارداد نمونه همکاری',
    folder: 'قراردادها',
    type: 'contracts',
    ext: 'PDF',
    size: '۴۲۰ کیلوبایت',
  },
];

export const KPI_DESCRIPTIONS = {
  today: 'فروش امروز: ثبت لحظه‌ای فاکتور با محاسبه خودکار سود و به‌روزرسانی صندوق.',
  month: 'فروش این ماه: تجمیع کل فروش‌های ماه شمسی جاری و تعداد فاکتورها.',
  profit: 'سود خالص ماه: فروش منهای بهای تمام‌شده (COGS)، هزینه‌ها و خرابی انبار.',
  accounts: 'موجودی حساب‌های مالی: مانده آنلاین صندوق، حساب‌های بانکی و کارت‌خوان‌ها.',
  receivables: 'مطالبات از مشتریان: بدهی فروش‌های نسیه و پیگیری سررسید تسویه.',
  creditors: 'مانده بستانکاران: بدهی و بستانکاری ثبت‌شده در حساب اشخاص.',
  inventoryVal: 'ارزش فروش انبار: ارزش لحظه‌ای کل کالاهای قابل فروش در انبار.',
  pendingInv: 'فاکتورهای در انتظار: پیش‌فاکتورها و فاکتورهای در انتظار تسویه.',
};

export function createInitialState() {
  return {
    activeSection: 'overview',
    mobileMoreOpen: false,
    todaySales: 12_500_000,
    todayCount: 4,
    totalSalesCount: 18,
    accountBalance: 342_800_000,
    selectedPayMethod: 'CASH',
    selectedKpiId: 'today',
    chartRange: '6m',
    mobileChartView: 'trend',
    activeBarIdx: 4,
    salesSubTab: 'sales',
    salesRows: INITIAL_SALES_ROWS.map((r) => ({ ...r })),
    products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
    onlyLowStock: false,
    customers: INITIAL_CUSTOMERS.map((c) => ({ ...c })),
    accountsTab: 'accounts',
    chequeCleared: false,
    reportTab: 'daily',
    invoices: INITIAL_INVOICES.map((i) => ({ ...i })),
    invoiceFilter: 'ALL',
    docs: SAMPLE_DOCS.map((d) => ({ ...d })),
    docFolder: 'all',
    settingsTab: 'profile',
    profileSaved: false,
    mobileOtpSent: false,
    taxEnabled: true,
    backupReady: false,
    searchQuery: '',
    lastActionNote: 'تمام ۹ بخش اصلی سامانه در این وایرفریم قابل کلیک و آزمایش هستند.',
    paymentShare: {
      CASH: 68,
      CARD: 18,
      CHEQUE: 8,
      CREDIT: 6,
    },
  };
}
