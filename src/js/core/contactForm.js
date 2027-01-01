import { getCurrentLang } from '../i18n/index.js';

const RECIPIENT_EMAIL = 'arashsalehian17@gmail.com';
const LIVE_CONTACT_API_URL = 'https://arashsalehian.vercel.app/api/contact';

function getContactEndpoint() {
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
    return '/api/contact';
  }
  return LIVE_CONTACT_API_URL;
}

let statusTimeoutId = null;

export function showStatus(message, type, mailtoHref = null) {
  const statusDiv = document.getElementById('formStatus');
  if (!statusDiv) return;

  statusDiv.className = `p-3.5 rounded-xl text-xs font-medium block animate-fade-in ${
    type === 'success'
      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/35'
      : 'bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-500/35'
  }`;

  statusDiv.textContent = '';

  const textEl = document.createElement('p');
  textEl.className = 'leading-relaxed';
  textEl.textContent = message;
  statusDiv.appendChild(textEl);

  if (mailtoHref) {
    const isFa = getCurrentLang() === 'fa';
    const linkEl = document.createElement('a');
    linkEl.href = mailtoHref;
    linkEl.className = 'inline-flex items-center gap-1.5 mt-2 underline font-bold hover:opacity-80';
    linkEl.textContent = isFa
      ? 'ارسال جایگزین از طریق برنامه ایمیل (mailto)'
      : 'Send via your email app instead (mailto)';
    statusDiv.appendChild(linkEl);
  }

  statusDiv.classList.remove('hidden');

  if (statusTimeoutId) clearTimeout(statusTimeoutId);
  statusTimeoutId = setTimeout(() => {
    statusDiv.classList.add('hidden');
  }, mailtoHref ? 15000 : 8000);
}

export function buildMailtoHref(name, email, subject, message) {
  const mailSubject = encodeURIComponent(`پیام از طرف ${name}: ${subject}`);
  const mailBody = encodeURIComponent(
    `نام فرستنده: ${name}\nایمیل پاسخ: ${email}\n\nپیام:\n${message}\n\n---\nارسال شده از طریق وبسایت شخصی آرش صالحیان`
  );
  return `mailto:${RECIPIENT_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
}

export function triggerMailtoFallback(name, email, subject, message) {
  const isFa = getCurrentLang() === 'fa';
  const mailtoHref = buildMailtoHref(name, email, subject, message);

  showStatus(
    isFa
      ? '⚡ در حال باز کردن برنامه ایمیل شما جهت ارسال مستقیم...'
      : '⚡ Opening your email client to send directly...',
    'success',
    mailtoHref
  );

  window.location.href = mailtoHref;
}

export function setupContactForm() {
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');

  if (!form || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('senderName')?.value.trim();
    const email = document.getElementById('senderEmail')?.value.trim();
    const subjectRaw = document.getElementById('senderSubject')?.value.trim();
    const message = document.getElementById('senderMessage')?.value.trim();
    const honey = form.querySelector('input[name="_honey"]')?.value || '';

    const isFa = getCurrentLang() === 'fa';
    const defaultSubject = isFa ? 'پیام جدید از وبسایت شخصی' : 'New message from portfolio';
    const subject = subjectRaw || defaultSubject;

    if (!name || !email || !message) {
      showStatus(
        isFa
          ? 'لطفاً تمامی فیلدهای الزامی (*) را تکمیل کنید.'
          : 'Please fill in all required fields (*).',
        'error'
      );
      return;
    }

    const originalBtnHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <i class="fa-solid fa-spinner fa-spin"></i>
      <span>${isFa ? 'در حال ارسال پیام...' : 'Sending message...'}</span>
    `;

    const mailtoHref = buildMailtoHref(name, email, subject, message);

    try {
      const response = await fetch(getContactEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          _honey: honey,
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result?.ok) {
        showStatus(
          isFa
            ? '✅ پیام شما با موفقیت به ایمیل آرش صالحیان ارسال شد! به زودی مستقیماً به ایمیل شما پاسخ داده خواهد شد.'
            : '✅ Your message was successfully sent to Arash! He will reply directly to your email address shortly.',
          'success'
        );
        form.reset();
        return;
      }

      if (result?.code === 'NOT_CONFIGURED') {
        showStatus(
          isFa
            ? '⚠️ سرویس ارسال ایمیل روی سرور Vercel هنوز تنظیم نشده است (متغیر RESEND_API_KEY یا GMAIL_APP_PASSWORD باید در پنل Vercel ثبت شود).'
            : '⚠️ Email server credentials (RESEND_API_KEY or GMAIL_APP_PASSWORD) are not configured on Vercel yet.',
          'error',
          mailtoHref
        );
      } else if (result?.code === 'INVALID_EMAIL' || result?.code === 'VALIDATION_ERROR') {
        showStatus(
          isFa
            ? '⚠️ لطفاً نام، آدرس ایمیل معتبر و متن پیام را به‌درستی وارد کنید.'
            : '⚠️ Please enter a valid name, email address, and message.',
          'error'
        );
      } else {
        showStatus(
          isFa
            ? '⚠️ در حال حاضر ارسال خودکار انجام نشد. می‌توانید از گزینه زیر ایمیل را ارسال کنید یا آدرس ایمیل را کپی کنید.'
            : '⚠️ Automatic delivery failed right now. You can send via your email app below or copy the email address.',
          'error',
          mailtoHref
        );
      }
    } catch {
      showStatus(
        isFa
          ? '⚠️ ارتباط با سرور ارسال ایمیل برقرار نشد. می‌توانید از گزینه زیر پیام را بفرستید یا ایمیل را کپی کنید.'
          : '⚠️ Could not reach the email server. You can use the link below or copy the email address.',
        'error',
        mailtoHref
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  });
}
