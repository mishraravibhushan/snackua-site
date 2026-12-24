#!/usr/bin/env python3
"""Totals for the Snackua ledger.

Usage:
  python3 totals.py --update-ledger [LEDGER]
      Run after every change to the ledger. Sorts rows by date (rows on the
      same date keep their order), adds any missing columns, and fills the
      Running Total column on every row. Saves the previous version as
      ledger.backup.csv next to the ledger first.

  python3 totals.py --check LEDGER [BYTES]
      Run on a copy just downloaded from or uploaded to Google Drive. Checks
      every row and that the Running Total column adds up, without changing
      the file. BYTES is the size Drive reports; a different size means the
      copy is not the same file.

  python3 totals.py PERIOD [LEDGER] [--account TEXT]
      Prints money in, money out and net for a period, plus the running
      total at the end of that period.

  PERIOD     a day (2026-11-25), a month (2026-11), a year (2026),
             or a range FROM..TO (2026-11-01..2026-11-15)
  LEDGER     path to ledger.csv; defaults to ~/snackua-site/snackua-finance/ledger.csv
  --account  only rows whose Payment Account contains TEXT, ignoring case
             (e.g. "SBI XX5678", "SBI" or "5678")

In the ledger, "+" is a debit (money in) and "-" is a credit (money out).
Running Total is the net (money in minus money out) of every row from the
first row of the ledger down to that row, across all accounts.
"""
import csv
import datetime
import os
import shutil
import sys
from decimal import Decimal, InvalidOperation
from pathlib import Path

# "Today" in India, whatever time zone the script runs in.
INDIA = datetime.timezone(datetime.timedelta(hours=5, minutes=30))

DEFAULT_LEDGER = "~/snackua-site/snackua-finance/ledger.csv"
COLUMNS = ["Date of Payment", "Payment Account", "Name", "Amount",
           "Debit/Credit", "Note", "Running Total"]


def inr(amount, signed=False):
    """Format as rupees with Indian digit grouping, e.g. ₹1,23,456.00."""
    whole, frac = f"{abs(amount):.2f}".split(".")
    if len(whole) > 3:
        head, groups = whole[:-3], []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        whole = ",".join(groups) + "," + whole[-3:]
    sign = "−" if amount < 0 else ("+" if signed and amount > 0 else "")
    return f"{sign}₹{whole}.{frac}"


def entries(n):
    return f"{n} {'entry' if n == 1 else 'entries'}"


def signed_amount(row):
    """+amount for money in, -amount for money out."""
    amount = Decimal(row["Amount"])
    return amount if row["Debit/Credit"].strip() == "+" else -amount


def read_rows(ledger):
    if not ledger.exists():
        sys.exit(f"Ledger not found: {ledger}")
    with open(ledger, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def problems_in(rows):
    problems = []
    for line, r in enumerate(rows, start=2):  # line 1 is the header
        if None in r:
            problems.append(f"line {line}: more fields than the header (a comma that should be quoted?)")
        try:
            datetime.date.fromisoformat(r.get("Date of Payment") or "")
        except ValueError:
            problems.append(f"line {line}: date {r.get('Date of Payment')!r} is not YYYY-MM-DD")
        try:
            Decimal(r.get("Amount") or "x")
        except InvalidOperation:
            problems.append(f"line {line}: amount {r.get('Amount')!r} is not a number")
        if (r.get("Debit/Credit") or "").strip() not in ("+", "-"):
            problems.append(f"line {line}: Debit/Credit {r.get('Debit/Credit')!r} is not + or -")
    return problems


def update_ledger(ledger):
    rows = read_rows(ledger)
    problems = problems_in(rows)
    if problems:
        sys.exit("Ledger not changed. Fix these rows first:\n  " + "\n  ".join(problems))

    rows.sort(key=lambda r: r["Date of Payment"])  # stable sort keeps same-date order
    running = Decimal(0)
    for r in rows:
        running += signed_amount(r)
        r["Running Total"] = f"{running:.2f}"

    shutil.copyfile(ledger, ledger.with_name("ledger.backup.csv"))
    tmp = ledger.with_name("ledger.tmp.csv")
    with open(tmp, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=COLUMNS, lineterminator="\n")
        writer.writeheader()
        for r in rows:
            writer.writerow({c: (r.get(c) or "") for c in COLUMNS})
    os.replace(tmp, ledger)

    print(f"Ledger updated: {len(rows)} {'row' if len(rows) == 1 else 'rows'}, sorted by date, Running Total filled.")
    if rows:
        print(f"Running total after the last row ({rows[-1]['Date of Payment']}): {inr(running, signed=True)}")


def check_ledger(ledger, expected_bytes):
    rows = read_rows(ledger)
    size = ledger.stat().st_size
    problems = []
    if expected_bytes is not None and size != expected_bytes:
        problems.append(f"the file is {size} bytes, but {expected_bytes} were expected")
    with open(ledger, newline="", encoding="utf-8") as f:
        header = next(csv.reader(f), [])
    if header != COLUMNS:
        problems.append(f"line 1: the header is not {','.join(COLUMNS)}")
    row_problems = problems_in(rows)
    problems += row_problems
    running = Decimal(0)
    if not row_problems:
        for line, r in enumerate(rows, start=2):
            running += signed_amount(r)
            if r.get("Running Total") != f"{running:.2f}":
                problems.append(f"line {line}: Running Total is {r.get('Running Total')!r}, but the rows add up to {running:.2f}")
                break  # every later row would be off too
    if problems:
        sys.exit("Ledger check FAILED:\n  " + "\n  ".join(problems))
    print(f"Ledger check passed: {len(rows)} {'row' if len(rows) == 1 else 'rows'}, {size} bytes, running total {inr(running, signed=True)}")


def summarise(rows):
    money_in = [Decimal(r["Amount"]) for r in rows if r["Debit/Credit"].strip() == "+"]
    money_out = [Decimal(r["Amount"]) for r in rows if r["Debit/Credit"].strip() == "-"]
    total_in, total_out = sum(money_in, Decimal(0)), sum(money_out, Decimal(0))
    return total_in, len(money_in), total_out, len(money_out), total_in - total_out


def net_words(net):
    if net > 0:
        return f"{inr(net)} more came in than went out"
    if net < 0:
        return f"{inr(-net)} more went out than came in"
    return "money in and money out are equal"


def period_totals(period, ledger, account_filter):
    if ".." in period:
        start, end = period.split("..", 1)
        in_period = lambda d: start <= d <= end
        up_to_end = lambda d: d <= end
    else:
        in_period = lambda d: d.startswith(period)
        up_to_end = lambda d: d[:len(period)] <= period

    all_rows = read_rows(ledger)
    rows = [r for r in all_rows if in_period(r["Date of Payment"])]
    if account_filter:
        rows = [r for r in rows if account_filter.lower() in r["Payment Account"].lower()]

    today = datetime.datetime.now(INDIA).date().isoformat()
    so_far = f" (so far, up to {today})" if in_period(today) else ""
    print(f"Period: {period}{so_far}")
    if account_filter:
        matched = sorted({r["Payment Account"] for r in rows})
        print(f"Account: {', '.join(matched) if matched else account_filter + ' (no matching rows)'}")

    if not rows:
        print("No ledger rows in this period.")
    else:
        total_in, n_in, total_out, n_out, net = summarise(rows)
        print(f"Money in (debits, +):   {inr(total_in)} from {entries(n_in)}")
        print(f"Money out (credits, -): {inr(total_out)} from {entries(n_out)}")
        print(f"Net:                    {inr(net, signed=True)} ({net_words(net)})")

        accounts = sorted({r["Payment Account"] for r in rows})
        if len(accounts) > 1:
            print("By account:")
            for account in accounts:
                a_in, a_n_in, a_out, a_n_out, a_net = summarise(
                    [r for r in rows if r["Payment Account"] == account])
                print(f"  {account}: in {inr(a_in)} ({a_n_in}) | out {inr(a_out)} ({a_n_out}) | net {inr(a_net, signed=True)}")

    if not account_filter and all_rows:
        closing = sum((signed_amount(r) for r in all_rows if up_to_end(r["Date of Payment"])), Decimal(0))
        print(f"Running total at the end of this period (all accounts): {inr(closing, signed=True)}")


def main():
    args, account_filter = sys.argv[1:], None
    if "--account" in args:
        i = args.index("--account")
        if i + 1 >= len(args):
            sys.exit(__doc__)
        account_filter = args[i + 1]
        del args[i:i + 2]
    if not args:
        sys.exit(__doc__)

    if args[0] == "--update-ledger":
        update_ledger(Path(args[1] if len(args) > 1 else DEFAULT_LEDGER).expanduser())
        return
    if args[0] == "--check":
        if len(args) not in (2, 3) or (len(args) == 3 and not args[2].isdigit()):
            sys.exit(__doc__)
        check_ledger(Path(args[1]).expanduser(), int(args[2]) if len(args) == 3 else None)
        return
    period_totals(args[0], Path(args[1] if len(args) > 1 else DEFAULT_LEDGER).expanduser(), account_filter)


if __name__ == "__main__":
    main()
