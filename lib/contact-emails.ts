export interface ContactSubmission {
  name: string;
  email: string;
  service: string;
  message: string;
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

function emailShell(preheader: string, content: string) {
  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:32px 12px;background:#061326;color:#edf6ff;font-family:Arial,Helvetica,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;border:1px solid #23496d;border-radius:18px;overflow:hidden;background:#0a1c31">
          <tr><td style="padding:24px 28px;background-color:#123a5c;background-image:linear-gradient(120deg,#123a5c,#0b2139 64%,#102d4a);border-bottom:1px solid #285277">
            <div style="font-size:18px;font-weight:700;letter-spacing:3px;color:#fff">Melbin Mathew<span style="color:#48b8ff">.</span></div>
            <div style="margin-top:5px;font-size:10px;letter-spacing:2.5px;color:#a8c3dc">Full Stack Developer</div>
          </td></tr>
          <tr><td style="padding:30px 28px 34px">${content}</td></tr>
          <tr><td style="padding:18px 28px;border-top:1px solid #1b3855;color:#829bb4;font-size:11px;line-height:1.6">
            Melbin Mathew <span style="color:#48b8ff">/</span> Full Stack Developer<br>
            Thoughtful design. Dependable engineering.
          </td></tr>
        </table>
        <div style="padding:16px 8px;color:#637c96;font-size:10px;letter-spacing:1px">BUILT WITH CARE · SENT FROM THE DIGITAL UNIVERSE</div>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function adminEmail(submission: ContactSubmission) {
  const name = escapeHtml(submission.name);
  const email = escapeHtml(submission.email);
  const service = escapeHtml(submission.service);
  const message = escapeHtml(submission.message);
  const receivedAt = new Date().toUTCString();

  return {
    subject: `New ${submission.service} enquiry from ${submission.name}`,
    text: `New portfolio enquiry\n\nName: ${submission.name}\nEmail: ${submission.email}\nService: ${submission.service}\nReceived: ${receivedAt}\n\nMessage:\n${submission.message}\n\nReply to ${submission.email}`,
    html: emailShell(
      `New ${submission.service} enquiry from ${submission.name}`,
      `<div style="margin-bottom:12px;color:#79d0ff;font-size:10px;font-weight:700;letter-spacing:2px">NEW PROJECT ENQUIRY</div>
       <h1 style="margin:0;color:#fff;font-size:28px;line-height:1.2;letter-spacing:-.5px">A new idea is taking shape.</h1>
       <p style="margin:12px 0 24px;color:#b4c8dc;font-size:14px;line-height:1.7">Someone reached out through your portfolio. Here are the details.</p>
       <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #234565;background:#0d243c">
         <tr><td style="padding:13px 16px;border-bottom:1px solid #1b3855;color:#7f9bb5;font-size:10px;letter-spacing:1.5px">FROM</td><td style="padding:13px 16px;border-bottom:1px solid #1b3855;color:#edf6ff;font-size:13px;text-align:right">${name}</td></tr>
         <tr><td style="padding:13px 16px;border-bottom:1px solid #1b3855;color:#7f9bb5;font-size:10px;letter-spacing:1.5px">EMAIL</td><td style="padding:13px 16px;border-bottom:1px solid #1b3855;text-align:right"><a href="mailto:${email}" style="color:#91d9ff;font-size:13px;text-decoration:none">${email}</a></td></tr>
         <tr><td style="padding:13px 16px;color:#7f9bb5;font-size:10px;letter-spacing:1.5px">INTERESTED IN</td><td style="padding:13px 16px;color:#d9efff;font-size:13px;text-align:right">${service}</td></tr>
       </table>
       <div style="margin-top:24px;padding:18px 20px;border-left:2px solid #48b8ff;background:#0d243c">
         <div style="margin-bottom:10px;color:#7f9bb5;font-size:10px;letter-spacing:1.5px">THE MESSAGE</div>
         <div style="color:#d7e7f5;font-size:14px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere">${message}</div>
       </div>
       <p style="margin:22px 0 0;color:#6f89a3;font-size:11px">Received ${escapeHtml(receivedAt)}</p>
       <a href="mailto:${email}?subject=${encodeURIComponent(`Re: ${submission.service} enquiry`)}" style="display:inline-block;margin-top:22px;padding:13px 19px;border:1px solid #4a9dcc;border-radius:9px;background:#123957;color:#eff9ff;font-size:13px;font-weight:700;text-decoration:none">Reply to ${name} &nbsp; ↗</a>`
    ),
  };
}

export function confirmationEmail(submission: ContactSubmission) {
  const firstName = escapeHtml(submission.name.trim().split(/\s+/)[0] ?? submission.name);
  const service = escapeHtml(submission.service);
  const message = escapeHtml(submission.message);

  return {
    subject: `Thanks for reaching out, ${submission.name.trim().split(/\s+/)[0]}`,
    text: `Hi ${submission.name},\n\nThanks for getting in touch about ${submission.service}. Your message has reached me, and I'll get back to you as soon as I can.\n\nYou sent:\n${submission.message}\n\n— Melbin Mathew`,
    html: emailShell(
      "Your message reached Melbin Mathew. Thanks for getting in touch.",
      `<div style="margin-bottom:12px;color:#79d0ff;font-size:10px;font-weight:700;letter-spacing:2px">MESSAGE RECEIVED</div>
       <h1 style="margin:0;color:#fff;font-size:30px;line-height:1.2;letter-spacing:-.6px">Thanks, ${firstName}.</h1>
       <p style="margin:14px 0 0;color:#b4c8dc;font-size:15px;line-height:1.8">Your note is safely in my inbox. I’ll read through the details and get back to you as soon as I can.</p>
       <div style="margin-top:26px;padding:18px 20px;border:1px solid #234565;border-radius:12px;background:#0d243c">
         <div style="color:#79d0ff;font-size:10px;font-weight:700;letter-spacing:1.5px">YOUR ENQUIRY · ${service.toUpperCase()}</div>
         <div style="margin-top:12px;color:#d7e7f5;font-size:13px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere">${message}</div>
       </div>
       <p style="margin:24px 0 0;color:#91a8c3;font-size:13px;line-height:1.7">In the meantime, feel free to reply to this email if there’s anything you’d like to add.</p>`
    ),
  };
}
