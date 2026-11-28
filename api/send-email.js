import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { to, subject, type, otp, resetLink, username, fullName, contactNumber } = req.body || {};

    if (!to) {
      return res.status(400).json({ success: false, error: 'Recipient email is required.' });
    }

    const smtpUser = process.env.SMTP_USER || process.env.VITE_SMTP_USER || 'simplybuysell789@gmail.com';
    const smtpPass = (process.env.SMTP_PASS || process.env.VITE_SMTP_PASS || 'uxph ahzr bfdn tcwe').replace(/\s+/g, '');

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    let mailSubject = subject || 'SimplyBuySell Notification';
    let mailHtml = '';

    if (type === 'registration_otp') {
      mailSubject = `SimplyBuySell - Your Registration Verification OTP: ${otp}`;
      mailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="background: #0a2540; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
            <p style="color: #94a3b8; margin: 4px 0 0; font-size: 12px; letter-spacing: 2px;">BUY | SELL | INVEST</p>
          </div>
          <div style="padding: 32px 24px; text-align: center;">
            <div style="width: 64px; height: 64px; background: #ecfdf5; border-radius: 50%; margin: 0 auto 16px; display: flex; align-items: center; justify-content: center; line-height: 64px; font-size: 32px;">
              ✉️
            </div>
            <h2 style="color: #0f172a; margin: 0 0 8px; font-size: 22px; font-weight: 800;">Please Verify Your Mail ID</h2>
            <p style="color: #475569; font-size: 14px; margin: 0 0 24px; line-height: 1.5;">
              Welcome ${fullName ? `<strong>${fullName}</strong>` : ''} to SimplyBuySell. Use the 6-digit OTP below to complete your account registration.
            </p>
            <div style="background: #f8fafc; border: 2px dashed #0284c7; border-radius: 12px; padding: 18px; margin: 0 auto 24px; max-width: 280px;">
              <span style="font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #0a2540; font-family: monospace;">${otp}</span>
            </div>
            <p style="color: #64748b; font-size: 12px; margin: 0 0 20px;">
              This OTP is valid for 10 minutes. Please do not share this OTP with anyone.
            </p>
            <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8;">
              SimplyBuySell Real Estate Network • Amaravati, One India Hub
            </div>
          </div>
        </div>
      `;
    } else if (type === 'forgot_password') {
      mailSubject = 'SimplyBuySell - Reset Your Account Password';
      mailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="background: #0a2540; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
            <p style="color: #94a3b8; margin: 4px 0 0; font-size: 12px; letter-spacing: 2px;">BUY | SELL | INVEST</p>
          </div>
          <div style="padding: 32px 24px; text-align: center;">
            <div style="width: 64px; height: 64px; background: #eff6ff; border-radius: 50%; margin: 0 auto 16px; line-height: 64px; font-size: 32px;">
              🔐
            </div>
            <h2 style="color: #0f172a; margin: 0 0 8px; font-size: 22px; font-weight: 800;">Password Reset Request</h2>
            <p style="color: #475569; font-size: 14px; margin: 0 0 24px; line-height: 1.5;">
              We received a request to retrieve or reset your SimplyBuySell password.
            </p>
            ${resetLink ? `
              <div style="margin: 0 auto 24px;">
                <a href="${resetLink}" style="background: #10b981; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px; display: inline-block;">
                  Reset My Password
                </a>
              </div>
              <p style="color: #64748b; font-size: 12px; margin: 0 0 20px;">
                Or copy and paste this link in your browser:<br/>
                <a href="${resetLink}" style="color: #0284c7; word-break: break-all;">${resetLink}</a>
              </p>
            ` : ''}
            ${otp ? `
              <div style="background: #f8fafc; border: 2px dashed #059669; border-radius: 12px; padding: 14px; margin: 0 auto 20px; max-width: 260px;">
                <div style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; margin-bottom: 4px;">Temporary Verification Code</div>
                <span style="font-size: 28px; font-weight: 900; letter-spacing: 6px; color: #0a2540; font-family: monospace;">${otp}</span>
              </div>
            ` : ''}
            <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8;">
              If you did not request this, please ignore this email. Your account remains secure.
            </div>
          </div>
        </div>
      `;
    } else if (type === 'forgot_username') {
      mailSubject = 'SimplyBuySell - Your Account User ID';
      mailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="background: #0a2540; padding: 24px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 900; letter-spacing: -0.5px;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
            <p style="color: #94a3b8; margin: 4px 0 0; font-size: 12px; letter-spacing: 2px;">BUY | SELL | INVEST</p>
          </div>
          <div style="padding: 32px 24px; text-align: center;">
            <div style="width: 64px; height: 64px; background: #eff6ff; border-radius: 50%; margin: 0 auto 16px; line-height: 64px; font-size: 32px;">
              👤
            </div>
            <h2 style="color: #0f172a; margin: 0 0 8px; font-size: 22px; font-weight: 800;">Your Account User ID</h2>
            <p style="color: #475569; font-size: 14px; margin: 0 0 24px; line-height: 1.5;">
              Here are your account details for SimplyBuySell:
            </p>
            <div style="background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 0 auto 24px; max-width: 320px; text-align: left;">
              <div style="margin-bottom: 8px;"><strong style="color: #64748b; font-size: 12px;">Registered User ID:</strong> <span style="color: #0a2540; font-weight: 900; font-size: 16px;">${username || 'N/A'}</span></div>
              ${contactNumber ? `<div><strong style="color: #64748b; font-size: 12px;">Contact Number:</strong> <span style="color: #0a2540; font-weight: bold; font-size: 14px;">${contactNumber}</span></div>` : ''}
            </div>
            <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8;">
              SimplyBuySell Real Estate Network • Amaravati, One India Hub
            </div>
          </div>
        </div>
      `;
    }

    const mailOptions = {
      from: `"SimplyBuySell Support" <${smtpUser}>`,
      to,
      subject: mailSubject,
      html: mailHtml || `<p>${req.body?.text || 'Notification from SimplyBuySell'}</p>`
    };

    const info = await transporter.sendMail(mailOptions);
    return res.status(200).json({
      success: true,
      messageId: info.messageId,
      message: 'Email delivered successfully via SMTP.'
    });
  } catch (err) {
    console.error('SMTP Send Error:', err);
    return res.status(500).json({
      success: false,
      error: err.message,
      fallbackOtp: req.body?.otp,
      fallbackLink: req.body?.resetLink
    });
  }
}
