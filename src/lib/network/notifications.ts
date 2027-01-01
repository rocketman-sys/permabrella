import { SITE_ORIGIN } from "../site";

export type EnquiryAlertConfig = {
  projectRecipient?: string;
  ownerRecipient?: string;
  from?: string;
};

type EnquiryAlert = { from: string; to: string; subject: string; text: string };
type SendAlert = (alert: EnquiryAlert) => Promise<{ error?: unknown }>;

/** Only explicitly configured recipients; never use a visitor-supplied address. */
export function enquiryAlertRecipients(config: EnquiryAlertConfig): string[] {
  const recipients = new Map<string, string>();
  for (const configured of [config.projectRecipient, config.ownerRecipient]) {
    const recipient = configured?.trim();
    if (recipient && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient)) {
      const key = recipient.toLowerCase();
      if (!recipients.has(key)) recipients.set(key, recipient);
    }
  }
  return [...recipients.values()];
}

/** Send separate inbox-link-only alerts; a failure cannot undo a saved enquiry. */
export async function sendEnquiryAlerts(
  config: EnquiryAlertConfig,
  send: SendAlert | undefined,
  reportFailure: () => void,
): Promise<void> {
  const from = config.from?.trim();
  if (!from || !send) return;
  await Promise.all(enquiryAlertRecipients(config).map(async (to) => {
    try {
      const { error } = await send({
        from, to,
        subject: "New PermaBrella network enquiry",
        text: `A new membership expression of interest or team enquiry is ready to review.\n\nSign in to the private inbox: ${SITE_ORIGIN}/admin/enquiries\n\nVisitor details are available only to site administrators.`,
      });
      if (error) reportFailure();
    } catch {
      reportFailure();
    }
  }));
}
