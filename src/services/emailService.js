// Email Sending Service for SimplyBuySell
// Sends real SMTP emails via /api/send-email (Vercel Serverless Function & Vite dev server middleware)

export async function sendEmail({
  to,
  subject,
  type,
  otp,
  resetLink,
  username,
  fullName,
  contactNumber
}) {
  try {
    const response = await fetch('/api/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to,
        subject,
        type,
        otp,
        resetLink,
        username,
        fullName,
        contactNumber
      })
    });

    const data = await response.json();
    return data;
  } catch (err) {
    console.warn('API send-email error, using fallback notification mode:', err.message);
    return {
      success: false,
      error: err.message,
      fallbackOtp: otp,
      fallbackLink: resetLink
    };
  }
}
