# Admin Guide

This guide covers the pages that are only visible to **admins** (not regular car owners).

> Car owner pages (Inbox, Cars, Settlements) are documented in the [Owner Guide](owner-guide.md).

---

## 1. Members

The Members page (`Admin → Members`) lists all registered members. Only admins can access this page — car owners cannot see it.

![Members page with all members listed](screenshots/admin-200-members.png)

Each row shows the member's name, username, and a **View as** link. Members with an active discount show a **Discount** badge.

### Editing a member

Click a row to expand it:

![Member row expanded — edit form](screenshots/admin-201-member-expanded.png)

| Field                  | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| **Username**           | Login name for the member                            |
| **Admin**              | Toggle to grant or revoke admin privileges           |
| **Base discount**      | Discount % applied to trips ≤ 500 km (slider 0–50 %) |
| **Long-trip discount** | Discount % applied to trips > 500 km (slider 0–75 %) |

Click **Save** to apply changes. Click **Cancel** to discard.

### Deactivating a member

Click **Deactivate** inside an expanded row to remove the member from active use. Deactivated members appear in a separate **Inactive** section at the bottom of the list. Click **Activate** on an inactive row to restore them.

### Generating an invite link

Click **Copy invite link** inside an expanded member row to copy a one-time invite URL to your clipboard. Send it to the member — they use it to set their password and log in for the first time.

![Admin copying an invite link from the members page](screenshots/admin-01-invite-link.png)

The link is valid for 7 days. Generate a new one if it expires.

### View as member

Click **← View as** next to any member to log in as them. Useful for troubleshooting what a member sees. Switch back by logging out and logging in as yourself.

---

## 2. Payments

The Payments page (`Admin → Payments`) is where you record money that members have actually transferred to the cooperative's bank account.

Members with a negative balance owe money. As their transfers arrive, log them here so the settlement page can track what is still outstanding. Finalize the settlement once all transfers are in: a finalized year accepts no more payments until an admin reopens it.

![Payments page with recorded transfers](screenshots/admin-202-payments.png)

Payments are grouped by year. The year header shows the total amount received for that period.

### Adding a payment

Click **+ Add**, then fill in the form:

![Add payment form](screenshots/admin-203-payment-form.png)

| Field          | Description                                      |
| -------------- | ------------------------------------------------ |
| **Member**     | The member who made the payment                  |
| **Date**       | Date the transfer was received                   |
| **Amount (€)** | Amount in euro                                   |
| **Note**       | Optional — e.g. bank reference or partial reason |

Click **Save**. The payment is linked to the settlement year matching the payment date and updates the outstanding-transfers count on the Settlement page.

### Editing or deleting a payment

Each payment row has an edit (pencil) and delete (×) button. Use delete only to correct a data entry error — not to reverse a real transfer.

---

## 3. Settings

The Settings page (`Admin → Settings`) has two sections.

![Settings page](screenshots/admin-204-settings.png)

### Cooperative bank account

Enter the IBAN of the cooperative's bank account. This is inserted automatically into the payment messages that the Settlement page generates for members, so they know where to transfer money.

### Google Calendar integration

When configured, approved reservations are automatically pushed to a shared Google Calendar. Car owners receive a personal invite and can confirm or decline directly from their calendar app — no app login required.

| Field                   | Description                                                |
| ----------------------- | ---------------------------------------------------------- |
| **Google Calendar ID**  | The calendar ID of the shared calendar                     |
| **OAuth Refresh Token** | A long-lived token that lets the app write to the calendar |

After saving, click **Test connection** to verify credentials are working. If the token expires, paste a new one here without touching any other settings.

Click **Sync upcoming reservations** to push all future confirmed reservations immediately — useful after first-time setup or after a token refresh.

Leave both fields empty to disable the integration.

For full setup instructions (Google Cloud project, OAuth token, cron job, per-owner setup), see **[google-calendar-setup.md](google-calendar-setup.md)**.

---

> Looking for car owner documentation? See the [Owner Guide](owner-guide.md).
