---
title: Capstone: test a real feature from story to sign-off
short: Capstone project
summary: Put everything together on one realistic feature: read the story, ask questions, design scenarios and cases, prepare data, execute, report bugs, run regression and write the closure report.
part: Part 5 · Career
minutes: 45
---

## The feature

You join a team building a retail jewellery ERP. Sprint 12 contains this story:

> **RTL-2310 · Old gold exchange on a new bill**
> **As a** cashier, **I want to** accept the customer's old gold as part payment on a new bill, **so that** customers can exchange old jewellery for new.
>
> **Acceptance criteria**
>
> 1. The cashier can add an "Old gold" line with gross weight, stone weight and purity (18K, 22K, 24K).
> 2. Net weight = gross weight − stone weight.
> 3. Old gold value = net weight × today's rate for the purity × (100 − deduction %) / 100. The deduction % is set by the manager in Settings (default 2%).
> 4. The old gold value is subtracted from the bill total before payment.
> 5. If the old gold value is more than the bill total, the difference is **not** paid in cash; the cashier must add more items or reduce the old gold.
> 6. An old gold receipt is printed with the bill.

Work through each step yourself before reading the model answer.

## Step 1: Requirement analysis (questions)

!!! example "Model answer: questions for the product owner"
    1. Weight precision: grams with 3 decimals? What is the maximum?
    2. Can stone weight be equal to gross weight (net = 0)? Can it be more (negative net)? → should be blocked.
    3. "Today's rate": from the rate master at the time of billing, or at the time the line is added? What if the rate changes during the day?
    4. Rounding: old gold value rounded to the rupee? Before or after deduction?
    5. Is GST applied on the full new jewellery value or on (new − old)? (A tax rule: get the answer from the PO in writing, as the finance team confirms it.)
    6. AC5: exactly equal values (balance ₹0) allowed?
    7. Is the old gold added to stock (old gold inventory) and to accounts?
    8. Can a bill with old gold be cancelled? What happens to the old gold entry?
    9. Who can change the deduction %? Is the change logged?
    10. Does the salesperson's incentive use the total before or after the old gold?

## Step 2: Test scenarios

| ID | Scenario |
|---|---|
| TS01 | Add an old gold line and calculate net weight and value correctly for 18K, 22K, 24K |
| TS02 | Validate weight inputs (blank, zero, negative, decimals, stone > gross) |
| TS03 | Apply the deduction % from Settings, including after the manager changes it |
| TS04 | Subtract old gold value from the bill total |
| TS05 | Block bills where old gold value exceeds the bill total; allow exactly equal |
| TS06 | Print the old gold receipt with the bill |
| TS07 | Old gold appears in old gold stock and in accounts |
| TS08 | Cancel a bill with old gold |
| TS09 | Role checks: only manager edits deduction %; cashier can't |
| TS10 | Regression: normal bills without old gold are unchanged |

## Step 3: Design with techniques

**Calculation check (worked out by hand first):** gross 12.500 g, stone 0.500 g, 22K rate ₹7,000/g, deduction 2%:
net = 12.000 g → 12.000 × 7,000 = ₹84,000 → × 98 / 100 = **₹82,320.00**.

| TC | Technique | Data | Expected |
|---|---|---|---|
| TC01 | EP valid | 12.500 / 0.500 / 22K / 2% | Net 12.000 g, value ₹82,320.00 |
| TC02 | EP (purity) | Same weights, 18K at ₹5,700 | 12 × 5,700 × 0.98 = ₹67,032.00 |
| TC03 | BVA | stone = gross (5.000 / 5.000) | Net 0: blocked or value 0 (per answer to Q2) |
| TC04 | BVA | stone 5.001 > gross 5.000 | Error: "Stone weight can't exceed gross weight" |
| TC05 | EP invalid | gross −1 | Error |
| TC06 | BVA (AC5) | Bill ₹82,320, old gold ₹82,320 | Allowed, balance ₹0 (per answer to Q6) |
| TC07 | BVA (AC5) | Bill ₹82,319, old gold ₹82,320 | Blocked, message from AC5 |
| TC08 | Decision/role | Cashier opens Settings › Deduction | Not allowed (also via the API: 403) |
| TC09 | State | Cancel a bill with old gold | Old gold entry reversed in stock and accounts |
| TC10 | Integration | Save the bill | Old gold stock +12.000 g (22K); accounts entry posted |

## Step 4: Test data

| Data | Value |
|---|---|
| Users | `cashier01`, `manager01` |
| Rates | 24K ₹7,640 · 22K ₹7,000 · 18K ₹5,700 (set in the rate master for the test date) |
| Settings | Deduction 2% (default) and 3% (after manager change) |
| Items | Barcode 101245 (₹1,15,000), barcode 200871 (₹40,000) |
| Customer | QA_Priya_1201, mobile 9876500001 |

## Step 5: Execute and report

During execution you find:

!!! example "Bug found"
    **Summary:** Old gold: value uses the deduction % from the time of login, not the current setting

    **Priority:** High · **Severity:** Major

    **Steps to Reproduce**

    1. Log in to the ERP QA site with valid cashier credentials (tab 1).
    2. Log in with valid manager credentials in another browser and change **Settings › Old gold deduction** from 2% to 3%. Save.
    3. In the cashier's tab, open **Billing › New bill**, add item 101245.
    4. Add an old gold line: gross 12.500, stone 0.500, 22K.

    **Expected Result**

    1. Value = 12.000 × 7,000 × 97 / 100 = ₹81,480.00 (current deduction 3%).

    **Actual Result**

    1. Value shows ₹82,320.00 (2%: the value at the cashier's login). After the cashier logs out and in again, it shows ₹81,480.00.

    **Evidence:** video, `settings` API response showing 3%, bill-calc response using 2%.

## Step 6: Regression and closure

- **Regression:** normal bills (no old gold), discounts, cancellations, the daily sales report, and old gold stock report.
- **Closure report:** 46 cases planned, 46 executed, 43 passed, 3 failed (2 fixed and verified, 1 deferred: receipt font size, Minor). Recommendation: **Go**, with the deferred bug accepted by the PO.

## What you practised

| Module | Used in this capstone |
|---|---|
| Requirements (6) | Ten questions before testing |
| Test design (10) | EP, BVA, decision/role, state |
| Test cases (11) | Scenarios → cases with worked expected values |
| Test data (13) | Rates, users, settings, items |
| Bug reports (15) | A clear Major bug with evidence |
| API/DB (19, 20) | Role check via API; stock and accounts verified |
| Reporting (16) | Closure numbers and recommendation |

## Your turn

Repeat the full process on a feature of your choice from a practice site (for example **checkout with coupon codes** on a shopping site): 8+ questions, 10 scenarios, 25+ test cases with techniques, a data sheet, execution with real bug reports, and a one-page closure report. Put it in a document. This becomes a **portfolio project** you can show in interviews.
