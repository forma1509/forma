import { getServerEnv } from "@/lib/env";

export async function sendTeamEmail({
  subject,
  text,
}: {
  subject: string;
  text: string;
}): Promise<{ sent: boolean; error?: string }> {
  const { resendApiKey, resendFromEmail, orderAlertEmail } = getServerEnv();
  if (!resendApiKey || !orderAlertEmail || resendApiKey.includes("YOUR_")) {
    return { sent: false };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFromEmail,
        to: [orderAlertEmail],
        subject,
        text,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      return { sent: false, error: body };
    }
    return { sent: true };
  } catch (error) {
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Email send failed",
    };
  }
}
