import { env } from '@/config/env';

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });

export const approvalEmail = (ownerName: string, gymName: string, email: string) => {
  const loginUrl = `${env.webOrigin}/login`;
  const safeName = escapeHtml(ownerName);
  const safeGym = escapeHtml(gymName);
  const safeUrl = escapeHtml(loginUrl);

  return {
    to: email,
    subject: `${gymName} is ready on HealthFIT`,
    text: `Hello ${ownerName},\n\nYour application for ${gymName} has been approved. Your gym and admin account are ready. Sign in with ${email} and the password you chose when you applied:\n\n${loginUrl}\n\nWelcome to HealthFIT.`,
    html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your gym is ready</title></head>
<body style="margin:0;padding:0;background:#0d171b;font-family:Arial,Helvetica,sans-serif;color:#eef5f3;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your gym is approved. Your HealthFIT account is ready.</div>
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0d171b;">
    <tr><td align="center" style="padding:36px 16px 48px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;">
        <tr><td style="padding:0 8px 24px;font-size:20px;font-weight:700;letter-spacing:1px;color:#e8f9f4;">HEALTH<span style="color:#80dec4;">FIT</span></td></tr>
        <tr><td style="border:1px solid #29443e;border-radius:20px;background:#16272a;padding:40px 36px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr><td style="padding-bottom:22px;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#80dec4;">APPLICATION APPROVED</td></tr>
            <tr><td style="padding-bottom:18px;font-size:32px;line-height:1.15;font-weight:700;color:#f2faf7;">Your gym is ready.</td></tr>
            <tr><td style="padding-bottom:20px;font-size:16px;line-height:1.6;color:#c4d8d2;">Hi ${safeName}, your application for <strong style="color:#f2faf7;">${safeGym}</strong> has been approved. Your gym and admin account are ready to use.</td></tr>
            <tr><td style="padding-bottom:28px;font-size:15px;line-height:1.6;color:#c4d8d2;">Sign in with the email address and password you chose when you applied.</td></tr>
            <tr><td style="padding-bottom:30px;">
              <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#80dec4;">
                <a href="${safeUrl}" style="display:inline-block;padding:15px 26px;color:#102521;font-size:15px;font-weight:700;text-decoration:none;">Sign in to HealthFIT &rarr;</a>
              </td></tr></table>
            </td></tr>
            <tr><td style="border-top:1px solid #35504a;padding-top:20px;font-size:13px;line-height:1.6;color:#a7bdb5;">Your sign-in page: <a href="${safeUrl}" style="color:#80dec4;word-break:break-all;">${safeUrl}</a></td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 8px;font-size:12px;line-height:1.6;color:#93ada4;">You received this because you applied to bring your gym to HealthFIT. If this wasn't you, you can ignore this message.</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  };
};
