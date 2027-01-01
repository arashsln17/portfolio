import { getCurrentLang } from '../i18n/index.js';

const RECIPIENT_EMAIL = 'arashsalehian17@gmail.com';
const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`;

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
      const response = await fetch(FORMSUBMIT_AJAX_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          subject,
          message,
          _subject: `پیام جدید پورتفولیو از ${name}: ${subject}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const result = await response.json().catch(() => null);
      const isSuccess =
        response.ok && result && (result.success === true || result.success === 'true');

      if (isSuccess) {
        showStatus(
          isFa
            ? '✅ پیام شما با موفقیت به ایمیل آرش صالحیان ارسال شد! به زودی مستقیماً به ایمیل شما پاسخ داده خواهد شد.'
            : '✅ Your message was successfully sent to Arash! He will reply directly to your email address shortly.',
          'success'
        );
        form.reset();
        return;
      }

      const serverMsg = typeof result?.message === 'string' ? result.message : '';
      const needsActivation = /activat/i.test(serverMsg);
      const isLocalhost =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      if (needsActivation) {
        showStatus(
          isFa
            ? `⚠️ فرم نیاز به فعال‌سازی اولیه دارد: لینک تایید (Activate Form) به ${RECIPIENT_EMAIL} ارسال شد (پوشه Spam را هم چک کنید).`
            : `⚠️ First-time activation required: an "Activate Form" link was sent to ${RECIPIENT_EMAIL} (check Spam too).`,
          'error',
          mailtoHref
        );
      } else if (isLocalhost) {
        showStatus(
          isFa
            ? '⚠️ سرویس FormSubmit روی localhost ارسال مستقیم را نمی‌پذیرد؛ لطفاً روی نسخه آنلاین (arashsalehian.vercel.app) تست و فعال‌سازی کنید.'
            : '⚠️ FormSubmit does not allow direct AJAX submissions from localhost; please test and activate on the live site (arashsalehian.vercel.app).',
          'error',
          mailtoHref
        );
      } else {
        showStatus(
          isFa
            ? `⚠️ ارسال مستقیم انجام نشد${serverMsg ? `: ${serverMsg}` : '.'}`
            : `⚠️ Direct submission failed${serverMsg ? `: ${serverMsg}` : '.'}`,
          'error',
          mailtoHref
        );
      }
    } catch {
      showStatus(
        isFa
          ? '⚠️ ارتباط با سرویس ارسال ایمیل برقرار نشد (احتمالاً محدودیت شبکه یا AdBlocker). می‌توانید از گزینه زیر پیام را بفرستید یا ایمیل را کپی کنید.'
          : '⚠️ Could not reach the email delivery service (possibly a network restriction or AdBlocker). You can use the link below or copy the email address.',
        'error',
        mailtoHref
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  });
}
