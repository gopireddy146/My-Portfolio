---
title: Test plan, test strategy and estimation
summary: What goes into a test plan, how it differs from a test strategy, how to estimate testing effort, and how risk-based testing decides what to test first.
part: Part 3 · Planning, execution and defects
minutes: 30
topics: Test strategy vs test plan: who writes each, and what each answers | What goes into a test plan: scope, approach, entry and exit criteria, schedule, risks, approvals | A filled-in test plan for a real release | Estimation method 1: work breakdown (the most common) | Estimation method 2: three-point estimation | Estimation method 3: past data and ratios, and estimating in Agile | Risk-based testing: risk = likelihood × impact, and what to test first
---

## Test strategy and test plan

| | Test strategy | Test plan |
|---|---|---|
| Level | Organisation or product (long-term) | One project or release |
| Answers | **How** we test in general: types, tools, standards | **What, when, who** for this release |
| Written by | Test manager / QA head | Test lead (testers contribute) |
| Changes | Rarely | Every release |
| Example | "All web products: Chrome + Edge, automation in Playwright, bugs in Jira" | "Release 4.2: billing discounts, 2 testers, 6 days, UAT on 14th" |

In small Agile teams there may be no separate document; the plan is a page in Confluence or the wiki. The **content** is still the same.

## What goes into a test plan

The IEEE 829 standard lists these sections. Real plans are shorter, but cover the same ideas:

| Section | What to write (example: release 4.2) |
|---|---|
| **Identifier and introduction** | TP-4.2 · Testing of discount and approval features |
| **Test items** | Billing module, approvals, print layout, sales report |
| **Features to be tested** | Discount %, manager approval, GST after discount, print, report, incentive impact |
| **Features not to be tested** | Old gold exchange (unchanged), mobile app (next release) |
| **Approach** | Functional + regression of billing; exploratory session on approvals; automated regression suite run |
| **Pass/fail criteria** | A test passes if actual = expected |
| **Entry criteria** | Build on QA, smoke test passed, test data loaded |
| **Exit criteria** | 100% of planned tests run; 0 open critical/high bugs; regression ≥ 98% pass |
| **Suspension and resumption** | Suspend if the smoke test fails or a blocker stops > 30% of tests; resume after a fixed build |
| **Deliverables** | Test cases, execution report, defect report, test summary report |
| **Environment** | QA server URL, Chrome and Edge, bill printer model, test users per role |
| **Responsibilities** | Tester A: discounts and print; Tester B: approvals, reports, regression |
| **Schedule** | Design 2 days; execution 3 days; regression 1 day; UAT support 2 days |
| **Risks and contingencies** | Late build → reduce to high-priority cases; printer unavailable → test print preview, then print on UAT |
| **Approvals** | QA lead, project manager, product owner |

## Estimation: how long will testing take?

Managers always ask "How many days do you need?". Estimate with a method, not a guess.

### Method 1: work breakdown (most common)

Break the work into tasks and estimate each:

| Task | Effort |
|---|---|
| Requirement analysis and questions | 4 h |
| Test scenarios and test cases (40 cases) | 8 h |
| Test data preparation | 2 h |
| Execution (40 cases × ~10 min) | 7 h |
| Defect reporting and retesting (expected ~8 bugs) | 5 h |
| Regression of billing | 6 h |
| Reporting | 1 h |
| **Total** | **33 h ≈ 4.5 days for one tester** |

Add a **buffer of 15–20%** for environment problems, unclear requirements and retests.

### Method 2: three-point estimation

For each task give an optimistic (O), most likely (M) and pessimistic (P) time:

```text
Estimate = (O + 4 × M + P) / 6
Example: O = 3 days, M = 5 days, P = 10 days  →  (3 + 20 + 10) / 6 = 5.5 days
```

### Method 3: past data and ratios

"Last release, testing took about 40% of development effort." Useful as a cross-check, not alone.

### In Agile

Testing effort is included in each story's **story points**, or estimated in hours for the testing sub-task on the board. Give the testing estimate in refinement or planning, so the story's estimate includes testing.

## Risk-based testing

When time is short, test the most important and most likely-to-break things first.

```text
Risk = likelihood of failure × impact if it fails
```

| Feature | Likelihood | Impact | Risk | Priority |
|---|---|---|---|---|
| GST calculation after discount | High (new code) | High (legal, money) | **High** | Test first, deeply |
| Manager approval | High (new) | Medium | High | Test first |
| Discount line on print | Medium | Medium | Medium | Test second |
| Discount colour on screen | Low | Low | Low | Test if time allows |

**Likelihood goes up with:** new code, complex logic, many integrations, a history of bugs, rushed development. **Impact goes up with:** money, legal, security, many users, no workaround.

## Practice task

Write a one-page test plan (using the table of sections above) for **"Customers can pay part of a bill with loyalty points"**, and an estimate using work breakdown plus a 15% buffer.

## Interview questions

!!! interview "Q: What is a test plan? What does it contain?"
    "A document that describes the scope, approach, resources, schedule, environments, entry and exit criteria, risks and deliverables of testing for a release. It's prepared by the test lead and approved by stakeholders."

!!! interview "Q: Test plan vs test strategy?"
    "The strategy is the general, long-term approach for the organisation or product; the plan applies it to one project or release with specific scope, people and dates."

!!! interview "Q: How do you estimate testing effort?"
    "I break the work into tasks: analysis, design, data, execution, defect retests, regression and reporting, estimate each from experience or past data, and add a 15–20% buffer. For uncertain items I use three-point estimation."

!!! interview "Q: What would you do if you don't have enough time to test everything?"
    "Use risk-based testing: prioritise the features with the highest impact and likelihood of failure, inform the lead of what won't be covered, and get agreement on the accepted risk."
