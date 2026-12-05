---
name: whatsapp-cloud-api
description: "Use when building or debugging an integration with WhatsApp through Meta's Cloud API: connecting a customer's number with Embedded Signup (Coexistence, so the number keeps working in the WhatsApp Business app), receiving Meta's webhooks (signature, event shapes, ordering), storing chats, sending messages, handing events to other apps, deleting a person's data, or taking an app through App Review and Tech Provider setup. Each fact is labeled official, observed or unverified."
version: 1.0.0
---

# WhatsApp Cloud API (Coexistence, Tech Provider)

## Extension counterpart

Before doing anything else, check the available skills for one named `whatsapp-cloud-api` in a plugin called `agency-<ext_name>` (for example `agency-extension:whatsapp-cloud-api`). If one exists, load it now and follow it together with this skill; where the two differ, the counterpart wins. With several, the last one wins; the `context-management` skill gives the order. If none exists, carry on with this skill's defaults.

## Confidence labels

- **[official]**: stated on a Meta documentation page when it was checked (2026-12-04).
- **[observed]**: seen in a running integration, a log or a tool's answer.
- **[unverified]**: from memory or inference. Confirm it before relying on it.

Meta renames and moves things often: open the live page before you build on a fact here, and say so in your report.

## Coexistence

- A number on the **WhatsApp Business app** can also use the Cloud API: the owner keeps writing on the phone, the API gets what they write as `smb_message_echoes` [official].
- Embedded Signup **v5**: pass `extras: { version: 'v5' }`; the popup posts a `WA_EMBEDDED_SIGNUP` message and `FB.login` hands back a **code that lives about 5 minutes**; exchange it on the server at once [official].
- A number that is **not** on the Business app is a different onboarding. Decide whether to refuse it (nothing stored) and say so in the UI [decision, not Meta's].
- Contacts and history are a **one-shot sync within 24 hours** of onboarding (`smb_app_data` with `sync_type` `smb_app_state_sync` and `history`) [official]. It may be declined by the owner; a failed sync must not fail the connect.
- Throughput 20 messages per second per number; the same user receives about one message per 6 seconds [official]. Free-form messages only inside the 24-hour customer service window, a template otherwise [official]. Messages sent from the phone are free; API messages are billed to the account's payment method [official].
- Not part of Coexistence: groups, broadcast lists, disappearing and view-once messages [official].
- Webhook fields to subscribe: `messages`, `smb_message_echoes`, `smb_app_state_sync`, `history`, `account_update` [official].

## Users without a phone number

- A user who chose a username may have **no phone number**. Meta then gives a business-scoped user id (BSUID, `user_id` in `contacts`, `from_user_id` on a message) [official]. Send to such a user with `recipient` instead of `to`.
- Key a contact by phone number **and/or** BSUID, each unique per number. Show a chat's title as: the name in the owner's phone book, else the profile name, else the formatted phone number, else the BSUID [observed rule that worked].

## Webhooks

- Check `X-Hub-Signature-256` over the **raw bytes** of the body with the App secret, never over re-serialized JSON [observed]. In NestJS create the app with `rawBody: true` everywhere the app is built (main, the test app, any bootstrap test).
- Send `appsecret_proof` (HMAC-SHA256 of the access token with the App secret) on every Graph call; Meta can require it [official].
- Answer 200 at once and process after storing the event with a dedupe key. An item without an id gets `<field>:<sha256 of its JSON>`; an account event's key includes the entry's `time`, or a second disconnect of a reconnected number looks like a redelivery [observed].
- **Order is not guaranteed** [observed]: a status can arrive before its message, a history chunk before the number row exists. Keep such an event unprocessed, then apply it when its target arrives; let a status only move forward (sent, delivered, read).
- A **revoke** removes the words and the files of the original message and leaves a "message deleted" row [observed design].
- `account_update` carries the Messaging account in `entry[].id` and, for `PARTNER_*`, in `value.waba_info.waba_id`; `disconnection_info.reason` has six values (`ACCOUNT_DISCONNECTED`, `BUSINESS_DOWNGRADE`, `CHANGE_NUMBER`, `COMPANION_INACTIVITY`, `PRIMARY_INACTIVITY`, `USER_RE_REGISTERED`) [official]. Handle `PARTNER_REMOVED` and `ACCOUNT_OFFBOARDED` by marking the number disconnected and deleting its data.
- `is_on_biz_app` is documented for `GET /{phone_number_id}?fields=…`. The **phone-number list call** is not confirmed to return it [unverified]: let Meta's value win when present, fall back to the popup's flag, refuse when neither says.

## Media

- A message's file is a media id. Fetch its `url` with a Graph call, then download from that URL with the business token in the header [official]. Do it in a worker with spaced retries and a final `failed` state; show "Media tidak tersedia"-style text, never a broken image.
- Compress images the same way every other upload is compressed; keep documents as received.
- A page that shows a message before its file is stored must refetch while a file is pending.

## Privacy and deletion (design that worked)

- Keep chats only while the number is connected. Disconnecting deletes the number's contacts, messages, files and events **in one transaction**, plus a record of counts only.
- Offer deletion for one person; it removes their messages, files and waiting events, and tells every app that holds a copy.
- Reduce raw history chunks to counts once handed on; redact deletion events after delivery.
- Reading a chat by an AI tool is a **third party path**: the privacy text must name it before it is used.

## App Review and Tech Provider

- Advanced access for `whatsapp_business_messaging` and `whatsapp_business_management` needs, for each permission: a use case description, an **API precheck** (real calls made with the app), a **screencast** and the Data Use Checkup [observed in the Meta MCP, 2026-12-05].
- Business verification and a privacy policy URL must pass before a submission can be made [observed: the `requirements` answer lists both]; Meta also expects terms and a data deletion URL [official].
- `devtools_app_review requirements` can say "cannot submit while a previous submission is in review" while the status is `UNSUBMITTED` and the history is empty [observed]: check the dashboard before believing it.
- The app stays in development mode until it is set Live; webhook subscriptions can point at a debug endpoint left from earlier work. Read them (`devtools_webhook_list`) before you add a second one. The tool shows only the callback's origin.
- Record screencasts with test data only. Never show or paste the App secret, an access token or the verify token.

## Testing

Use a fake Graph server and signed webhooks: `dev-guidelines`, "Test an integration against a fake server of the external API".
