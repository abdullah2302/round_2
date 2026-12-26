// Optional: does nothing without RESEND_API_KEY
export async function sendEmail(to: string[], subject: string, text: string) {
  if (!process.env.RESEND_API_KEY) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || "onboarding@resend.dev", to, subject, text }),
  }).catch(console.error);
}
