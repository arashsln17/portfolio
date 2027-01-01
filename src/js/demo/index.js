import { currentTheme, toggleTheme } from '../core/theme.js';
import {
  ALL_SECTIONS,
  KPI_DESCRIPTIONS,
  MOBILE_DOCK_PRIMARY,
  MONTHLY_BARS_6M,
  MONTHLY_BARS_FULL,
  PAYMENT_OPTIONS,
  SIDEBAR_MAIN,
  createInitialState,
  formatCompactMillions,
  toPersianDigits,
} from './data.js';
import { datnoIconHtml, icon } from './icons.js';
import { computeMetrics, renderWireframeBody } from './views.js';

let state = createInitialState();

function renderShellMarkup() {
  return `
    <!-- Top Frame Controls: Wireframe badge + Reset -->
    <div class="flex items-center justify-between gap-2 px-1">
      <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-teal-200">
        ${icon('sparkles', 'w-3.5 h-3.5 text-teal-300 shrink-0')}
        <span>وایرفریم تعاملی داشبورد</span>
      </div>

      <button
        type="button"
        data-action="reset"
        title="بازنشانی پیش‌نمایش"
        aria-label="بازنشانی پیش‌نمایش"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
      >
        ${icon('rotateCcw', 'w-3.5 h-3.5')}
        <span>بازنشانی</span>
      </button>
    </div>

    <!-- ======================================================== -->
    <!-- DESKTOP WIREFRAME SHELL (Shown on sm+)                   -->
    <!-- ======================================================== -->
    <div class="hidden sm:flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-3xl shadow-2xl border border-white/25 dark:border-slate-700 overflow-hidden select-none">
      <!-- Interactive Right Sidebar -->
      <aside class="w-[160px] md:w-[185px] lg:w-[205px] shrink-0 bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 flex flex-col">
        <div class="h-12 sm:h-14 px-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
          <div class="flex items-center gap-2 min-w-0">
            ${datnoIconHtml('w-7 h-7')}
            <div class="min-w-0">
              <p class="text-xs font-black text-slate-900 dark:text-white leading-none">داتنو</p>
              <p class="text-[10px] text-slate-400 truncate mt-1 leading-none">فروشگاه نمونه</p>
            </div>
          </div>
          ${icon('panelRightClose', 'w-4 h-4 text-slate-400 shrink-0')}
        </div>

        <nav id="wfDesktopSidebarNav" class="flex-1 p-2 space-y-1"></nav>

        <div id="wfDesktopSidebarSettings" class="p-2 border-t border-slate-200/80 dark:border-slate-800"></div>
      </aside>

      <!-- Main Wireframe Workspace -->
      <div class="flex-1 min-w-0 flex flex-col bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] dark:bg-[radial-gradient(#1e293b_0.8px,transparent_0.8px)] [background-size:14px_14px]">
        <!-- Sticky AppHeader -->
        <div class="h-12 sm:h-14 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 px-4 flex items-center justify-between gap-3">
          <span id="wfDesktopHeaderTitle" class="text-sm font-black text-slate-900 dark:text-slate-100 shrink-0">داشبورد</span>

          <div class="flex-1 max-w-[260px] flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 text-xs">
            ${icon('search', 'w-3.5 h-3.5 text-slate-400 shrink-0')}
            <input
              id="wfSearchInput"
              type="text"
              data-bare-input
              placeholder="جست‌وجوی سریع (فروش، انبار...)"
              aria-label="جست‌وجوی آزمایشی در وایرفریم"
              class="w-full bg-transparent outline-none text-[11px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
            />
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <div class="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 text-[10.5px] text-slate-600 dark:text-slate-300">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              ${icon('clock', 'w-3 h-3 text-slate-400')}
              <span class="font-semibold">۱۶:۴۳</span>
              <span class="text-slate-300 dark:text-slate-600">|</span>
              ${icon('calendar', 'w-3 h-3 text-slate-400')}
              <span>۱۴۰۵/۹/۱۷</span>
            </div>
            <button type="button" data-action="toggle-theme" title="تغییر حالت شب و روز" aria-label="تغییر حالت شب و روز" class="p-1 text-slate-400 hover:text-teal-500 transition-colors hidden md:block">
              ${icon('moon', 'w-4 h-4')}
            </button>
            <button type="button" data-action="set-note" data-note="پشتیبانی آنلاین داتنو آماده پاسخگویی به سوالات حسابداری شماست." aria-label="پشتیبانی" class="p-1 text-slate-400 hover:text-teal-500 transition-colors">
              ${icon('headset', 'w-4 h-4')}
            </button>
            <button type="button" data-action="show-alerts" aria-label="اعلان‌ها" class="p-1 text-slate-400 hover:text-teal-500 transition-colors">
              ${icon('bell', 'w-4 h-4')}
            </button>
            <div class="flex items-center gap-1.5 ps-1.5 pe-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
              <span class="w-5 h-5 rounded-full bg-[#0B2F5E] text-white text-[10px] font-bold flex items-center justify-center">ک</span>
              <span class="text-[11px] font-bold text-slate-700 dark:text-slate-200">کاربر نمونه</span>
              ${icon('chevronDown', 'w-3 h-3 text-slate-400')}
            </div>
          </div>
        </div>

        <!-- Uniformly balanced body height across all 9 tabs -->
        <div class="flex-1 p-4 lg:p-5 flex flex-col justify-between gap-3 min-h-[410px] lg:min-h-[430px]">
          <div id="wfDesktopBody"></div>

          <div class="rounded-xl border border-dashed border-teal-400/60 dark:border-teal-500/35 bg-white/90 dark:bg-slate-900/90 px-3 py-2 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <span class="w-2 h-2 rounded-full bg-teal-500 shrink-0"></span>
            <span id="wfDesktopNote" class="truncate"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================================================== -->
    <!-- MOBILE WIREFRAME SHELL (Shown only < sm)                 -->
    <!-- ======================================================== -->
    <div class="sm:hidden relative max-w-[380px] mx-auto bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 rounded-[28px] shadow-2xl border-2 border-white/30 dark:border-slate-700 overflow-hidden select-none">
      <!-- Mobile AppHeader -->
      <div class="h-12 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 px-3 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          ${datnoIconHtml('w-6 h-6')}
          <span id="wfMobileHeaderTitle" class="text-xs font-black text-slate-900 dark:text-white truncate">داشبورد</span>
        </div>

        <div class="flex items-center gap-2 shrink-0 text-slate-500 dark:text-slate-400">
          <button type="button" data-action="navigate" data-section="sales" data-label="فروش" aria-label="جست‌وجو" class="p-1">
            ${icon('search', 'w-3.5 h-3.5')}
          </button>
          <button type="button" data-action="set-note" data-note="پشتیبانی آنلاین داتنو آماده پاسخگویی به سوالات حسابداری شماست." aria-label="پشتیبانی" class="p-1">
            ${icon('headset', 'w-3.5 h-3.5')}
          </button>
          <button type="button" data-action="show-alerts" aria-label="اعلان‌ها" class="p-1">
            ${icon('bell', 'w-3.5 h-3.5')}
          </button>
          <div class="flex items-center gap-0.5">
            <span class="w-6 h-6 rounded-full bg-[#0B2F5E] text-white text-[9px] font-bold flex items-center justify-center">ک</span>
            ${icon('chevronDown', 'w-2.5 h-2.5 text-slate-400')}
          </div>
        </div>
      </div>

      <!-- Mobile Wireframe Content -->
      <div class="p-3 space-y-2.5 bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] dark:bg-[radial-gradient(#1e293b_0.8px,transparent_0.8px)] [background-size:12px_12px] relative">
        <div id="wfMobileBody" class="min-h-[300px] flex flex-col justify-between"></div>

        <div class="rounded-xl border border-dashed border-teal-400/60 dark:border-teal-500/35 bg-white/95 dark:bg-slate-900/95 px-2.5 py-2 flex items-center gap-1.5 text-[9.5px] text-slate-600 dark:text-slate-300">
          <span class="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0"></span>
          <span id="wfMobileNote" class="line-clamp-1"></span>
        </div>

        <!-- Bottom Sheet: All 9 Modules -->
        <div id="wfMobileMoreSheet" class="hidden absolute inset-x-2 bottom-[66px] z-30 rounded-2xl bg-white/[0.98] dark:bg-slate-900/[0.98] backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl p-3 space-y-2.5"></div>

        <!-- Floating MobileBottomNav -->
        <div class="pt-0.5">
          <div id="wfMobileBottomNav" class="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700/80 shadow-md px-1 py-1.5 flex items-center justify-around gap-0.5"></div>
        </div>
      </div>
    </div>
  `;
}

function renderSidebarNavs() {
  const navContainer = document.getElementById('wfDesktopSidebarNav');
  const settingsContainer = document.getElementById('wfDesktopSidebarSettings');

  if (navContainer) {
    navContainer.innerHTML = SIDEBAR_MAIN.map((item) => {
      const isActive = state.activeSection === item.id;
      return `
        <button
          type="button"
          data-action="navigate"
          data-section="${item.id}"
          data-label="${item.label}"
          class="w-full relative flex items-center gap-2 h-8 px-2.5 rounded-lg text-xs text-right transition-colors ${
            isActive
              ? 'bg-teal-500/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
          }"
        >
          ${isActive ? '<span class="absolute inset-y-1.5 start-0 w-[2.5px] rounded-full bg-teal-600 dark:bg-teal-400"></span>' : ''}
          ${icon(item.icon, `w-4 h-4 shrink-0 ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`)}
          <span class="truncate">${item.label}</span>
        </button>
      `;
    }).join('');
  }

  if (settingsContainer) {
    const isSettingsActive = state.activeSection === 'settings';
    settingsContainer.innerHTML = `
      <button
        type="button"
        data-action="navigate"
        data-section="settings"
        data-label="تنظیمات"
        class="w-full relative flex items-center gap-2 h-8 px-2.5 rounded-lg text-xs transition-colors ${
          isSettingsActive
            ? 'bg-teal-500/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300 font-bold'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium'
        }"
      >
        ${isSettingsActive ? '<span class="absolute inset-y-1.5 start-0 w-[2.5px] rounded-full bg-teal-600 dark:bg-teal-400"></span>' : ''}
        ${icon('settings', `w-4 h-4 shrink-0 ${isSettingsActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`)}
        <span>تنظیمات</span>
      </button>
    `;
  }
}

function renderMobileChrome() {
  const sheet = document.getElementById('wfMobileMoreSheet');
  if (sheet) {
    if (state.mobileMoreOpen) {
      sheet.classList.remove('hidden');
      sheet.innerHTML = `
        <div class="w-8 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto"></div>
        <div class="flex items-start justify-between gap-2 px-1">
          <div>
            <p class="text-[11px] font-black text-slate-900 dark:text-white">همه بخش‌های سامانه</p>
            <p class="text-[8.5px] text-slate-400">دسترسی سریع به تمام ابزارهای داتنو</p>
          </div>
          <button type="button" data-action="close-mobile-more" aria-label="بستن منو" class="p-0.5 text-slate-400 hover:text-slate-600">
            ${icon('x', 'w-4 h-4')}
          </button>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          ${ALL_SECTIONS.map((item) => {
            const isActive = state.activeSection === item.id;
            return `
              <button type="button" data-action="navigate" data-section="${item.id}" data-label="${item.label}" class="p-2 rounded-xl border flex items-center gap-2 text-right transition-colors ${
                isActive
                  ? 'bg-teal-500/10 border-teal-500/50 text-teal-700 dark:text-teal-300 font-bold'
                  : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-200'
              }">
                <span class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-[#2E9C9A] text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
                }">
                  ${icon(item.icon, 'w-3.5 h-3.5')}
                </span>
                <div class="min-w-0">
                  <span class="text-[9.5px] block truncate">${item.label}</span>
                  ${isActive ? '<span class="text-[7.5px] text-teal-600 dark:text-teal-400 block">صفحه فعلی</span>' : ''}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      `;
    } else {
      sheet.classList.add('hidden');
      sheet.innerHTML = '';
    }
  }

  const bottomNav = document.getElementById('wfMobileBottomNav');
  if (bottomNav) {
    const moreActive =
      state.mobileMoreOpen || !MOBILE_DOCK_PRIMARY.some((d) => d.id === state.activeSection);

    bottomNav.innerHTML = `
      ${MOBILE_DOCK_PRIMARY.map((item) => {
        const isActive = state.activeSection === item.id && !state.mobileMoreOpen;
        return `
          <button type="button" data-action="navigate" data-section="${item.id}" data-label="${item.label}" class="flex-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
            isActive
              ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 font-bold'
              : 'text-slate-500 dark:text-slate-400 font-medium'
          }">
            ${isActive ? '<span class="w-4 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400"></span>' : ''}
            ${icon(item.icon, 'w-4 h-4')}
            <span class="text-[9px] leading-none">${item.label}</span>
          </button>
        `;
      }).join('')}

      <button type="button" data-action="toggle-mobile-more" class="flex-1 py-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
        moreActive
          ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 font-bold'
          : 'text-slate-500 dark:text-slate-400 font-medium'
      }">
        ${moreActive ? '<span class="w-4 h-0.5 rounded-full bg-teal-600 dark:bg-teal-400"></span>' : ''}
        ${icon('menu', 'w-4 h-4')}
        <span class="text-[9px] leading-none">بیشتر</span>
      </button>
    `;
  }
}

function updateUI() {
  const metrics = computeMetrics(state);
  const meta = ALL_SECTIONS.find((s) => s.id === state.activeSection) || ALL_SECTIONS[0];

  const desktopTitle = document.getElementById('wfDesktopHeaderTitle');
  const mobileTitle = document.getElementById('wfMobileHeaderTitle');
  if (desktopTitle) desktopTitle.textContent = meta.label;
  if (mobileTitle) mobileTitle.textContent = meta.label;

  renderSidebarNavs();
  renderMobileChrome();

  const desktopBody = document.getElementById('wfDesktopBody');
  const mobileBody = document.getElementById('wfMobileBody');
  if (desktopBody) desktopBody.innerHTML = renderWireframeBody(state, metrics, false);
  if (mobileBody) mobileBody.innerHTML = renderWireframeBody(state, metrics, true);

  const desktopNote = document.getElementById('wfDesktopNote');
  const mobileNote = document.getElementById('wfMobileNote');
  if (desktopNote) desktopNote.textContent = state.lastActionNote;
  if (mobileNote) mobileNote.textContent = state.lastActionNote;
}

function navigateSection(section, label) {
  state.activeSection = section;
  state.mobileMoreOpen = false;
  if (label) {
    state.lastActionNote = `صفحه «${label}» باز شد — دکمه‌ها و کنترل‌های این صفحه را امتحان کنید.`;
  }
  updateUI();
}

function simulateSale(amount = 2_500_000, method = state.selectedPayMethod) {
  state.todaySales += amount;
  state.todayCount += 1;
  state.totalSalesCount += 1;

  if (method === 'CASH' || method === 'CARD') {
    state.accountBalance += amount;
  } else if (method === 'CREDIT') {
    state.customers = state.customers.map((c, idx) =>
      idx === 0 ? { ...c, balance: c.balance + amount } : c
    );
  }

  const methodLabel = PAYMENT_OPTIONS.find((p) => p.key === method)?.label || 'نقدی';

  state.salesRows = [
    {
      id: `SAL-1405-00${18 + state.todayCount}`,
      customer: 'مشتری جدید',
      items: 1,
      method: methodLabel,
      amount: formatCompactMillions(amount),
      returned: false,
    },
    ...state.salesRows.slice(0, 2),
  ];

  const next = { ...state.paymentShare };
  next[method] = Math.min(76, next[method] + 4);
  const total = next.CASH + next.CARD + next.CHEQUE + next.CREDIT;
  const cashPct = Math.round((next.CASH / total) * 100);
  const cardPct = Math.round((next.CARD / total) * 100);
  const chequePct = Math.round((next.CHEQUE / total) * 100);
  state.paymentShare = {
    CASH: cashPct,
    CARD: cardPct,
    CHEQUE: chequePct,
    CREDIT: Math.max(1, 100 - cashPct - cardPct - chequePct),
  };

  state.lastActionNote =
    method === 'CREDIT'
      ? `فروش نسیه (+${formatCompactMillions(amount)}) ثبت شد و به بدهی مشتری اضافه گردید.`
      : `فروش ${methodLabel} (+${formatCompactMillions(amount)}) ثبت و موجودی حساب‌ها به‌روزرسانی شد.`;

  updateUI();
}

function adjustProductStock(id, delta, isDamage = false) {
  state.products = state.products.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      stock: Math.max(0, item.stock + delta),
      damaged: isDamage ? item.damaged + 1 : item.damaged,
    };
  });
  state.lastActionNote = isDamage
    ? 'خرابی/ضایعات ثبت شد؛ موجودی کالا کم و زیان آن به بخش حسابداری و گزارشات منتقل شد.'
    : 'موجودی انبار و وضعیت هشدار کسری کالا به‌روزرسانی شد.';
  updateUI();
}

function settleCustomer(id) {
  const target = state.customers.find((c) => c.id === id);
  if (!target || target.balance <= 0) return;
  state.accountBalance += target.balance;
  state.customers = state.customers.map((c) => (c.id === id ? { ...c, balance: 0 } : c));
  state.lastActionNote = `طلب از «${target.name}» دریافت شد و وضعیت حساب به «تسویه» تغییر یافت.`;
  updateUI();
}

function toggleInvoicePaid(id) {
  state.invoices = state.invoices.map((inv) => {
    if (inv.id !== id) return inv;
    const nextStatus = inv.status === 'PAID' ? 'PENDING' : 'PAID';
    state.lastActionNote =
      nextStatus === 'PAID'
        ? `فاکتور ${inv.id} به وضعیت «پرداخت شده» تغییر یافت.`
        : `فاکتور ${inv.id} به وضعیت «در انتظار پرداخت» بازگشت.`;
    return { ...inv, status: nextStatus };
  });
  updateUI();
}

function toggleChequeStatus() {
  state.chequeCleared = !state.chequeCleared;
  state.accountBalance += state.chequeCleared ? 15_000_000 : -15_000_000;
  state.lastActionNote = state.chequeCleared
    ? 'چک صیادی پاس شد و ۱۵ م تومان به نقدینگی بانک اضافه گردید.'
    : 'چک به وضعیت «در جریان» بازگشت.';
  updateUI();
}

function handleReset() {
  state = createInitialState();
  state.lastActionNote = 'پیش‌نمایش به حالت اولیه بازنشانی شد.';
  const searchInput = document.getElementById('wfSearchInput');
  if (searchInput) searchInput.value = '';
  updateUI();
}

function handleActionClick(btn) {
  const action = btn.dataset.action;
  if (!action) return;

  switch (action) {
    case 'reset':
      handleReset();
      break;
    case 'navigate':
      navigateSection(btn.dataset.section || 'overview', btn.dataset.label);
      break;
    case 'simulate-sale':
      simulateSale(2_500_000, state.selectedPayMethod);
      break;
    case 'select-kpi': {
      const kpiId = btn.dataset.id || 'today';
      state.selectedKpiId = kpiId;
      state.lastActionNote = KPI_DESCRIPTIONS[kpiId] || state.lastActionNote;
      updateUI();
      break;
    }
    case 'chart-range':
      state.chartRange = btn.dataset.range === 'year' ? 'year' : '6m';
      updateUI();
      break;
    case 'mobile-chart-view':
      state.mobileChartView = btn.dataset.view === 'payment' ? 'payment' : 'trend';
      updateUI();
      break;
    case 'select-bar': {
      const idx = Number(btn.dataset.idx ?? 0);
      const bars = state.chartRange === '6m' ? MONTHLY_BARS_6M : MONTHLY_BARS_FULL;
      state.activeBarIdx = idx;
      if (bars[idx]) {
        state.lastActionNote = `تحلیل ماه ${bars[idx].label}: مقایسه فروش کل با سود خالص پس از کسر هزینه‌ها.`;
      }
      updateUI();
      break;
    }
    case 'select-pay-method': {
      const method = btn.dataset.method || 'CASH';
      state.selectedPayMethod = method;
      const opt = PAYMENT_OPTIONS.find((p) => p.key === method);
      if (opt) {
        state.lastActionNote = `روش پیش‌فرض ثبت فروش روی «${opt.label}» قرار گرفت — دکمه «ثبت فروش جدید» را بزنید.`;
      }
      updateUI();
      break;
    }
    case 'sales-tab':
      state.salesSubTab = btn.dataset.tab === 'returns' ? 'returns' : 'sales';
      updateUI();
      break;
    case 'toggle-sale-return': {
      const saleId = btn.dataset.id;
      state.salesRows = state.salesRows.map((s) =>
        s.id === saleId ? { ...s, returned: !s.returned } : s
      );
      state.lastActionNote = 'مرجوعی کالا ثبت و موجودی انبار و حساب مشتری به‌روزرسانی شد.';
      updateUI();
      break;
    }
    case 'toggle-low-stock':
      state.onlyLowStock = !state.onlyLowStock;
      updateUI();
      break;
    case 'adjust-stock':
      adjustProductStock(
        btn.dataset.id,
        Number(btn.dataset.delta ?? 0),
        btn.dataset.damage === 'true'
      );
      break;
    case 'add-sample-debt':
      state.customers = state.customers.map((c, idx) =>
        idx === 0 ? { ...c, balance: c.balance + 2_500_000 } : c
      );
      state.lastActionNote = 'فروش نسیه آزمایشی به مانده بدهی «مشتری فرضی ۱» اضافه شد.';
      updateUI();
      break;
    case 'settle-customer':
      settleCustomer(btn.dataset.id);
      break;
    case 'accounts-tab':
      state.accountsTab = btn.dataset.tab || 'accounts';
      updateUI();
      break;
    case 'deposit-sample':
      state.accountBalance += 5_000_000;
      state.lastActionNote = 'تراکنش واریز آزمایشی (+۵ م) به حساب پیش‌فرض ثبت شد.';
      updateUI();
      break;
    case 'toggle-cheque':
      toggleChequeStatus();
      break;
    case 'report-tab':
      state.reportTab = btn.dataset.tab || 'daily';
      state.lastActionNote = `گزارش ${btn.dataset.label || ''}: محاسبه فروش، COGS، خرابی انبار و سود خالص.`;
      updateUI();
      break;
    case 'invoice-filter':
      state.invoiceFilter = btn.dataset.filter || 'ALL';
      updateUI();
      break;
    case 'toggle-invoice-paid':
      toggleInvoicePaid(btn.dataset.id);
      break;
    case 'upload-doc': {
      const nextId = `d${state.docs.length + 1}`;
      state.docs = [
        {
          id: nextId,
          name: `رسید واریز #${toPersianDigits(state.docs.length + 1)}`,
          folder: 'رسیدها',
          type: 'receipts',
          ext: 'PDF',
          size: '۲۴۰ کیلوبایت',
        },
        ...state.docs.slice(0, 2),
      ];
      state.lastActionNote = 'یک سند جدید به‌صورت آزمایشی در بایگانی امن ذخیره و برچسب‌گذاری شد ✓';
      updateUI();
      break;
    }
    case 'doc-folder':
      state.docFolder = btn.dataset.folder || 'all';
      updateUI();
      break;
    case 'settings-tab':
      state.settingsTab = btn.dataset.tab || 'profile';
      updateUI();
      break;
    case 'save-profile':
      state.profileSaved = true;
      state.lastActionNote = 'تغییرات پروفایل کاربری با موفقیت ذخیره شد ✓';
      updateUI();
      break;
    case 'send-otp':
      state.mobileOtpSent = true;
      state.lastActionNote = 'کد تایید دوگانه OTP برای شماره قدیم و جدید به‌صورت آزمایشی ارسال شد ✓';
      updateUI();
      break;
    case 'toggle-tax':
      state.taxEnabled = !state.taxEnabled;
      state.lastActionNote = state.taxEnabled
        ? 'مالیات خودکار در فاکتورها فعال شد.'
        : 'مالیات خودکار غیرفعال شد.';
      updateUI();
      break;
    case 'download-backup':
      state.backupReady = true;
      state.lastActionNote = 'فایل بکاپ JSON نمونه با موفقیت آماده دانلود شد.';
      updateUI();
      break;
    case 'toggle-theme':
      toggleTheme();
      state.lastActionNote =
        currentTheme === 'dark'
          ? 'پوسته ظاهری به حالت شب (Dark Mode) تغییر یافت.'
          : 'پوسته ظاهری به حالت روشن (Light Mode) تغییر یافت.';
      updateUI();
      break;
    case 'set-theme': {
      const target = btn.dataset.theme;
      if (target && currentTheme !== target) {
        toggleTheme();
      }
      state.lastActionNote =
        target === 'dark'
          ? 'پوسته ظاهری روی حالت شب (Dark) تنظیم شد.'
          : 'پوسته ظاهری روی حالت روشن (Day) تنظیم شد.';
      updateUI();
      break;
    }
    case 'show-alerts': {
      const metrics = computeMetrics(state);
      state.lastActionNote = `اعلان‌های زنده: ${toPersianDigits(metrics.lowStockCount)} هشدار کمبود موجودی انبار و ${toPersianDigits(metrics.pendingInvoicesCount)} فاکتور در انتظار.`;
      updateUI();
      break;
    }
    case 'set-note':
      if (btn.dataset.note) {
        state.lastActionNote = btn.dataset.note;
        updateUI();
      }
      break;
    case 'toggle-mobile-more':
      state.mobileMoreOpen = !state.mobileMoreOpen;
      renderMobileChrome();
      break;
    case 'close-mobile-more':
      state.mobileMoreOpen = false;
      renderMobileChrome();
      break;
    default:
      break;
  }
}

function handleSearchInput(value) {
  state.searchQuery = value;
  const v = value.trim();
  if (!v) return;

  if (v.includes('انبار') || v.includes('کالا')) {
    state.activeSection = 'inventory';
  } else if (v.includes('فروش')) {
    state.activeSection = 'sales';
  } else if (v.includes('فاکتور')) {
    state.activeSection = 'invoices';
  } else if (v.includes('مشتری')) {
    state.activeSection = 'customers';
  } else if (v.includes('چک') || v.includes('حساب')) {
    state.activeSection = 'accounts';
  } else if (v.includes('گزارش')) {
    state.activeSection = 'reports';
  } else if (v.includes('سند') || v.includes('اسناد')) {
    state.activeSection = 'documents';
  } else if (v.includes('تنظیم')) {
    state.activeSection = 'settings';
  } else {
    return;
  }
  updateUI();
}

export function initDatnoWireframe() {
  const root = document.getElementById('datnoWireframeRoot');
  if (!root) return;

  root.innerHTML = renderShellMarkup();
  updateUI();

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (btn && root.contains(btn)) {
      handleActionClick(btn);
    }
  });

  const searchInput = document.getElementById('wfSearchInput');
  searchInput?.addEventListener('input', (e) => {
    handleSearchInput(e.target.value);
  });
}

export function initGlobalSearchShortcut() {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const searchInput = document.getElementById('wfSearchInput');
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });
}
