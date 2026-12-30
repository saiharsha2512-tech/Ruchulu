import { getConfig } from '../config/env.js';

/**
 * Sends a password reset email via Resend REST API when RESEND_API_KEY and EMAIL_FROM are configured.
 * Never logs or exposes API keys or reset tokens in production.
 */
export async function sendPasswordResetEmail({ toEmail, resetUrl }) {
  const cfg = getConfig();
  if (!cfg.email.configured) {
    return { sent: false, reason: 'email_provider_not_configured' };
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.email.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: cfg.email.from,
        to: [toEmail],
        subject: 'Reset your RUCHULU account password',
        html: `
          <div style="font-family: Georgia, serif; color: #292E27; background: #E5E8CE; padding: 32px;">
            <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; padding: 32px; border-radius: 16px;">
              <h1 style="color: #354A35; margin: 0 0 8px;">RUCHULU</h1>
              <p style="font-family: sans-serif; font-size: 14px; color: #4C5649;">
                We received a request to reset your password. This link expires in <strong>30 minutes</strong> and can only be used once.
              </p>
              <p style="margin: 24px 0;">
                <a href="${resetUrl}" style="background: #354A35; color: #E5E8CE; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-family: sans-serif; font-size: 13px; font-weight: bold;">
                  Reset Password
                </a>
              </p>
              <p style="font-family: sans-serif; font-size: 12px; color: #4C5649;">
                If you did not request this, you can safely ignore this email.
              </p>
            </div>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      return { sent: false, reason: 'email_provider_error' };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: 'email_provider_unreachable' };
  }
}
