// api/waitlist.js — Vercel serverless function
// Sends a confirmation email via Gmail SMTP when someone joins the waitlist.
// Credentials are read from Vercel Environment Variables — never hardcoded.

const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  // CORS headers — allow the frontend origin
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body || {};

  // Basic validation
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  // Check env vars are present
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error('Missing SMTP_USER or SMTP_PASS environment variables');
    return res.status(500).json({ error: 'Mail server not configured' });
  }

  // Create transporter inside handler so env vars are read at invocation time
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // STARTTLS
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: `"IndoSecure" <${process.env.SMTP_USER}>`,
      replyTo: '"Apoorv Rathore" <apoorvrathore13@gmail.com>',
      to: email,
      subject: 'You\'re on the IndoSecure waitlist 🛡️',
      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#0c0c0b;font-family:'DM Sans',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0c0c0b;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#111110;border:1px solid #1e1e1c;border-radius:12px;overflow:hidden;max-width:560px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="padding:36px 40px 28px;border-bottom:1px solid #1e1e1c;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding-right:10px;">
                    <svg width="22" height="22" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 1L2 4.5V9C2 12.75 5 16.2 9 17C13 16.2 16 12.75 16 9V4.5L9 1Z" stroke="#c0392b" stroke-width="1.2" stroke-linejoin="round"/>
                      <path d="M6 9L8 11L12 7" stroke="#c0392b" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </td>
                  <td style="font-size:15px;font-weight:600;letter-spacing:0.12em;color:#f5f5f4;">INDOSECURE</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#c0392b;font-weight:500;">Early Access Confirmed</p>
              <h1 style="margin:0 0 20px;font-size:26px;font-weight:400;color:#f5f5f4;line-height:1.3;">You're on the list.</h1>
              <p style="margin:0 0 24px;font-size:15px;color:#78716c;line-height:1.7;">
                Thanks for joining the IndoSecure waitlist. You'll be among the first to get access when private beta opens — no credit card, no fluff.
              </p>

              <!-- Feature callouts -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td style="padding:14px 16px;background:#161614;border:1px solid #1e1e1c;border-radius:8px;margin-bottom:8px;">
                    <p style="margin:0;font-size:13px;color:#a8a29e;line-height:1.6;">
                      <span style="color:#c0392b;margin-right:8px;">→</span>AI-powered pentest pipeline<br>
                      <span style="color:#c0392b;margin-right:8px;">→</span>Neural network threat analysis<br>
                      <span style="color:#c0392b;margin-right:8px;">→</span>Automated CVE intelligence<br>
                      <span style="color:#c0392b;margin-right:8px;">→</span>Professional PDF reports
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 28px;font-size:14px;color:#57534e;line-height:1.6;">
                We'll reach out to <span style="color:#f5f5f4;">${email}</span> before launch. Keep an eye on your inbox.
              </p>

              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#c0392b;border-radius:6px;">
                    <a href="https://indosecure.in" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:500;color:#fff;text-decoration:none;letter-spacing:0.04em;">Visit indosecure.in →</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 40px;border-top:1px solid #1e1e1c;">
              <p style="margin:0 0 6px;font-size:12px;color:#44403c;">
                © 2026 IndoSecure · Built in India 🇮🇳 · <a href="https://indosecure.in" style="color:#57534e;text-decoration:none;">indosecure.in</a>
              </p>
              <p style="margin:0;font-size:11px;color:#3a3835;">
                Author: Apoorv Rathore · <a href="mailto:apoorvrathore13@gmail.com" style="color:#57534e;text-decoration:none;">apoorvrathore13@gmail.com</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
      text: `You're on the IndoSecure waitlist!\n\nThanks for joining. You'll get early access before public launch — free beta, no credit card.\n\nVisit: https://indosecure.in\n\n© 2026 IndoSecure\nAuthor: Apoorv Rathore · apoorvrathore13@gmail.com`
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Mail error:', err);
    return res.status(500).json({
      error: 'Failed to send email',
      detail: err.message,
      code: err.code || 'UNKNOWN'
    });
  }
};
