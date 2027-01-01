import { icon } from './icons.js';
import {
  DOC_FOLDERS,
  MONTHLY_BARS_6M,
  MONTHLY_BARS_FULL,
  PAYMENT_OPTIONS,
  formatCompactMillions,
  toPersianDigits,
} from './data.js';

export function computeMetrics(state) {
  const totalDebtors = state.customers
    .filter((c) => c.balance > 0)
    .reduce((s, c) => s + c.balance, 0);
  const totalCreditors = state.customers
    .filter((c) => c.balance < 0)
    .reduce((s, c) => s + Math.abs(c.balance), 0);
  const inventoryValue = state.products.reduce((s, p) => s + p.stock * p.price, 0);
  const lowStockCount = state.products.filter((p) => p.stock <= 3).length;
  const totalDamagedUnits = state.products.reduce((s, p) => s + p.damaged, 0);
  const pendingInvoicesCount = state.invoices.filter((i) => i.status === 'PENDING').length;
  const paidInvoicesCount = state.invoices.filter((i) => i.status === 'PAID').length;
  const monthSales = 160_400_000 + (state.todaySales - 12_500_000);
  const netProfit = Math.round(monthSales * 0.27) - totalDamagedUnits * 1_800_000;

  const cashEnd = state.paymentShare.CASH;
  const cardEnd = cashEnd + state.paymentShare.CARD;
  const chequeEnd = cardEnd + state.paymentShare.CHEQUE;
  const donutGradient = `conic-gradient(#2E9C9A 0% ${cashEnd}%, #1B4F9C ${cashEnd}% ${cardEnd}%, #8B5CF6 ${cardEnd}% ${chequeEnd}%, #F59E0B ${chequeEnd}% 100%)`;

  return {
    totalDebtors,
    totalCreditors,
    inventoryValue,
    lowStockCount,
    totalDamagedUnits,
    pendingInvoicesCount,
    paidInvoicesCount,
    monthSales,
    netProfit,
    donutGradient,
  };
}

function renderSalesView(state, metrics, isCompactMobile) {
  const shownSales =
    state.salesSubTab === 'returns'
      ? state.salesRows.filter((s) => s.returned)
      : state.salesRows;

  const topCards = [
    {
      label: 'فروش امروز',
      val: formatCompactMillions(state.todaySales),
      iconName: 'trendingUp',
      cls: 'text-teal-500 bg-teal-500/10',
    },
    {
      label: 'فروش این ماه',
      val: formatCompactMillions(metrics.monthSales),
      iconName: 'badgeDollarSign',
      cls: 'text-emerald-500 bg-emerald-500/10',
    },
    {
      label: 'مانده طلب (نسیه)',
      val: formatCompactMillions(metrics.totalDebtors),
      iconName: 'creditCard',
      cls: 'text-amber-500 bg-amber-500/10',
    },
  ];

  const sz = isCompactMobile
    ? { cardPad: 'p-2', iconBox: 'w-6 h-6', iconSvg: 'w-3.5 h-3.5', lbl: 'text-[8px]', val: 'text-[10px]' }
    : { cardPad: 'p-3', iconBox: 'w-8 h-8', iconSvg: 'w-4 h-4', lbl: 'text-[11px]', val: 'text-xs' };

  return `
    <div class="space-y-3">
      <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2 [&>*:last-child]:col-span-2' : 'grid-cols-3'}">
        ${topCards
          .map(
            (k) => `
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 ${sz.cardPad} flex items-center gap-2 min-w-0">
            <span class="${sz.iconBox} rounded-lg flex items-center justify-center shrink-0 ${k.cls}">
              ${icon(k.iconName, sz.iconSvg)}
            </span>
            <div class="min-w-0">
              <p class="${sz.lbl} text-slate-400 truncate">${k.label}</p>
              <p class="${sz.val} font-black text-slate-900 dark:text-white tabular-nums truncate mt-0.5">${k.val} تومان</p>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 p-1 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
          <button type="button" data-action="sales-tab" data-tab="sales" class="px-2.5 py-1 rounded-lg font-bold transition-colors ${state.salesSubTab === 'sales' ? 'bg-slate-900 text-white dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400'}">
            لیست فروش‌ها (${toPersianDigits(state.salesRows.length)})
          </button>
          <button type="button" data-action="sales-tab" data-tab="returns" class="px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition-colors ${state.salesSubTab === 'returns' ? 'bg-slate-900 text-white dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400'}">
            ${icon('rotateCcw', isCompactMobile ? 'w-3 h-3' : 'w-3.5 h-3.5')}
            <span>تاریخچه مرجوعی‌ها</span>
          </button>
        </div>

        <button type="button" data-action="simulate-sale" class="px-3 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] active:scale-95 text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 shadow-sm transition-all">
          ${icon('plus', isCompactMobile ? 'w-3 h-3' : 'w-3.5 h-3.5')}
          <span>ثبت فروش جدید</span>
        </button>
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 overflow-hidden">
        ${
          !isCompactMobile
            ? `
          <div class="grid grid-cols-5 gap-2 px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>شماره فروش</span>
            <span>مشتری</span>
            <span class="text-center">روش پرداخت</span>
            <span class="text-center">مبلغ نهایی</span>
            <span class="text-left">عملیات</span>
          </div>
        `
            : ''
        }
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          ${shownSales
            .slice(0, isCompactMobile ? 3 : 4)
            .map(
              (row) => `
            <div class="${isCompactMobile ? 'p-2.5 flex items-center justify-between gap-2 text-[9.5px]' : 'grid grid-cols-5 items-center gap-2 px-3.5 py-2.5 text-xs'}">
              <div class="min-w-0">
                <span class="font-mono font-bold text-teal-600 dark:text-teal-400 block truncate">${row.id}</span>
                ${isCompactMobile ? `<span class="text-[8.5px] text-slate-400">${row.customer}</span>` : ''}
              </div>
              ${!isCompactMobile ? `<span class="truncate font-medium text-slate-700 dark:text-slate-200">${row.customer}</span>` : ''}
              <div class="${isCompactMobile ? 'flex items-center gap-1.5 shrink-0' : 'text-center'}">
                <span class="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold">${row.method}</span>
              </div>
              <span class="text-center font-bold tabular-nums text-slate-800 dark:text-slate-100">${row.amount}</span>
              <div class="flex items-center justify-end gap-1.5">
                <button type="button" data-action="navigate" data-section="invoices" data-label="فاکتورها" class="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">فاکتور</button>
                <button type="button" data-action="toggle-sale-return" data-id="${row.id}" class="px-2 py-1 rounded border ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold transition-colors ${row.returned ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400' : 'border-rose-200 dark:border-rose-900/60 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30'}">
                  ${row.returned ? 'مرجوع شد' : 'مرجوعی'}
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderInventoryView(state, metrics, isCompactMobile) {
  const visibleProducts = state.onlyLowStock
    ? state.products.filter((p) => p.stock <= 3)
    : state.products;

  const statCards = [
    { label: 'تنوع اقلام', val: `${toPersianDigits(state.products.length)} کالا`, cls: 'text-blue-500' },
    {
      label: 'کل موجودی',
      val: `${toPersianDigits(state.products.reduce((s, p) => s + p.stock, 0))} واحد`,
      cls: 'text-slate-700 dark:text-slate-200',
    },
    { label: 'ارزش انبار', val: formatCompactMillions(metrics.inventoryValue), cls: 'text-emerald-500' },
    { label: 'هشدار کسری', val: `${toPersianDigits(metrics.lowStockCount)} کالا`, cls: 'text-rose-500' },
    { label: 'خرابی/ضایعات', val: `${toPersianDigits(metrics.totalDamagedUnits)} واحد`, cls: 'text-amber-500' },
  ].slice(0, isCompactMobile ? 4 : 5);

  return `
    <div class="space-y-3">
      <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2' : 'grid-cols-5'}">
        ${statCards
          .map(
            (k) => `
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 ${isCompactMobile ? 'p-2' : 'p-2.5'} min-w-0">
            <p class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} text-slate-400 truncate">${k.label}</p>
            <p class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-black tabular-nums truncate mt-1 ${k.cls}">${k.val}</p>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
            ${icon('scanBarcode', 'w-3.5 h-3.5 text-teal-500')}
            <span>اسکن بارکد...</span>
          </span>
          <button type="button" data-action="toggle-low-stock" class="px-2.5 py-1 rounded-lg font-bold border transition-colors ${state.onlyLowStock ? 'bg-rose-500/15 border-rose-400 text-rose-600 dark:text-rose-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">
            کسری موجودی (${toPersianDigits(metrics.lowStockCount)})
          </button>
        </div>

        <div class="flex items-center gap-1.5">
          <button type="button" data-action="adjust-stock" data-id="p2" data-delta="-1" data-damage="true" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 transition-colors">
            ${icon('alertTriangle', 'w-3 h-3')}
            <span>ثبت خرابی</span>
          </button>
          <button type="button" data-action="adjust-stock" data-id="p3" data-delta="2" data-damage="false" class="px-2.5 py-1 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 transition-colors">
            ${icon('plus', 'w-3 h-3')}
            <span>ورود کالا</span>
          </button>
        </div>
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 overflow-hidden">
        ${
          !isCompactMobile
            ? `
          <div class="grid grid-cols-5 gap-2 px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>کد کالا</span>
            <span>نام کالا</span>
            <span class="text-center">موجودی</span>
            <span class="text-center">وضعیت</span>
            <span class="text-left">تغییر</span>
          </div>
        `
            : ''
        }
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          ${visibleProducts
            .map((item) => {
              const isLow = item.stock <= 3;
              return `
                <div class="${isCompactMobile ? 'p-2.5 flex items-center justify-between gap-2 text-[9.5px]' : 'grid grid-cols-5 items-center gap-2 px-3.5 py-2.5 text-xs'}">
                  ${!isCompactMobile ? `<span class="font-mono text-slate-400 text-[11px]">${item.code}</span>` : ''}
                  <div class="min-w-0">
                    <span class="font-bold text-slate-800 dark:text-slate-100 truncate block">${item.name}</span>
                    ${isCompactMobile ? `<span class="text-[8.5px] text-slate-400">موجودی: ${toPersianDigits(item.stock)} عدد</span>` : ''}
                  </div>
                  ${!isCompactMobile ? `<span class="text-center font-bold tabular-nums">${toPersianDigits(item.stock)} عدد</span>` : ''}
                  <div class="text-center">
                    <span class="px-2 py-0.5 rounded-full ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold ${isLow ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}">
                      ${isLow ? 'کمبود موجودی' : 'مطلوب'}
                    </span>
                  </div>
                  <div class="flex items-center justify-end gap-1.5">
                    <button type="button" data-action="adjust-stock" data-id="${item.id}" data-delta="-1" data-damage="false" aria-label="کاهش ${item.name}" class="${isCompactMobile ? 'w-6 h-6' : 'w-7 h-7'} rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      ${icon('minus', 'w-3 h-3')}
                    </button>
                    <button type="button" data-action="adjust-stock" data-id="${item.id}" data-delta="1" data-damage="false" aria-label="افزایش ${item.name}" class="${isCompactMobile ? 'w-6 h-6' : 'w-7 h-7'} rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-500/15 transition-colors">
                      ${icon('plus', 'w-3 h-3')}
                    </button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderCustomersView(state, metrics, isCompactMobile) {
  const topCards = [
    {
      label: 'کل مخاطبان',
      val: `${toPersianDigits(state.customers.length)} مشتری`,
      iconName: 'users',
      cls: 'text-blue-500 bg-blue-500/10',
    },
    {
      label: 'مطالبات (بدهکار)',
      val: formatCompactMillions(metrics.totalDebtors),
      iconName: 'arrowDownLeft',
      cls: 'text-amber-500 bg-amber-500/10',
    },
    {
      label: 'بستانکاری مشتریان',
      val: formatCompactMillions(metrics.totalCreditors),
      iconName: 'arrowUpRight',
      cls: 'text-emerald-500 bg-emerald-500/10',
    },
  ];

  return `
    <div class="space-y-3">
      <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2 [&>*:last-child]:col-span-2' : 'grid-cols-3'}">
        ${topCards
          .map(
            (k) => `
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 ${isCompactMobile ? 'p-2' : 'p-3'} flex items-center gap-2 min-w-0">
            <span class="${isCompactMobile ? 'w-6 h-6' : 'w-8 h-8'} rounded-lg flex items-center justify-center shrink-0 ${k.cls}">
              ${icon(k.iconName, isCompactMobile ? 'w-3.5 h-3.5' : 'w-4 h-4')}
            </span>
            <div class="min-w-0">
              <p class="${isCompactMobile ? 'text-[8.5px]' : 'text-[11px]'} text-slate-400 truncate">${k.label}</p>
              <p class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-black text-slate-900 dark:text-white tabular-nums truncate mt-0.5">${k.val}</p>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2 flex items-center justify-between gap-2">
        <span class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 flex-1 truncate">
          جست‌وجو در نام، شماره موبایل یا کد ملی...
        </span>
        <button type="button" data-action="add-sample-debt" class="px-3 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 shrink-0 transition-colors">
          ${icon('plus', 'w-3 h-3')}
          <span>ثبت بدهی نمونه</span>
        </button>
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 overflow-hidden">
        ${
          !isCompactMobile
            ? `
          <div class="grid grid-cols-4 gap-2 px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>نام مشتری</span>
            <span class="text-center">مانده حساب</span>
            <span class="text-center">وضعیت</span>
            <span class="text-left">عملیات</span>
          </div>
        `
            : ''
        }
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          ${state.customers
            .slice(0, isCompactMobile ? 3 : 4)
            .map((c) => {
              const isDebtor = c.balance > 0;
              const isCreditor = c.balance < 0;
              const balText =
                c.balance === 0 ? '۰ تومان' : `${formatCompactMillions(Math.abs(c.balance))} تومان`;
              return `
                <div class="${isCompactMobile ? 'p-2.5 flex items-center justify-between gap-2 text-[9.5px]' : 'grid grid-cols-4 items-center gap-2 px-3.5 py-2.5 text-xs'}">
                  <div class="min-w-0">
                    <span class="font-bold text-slate-800 dark:text-slate-100 truncate block">${c.name}</span>
                    ${isCompactMobile ? `<span class="text-[8.5px] text-slate-400">${c.balance === 0 ? 'تسویه' : balText}</span>` : ''}
                  </div>
                  ${!isCompactMobile ? `<span class="text-center font-bold tabular-nums">${balText}</span>` : ''}
                  <div class="text-center">
                    <span class="px-2 py-0.5 rounded-full ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold ${
                      isDebtor
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : isCreditor
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }">
                      ${isDebtor ? 'بدهکار به ما' : isCreditor ? 'بستانکار' : 'تسویه'}
                    </span>
                  </div>
                  <div class="flex items-center justify-end gap-1.5">
                    ${
                      isDebtor
                        ? `
                      <button type="button" data-action="settle-customer" data-id="${c.id}" class="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold transition-colors">دریافت $</button>
                      ${
                        !isCompactMobile
                          ? `<button type="button" data-action="set-note" data-note="یادآوری تسویه بدهی برای «${c.name}» ثبت شد." class="px-2 py-1 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10.5px] font-bold">یادآوری</button>`
                          : ''
                      }
                    `
                        : `
                      <button type="button" data-action="set-note" data-note="گردش حساب «${c.name}» شامل ${toPersianDigits(c.invoicesCount)} فاکتور ثبت‌شده است." class="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} transition-colors">گردش</button>
                    `
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAccountsView(state, isCompactMobile) {
  const tabs = [
    { id: 'accounts', label: 'حساب‌ها و صندوق‌ها', iconName: 'wallet' },
    { id: 'transactions', label: 'گردش و تراکنش‌ها', iconName: 'arrowDownUp' },
    { id: 'cheques', label: 'چک‌های صیادی (۴)', iconName: 'fileCheck2' },
  ];

  let bodyHtml = '';
  if (state.accountsTab === 'accounts') {
    const accounts = [
      { name: 'حساب بانکی نمونه', bal: '۱۱۲.۶ م', def: true },
      { name: 'صندوق نقدی فروشگاه', bal: '۴.۱ م', def: false },
      { name: 'کارت‌خوان فروشگاهی', bal: '۲۲۶ م', def: false },
    ];
    bodyHtml = `
      <div class="space-y-2.5">
        <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-1' : 'grid-cols-3'}">
          ${accounts
            .map(
              (acc) => `
            <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2">
              <div class="flex items-center justify-between gap-1">
                <span class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-black text-[#0B2F5E] dark:text-white truncate">${acc.name}</span>
                ${acc.def ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold">پیش‌فرض</span>' : ''}
              </div>
              <div class="h-2 w-3/4 rounded-full bg-slate-200/70 dark:bg-slate-800"></div>
              <div class="flex items-center justify-between pt-2 border-t border-dashed border-slate-100 dark:border-slate-800">
                <span class="text-[10px] text-emerald-500 font-bold">تراز ✓</span>
                <span class="${isCompactMobile ? 'text-[10.5px]' : 'text-xs'} font-black text-teal-600 dark:text-teal-400 tabular-nums">${acc.bal} تومان</span>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-3 py-2.5 flex items-center justify-between ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-500 dark:text-slate-400">
          <span>دفتر کل حساب‌ها کاملاً تراز است</span>
          <span class="font-bold text-teal-600 dark:text-teal-400">۳ حساب فعال</span>
        </div>
      </div>
    `;
  } else if (state.accountsTab === 'cheques') {
    bodyHtml = `
      <div class="rounded-xl border border-dashed border-violet-300 dark:border-violet-500/40 bg-white/95 dark:bg-slate-900/95 p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
            ${icon('fileCheck2', 'w-5 h-5')}
          </span>
          <div>
            <p class="${isCompactMobile ? 'text-[10.5px]' : 'text-xs'} font-black text-[#0B2F5E] dark:text-white">چک صیادی دریافتی • ۱۵ م تومان</p>
            <p class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400 mt-0.5">شناسه صیادی ۱۶ رقمی • سررسید ۱۴۰۵/۱۰/۱۲</p>
          </div>
        </div>
        <button type="button" data-action="toggle-cheque" class="px-3 py-1.5 rounded-lg ${isCompactMobile ? 'text-[9.5px]' : 'text-[11px]'} font-bold border transition-colors ${
          state.chequeCleared
            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-600 dark:text-emerald-400'
            : 'bg-violet-500/15 border-violet-400 text-violet-600 dark:text-violet-300'
        }">
          ${state.chequeCleared ? 'پاس شده ✓ (بازگردانی)' : 'تغییر به پاس شده'}
        </button>
      </div>
    `;
  } else {
    const trs = [
      { desc: 'فروش نقدی فاکتور ۱۸', amt: '+۱۲.۵ م', cls: 'text-emerald-500' },
      { desc: 'واریز کارت‌خوان فروشگاهی', amt: '+۱۰.۱ م', cls: 'text-emerald-500' },
      { desc: 'پرداخت هزینه اجاره/جاری', amt: '-۲.۴ م', cls: 'text-rose-500' },
    ];
    bodyHtml = `
      <div class="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2 ${isCompactMobile ? 'text-[9.5px]' : 'text-xs'}">
        ${trs
          .map(
            (tr) => `
          <div class="flex items-center justify-between py-1 border-b last:border-b-0 border-slate-100 dark:border-slate-800/70">
            <span class="text-slate-700 dark:text-slate-200">${tr.desc}</span>
            <span class="font-bold tabular-nums ${tr.cls}">${tr.amt}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  return `
    <div class="space-y-3">
      <div class="rounded-xl bg-gradient-to-l from-[#10787E] via-[#1B5F8C] to-[#1D4F9B] text-white p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
        <div>
          <p class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-teal-100/90">مجموع کل نقدینگی (بانک + صندوق + کارت‌خوان)</p>
          <p class="${isCompactMobile ? 'text-sm' : 'text-base'} font-black tabular-nums mt-0.5">${formatCompactMillions(state.accountBalance)} تومان</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-action="deposit-sample" class="px-2.5 py-1.5 rounded-lg bg-white text-[#0B2F5E] ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 hover:bg-slate-100 transition-colors">
            ${icon('plus', 'w-3 h-3')}
            <span>ثبت تراکنش</span>
          </button>
          <button type="button" data-action="accounts-tab" data-tab="cheques" class="px-2.5 py-1.5 rounded-lg bg-white/15 border border-white/25 text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold hover:bg-white/25 transition-colors">
            ثبت چک صیادی
          </button>
        </div>
      </div>

      <div class="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 px-1 ${isCompactMobile ? 'text-[9.5px] overflow-x-auto' : 'text-[11.5px]'} font-bold">
        ${tabs
          .map((t) => {
            const active = state.accountsTab === t.id;
            return `
              <button type="button" data-action="accounts-tab" data-tab="${t.id}" class="pb-2 shrink-0 inline-flex items-center gap-1.5 border-b-2 transition-colors ${active ? 'border-[#2E9C9A] text-teal-600 dark:text-teal-400' : 'border-transparent text-slate-500 dark:text-slate-400'}">
                ${icon(t.iconName, 'w-3.5 h-3.5')}
                <span>${t.label}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${bodyHtml}
    </div>
  `;
}

function renderReportsView(state, metrics, isCompactMobile) {
  const reportTabs = [
    { id: 'daily', label: 'گزارش روزانه' },
    { id: 'monthly', label: 'گزارش ماهانه' },
    { id: 'yearly', label: 'گزارش سالانه' },
  ];

  const reportCards = [
    {
      label: 'فروش کل',
      val:
        state.reportTab === 'daily'
          ? formatCompactMillions(state.todaySales)
          : state.reportTab === 'monthly'
            ? formatCompactMillions(metrics.monthSales)
            : '۹۴۰ م',
      iconName: 'fileText',
      cls: 'text-teal-500',
    },
    {
      label: 'بهای تمام‌شده',
      val: state.reportTab === 'daily' ? '۸.۱ م' : state.reportTab === 'monthly' ? '۱۰۲ م' : '۶۱۰ م',
      iconName: 'package',
      cls: 'text-slate-500',
    },
    {
      label: 'هزینه و خرابی',
      val: `${toPersianDigits(metrics.totalDamagedUnits * 1.8)} م`,
      iconName: 'trendingDown',
      cls: 'text-rose-500',
    },
    {
      label: 'سود خالص',
      val:
        state.reportTab === 'daily'
          ? '۴.۴ م'
          : state.reportTab === 'monthly'
            ? formatCompactMillions(metrics.netProfit)
            : '۲۷۵ م',
      iconName: 'trendingUp',
      cls: 'text-emerald-500',
      emph: true,
    },
  ];

  const reportTabName =
    state.reportTab === 'daily' ? 'روزانه' : state.reportTab === 'monthly' ? 'ماهانه' : 'سالانه';

  const hourlySlots = [
    { slot: '۰۸-۱۱', amt: '۲.۵ م' },
    { slot: '۱۱-۱۴', amt: formatCompactMillions(state.todaySales - 2_500_000) },
    { slot: '۱۴-۱۷', amt: '۰' },
    { slot: '۱۷-۲۰', amt: '۰' },
    { slot: '۲۰-۲۳', amt: '۰' },
  ].slice(0, isCompactMobile ? 4 : 5);

  return `
    <div class="space-y-3">
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2 flex flex-wrap items-center justify-between gap-2">
        <div class="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
          ${reportTabs
            .map(
              (tab) => `
            <button type="button" data-action="report-tab" data-tab="${tab.id}" data-label="${tab.label}" class="px-2.5 py-1 rounded-md font-bold transition-all ${state.reportTab === tab.id ? 'bg-white dark:bg-slate-900 text-[#0B2F5E] dark:text-teal-300 shadow-sm' : 'text-slate-500 dark:text-slate-400'}">
              ${isCompactMobile ? tab.label.replace('گزارش ', '') : tab.label}
            </button>
          `
            )
            .join('')}
        </div>

        <div class="flex items-center gap-1.5">
          <button type="button" data-action="set-note" data-note="فایل اکسل گزارش ${reportTabName} با فرمت استاندارد تولید شد ✓" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 transition-colors">
            ${icon('download', 'w-3 h-3')}
            <span>خروجی اکسل</span>
          </button>
          <button type="button" data-action="set-note" data-note="نسخه چاپی گزارش مالی و ترازنامه آماده پرینت / ذخیره PDF شد ✓" class="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 transition-colors">
            ${icon('printer', 'w-3 h-3')}
            <span>PDF</span>
          </button>
        </div>
      </div>

      <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2' : 'grid-cols-4'}">
        ${reportCards
          .map(
            (k) => `
          <div class="rounded-xl border p-2.5 bg-white/95 dark:bg-slate-900/95 min-w-0 ${k.emph ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/20' : 'border-slate-200/90 dark:border-slate-800'}">
            <div class="flex items-center justify-between gap-1">
              <span class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400 truncate">${k.label}</span>
              ${icon(k.iconName, `w-3.5 h-3.5 shrink-0 ${k.cls}`)}
            </div>
            <p class="${isCompactMobile ? 'text-[10.5px]' : 'text-xs'} font-black tabular-nums mt-1 ${k.emph ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}">${k.val} تومان</p>
          </div>
        `
          )
          .join('')}
      </div>

      ${
        state.reportTab === 'daily'
          ? `
        <div class="space-y-2.5">
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2">
            <div class="flex items-center justify-between ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400">
              <span class="font-bold text-[#0B2F5E] dark:text-slate-200">توزیع زمانی و ساعات پرفروش امروز</span>
              <span>۵ بازه ساعتی</span>
            </div>
            <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2' : 'grid-cols-5'}">
              ${hourlySlots
                .map(
                  (slot) => `
                <div class="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 p-2 text-center">
                  <span class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10px]'} text-slate-400 block">${slot.slot}</span>
                  <span class="${isCompactMobile ? 'text-[9.5px]' : 'text-[11px]'} font-black text-teal-600 dark:text-teal-400 tabular-nums mt-0.5 block">${slot.amt} تومان</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
            <div class="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5 flex items-center justify-between">
              <span class="text-slate-500">ریز فاکتورهای فروش روز</span>
              <span class="font-bold text-teal-600 dark:text-teal-400">${toPersianDigits(state.todayCount)} مورد</span>
            </div>
            <div class="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5 flex items-center justify-between">
              <span class="text-slate-500">ریز هزینه‌ها و ضایعات</span>
              <span class="font-bold text-rose-500">${toPersianDigits(metrics.totalDamagedUnits)} مورد</span>
            </div>
          </div>
        </div>
      `
          : `
        <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3.5 space-y-2.5">
          <div class="flex items-center justify-between ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400">
            <span>نمودار روند ${state.reportTab === 'monthly' ? 'ماهانه' : '۱۲ ماهه سال'}</span>
            <span class="text-emerald-500 font-bold">ترازنامه مالی پایان دوره</span>
          </div>
          <div class="flex items-end gap-2.5 ${isCompactMobile ? 'h-24' : 'h-32'} px-2" dir="ltr">
            ${(state.reportTab === 'monthly' ? [45, 62, 58, 82, 74, 90] : [50, 64, 72, 68, 88, 95])
              .map(
                (h) => `
              <div class="flex-1 rounded-t-md bg-gradient-to-t from-[#2E9C9A] to-teal-300/80 dark:from-teal-500 dark:to-teal-300/70" style="height: ${h}%"></div>
            `
              )
              .join('')}
          </div>
        </div>
      `
      }
    </div>
  `;
}

function renderInvoicesView(state, metrics, isCompactMobile) {
  const visibleInvoices =
    state.invoiceFilter === 'ALL'
      ? state.invoices
      : state.invoices.filter((i) => i.status === state.invoiceFilter);

  const filters = [
    { id: 'ALL', label: 'همه وضعیت‌ها' },
    { id: 'PAID', label: 'پرداخت‌شده' },
    { id: 'PENDING', label: 'در انتظار' },
  ];

  const stats = [
    { label: 'کل فاکتورها', val: `${toPersianDigits(state.invoices.length)} عدد`, cls: 'text-blue-500' },
    { label: 'تسویه شده', val: `${toPersianDigits(metrics.paidInvoicesCount)} عدد`, cls: 'text-emerald-500' },
    { label: 'معوق / در انتظار', val: `${toPersianDigits(metrics.pendingInvoicesCount)} عدد`, cls: 'text-amber-500' },
    { label: 'مبلغ کل فاکتورها', val: '۳۵.۴ م تومان', cls: 'text-teal-500' },
  ];

  return `
    <div class="space-y-3">
      <div class="grid gap-2 ${isCompactMobile ? 'grid-cols-2' : 'grid-cols-4'}">
        ${stats
          .map(
            (k) => `
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5">
            <p class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} text-slate-400 truncate">${k.label}</p>
            <p class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-black tabular-nums mt-1 ${k.cls}">${k.val}</p>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2 flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 flex-wrap">
          ${filters
            .map(
              (f) => `
            <button type="button" data-action="invoice-filter" data-filter="${f.id}" class="px-2.5 py-1 rounded-md ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold border transition-colors ${state.invoiceFilter === f.id ? 'bg-teal-500/15 border-teal-500 text-teal-700 dark:text-teal-300' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'}">
              ${f.label}
            </button>
          `
            )
            .join('')}
        </div>
        <span class="text-[11px] text-slate-400 hidden sm:inline">تغییر وضعیت و چاپ فوری</span>
      </div>

      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 overflow-hidden">
        ${
          !isCompactMobile
            ? `
          <div class="grid grid-cols-5 gap-2 px-3.5 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>شماره فاکتور</span>
            <span>نام مشتری</span>
            <span class="text-center">مبلغ کل</span>
            <span class="text-center">وضعیت پرداخت</span>
            <span class="text-left">عملیات</span>
          </div>
        `
            : ''
        }
        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          ${visibleInvoices
            .slice(0, isCompactMobile ? 3 : 4)
            .map(
              (inv) => `
            <div class="${isCompactMobile ? 'p-2.5 flex items-center justify-between gap-2 text-[9.5px]' : 'grid grid-cols-5 items-center gap-2 px-3.5 py-2.5 text-xs'}">
              <span class="font-mono font-bold text-teal-600 dark:text-teal-400 truncate">${inv.id}</span>
              ${!isCompactMobile ? `<span class="truncate font-medium text-slate-700 dark:text-slate-200">${inv.customer}</span>` : ''}
              ${!isCompactMobile ? `<span class="text-center font-bold tabular-nums">${inv.amount} تومان</span>` : ''}
              <div class="text-center">
                <button type="button" data-action="toggle-invoice-paid" data-id="${inv.id}" class="px-2 py-0.5 rounded-full ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} font-bold border transition-colors ${
                  inv.status === 'PAID'
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : inv.status === 'PENDING'
                      ? 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-500'
                }">
                  ${inv.status === 'PAID' ? 'پرداخت شده' : inv.status === 'PENDING' ? 'در انتظار ↻' : 'لغو شده'}
                </button>
              </div>
              <div class="flex items-center justify-end gap-1">
                <button type="button" data-action="set-note" data-note="پیش‌نمایش چاپ فاکتور ${inv.id} (A4 / A5 / رسید حرارتی) آماده شد ✓" class="px-2 py-1 rounded border border-slate-200 hover:border-teal-400 dark:border-slate-700 ${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} inline-flex items-center gap-1 transition-colors">
                  ${icon('printer', 'w-3 h-3 text-slate-400')}
                  <span>چاپ</span>
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;
}

function renderDocumentsView(state, isCompactMobile) {
  const visibleDocs =
    state.docFolder === 'all' ? state.docs : state.docs.filter((d) => d.type === state.docFolder);

  return `
    <div class="space-y-3">
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5 flex items-center justify-between gap-2">
        <span class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 flex-1 truncate">
          جست‌وجو در اسناد و برچسب‌ها...
        </span>
        <button type="button" data-action="upload-doc" class="px-3 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors">
          ${icon('uploadCloud', 'w-3.5 h-3.5')}
          <span>آپلود سند جدید</span>
        </button>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap">
        ${DOC_FOLDERS.map(
          (folder) => `
          <button type="button" data-action="doc-folder" data-folder="${folder.id}" class="px-2.5 py-1 rounded-lg ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold border inline-flex items-center gap-1.5 transition-colors ${state.docFolder === folder.id ? 'bg-[#1B4F9C] border-[#1B4F9C] text-white' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'}">
            ${icon('folder', 'w-3 h-3')}
            <span>${folder.label}</span>
          </button>
        `
        ).join('')}
      </div>

      <div class="grid gap-2.5 ${isCompactMobile ? 'grid-cols-1' : 'grid-cols-3'}">
        ${visibleDocs
          .map(
            (doc) => `
          <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2.5">
            <div class="flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                ${icon('fileText', 'w-4 h-4')}
              </span>
              <div class="min-w-0">
                <p class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-bold text-slate-800 dark:text-white truncate">${doc.name}</p>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <span class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10px]'} text-slate-400">${doc.folder}</span>
                  <span class="px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-500 text-[9px] font-bold">${doc.ext}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
              <span class="text-slate-400">${doc.size}</span>
              <button type="button" data-action="set-note" data-note="پیش‌نمایش ایمن سند «${doc.name}» از فضای ذخیره‌سازی اختصاصی باز شد." class="text-teal-500 hover:text-teal-400 font-bold inline-flex items-center gap-1">
                ${icon('eye', 'w-3 h-3')}
                <span>پیش‌نمایش</span>
              </button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-3 py-2.5 flex items-center justify-between ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-500 dark:text-slate-400">
        <span>فایل‌های ذخیره‌شده: ${toPersianDigits(state.docs.length)} سند</span>
        <span class="font-bold text-teal-600 dark:text-teal-400">دسترسی خصوصی و رمزگذاری‌شده</span>
      </div>
    </div>
  `;
}

function renderSettingsView(state, isCompactMobile) {
  const tabs = [
    { id: 'profile', label: 'پروفایل من', iconName: 'user' },
    { id: 'company', label: 'پروفایل کسب‌وکار', iconName: 'building2' },
    { id: 'accounting', label: 'تنظیمات حسابداری', iconName: 'slidersHorizontal' },
    { id: 'theme', label: 'قالب و پوسته', iconName: 'palette' },
    { id: 'backup', label: 'پشتیبان‌گیری', iconName: 'download' },
    { id: 'audit', label: 'گزارش فعالیت‌ها', iconName: 'shieldCheck' },
  ];

  let tabBody = '';
  if (state.settingsTab === 'profile') {
    tabBody = `
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-3">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-full bg-[#0B2F5E] text-white text-xs font-bold flex items-center justify-center shrink-0">ک</span>
            <div>
              <p class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-black text-slate-800 dark:text-white">ویرایش اطلاعات کاربری و امنیت</p>
              <p class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} text-slate-400 mt-0.5">تغییر شماره همراه نیازمند تایید پیامکی روی شماره قدیم و جدید است</p>
            </div>
          </div>
          <button type="button" data-action="save-profile" class="px-2.5 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] text-white ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1 shrink-0 transition-colors">
            ${icon('save', 'w-3 h-3')}
            <span>${state.profileSaved ? 'ذخیره شد ✓' : 'ذخیره تغییرات'}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'}">
          <div class="rounded-lg border border-slate-200 dark:border-slate-800 p-2 flex items-center justify-between gap-2">
            <div>
              <span class="text-[10px] text-slate-400 block">شماره همراه</span>
              <span class="font-mono font-bold text-slate-700 dark:text-slate-200">۰۹۱۲*******</span>
            </div>
            <button type="button" data-action="send-otp" class="px-2 py-1 rounded bg-[#2E9C9A]/15 text-teal-600 dark:text-teal-300 text-[10px] font-bold">
              ${state.mobileOtpSent ? 'کد ارسال شد ✓' : 'تغییر شماره'}
            </button>
          </div>
          <div class="rounded-lg border border-slate-200 dark:border-slate-800 p-2">
            <span class="text-[10px] text-slate-400 block">ایمیل متصل</span>
            <span class="font-mono font-bold text-slate-700 dark:text-slate-200">demo@example.ir</span>
          </div>
        </div>

        <div class="rounded-lg border border-dashed border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400">
          <span>تغییر رمز عبور حساب (حداقل ۸ کاراکتر)</span>
          <span class="h-2 w-28 rounded-full bg-slate-200/80 dark:bg-slate-800"></span>
        </div>
      </div>
    `;
  } else if (state.settingsTab === 'company') {
    tabBody = `
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2.5 ${isCompactMobile ? 'text-[9.5px]' : 'text-xs'}">
        <div class="flex items-center gap-2 pb-2 border-b border-dashed border-slate-200 dark:border-slate-800">
          ${icon('building2', 'w-4 h-4 text-teal-500')}
          <span class="font-black text-slate-800 dark:text-white">پروفایل شرکت و مشخصات چاپ فاکتور</span>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
            <span class="text-[10px] text-slate-400 block">نام کسب‌وکار</span>
            <span class="font-bold text-slate-800 dark:text-slate-100 mt-0.5 block">فروشگاه نمونه</span>
          </div>
          <div class="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
            <span class="text-[10px] text-slate-400 block">لوگو و مهر فاکتور</span>
            <span class="font-bold text-teal-600 dark:text-teal-400 mt-0.5 block">بارگذاری‌شده ✓</span>
          </div>
        </div>
      </div>
    `;
  } else if (state.settingsTab === 'accounting') {
    tabBody = `
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2.5">
        <button type="button" data-action="toggle-tax" class="w-full text-right rounded-lg border border-dashed border-teal-400/70 p-2.5 flex items-center justify-between gap-2">
          <span class="${isCompactMobile ? 'text-[10px]' : 'text-xs'} font-bold text-slate-700 dark:text-slate-200">محاسبه خودکار مالیات بر ارزش افزوده</span>
          <span class="px-2.5 py-0.5 rounded bg-teal-500/15 text-teal-600 dark:text-teal-300 ${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} font-bold">
            ${state.taxEnabled ? 'فعال (۱۰٪) ✓' : 'غیرفعال'}
          </span>
        </button>
        <div class="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between ${isCompactMobile ? 'text-[9.5px]' : 'text-xs'}">
          <span class="text-slate-500">واحد پول و استاندارد حسابداری</span>
          <span class="font-bold text-slate-700 dark:text-slate-200">تومان • ثبت دوطرفه</span>
        </div>
      </div>
    `;
  } else if (state.settingsTab === 'theme') {
    tabBody = `
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2.5">
        <div class="flex items-center justify-between ${isCompactMobile ? 'text-[10px]' : 'text-xs'}">
          <span class="font-bold text-slate-800 dark:text-white inline-flex items-center gap-1.5">
            ${icon('palette', 'w-4 h-4 text-teal-500')}
            <span>پوسته ظاهری روشن و شب (Dark Mode)</span>
          </span>
          <span class="px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300 text-[10px] font-bold">همگام با سیستم</span>
        </div>
        <div class="grid grid-cols-2 gap-2.5 ${isCompactMobile ? 'text-[9.5px]' : 'text-[11px]'}">
          <button type="button" data-action="set-theme" data-theme="light" class="rounded-lg border border-slate-200 bg-slate-50 hover:border-teal-400 text-slate-800 p-2.5 text-center font-bold transition-colors">
            حالت روشن (Day)
          </button>
          <button type="button" data-action="set-theme" data-theme="dark" class="rounded-lg border border-slate-700 bg-slate-900 hover:border-teal-400 text-teal-300 p-2.5 text-center font-bold transition-colors">
            حالت شب (Dark)
          </button>
        </div>
      </div>
    `;
  } else if (state.settingsTab === 'backup') {
    tabBody = `
      <div class="rounded-xl border border-dashed border-teal-400/70 dark:border-teal-600/50 bg-white/95 dark:bg-slate-900/95 p-4 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <p class="${isCompactMobile ? 'text-[10.5px]' : 'text-xs'} font-black text-[#0B2F5E] dark:text-white">پشتیبان‌گیری کامل و بازیابی داده‌ها</p>
          <p class="${isCompactMobile ? 'text-[9px]' : 'text-[11px]'} text-slate-400 mt-0.5">دریافت خروجی JSON از تمام فروش‌ها، مشتریان، انبار و حساب‌ها</p>
        </div>
        <button type="button" data-action="download-backup" class="px-3 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] text-white ${isCompactMobile ? 'text-[9.5px]' : 'text-[11px]'} font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors">
          ${icon('download', 'w-3.5 h-3.5')}
          <span>${state.backupReady ? 'بکاپ آماده شد ✓' : 'تست دانلود بکاپ'}</span>
        </button>
      </div>
    `;
  } else {
    const logs = [
      { act: 'ورود موفق به حساب کاربری', time: 'امروز ۱۶:۴۲' },
      { act: 'ثبت فاکتور فروش INV-1405-0018', time: 'امروز ۱۵:۵۰' },
      { act: 'تایید تغییر شماره با OTP دوگانه', time: 'دیروز ۱۱:۲۰' },
    ];
    tabBody = `
      <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 space-y-2 ${isCompactMobile ? 'text-[9.5px]' : 'text-[11.5px]'}">
        ${logs
          .map(
            (log) => `
          <div class="flex items-center justify-between py-1 border-b last:border-b-0 border-slate-100 dark:border-slate-800/70">
            <span class="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              ${icon('history', 'w-3.5 h-3.5 text-teal-500 shrink-0')}
              <span>${log.act}</span>
            </span>
            <span class="text-slate-400">${log.time}</span>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  return `
    <div class="space-y-3">
      <div class="flex items-center gap-3 overflow-x-auto border-b border-slate-200 dark:border-slate-800 px-1 ${isCompactMobile ? 'text-[9.5px]' : 'text-[11.5px]'} font-bold">
        ${tabs
          .map((t) => {
            const active = state.settingsTab === t.id;
            return `
              <button type="button" data-action="settings-tab" data-tab="${t.id}" class="pb-2 shrink-0 inline-flex items-center gap-1.5 border-b-2 transition-colors ${active ? 'border-[#2E9C9A] text-teal-600 dark:text-teal-400' : 'border-transparent text-slate-500 dark:text-slate-400'}">
                ${icon(t.iconName, 'w-3.5 h-3.5')}
                <span>${t.label}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      ${tabBody}
    </div>
  `;
}

function renderOverviewView(state, metrics, isCompactMobile) {
  const activeBars = state.chartRange === '6m' ? MONTHLY_BARS_6M : MONTHLY_BARS_FULL;

  const kpiCards = [
    {
      id: 'today',
      label: 'فروش امروز',
      value: formatCompactMillions(state.todaySales),
      unit: 'تومان',
      iconName: 'trendingUp',
      tone: 'text-teal-600 dark:text-teal-300 bg-teal-50/90 dark:bg-teal-500/15 ring-1 ring-teal-200/70 dark:ring-teal-400/20',
      isProfit: false,
    },
    {
      id: 'month',
      label: 'فروش این ماه',
      value: formatCompactMillions(metrics.monthSales),
      unit: 'تومان',
      iconName: 'calendarRange',
      tone: 'text-blue-600 dark:text-blue-300 bg-blue-50/90 dark:bg-blue-500/15 ring-1 ring-blue-200/70 dark:ring-blue-400/20',
      isProfit: false,
    },
    {
      id: 'profit',
      label: 'سود خالص ماه',
      value: formatCompactMillions(metrics.netProfit),
      unit: 'تومان',
      iconName: 'badgeDollarSign',
      tone: 'text-emerald-600 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-500/15 ring-1 ring-emerald-200/70 dark:ring-emerald-400/20',
      isProfit: true,
    },
    {
      id: 'accounts',
      label: 'موجودی حساب‌های مالی',
      value: formatCompactMillions(state.accountBalance),
      unit: 'تومان',
      iconName: 'wallet',
      tone: 'text-emerald-600 dark:text-emerald-300 bg-emerald-50/90 dark:bg-emerald-500/15 ring-1 ring-emerald-200/70 dark:ring-emerald-400/20',
      isProfit: false,
    },
    {
      id: 'receivables',
      label: 'مطالبات از مشتریان',
      value: formatCompactMillions(metrics.totalDebtors),
      unit: 'تومان',
      iconName: 'users',
      tone: 'text-amber-600 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/15 ring-1 ring-amber-200/70 dark:ring-amber-400/20',
      isProfit: false,
    },
    {
      id: 'creditors',
      label: 'مانده بستانکاران',
      value: formatCompactMillions(metrics.totalCreditors),
      unit: 'تومان',
      iconName: 'arrowDownUp',
      tone: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-500/15 ring-1 ring-slate-200/80 dark:ring-slate-400/20',
      isProfit: false,
    },
    {
      id: 'inventoryVal',
      label: 'ارزش فروش انبار',
      value: formatCompactMillions(metrics.inventoryValue),
      unit: 'تومان',
      iconName: 'package',
      tone: 'text-violet-600 dark:text-violet-300 bg-violet-50/90 dark:bg-violet-500/15 ring-1 ring-violet-200/70 dark:ring-violet-400/20',
      isProfit: false,
    },
    {
      id: 'pendingInv',
      label: 'فاکتورهای در انتظار',
      value: toPersianDigits(metrics.pendingInvoicesCount),
      unit: 'فاکتور',
      iconName: 'fileText',
      tone: 'text-amber-600 dark:text-amber-300 bg-amber-50/90 dark:bg-amber-500/15 ring-1 ring-amber-200/70 dark:ring-amber-400/20',
      isProfit: false,
    },
  ];

  const welcomeBanner = `
    <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 ${isCompactMobile ? 'p-2.5' : 'p-3'} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-l from-teal-500/5 via-transparent to-transparent pointer-events-none"></div>
      <div class="relative min-w-0">
        <div class="flex items-center gap-2">
          <span class="${isCompactMobile ? 'text-[11px]' : 'text-xs sm:text-[13px]'} font-black text-[#0B2F5E] dark:text-white">سلام، کاربر نمونه</span>
          <span class="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 ${isCompactMobile ? 'text-[8.5px]' : 'text-[10px]'} font-bold">فروشگاه نمونه</span>
        </div>
        <p class="${isCompactMobile ? 'text-[8.5px]' : 'text-[10.5px]'} text-slate-500 dark:text-slate-400 truncate mt-0.5">
          سه‌شنبه، ۱۴۰۵/۹/۱۷ — خلاصه وضعیت مالی، فروش و انبار
        </p>
      </div>

      ${
        isCompactMobile
          ? `
        <div class="relative grid grid-cols-2 gap-1.5 w-full">
          <button type="button" data-action="simulate-sale" class="py-1.5 px-2 rounded-lg bg-[#2E9C9A] active:scale-95 text-white text-[9.5px] font-bold inline-flex items-center justify-center gap-1 shadow-sm transition-all">
            ${icon('plus', 'w-3 h-3')}
            <span>ثبت فروش جدید</span>
          </button>
          <button type="button" data-action="navigate" data-section="invoices" data-label="فاکتورها" class="py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[9.5px] font-semibold inline-flex items-center justify-center gap-1">
            ${icon('fileText', 'w-3 h-3 text-slate-400')}
            <span>ثبت فاکتور</span>
          </button>
          <button type="button" data-action="navigate" data-section="inventory" data-label="موجودی انبار" class="py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[9.5px] font-semibold inline-flex items-center justify-center gap-1">
            ${icon('package', 'w-3 h-3 text-slate-400')}
            <span>افزودن کالا</span>
          </button>
          <button type="button" data-action="reset" class="py-1.5 px-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[9.5px] font-semibold inline-flex items-center justify-center gap-1">
            ${icon('refreshCw', 'w-3 h-3 text-slate-400')}
            <span>به‌روزرسانی</span>
          </button>
        </div>
      `
          : `
        <div class="relative flex items-center gap-1.5 shrink-0">
          <button type="button" data-action="simulate-sale" class="px-2.5 py-1.5 rounded-lg bg-[#2E9C9A] hover:bg-[#258583] active:scale-95 text-white text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition-all">
            ${icon('plus', 'w-3.5 h-3.5')}
            <span>ثبت فروش جدید</span>
          </button>
          <button type="button" data-action="navigate" data-section="invoices" data-label="فاکتورها" class="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 transition-colors">
            ${icon('fileText', 'w-3.5 h-3.5 text-slate-400')}
            <span>ثبت فاکتور</span>
          </button>
          <button type="button" data-action="navigate" data-section="inventory" data-label="موجودی انبار" class="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 transition-colors">
            ${icon('package', 'w-3.5 h-3.5 text-slate-400')}
            <span>افزودن کالا</span>
          </button>
          <button type="button" data-action="reset" title="به‌روزرسانی داده‌ها" aria-label="به‌روزرسانی داده‌ها" class="w-7 h-7 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center text-slate-500 transition-colors">
            ${icon('refreshCw', 'w-3.5 h-3.5')}
          </button>
        </div>
      `
      }
    </div>
  `;

  if (isCompactMobile) {
    const mobileKpis = kpiCards
      .slice(0, 3)
      .map((card, idx) => {
        const isSelected = state.selectedKpiId === card.id;
        const isFullRow = idx === 2;
        return `
          <button type="button" data-action="select-kpi" data-id="${card.id}" class="text-right rounded-xl border p-2 flex items-center gap-2 transition-all ${isFullRow ? 'col-span-2' : 'min-w-0'} ${isSelected ? 'bg-white dark:bg-slate-900 border-[#2E9C9A] ring-1 ring-[#2E9C9A]/40 shadow-sm' : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800'}">
            <span class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${card.tone}">
              ${icon(card.iconName, 'w-3.5 h-3.5')}
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-[8.5px] font-medium text-slate-500 dark:text-slate-400 truncate leading-tight">${card.label}</p>
              <div class="flex items-center gap-1 mt-0.5">
                <span class="text-[10.5px] font-black tabular-nums leading-tight ${card.isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}">${card.value}</span>
                <span class="text-[8px] text-slate-400 shrink-0">${card.unit}</span>
                ${card.isProfit ? icon('trendingUp', 'w-3 h-3 text-emerald-500 shrink-0') : ''}
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    const mobileChartBody =
      state.mobileChartView === 'trend'
        ? `
        <div class="flex items-end justify-between gap-2 h-14 px-1" dir="ltr">
          ${activeBars
            .map(
              (bar, i) => `
            <button type="button" data-action="select-bar" data-idx="${i}" class="flex-1 h-full flex items-end justify-center">
              <span class="w-full max-w-[18px] rounded-t-sm transition-all ${state.activeBarIdx === i ? 'bg-[#2E9C9A] dark:bg-teal-400' : 'bg-[#2E9C9A]/35 dark:bg-teal-500/30'}" style="height: ${bar.height}%"></span>
            </button>
          `
            )
            .join('')}
        </div>
      `
        : `
        <div class="flex items-center justify-between gap-2 h-14">
          <div class="grid grid-cols-2 gap-1.5 flex-1">
            ${PAYMENT_OPTIONS.map(
              (opt) => `
              <button type="button" data-action="select-pay-method" data-method="${opt.key}" class="px-1.5 py-1 rounded border text-[8.5px] flex items-center justify-between ${state.selectedPayMethod === opt.key ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-500/10' : 'border-slate-200/70 dark:border-slate-800'}">
                <span class="flex items-center gap-1 truncate">
                  <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color: ${opt.color}"></span>
                  <span>${opt.label}</span>
                </span>
                <span class="font-bold tabular-nums">${toPersianDigits(state.paymentShare[opt.key])}٪</span>
              </button>
            `
            ).join('')}
          </div>
          <div class="relative w-11 h-11 shrink-0 flex items-center justify-center">
            <div class="w-full h-full rounded-full" style="background: ${metrics.donutGradient}"></div>
            <div class="absolute inset-[7px] rounded-full bg-white dark:bg-slate-900 flex items-center justify-center text-[8.5px] font-black">${toPersianDigits(state.totalSalesCount)}</div>
          </div>
        </div>
      `;

    return `
      <div class="space-y-2.5">
        ${welcomeBanner}
        <div class="grid grid-cols-2 gap-2">${mobileKpis}</div>
        <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2.5 space-y-2">
          <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div class="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
              <button type="button" data-action="mobile-chart-view" data-view="trend" class="px-2 py-0.5 rounded text-[8.5px] font-bold ${state.mobileChartView === 'trend' ? 'bg-white dark:bg-slate-900 text-[#0B2F5E] dark:text-teal-300 shadow-sm' : 'text-slate-500'}">فروش ماهانه</button>
              <button type="button" data-action="mobile-chart-view" data-view="payment" class="px-2 py-0.5 rounded text-[8.5px] font-bold ${state.mobileChartView === 'payment' ? 'bg-white dark:bg-slate-900 text-[#0B2F5E] dark:text-teal-300 shadow-sm' : 'text-slate-500'}">روش پرداخت</button>
            </div>
            <span class="text-[8.5px] text-slate-400">پیش‌نمایش نمودار</span>
          </div>
          ${mobileChartBody}
        </div>
      </div>
    `;
  }

  // Desktop Overview
  const desktopKpis = kpiCards
    .map((card) => {
      const isSelected = state.selectedKpiId === card.id;
      return `
        <button type="button" data-action="select-kpi" data-id="${card.id}" class="text-right rounded-xl border p-2.5 flex items-center gap-2.5 min-w-0 transition-all ${isSelected ? 'bg-white dark:bg-slate-900 border-[#2E9C9A] ring-1 ring-[#2E9C9A]/40 shadow-sm' : 'bg-white/95 dark:bg-slate-900/95 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}">
          <span class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.tone}">
            ${icon(card.iconName, 'w-4 h-4')}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate leading-tight">${card.label}</p>
            <div class="flex items-center gap-1 mt-1 min-w-0">
              <span class="text-xs font-black tabular-nums truncate leading-tight ${card.isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'}">${card.value}</span>
              <span class="text-[9.5px] font-normal text-slate-400 shrink-0">${card.unit}</span>
              ${card.isProfit ? icon('trendingUp', 'w-3 h-3 text-emerald-500 shrink-0') : ''}
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  const polylinePoints = activeBars.map((b, idx) => `${15 + idx * 30},${b.profitY}`).join(' ');

  return `
    <div class="space-y-2.5">
      ${welcomeBanner}
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">${desktopKpis}</div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-stretch">
        <!-- Monthly Sales & Profit Chart -->
        <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 flex flex-col justify-between gap-2">
          <div class="flex items-center justify-between gap-1.5 pb-1.5 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-6 h-6 rounded-md bg-teal-50 dark:bg-teal-500/15 text-teal-600 dark:text-teal-300 flex items-center justify-center shrink-0">
                ${icon('calendarRange', 'w-3.5 h-3.5')}
              </span>
              <span class="text-xs font-black text-[#0B2F5E] dark:text-slate-100 truncate">فروش و سود ماهانه</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md">
                <button type="button" data-action="chart-range" data-range="6m" class="px-1.5 py-0.5 rounded text-[10px] font-bold ${state.chartRange === '6m' ? 'bg-white dark:bg-slate-900 text-[#0B2F5E] dark:text-teal-300 shadow-sm' : 'text-slate-400'}">۶ ماهه</button>
                <button type="button" data-action="chart-range" data-range="year" class="px-1.5 py-0.5 rounded text-[10px] font-bold ${state.chartRange === 'year' ? 'bg-white dark:bg-slate-900 text-[#0B2F5E] dark:text-teal-300 shadow-sm' : 'text-slate-400'}">کل سال</button>
              </div>
              <button type="button" data-action="navigate" data-section="reports" data-label="گزارشات مالی" class="text-[10.5px] font-bold text-teal-600 dark:text-teal-400 inline-flex items-center gap-0.5">
                <span>گزارش</span>
                ${icon('arrowUpLeft', 'w-3 h-3')}
              </button>
            </div>
          </div>

          <div class="relative flex-1 min-h-[104px] flex flex-col justify-end pt-2">
            <div class="absolute inset-x-0 top-2 bottom-5 flex flex-col justify-between pointer-events-none">
              <span class="border-b border-dashed border-slate-200/80 dark:border-slate-800 w-full"></span>
              <span class="border-b border-dashed border-slate-200/80 dark:border-slate-800 w-full"></span>
            </div>

            <svg viewBox="0 0 180 54" preserveAspectRatio="none" class="absolute inset-x-2 top-2 bottom-5 w-[calc(100%-16px)] h-[74px] pointer-events-none z-20 overflow-visible">
              <polyline fill="none" stroke="#1B4F9C" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="dark:stroke-blue-400" points="${polylinePoints}" />
              ${activeBars
                .map(
                  (b, idx) => `
                <circle cx="${15 + idx * 30}" cy="${b.profitY}" r="${state.activeBarIdx === idx ? '2.8' : '1.9'}" fill="#1B4F9C" stroke="#ffffff" stroke-width="1" class="dark:fill-blue-400 dark:stroke-slate-900" />
              `
                )
                .join('')}
            </svg>

            <div dir="ltr" class="relative z-10 flex items-end justify-between gap-2 px-1.5 h-[76px]">
              ${activeBars
                .map((bar, i) => {
                  const isActive = state.activeBarIdx === i;
                  return `
                    <button type="button" data-action="select-bar" data-idx="${i}" class="flex-1 h-full flex flex-col items-center justify-end group" title="${bar.label}">
                      <span class="w-full max-w-[18px] rounded-t-sm transition-all duration-300 ${isActive ? 'bg-[#2E9C9A] dark:bg-teal-400 ring-2 ring-teal-500/25' : 'bg-[#2E9C9A]/40 dark:bg-teal-500/35 group-hover:bg-[#2E9C9A]/75'}" style="height: ${bar.height}%"></span>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div dir="ltr" class="flex items-center justify-between px-1 pt-1.5 text-[10px] leading-none text-slate-400">
              ${activeBars
                .map(
                  (bar, i) => `
                <span class="${state.activeBarIdx === i ? 'text-teal-600 dark:text-teal-400 font-bold' : ''}">${bar.label}</span>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Payment Methods Breakdown + Donut -->
        <div class="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 flex flex-col justify-between gap-2 overflow-hidden">
          <div class="flex items-center justify-between gap-1.5 pb-1.5 border-b border-dashed border-slate-200 dark:border-slate-800">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 flex items-center justify-center shrink-0">
                ${icon('creditCard', 'w-3.5 h-3.5')}
              </span>
              <span class="text-xs font-black text-[#0B2F5E] dark:text-slate-100 truncate">ترکیب روش‌های پرداخت</span>
            </div>
            <button type="button" data-action="navigate" data-section="sales" data-label="فروش" class="text-[10.5px] font-bold text-teal-600 dark:text-teal-400 inline-flex items-center gap-0.5 shrink-0">
              <span>فروش‌ها</span>
              ${icon('arrowUpLeft', 'w-3 h-3')}
            </button>
          </div>

          <div class="flex-1 grid grid-cols-[1fr_78px] items-center gap-3">
            <div class="grid grid-cols-2 gap-1.5 min-w-0">
              ${PAYMENT_OPTIONS.map((opt) => {
                const pct = state.paymentShare[opt.key];
                const isActive = state.selectedPayMethod === opt.key;
                return `
                  <button type="button" data-action="select-pay-method" data-method="${opt.key}" class="text-right rounded-lg px-2 py-2 border transition-all leading-none ${isActive ? 'bg-slate-50 dark:bg-slate-800 border-teal-400/80 dark:border-teal-500/60' : 'border-slate-200/70 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'}">
                    <div class="flex items-center justify-between gap-1 text-[10px] leading-none">
                      <span class="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 truncate">
                        <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${opt.color}"></span>
                        <span>${opt.label}</span>
                      </span>
                      <span class="font-bold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">${toPersianDigits(pct)}٪</span>
                    </div>
                    <div class="w-full h-1 rounded-full bg-slate-200/80 dark:bg-slate-700 mt-2 overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-300" style="width: ${pct}%; background-color: ${opt.color}"></div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="relative w-[74px] h-[74px] mx-auto shrink-0 flex items-center justify-center">
              <div class="w-full h-full rounded-full transition-all duration-300" style="background: ${metrics.donutGradient}"></div>
              <div class="absolute inset-[13px] rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center">
                <span class="text-[8px] text-slate-400 leading-none">کل فروش</span>
                <span class="text-xs font-black text-slate-900 dark:text-white leading-tight mt-0.5 tabular-nums">${toPersianDigits(state.totalSalesCount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderWireframeBody(state, metrics, isCompactMobile) {
  switch (state.activeSection) {
    case 'sales':
      return renderSalesView(state, metrics, isCompactMobile);
    case 'inventory':
      return renderInventoryView(state, metrics, isCompactMobile);
    case 'customers':
      return renderCustomersView(state, metrics, isCompactMobile);
    case 'accounts':
      return renderAccountsView(state, isCompactMobile);
    case 'reports':
      return renderReportsView(state, metrics, isCompactMobile);
    case 'invoices':
      return renderInvoicesView(state, metrics, isCompactMobile);
    case 'documents':
      return renderDocumentsView(state, isCompactMobile);
    case 'settings':
      return renderSettingsView(state, isCompactMobile);
    case 'overview':
    default:
      return renderOverviewView(state, metrics, isCompactMobile);
  }
}
