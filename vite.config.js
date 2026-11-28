import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import nodemailer from 'nodemailer';

// Custom Vite plugin to handle /api/send-email locally during development
function emailDevServerPlugin() {
  return {
    name: 'email-dev-server-plugin',
    configureServer(server) {
      server.middlewares.use('/api/send-email', async (req, res) => {
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.statusCode = 200;
          res.end();
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ success: false, error: 'Method not allowed' }));
          return;
        }

        let bodyStr = '';
        req.on('data', chunk => {
          bodyStr += chunk;
        });

        req.on('end', async () => {
          try {
            const body = JSON.parse(bodyStr || '{}');
            const { to, subject, type, otp, resetLink, username, fullName, contactNumber } = body;

            const smtpUser = process.env.SMTP_USER || 'simplybuysell789@gmail.com';
            const smtpPass = (process.env.SMTP_PASS || 'uxph ahzr bfdn tcwe').replace(/\s+/g, '');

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
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                  <div style="background: #0a2540; padding: 24px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
                    <p style="color: #94a3b8; margin: 4px 0 0; font-size: 12px; letter-spacing: 2px;">BUY | SELL | INVEST</p>
                  </div>
                  <div style="padding: 32px 24px; text-align: center;">
                    <h2 style="color: #0f172a; margin: 0 0 8px;">Please Verify Your Mail ID</h2>
                    <p style="color: #475569; font-size: 14px; margin: 0 0 24px;">
                      Welcome ${fullName ? `<strong>${fullName}</strong>` : ''} to SimplyBuySell. Use the 6-digit OTP below to complete your registration.
                    </p>
                    <div style="background: #f8fafc; border: 2px dashed #0284c7; border-radius: 12px; padding: 18px; margin: 0 auto 24px; max-width: 280px;">
                      <span style="font-size: 34px; font-weight: 900; letter-spacing: 8px; color: #0a2540;">${otp}</span>
                    </div>
                    <p style="color: #64748b; font-size: 12px;">Valid for 10 minutes. Do not share with anyone.</p>
                  </div>
                </div>
              `;
            } else if (type === 'forgot_password') {
              mailSubject = 'SimplyBuySell - Reset Your Account Password';
              mailHtml = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                  <div style="background: #0a2540; padding: 24px; text-align: center;">
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
                  </div>
                  <div style="padding: 32px 24px; text-align: center;">
                    <h2>Password Reset Request</h2>
                    <p>We received a request to retrieve or reset your SimplyBuySell password.</p>
                    ${resetLink ? `
                      <div style="margin: 20px 0;">
                        <a href="${resetLink}" style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                          Reset My Password
                        </a>
                      </div>
                    ` : ''}
                    ${otp ? `
                      <p>Temporary code: <strong>${otp}</strong></p>
                    ` : ''}
                  </div>
                </div>
              `;
            } else if (type === 'forgot_username') {
              mailSubject = 'SimplyBuySell - Your Account User ID';
              mailHtml = `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
                  <div style="background: #0a2540; padding: 24px; text-align: center;">
                    <h1 style="color: #ffffff;">Simply<span style="color: #f97316;">Buy</span><span style="color: #10b981;">Sell</span></h1>
                  </div>
                  <div style="padding: 32px 24px; text-align: center;">
                    <h2>Your Account User ID</h2>
                    <p>Your registered User ID is: <strong style="font-size: 18px; color: #0a2540;">${username}</strong></p>
                  </div>
                </div>
              `;
            }

            const info = await transporter.sendMail({
              from: `"SimplyBuySell Support" <${smtpUser}>`,
              to,
              subject: mailSubject,
              html: mailHtml || `<p>${body.text || 'SimplyBuySell Notification'}</p>`
            });

            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, messageId: info.messageId }));
          } catch (err) {
            console.error('Local SMTP error:', err.message);
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200; // Return fallback so frontend continues gracefully
            res.end(JSON.stringify({ success: false, error: err.message, fallback: true }));
          }
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), emailDevServerPlugin()],
  server: {
    port: 3000,
    open: false
  }
});
