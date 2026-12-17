---
title: Test data and test environments
summary: How to plan and create test data, keep it safe and reusable, and work with dev, QA, staging and production environments and builds.
part: Part 3 · Planning, execution and defects
minutes: 25
---

## Why test data matters

A test is only as good as its data. "Apply a discount" passes with a ₹10,000 item, but the real bug appears only with an item that has **stone charges, 22-carat gold and a customer with a loyalty card**. Many escaped bugs are really **missing test data**.

## Kinds of test data

| Kind | Purpose | Example |
|---|---|---|
| **Valid (positive)** | Normal use | Customer "Priya Sharma", mobile 9876543210 |
| **Invalid (negative)** | Error handling | Mobile "98765", email "priya@" |
| **Boundary** | Edges | Name of 50 characters; cash bill ₹1,99,999.99 |
| **Special / unusual** | Robustness | Names with apostrophes (D'Souza), Unicode (తెలుగు), emoji |
| **Volume** | Lists, search, performance | 10,000 bills for the report filters |
| **Role-based** | Permissions | Users: cashier, manager, admin, read-only auditor |
| **State-based** | Status rules | A draft bill, a paid bill, a cancelled bill, a delivered order |
| **Date-based** | Time rules | Bills from last financial year; 29 Feb; 31 March |

## Where test data comes from

| Source | Good | Watch out |
|---|---|---|
| Created by hand in the app | Realistic, uses the real flows | Slow for large amounts |
| SQL scripts / API calls | Fast, repeatable | Can create data the app would never allow |
| Copy of production (masked) | Most realistic | **Must be masked**: real names, phones, PAN, Aadhaar, card numbers removed |
| Generated (tools, Excel formulas) | Volume quickly | Can look unrealistic |
| Shared "golden" data set | Everyone uses known records | Someone may change it; keep a reset script |

!!! warning "Never use real customer data in testing"
    Real customers' names, mobile numbers, addresses, Aadhaar/PAN or card numbers must not be used in QA, in screenshots or in bug reports. Laws such as India's Digital Personal Data Protection Act require personal data to be protected. Use made-up data, or production copies that have been **masked** by the DBA.

## Making test data repeatable

- Keep a **test data sheet**: which record is used by which test case.
- Prefix your data so it's easy to find and clean: customer name `QA_Priya_0412`.
- Don't depend on data another tester may change. Create your own, or agree on owners.
- For tests that change data (cancel, delete), create fresh data each time.
- Ask for a **data reset** script for the QA database before big regression runs.

## Environments

| Environment | Purpose | Who | Data |
|---|---|---|---|
| **Local** | Developer's own machine | Developer | Anything |
| **Dev** | Integration of all developers' code | Developers | Test data |
| **QA / Test** | System testing | Testers | Test data |
| **Staging / UAT / Pre-production** | Final checks, UAT, performance | Testers, business users | Masked copy of production |
| **Production (Live)** | Real use | Customers | Real data |

!!! example "Real-time example: why an environment difference hides bugs"
    Bills print perfectly on QA. On production, the GST number is cut off. The reason: production uses a different printer template with a narrower column. **Staging** exists so the last tests run on a copy of production's settings, templates and data.

## Builds and versions

A **build** is a version of the application compiled and deployed for testing. It has a number such as `4.2.0-build.118` or a date.

| Term | Meaning |
|---|---|
| **Build / version number** | Which code you are testing. Always write it in bug reports |
| **Release** | A build that goes to customers |
| **Release notes** | What changed in this build: features, fixed bugs, known issues |
| **Hotfix** | An urgent fix released to production outside the normal cycle |
| **CI/CD pipeline** | Automatic build and deployment after code is merged (Jenkins, GitHub Actions, Azure DevOps) |

**Every time a new build arrives:** read the release notes → run the smoke test → retest the fixed bugs listed → continue planned testing.

## Practice task

For the feature **"Cancel a bill and refund the customer"**, make a test data sheet with at least 10 records covering roles, bill states, payment modes (cash, UPI, card, mixed), dates (today, yesterday, last month) and amounts (small, boundary, large).

## Interview questions

!!! interview "Q: How do you prepare test data?"
    "From the test cases: for each case I list the data needed, covering valid, invalid, boundary, role and state-based records. I create it through the application or with SQL/API scripts, label it with a QA prefix, and keep a data sheet so tests are repeatable."

!!! interview "Q: What environments have you worked on?"
    "Dev, QA, staging/UAT and production. I test in QA, support UAT in staging, and on release night do a smoke test on production with read-only or approved test accounts."

!!! interview "Q: Can you use production data for testing?"
    "Only if it's masked. Real personal and financial data must not be used in test environments or bug reports; we use anonymised copies or made-up data."
