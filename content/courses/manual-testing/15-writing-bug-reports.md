---
title: Writing bug reports developers can fix in one try
short: Writing bug reports
summary: The fields of a bug report, how to write a title, steps, expected and actual results, what evidence to attach, and a complete real example in Jira.
part: Part 3 · Planning, execution and defects
minutes: 30
---

## Why the bug report is your most important work

Developers see your work mainly through your bug reports. A clear report is fixed quickly; a vague one bounces back as "not reproducible", wastes a day, and lowers trust in testing. **The goal of a bug report is that a developer can reproduce the bug on the first try without asking you anything.**

## Before you report: 5 checks

1. **Reproduce it again.** Can you make it happen twice? Note exactly when it does and doesn't.
2. **Isolate it.** Smallest steps and data that show it. Does it happen with another item, another user, another browser?
3. **Check it's not a duplicate.** Search Jira for the module and key words.
4. **Check the requirement.** Is this really wrong, or is it as designed? If unsure, ask, or report it and say so.
5. **Collect evidence.** Screenshot, short video, the Network response, console errors, build number.

## The fields of a bug report

| Field | What to write |
|---|---|
| **Title / Summary** | One line: *where* + *what goes wrong* + *when*. Searchable |
| **Environment** | QA / UAT, URL, build/version, browser and version, OS, device |
| **Module / component** | Billing › Discount |
| **Severity and priority** | Module 14 |
| **Pre-conditions** | Role, data, settings needed |
| **Steps to reproduce** | Numbered, one action each, with exact data |
| **Expected result** | From the requirement (quote the AC if you can) |
| **Actual result** | What really happens, with exact numbers and messages |
| **Evidence** | Screenshot (marked), video, network response, logs |
| **Linked story / test case** | For traceability |
| **Reproducibility** | Always / sometimes (e.g. 3 out of 10) |
| **Assignee, sprint, labels** | As per your team's rules |

## Writing a good title

| Bad title | Good title |
|---|---|
| "Discount not working" | "Billing: GST is calculated on the amount before discount" |
| "Error on save" | "Billing: 'Save bill' returns HTTP 500 when the bill has a stone item and UPI payment" |
| "Report wrong" | "Daily sales report: 'Last month' filter includes bills from the 1st of the current month" |
| "Issue in login!!!" | "Login: account is not locked after 5 wrong passwords" |

## A complete example

!!! example "A real-style bug report"
    **Summary:** Billing: GST is calculated on making charges before the discount is applied

    **Environment:** QA (erp-qa.example.com) · Build 4.2.0-118 · Chrome 131 · Windows 11 · User role: cashier

    **Priority:** High · **Severity:** Major

    **Bug Summary**

    When a discount is applied to making charges, the bill applies the discount to the making charges, but GST is still calculated on the original (undiscounted) making charges. The customer is charged more GST than the law requires, on every discounted bill.

    **Steps to Reproduce**

    1. Log in to the ERP QA site with valid cashier credentials.
    2. Go to **Billing › New bill**.
    3. Add the item with barcode **101245** (making charges ₹10,000.00).
    4. Enter **10** in **Discount %** on making charges and press Tab.
    5. Look at the **GST** line in the bill summary.

    **Expected Result**

    1. Making charges after discount: ₹9,000.00.
    2. GST (3%) is calculated on the discounted amount: ₹270.00 (story RTL-18333, AC1).

    **Actual Result**

    1. Making charges after discount: ₹9,000.00 (correct).
    2. GST shows **₹300.00**: it is calculated on ₹10,000.00, the amount before the discount.

    **Attachments:** `gst-before-discount.png` (GST line marked), `bill-calc-response.json` from the Network tab (`taxableAmount: 10000`)

    **Linked to:** Story RTL-18333 · Test case TC_DISC_02

Notice: one problem per report, exact numbers, the requirement quoted, evidence that points to the cause (`taxableAmount: 10000` in the API response tells the developer it's a backend calculation, not a display problem).

## Evidence that speeds up fixing

| Evidence | When | How |
|---|---|---|
| Screenshot with the problem marked | Always | Scrnli: capture, then draw a box/arrow (or Win+Shift+S) |
| Short video | Multi-step or intermittent bugs | Scrnli screen recording, saved as MP4 (or Snipping Tool / Cmd+Shift+5); 30–60 seconds |
| Network request/response | Wrong data, errors, slow calls | DevTools → Network → right-click → Copy response, or save as HAR |
| Console errors | Buttons that do nothing, blank areas | DevTools → Console → screenshot the red error |
| Database query result | Wrong saved data | The SQL and its result (Module 20) |
| Logs | Server errors | Ask the developer for the log at that time, or attach from the logs tool |

!!! warning "Never put real customer data or passwords in a bug report"
    Mask mobile numbers, emails and card numbers in screenshots. Never write passwords in the steps; write "valid cashier credentials" instead.

## Tone

Report the product, not the person. Facts, not feelings.

| Avoid | Use |
|---|---|
| "The developer forgot the GST rule again" | "GST is calculated on the amount before discount" |
| "This is totally broken!!!" | Severity: Major. Clear actual result |
| "Obviously wrong" | "Expected per AC1: …" |

## Intermittent bugs

Some bugs happen only sometimes. Still report them, with:

- How often (3 of 10 tries), the time it happened, and the build.
- What you noticed around it (slow network? two tabs open? right after login?).
- A video of a failing attempt, and the network/console details from that attempt.

## Practice task

On a practice site from Module 1, find two real bugs or UI problems and write complete bug reports using the template above: title, environment, steps, expected, actual and evidence. Ask a friend to follow your steps without talking to you; if they can reproduce it, your report is good.

## Interview questions

!!! interview "Q: What does a good bug report contain?"
    "A clear title, environment and build, severity and priority, pre-conditions, numbered steps with exact data, expected result from the requirement, actual result, evidence like screenshots, videos and network responses, and links to the story and test case."

!!! interview "Q: How do you report a bug that happens only sometimes?"
    "I try to find the pattern, note how often it occurs and under which conditions, attach a video and the network/console details from a failing attempt, and mark the reproducibility. I don't skip it just because it's intermittent."

!!! interview "Q: What do you do after reporting a bug?"
    "I follow it through triage, answer the developer's questions quickly, retest when it's fixed, run related regression, and close or reopen it with a comment and evidence."
