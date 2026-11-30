#!/usr/bin/env python3
"""Money in / money out / net totals for the Snackua ledger.

Usage: python3 totals.py PERIOD [LEDGER] [--account TEXT]

  PERIOD     a day (2026-11-25), a month (2026-11), a year (2026),
             or a range FROM..TO (2026-11-01..2026-11-15)
  LEDGER     path to ledger.csv; defaults to ~/snackua-site/snackua-finance/ledger.csv
  --account  only rows whose Payment Account contains TEXT, ignoring case
             (e.g. "SBI XX5678", "SBI" or "5678")

In the ledger, "+" is a debit (money in) and "-" is a credit (money out).
"""
import csv
import datetime
import sys
from decimal import Decimal
from pathlib import Path

DEFAULT_LEDGER = "~/snackua-site/snackua-finance/ledger.csv"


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
    period = args[0]
    ledger = Path(args[1] if len(args) > 1 else DEFAULT_LEDGER).expanduser()

    if ".." in period:
        start, end = period.split("..", 1)
        in_period = lambda d: start <= d <= end
    else:
        in_period = lambda d: d.startswith(period)

    with open(ledger, newline="", encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f) if in_period(r["Date of Payment"])]
    if account_filter:
        rows = [r for r in rows if account_filter.lower() in r["Payment Account"].lower()]

    today = datetime.date.today().isoformat()
    so_far = f" (so far, up to {today})" if in_period(today) else ""
    print(f"Period: {period}{so_far}")
    if account_filter:
        matched = sorted({r["Payment Account"] for r in rows})
        print(f"Account: {', '.join(matched) if matched else account_filter + ' (no matching rows)'}")
    if not rows:
        print("No ledger rows in this period.")
        return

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


if __name__ == "__main__":
    main()
