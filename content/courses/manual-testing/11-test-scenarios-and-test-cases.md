---
title: Writing test scenarios and test cases
summary: The difference between a scenario and a test case, the standard test case template, how to write good steps and expected results, and a complete worked set for a real feature.
part: Part 2 · Requirements and test design
minutes: 35
---

## Scenario, test case, test script

| Term | What it is | Example |
|---|---|---|
| **Test scenario** | **What** to test: one line, a feature or situation | "Verify a cashier can apply a discount to a bill" |
| **Test case** | **How** to test it: steps, data and expected result | Steps 1–6 with "discount 10%" and "making charges become ₹9,000" |
| **Test script** | An automated test case (code) | A Selenium/Playwright test |
| **Test suite** | A group of test cases | "Billing regression suite" |

One scenario usually becomes **several** test cases (positive, negative, boundary).

## Step 1: write scenarios from the requirement

Start broad. For the story "Apply a discount on a bill" (Module 6):

| ID | Scenario |
|---|---|
| TS_DISC_01 | Verify discount within the cashier's limit is applied directly |
| TS_DISC_02 | Verify discount above the limit asks for manager approval |
| TS_DISC_03 | Verify invalid discounts are rejected |
| TS_DISC_04 | Verify GST is calculated after the discount |
| TS_DISC_05 | Verify the discount appears on the printed bill |
| TS_DISC_06 | Verify the discount is shown in the daily sales report |
| TS_DISC_07 | Verify the salesperson's incentive uses the discounted amount |

Scenarios are quick to review with the BA: "Did I miss anything?" is easier to answer for 7 lines than for 60 test cases.

## Step 2: the test case template

| Field | What to write |
|---|---|
| **Test case ID** | Unique, meaningful: `TC_DISC_04` |
| **Module / feature** | Billing › Discount |
| **Requirement / story ID** | RTL-18333 AC2 (for traceability) |
| **Title (summary)** | Short and specific: "Discount of 15.01% asks for manager approval" |
| **Pre-conditions** | What must be true first: "Logged in as cashier; a bill with one item is open" |
| **Test data** | The exact values: "Item barcode 101245, discount 15.01%" |
| **Steps** | Numbered, one action per step |
| **Expected result** | Exact and checkable |
| **Actual result** | Filled during execution |
| **Status** | Pass / Fail / Blocked / Not run |
| **Priority** | High / Medium / Low (how important to run) |
| **Type** | Positive / Negative / Boundary / UI |
| **Defect ID** | Linked bug if it failed |
| **Author, date, executed by** | Who and when |

## Step 3: write the steps and expected results well

| Bad | Why it's bad | Good |
|---|---|---|
| "Check discount works" | Not a step, not checkable | "Enter 10 in the Discount % field and press Tab" |
| "Expected: should work properly" | What is "properly"? | "Making charges change from ₹10,000.00 to ₹9,000.00; GST shows ₹270.00" |
| "Login and create bill and add discount and save" | Many actions in one step | One action per step |
| "Enter some discount" | Not repeatable | "Enter 15.01" |
| Steps that depend on another test case's leftovers | Fails when run alone | Put what you need in the pre-conditions |

!!! tip "The 'new joiner' test"
    A good test case can be run by a new team member who has never seen the feature, and they reach the same result as you. If they would need to ask you anything, add it to the test case.

## A complete worked example

**TC_DISC_04 · Discount of 15.01% asks for manager approval** · Priority: High · Type: Boundary

**Pre-conditions:** The cashier user `cashier01` exists with a discount limit of 15%. The manager user `manager01` exists. Item with barcode 101245 is in stock with making charges ₹10,000.

**Test data:** Barcode 101245 · Discount 15.01

| Step | Action | Expected result |
|---|---|---|
| 1 | Log in to the QA site as `cashier01` | Dashboard opens |
| 2 | Go to **Billing › New bill** | An empty bill opens |
| 3 | Scan or enter barcode **101245** | Item added; making charges ₹10,000.00 |
| 4 | Enter **15.01** in **Discount %** and press Tab | Message "Discounts above 15% need manager approval"; the **Request approval** button appears; the discount is **not** applied yet |
| 5 | Click **Request approval** | Manager approval pop-up opens |
| 6 | Enter `manager01` credentials and click **Approve** | Discount applied: making charges ₹8,499.00; GST recalculated on the new amount; the bill shows "Approved by manager01" |

## Step 4: cover the right mix

For every feature, check you have:

| Kind | Example for the discount feature |
|---|---|
| Positive | 10% applied directly |
| Negative | −5, "abc", 45% rejected with the right messages |
| Boundary | 0, 15, 15.01, 30, 30.01 |
| Role | Manager has a higher limit; a cashier without discount rights sees no field |
| State | Discount on a saved / printed / cancelled bill |
| Integration | Print, sales report, incentive, accounts entries |
| UI | Field label, alignment, the error under the field, Tab order |
| Non-functional | Recalculation is instant; works on the store tablet |

## Step 5: review and maintain

- **Peer review:** a colleague reviews your cases against the story. Fix gaps before execution.
- **BA review:** for complex rules, the BA confirms the expected results.
- **Maintain:** when a requirement changes, update the affected cases (the RTM tells you which). After every production bug, add a test case for it.

## Where test cases live

| Tool | Notes |
|---|---|
| Excel / Google Sheets | Common in small teams; easy to start |
| TestRail | Popular test management tool: suites, runs, reports |
| Zephyr / Xray (inside Jira) | Test cases linked to Jira stories and bugs |
| Azure Test Plans | In Azure DevOps projects |
| qTest, PractiTest | Other test management tools |

[TestRail free trial](https://www.testrail.com/){.dl}

## How many test cases are enough?

There is no fixed number. You have enough when: every acceptance criterion is covered, every input field has EP/BVA/negative cases, the risky integrations are covered, and the reviewer can't find a missing situation. A typical medium story has **15–40** test cases.

## Practice task

Write the full set of test cases (scenarios first) for: **"Login with username and password; account locks after 5 wrong attempts for 30 minutes; 'Remember me' keeps the user logged in for 7 days."** Aim for 25+ test cases using the template, with at least 5 boundary and 8 negative cases.

## Interview questions

!!! interview "Q: Test scenario vs test case?"
    "A scenario is a one-line description of what to test, like 'verify login with valid credentials'. A test case is the detailed how: pre-conditions, steps, test data and expected results. One scenario usually becomes several test cases."

!!! interview "Q: What are the fields of a test case?"
    "ID, title, requirement ID, module, pre-conditions, test data, steps, expected result, actual result, status, priority, type, and linked defect."

!!! interview "Q: What makes a good test case?"
    "It's traceable to a requirement, specific, independent, repeatable, has one action per step and a precise expected result, and anyone in the team can execute it the same way."

!!! interview "Q: How many test cases did you write per day?"
    "It depends on complexity. For a medium story with clear acceptance criteria, around 30 to 50 detailed test cases a day; for complex calculations, fewer, because each needs worked-out expected values."
