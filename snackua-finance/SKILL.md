---
name: snackua-finance
description: Record Snackua's daily bank, UPI and cash transactions, mostly from payment screenshots, into the Snackua finance ledger (ledger.csv in the user's Google Drive), from any device. Use when the user shares or points to payment screenshots (GPay, PhonePe, Paytm, a bank app, SMS alerts) and wants them logged, asks to record a debit or credit (including a cash payment with no screenshot), or asks for entries, totals or the running total for a day, month or account.
---

# Snackua Finance Ledger

Reads payment screenshots and records each transaction as one row in the ledger.

## Where things are

The ledger is one file, `ledger.csv`, in the folder `Snackua finance` in the user's Google Drive, so that every device works on the same one. Reach it with the Google Drive connector's tools. Those tools can't change a file's contents, so each save uploads a new file, checks it, and only then puts it in place of the previous one, which is kept as a backup.

You work on a **working copy** of that file. First check whether the folder `~/snackua-site/snackua-finance/` exists on this computer:

- **On the user's Mac (Claude Code), when it exists:** the working copy is `~/snackua-site/snackua-finance/ledger.csv`, screenshots are in `~/snackua-site/snackua-finance/screenshots/`, and the totals script is `~/snackua-site/snackua-finance/totals.py`, so `<this skill's folder>` below is `~/snackua-site/snackua-finance`. This holds whether this file was loaded as the skill or as the `/snackua-finance` command.
- **Anywhere else (the Claude app on a phone or tablet, claude.ai, another computer):** the working copy is a `ledger.csv` in your own working folder, and the totals script is `totals.py` in the same folder as this SKILL.md. The user attaches screenshots to the chat.

In the rest of this file, `ledger.csv` and `<ledger path>` mean the working copy.

### Open the ledger

Do this first for every request, including one that only asks for totals, because another device may have added rows.

1. Find the folder with `search_files`: `title = 'Snackua finance' and mimeType = 'application/vnd.google-apps.folder'`. Then find the ledger in it: `parentId = '<folder id>' and (title = 'ledger.csv' or title = 'ledger new.csv')`. (Don't list the whole folder: the backups can push the ledger onto a later page.) Set `excludeContentSnippets` to `true` both times, and never copy rows from a search result. The ledger is the file titled `ledger.csv`; if there is more than one, it is the one with the latest `createdTime`. Note its file ID and `fileSize`.
   - `ledger new.csv` but no `ledger.csv`: a checked save stopped just before its last step. Rename `ledger new.csv` to `ledger.csv` with `update_file` and use it. Tell the user that you finished an earlier save, so they don't send those entries again.
   - `ledger new.csv` next to a `ledger.csv`: if `ledger new.csv` was created in the last 10 minutes, another device may be saving right now, so wait a minute and search again. If it is older, or still there after a few tries, that save stopped before it was checked: use `ledger.csv`, move `ledger new.csv` to the trash, and tell the user that the last entries they sent may be missing.
2. Get it with `download_file_content` (not `read_file_content`, which can come back empty for a CSV). If the tool saved a file, copy that file; if it returned base64 text, decode it with `base64 -d`. Put it in your working folder under the name `ledger.drive.csv`.
3. Check it: `python3 <this skill's folder>/totals.py --check ledger.drive.csv <fileSize>`. If the check fails, download it again. If it still fails, stop and tell the user; never repair it by guessing.
4. On the Mac only: before replacing the working copy, compare it with `ledger.drive.csv`. If the working copy has rows that the Drive copy doesn't, an earlier save didn't reach Drive: show the user those rows and ask whether to add them.
5. On every device: copy `ledger.drive.csv` to the working copy, `ledger.csv`.

If no ledger is found in Drive, say so and ask the user. Start a new one, with the header line under "Ledger template", only if they say they don't have one yet.

If the Google Drive tools aren't available, or Drive refuses:
- On the Mac, use the working copy as it is, and say clearly in the report that Drive doesn't have the new rows yet.
- Anywhere else, ask the user to turn on the Google Drive connector for the chat, or to attach their latest `ledger.csv`. If they attach it, give the updated file back as a download, and say that it isn't in Drive yet.

### Save the ledger

Do this every time the working copy has changed, after `--update-ledger` has run.

1. Run the same search again. If there is a `ledger new.csv` now, handle it as under "Open the ledger". If the file ID of `ledger.csv` is not the one you opened, another device has saved since: open the new one, add your rows to that, run `--update-ledger`, and start this list again.
2. Upload with `create_file`: `title` `ledger new.csv`, `parentId` the folder's ID, `contentMimeType` `text/csv`, `disableConversionToGoogleType` `true`, and `textContent` the working copy exactly as it is, including the line break at the end.
3. Check the upload: the `fileSize` it returns must equal `wc -c < <ledger path>`. Then download the new file and compare it with the working copy using `cmp`. If either differs, move `ledger new.csv` to the trash with `trash_file` and upload once more. If the second try fails too, stop: trash it, leave `ledger.csv` in Drive as it was, and tell the user the new entries aren't saved.
4. Only after that check, search once more. If `ledger.csv` has a different file ID by now, trash your `ledger new.csv` and go back to step 1. Otherwise rename with `update_file`: first the previous `ledger.csv` to `ledger backup <YYYY-MM-DD HHMM>.csv` (the time now, in India), then `ledger new.csv` to `ledger.csv`. If Drive refuses to rename the previous file, still rename the new one: the newest `ledger.csv` is the one that counts.

The entries are recorded only once step 4 is done. If the save fails, say so plainly in the report, and away from the Mac also give the user the working copy as a download. Never share the folder or its files with anyone.

### The totals script

Always pass it the ledger path:
```bash
python3 <this skill's folder>/totals.py --update-ledger <ledger path>
python3 <this skill's folder>/totals.py --check <ledger path> <size in bytes>
python3 <this skill's folder>/totals.py <period> <ledger path>
```

If this chat can't run code, don't add up or write the ledger by hand. Ask the user to turn on "Code execution and file creation" in their Claude settings, under Capabilities.

Work out "today", "this week" and similar in India time, e.g. `TZ=Asia/Kolkata date`, because a chat's own clock may be on another time zone. A week runs from Monday.

## Ledger template

`ledger.csv` has exactly these seven columns, in this order. Its header line is:

```
Date of Payment,Payment Account,Name,Amount,Debit/Credit,Note,Running Total
```

| Column | What goes in it | Example |
|---|---|---|
| Date of Payment | The transaction date, written as `YYYY-MM-DD` | `2026-11-28` |
| Payment Account | Snackua's own account that the money left or came into, written as described under "Account labels" | `HDFC Bank XX1234` |
| Name | The other party: who paid Snackua (money in) or who Snackua paid (money out), written as described under "Names" | `Sharma Packaging Pvt Ltd` |
| Amount | The number only, with no ₹ sign and no commas, to two decimals | `2450.00` |
| Debit/Credit | `+` for a debit (money in), `-` for a credit (money out) | `-` |
| Note | What the payment was for: the note on the screenshot, or the user's answer when there is none | `Packaging boxes for Diwali orders` |
| Running Total | Money in minus money out for every row from the first row of the ledger down to this one, across all accounts. Filled in by the script (step 4), never typed by hand. It is not the bank balance, which also includes money from before the ledger started | `-4130.00` |

### Sign rule

First work out which side of the payment Snackua is on, then write the sign:

- **Debit, written `+`**: money came **into** Snackua's account. Snackua was paid.
- **Credit, written `-`**: money went **out** of Snackua's account. Snackua paid someone.

Clues that Snackua paid (money out): "Paid to", "Sent to", "Transfer to", "Payment to", "Withdrawn", or a bank SMS saying Snackua's own account was debited.

Clues that Snackua was paid (money in): "Received from", "Refund" (but see step 3 for refunds of failed payments), "Cashback", "Deposit", or a bank SMS saying Snackua's own account was credited.

Be careful with lines like "Debited from" and "Credited to". They can name either party's bank; on a "Paid to" receipt, "Credited to" is often the payee's bank, not Snackua's. Check whose account the line names before using it as a clue.

Never copy the bank's words "debited" or "credited", or the +/− sign an app prints next to the amount, into the ledger. Banks describe it from their own side, which is the opposite of this ledger: an SMS saying "Rs.500 debited from your A/c" is money out and is written `-` here.

### Account labels

- Write the account as `<bank short name> XX<last 4 digits>`, e.g. `HDFC Bank XX1234`, `SBI XX5678`, `ICICI Bank XX9012`.
- Use the common short name of the bank: `SBI` (not "State Bank of India"), `HDFC Bank`, `ICICI Bank`, `Axis Bank`, `Kotak Bank`, `Bank of Baroda`, `PNB`.
- Turn any masked form of the number (`••1234`, `x1234`, `A/c XX1234`, `****1234`) into `XX1234`.
- If no bank is shown, only a UPI ID, use the UPI ID.
- Money paid or received in cash, with no bank or UPI involved, gets the label `Cash`, written exactly like that, so all cash entries total up as one account.
- The same bank with the same last 4 digits is the same account. If the ledger already has a label for it, reuse that label exactly.

### Names

- Use the person's or business's name. If both a name and a UPI ID or phone number are shown, use the name; use the UPI ID only when no name is shown.
- Write names in normal capitals: `FRESH FARMS DAIRY` becomes `Fresh Farms Dairy`. Keep acronyms in capitals (`ABC Traders`) and keep suffixes like `Pvt Ltd` as shown.
- If the ledger already has the same party under a slightly different spelling (for example with or without `Pvt Ltd`), reuse the existing spelling.

## Recording screenshots

Open the ledger first, as described under "Open the ledger".

1. **Read every screenshot.** The user attaches images or gives a file or folder path. On the Mac, if they give no path, look in `~/snackua-site/snackua-finance/screenshots/`, which is kept out of git. Open each image with the Read tool; for a folder, read every `.png`, `.jpg` and `.jpeg` in filename order. If an image is `.heic`, convert a copy to JPEG first (`sips -s format jpeg <in> --out <out>`) and read the copy.

2. **Pull out the first six fields for each transaction** (the script fills Running Total). A statement or passbook screenshot can hold several transactions; each one gets its own row.
   - **Status:** record only completed transactions, shown as Completed, Successful, Success or Paid. A bank SMS saying an account was debited or credited counts as completed. A Failed, Pending, Declined or Processing payment is not written; list it in the report instead.
   - **Date:** use the date printed on the receipt or in the SMS text, not the phone's status-bar clock or the time an SMS arrived. Indian bank SMS put the day first, so `27-11-26` and `27/11/2026` both mean `2026-11-27`; a two-digit year `YY` means `20YY`. If the year is missing, use the current year, unless that puts the date in the future, in which case use the previous year.
   - **Payment Account and Name:** follow "Account labels" and "Names" above. If a screenshot doesn't show which Snackua account was used, ask the user. If several screenshots in the batch lack it, ask once, and ask whether the answer applies to all of them.
   - **Google Pay:** the success screen (big tick, "Paid to", no bank shown) never shows the account. Its transaction-details screen, opened from the payment history, shows the bank and last 4 digits (e.g. `HDFC Bank 1234`) and the UPI transaction ID, so when asking for the account, offer the user the option of sharing that screen. A success screen and a details screen for the same payment are one payment. On the details screen, the "To" line is the other party; the "From" line is Snackua's own account holder, not the Name. A "Pay via Razorpay" (or similar) label is the payment gateway, not the payee.
   - **Note:** copy any note typed for the payment, as written, whichever side typed it. Look for a text bubble or line under the amount, or a line labelled "Note", "Message", "Remarks" or "Purpose"; in a bank SMS, "Info" or "Remarks". Text the app or bank adds by itself is not a note: "Pay via Razorpay", "Paid via Google Pay", "Sent using Paytm", "Payment from PhonePe", "UPI", "Avl Bal …", "Not you? Call …" and the like. Keep it on one line.

3. **Check before writing.**
   - If any field is unreadable or would be a guess, ask the user. Never invent a value. Write the rest of the batch meanwhile, hold only the rows waiting on an answer, and list them in the report.
   - **Duplicates:** the same payment is often captured twice, for example as an app receipt and as a bank SMS, with the Name spelled differently.
     - Within the batch, compare the UPI Ref, UTR or transaction ID when both screenshots show one. The same number means the same payment: record it once, without asking. Different numbers mean two separate payments: record both.
     - Otherwise, a row is a likely duplicate if another row, in the ledger or in this batch, has the same Date, Amount, sign and account (same bank and last 4 digits) and the Names could be the same party, such as `SHARMA PACKAGING` and `Sharma Packaging Pvt Ltd`. Show both, ask whether it is one payment or two, and hold that row until the user answers. The same date and amount paid to clearly different parties is two payments: record both.
     - When keeping one copy of a payment, take the details from the fuller one, usually the app receipt rather than the bank SMS, which often shortens names.
   - **Refunds of failed payments:** a refund for a payment that was never recorded (because it failed) is not recorded either, since the two cancel out; mention it in the report. If the user says money for a failed payment was taken and never refunded, record it as money out (`-`).
   - **Missing notes:** if the payment screen has no note, prompt the user for one before writing that row. Use the AskUserQuestion tool so the user gets a prompt to answer; only if that tool isn't available, ask in chat.
     - Ask one question per payment, up to 4 questions per prompt (more payments → another prompt). Each question names the date, the other party, the amount and the direction, e.g. "What was the ₹3,100 paid to Mehta Spices on 14 Oct 2026 for?", with the header `Note`.
     - Give these options: "No note needed" (write the row with the Note empty) and "Skip for now" (hold the row and list it in the report). If the ledger already has a note for the same Name, add the most recent one as a third option, e.g. "Same as last time: Chilli powder 10 kg".
     - The user types the note in the prompt's free-text answer. Use that text as the Note.
     - Hold the rows without a note until the user answers; rows that already have a note can be written first.

4. **Write to the ledger.**
   - Add each new row at the **end** of the file, in the order of the screenshots, with Running Total left empty, so the row ends with a comma: `2026-10-14,HDFC Bank XX1234,Mehta Spices,3100.00,-,Chilli powder 10 kg,`
   - Wrap a field in double quotes if it contains a comma or a double quote, e.g. `"Gupta, Sons & Co"`; a double quote inside the field is written twice (`""`).
   - Then always run:
     ```bash
     python3 <this skill's folder>/totals.py --update-ledger <ledger path>
     ```
     It sorts the rows by date (a back-dated row moves into place; on the same date, new rows stay after the rows already there), adds any missing columns to an older ledger, fills Running Total on every row, and keeps a copy of the file as it was just before the script ran, new rows included, as `ledger.backup.csv`. (The version without the new rows is the one still in Drive.) If it lists a problem row instead, it has changed nothing: fix that row and run it again.
   - Never type a Running Total by hand, and never change or delete existing rows unless the user asks.
   - Then save to Google Drive, as described under "Save the ledger".

5. **Report back.**
   - Show the rows just added as a table, including the Running Total the script filled in.
   - For each date that got a new row, give that date's totals as described under "Totals" below. They cover **all** ledger rows on that date, not only the new ones. If the user asked for the total of a particular period along with the new entries, give that period's totals instead of the per-date ones.
   - Give the running total after the last row, as printed by `--update-ledger`. If a new row isn't the last one, say that the figure in its own row is the total up to that row.
   - Say whether the ledger in Google Drive was updated and checked.
   - List everything not recorded, with the reason: failed or pending payments, refunds of unrecorded payments, payments recorded once because two screenshots showed the same one, and rows waiting for an answer, with the question.

## Other requests

Open the ledger first for each of these too, and save it after any change.

- **Show totals** for a day, a month, a year or a date range, for all accounts or one: follow "Totals" below.
- **Show entries**: list the matching rows from `ledger.csv` as a table, then give the totals for the same period.
- **Correct a row**: show the row as it is and as it will be, then edit only that row and run `totals.py --update-ledger` so every Running Total after it is updated.
- **Add an entry without a screenshot**, such as a cash payment the user describes in chat: take the date, account, name, amount, direction and note from the user's message. A cash payment goes under the account `Cash`; a date like `17-Dec-26` is day first, as in step 2. Ask for anything missing or unclear, and for a missing note use the prompt in step 3. Then do the duplicate check in step 3, write the row as in step 4 and report as in step 5.

## Totals

Always calculate totals with the script that comes with this skill, never by adding up in your head:

```bash
python3 <this skill's folder>/totals.py <period> <ledger path>
```

`<period>` is a day (`2026-11-25`), a month (`2026-11`), a year (`2026`) or a range (`2026-11-01..2026-11-15`). When the user asks about one account, add `--account "<label>"`; any part of the label works, e.g. `--account SBI` or `--account 5678`. The script reads `ledger.csv` and prints money in, money out and net in rupees with Indian commas (`₹1,23,456.00`), and a by-account breakdown when the period has more than one account.

Show its figures exactly as printed, in this order:
- The period, with "so far, up to <date>" when the script adds it (the period isn't over yet).
- Money in (debits, `+`) and Money out (credits, `-`), each with its number of entries. Show both lines even when one is ₹0.00 from 0 entries.
- Net, with the script's plain-words explanation, e.g. `−₹4,130.00 (₹4,130.00 more went out than came in)`.
- The by-account lines, when the script prints them.
- The running total at the end of the period (all accounts), when the script prints it.

When the user asks only for a total, give just the totals, not the rows. If any rows for that period are still waiting for an answer (step 3), say they aren't included yet.

## Privacy

- Record only the last 4 digits of an account number. Never record a full account number, balance, UPI PIN, OTP or card number.
- The snackua-site repo is public on GitHub, so `ledger.csv` and the `screenshots/` folder are listed in `.gitignore`. Never commit them or force-add them.
- The ledger in Google Drive is private to the user. Don't share it, and don't upload the payment screenshots there.

## Examples

Each row is shown as you write it, with Running Total left empty for the script to fill.

Payment app receipt: "Paid to Mehta Spices, ₹3,100, 14 Oct 2026, Debited from HDFC Bank ••1234, Completed", with no note. Snackua paid, so money out. The skill asks what it was for, and the user answers "Chilli powder 10 kg":

```
2026-10-14,HDFC Bank XX1234,Mehta Spices,3100.00,-,Chilli powder 10 kg,
```

Payment app receipt: "Received from Rohan Das, ₹640, Credited to State Bank of India XX5678, 15 Oct 2026, Message: Makhana combo x2". Snackua was paid, so money in. The note is on the screenshot, so no question is needed:

```
2026-10-15,SBI XX5678,Rohan Das,640.00,+,Makhana combo x2,
```

Bank SMS: "Rs.950.00 debited from HDFC Bank A/c XX1234 on 16-10-26 to VPA kraftbox@okaxis KRAFTBOX SUPPLIES. Avl Bal Rs.20,000.00". The bank says "debited", but that is Snackua's account paying out, so money out. The balance is not recorded. There is no note; the user answers "Kraft boxes, 200 pcs", which has a comma, so it is quoted:

```
2026-10-16,HDFC Bank XX1234,Kraftbox Supplies,950.00,-,"Kraft boxes, 200 pcs",
```

Cash, no screenshot: the user says "I paid ₹500 cash to Mehta Spices on 20-Oct-26, note: Chilli powder 2 kg". Snackua paid, so money out, and the account is `Cash`:

```
2026-10-20,Cash,Mehta Spices,500.00,-,Chilli powder 2 kg,
```
