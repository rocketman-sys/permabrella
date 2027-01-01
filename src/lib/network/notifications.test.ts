import assert from "node:assert/strict";
import test from "node:test";
import { enquiryAlertRecipients, sendEnquiryAlerts } from "./notifications";

const from = "PermaBrella <noreply@example.test>";
const projectRecipient = "team@example.test";
const ownerRecipient = "owner@example.test";
const config = { from, projectRecipient, ownerRecipient };

test("configured owner receives a private separate alert without exposing enquiry details", async () => {
  const alerts: unknown[] = [];
  await sendEnquiryAlerts(config, async (alert) => { alerts.push(alert); return {}; }, () => assert.fail("unexpected failure"));
  assert.deepEqual(alerts, [projectRecipient, ownerRecipient].map(to => ({
    from, to, subject: "New PermaBrella network enquiry",
    text: "A new membership expression of interest or team enquiry is ready to review.\n\nSign in to the private inbox: https://www.permabrella.org/admin/enquiries\n\nVisitor details are available only to site administrators.",
  })));
});

test("same addresses are deduplicated despite case/whitespace", () => {
  assert.deepEqual(enquiryAlertRecipients({ projectRecipient, ownerRecipient: " TEAM@example.test " }), [projectRecipient]);
});

test("missing optional owner works as before and owner-only is permitted", async () => {
  for (const only of [{ from, projectRecipient }, { from, ownerRecipient }]) {
    const recipients: string[] = [];
    await sendEnquiryAlerts(only, async alert => { recipients.push(alert.to); return {}; }, () => assert.fail("unexpected failure"));
    assert.deepEqual(recipients, enquiryAlertRecipients(only));
    assert.equal(recipients.length, 1);
  }
});

test("missing sender, transport, recipients or invalid config never sends", async () => {
  const fail = async () => { assert.fail("unexpected email"); return {}; };
  const failure = () => assert.fail("unexpected failure");
  await sendEnquiryAlerts({ ...config, from: "" }, fail, failure);
  await sendEnquiryAlerts(config, undefined, failure);
  await sendEnquiryAlerts({ from }, fail, failure);
  await sendEnquiryAlerts({ from, ownerRecipient: "a@example.test,b@example.test" }, fail, failure);
});

test("provider errors and transport throws do not reject or prevent other recipients", async () => {
  for (const outcome of ["provider", "exception"]) {
    const recipients: string[] = []; let failures = 0;
    await sendEnquiryAlerts(config, async alert => {
      recipients.push(alert.to);
      if (alert.to === projectRecipient) {
        if (outcome === "exception") throw new Error("transport unavailable");
        return { error: { message: "provider unavailable" } };
      }
      return {};
    }, () => failures++);
    assert.deepEqual(recipients, [projectRecipient, ownerRecipient]);
    assert.equal(failures, 1);
  }
});
