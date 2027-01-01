import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT = 'arashsalehian17@gmail.com';

function isAllowedOrigin(origin) {
  if (!origin) return false;
  return (
    origin === 'https://arashsalehian.vercel.app' ||
    origin === 'https://arashsln17.github.io' ||
    /^https:\/\/arashsalehian(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) ||
    /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin)
  );
}

function setCorsHeaders(req, res) {
  const origin = req.headers?.origin || '';
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function stripHeaderBreaks(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return typeof req.body === 'object' ? req.body : {};
}

export default async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Method not allowed' });
  }

  const body = parseBody(req);

  if (body._honey) {
    return res.status(200).json({ ok: true });
  }

  const name = stripHeaderBreaks(body.name || '').slice(0, 120);
  const email = stripHeaderBreaks(body.email || '').slice(0, 160);
  const subject = stripHeaderBreaks(body.subject || 'پیام جدید از وبسایت شخصی').slice(0, 200);
  const message = String(body.message || '').trim().slice(0, 5000);

  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Name, email, and message are required.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      code: 'INVALID_EMAIL',
      error: 'Please enter a valid email address.',
    });
  }

  const recipientEmail = process.env.CONTACT_EMAIL || process.env.GMAIL_USER || DEFAULT_RECIPIENT;
  const resendApiKey = process.env.RESEND_API_KEY;
  const gmailUser = process.env.GMAIL_USER || recipientEmail;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

  if (!resendApiKey && !gmailAppPassword) {
    return res.status(503).json({
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Server email credentials (RESEND_API_KEY or GMAIL_APP_PASSWORD) are not configured yet.',
    });
  }

  const mailSubject = `پیام جدید پورتفولیو از ${name}: ${subject}`;
  const plainText = `نام فرستنده: ${name}\nایمیل پاسخ: ${email}\nموضوع: ${subject}\n\nپیام:\n${message}\n`;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
  const htmlBody = `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; color: #0f172a;">
      <h2 style="margin: 0 0 16px; font-size: 18px; color: #0284c7;">پیام جدید از فرم تماس پورتفولیو</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; background: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr>
          <td style="padding: 10px 14px; font-weight: bold; width: 120px; border-bottom: 1px solid #e2e8f0;">نام فرستنده:</td>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; font-weight: bold; border-bottom: 1px solid #e2e8f0;">ایمیل پاسخ:</td>
          <td style="padding: 10px 14px; border-bottom: 1px solid #e2e8f0;" dir="ltr">${safeEmail}</td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; font-weight: bold;">موضوع:</td>
          <td style="padding: 10px 14px;">${safeSubject}</td>
        </tr>
      </table>
      <div style="padding: 14px; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; line-height: 1.7;">
        ${safeMessage}
      </div>
    </div>
  `;

  try {
    if (resendApiKey) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipientEmail],
          reply_to: email,
          subject: mailSubject,
          text: plainText,
          html: htmlBody,
        }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text().catch(() => '');
        throw new Error(`Resend API error ${resendRes.status}: ${errText}`);
      }

      return res.status(200).json({ ok: true });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: recipientEmail,
      replyTo: email,
      subject: mailSubject,
      text: plainText,
      html: htmlBody,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact form send error:', err);
    return res.status(500).json({
      ok: false,
      code: 'SEND_FAILED',
      error: 'Failed to send email from server.',
    });
  }
}
