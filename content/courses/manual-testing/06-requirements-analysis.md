---
title: Understanding requirements: BRS, SRS, user stories and acceptance criteria
summary: Where requirements come from, how to read a user story like a tester, and a checklist of questions that finds the gaps before a single line of code is written.
part: Part 2 · Requirements and test design
minutes: 30
---

## Why requirements come first

You can only say "this is a bug" if you know what the correct behaviour is. That knowledge comes from the **requirements**. Half of all defects in real projects are not coding mistakes but **requirement problems**: rules that are missing, unclear, or that contradict each other.

## Types of requirement documents

| Document | Written by | Contains | Common in |
|---|---|---|---|
| **BRS / BRD** (Business Requirement Specification/Document) | Business analyst with the client | Business goals and needs, in business language | Large projects, service companies |
| **SRS** (Software Requirement Specification) | BA / system analyst | Detailed functional and non-functional requirements | Waterfall and V-Model projects |
| **FRS** (Functional Requirement Specification) | BA | Detailed behaviour of each function | Banking, insurance |
| **User story + acceptance criteria** | Product owner / BA | One small feature from the user's view, with testable rules | Agile projects (most companies today) |
| **Prototype / mock-up / Figma** | UX designer | How the screens look and flow | Almost every project |
| **Use case** | BA | Step-by-step interaction between user and system, with alternatives | Detailed workflows |

**Functional requirements** say what the system does ("The cashier can cancel a bill"). **Non-functional requirements** say how well it does it ("The bill list loads in under 2 seconds for 10,000 bills"; "Only managers can cancel").

## How to read a user story

A user story has this shape:

> **As a** cashier, **I want to** apply a discount to a bill, **so that** I can offer a festival offer to customers.

Then come the **acceptance criteria (AC)**, the rules that must be true for the story to be done. A common format is **Given / When / Then**:

```gherkin
AC1  Given a bill with making charges of ₹10,000
     When the cashier applies a 10% discount on making charges
     Then the making charges become ₹9,000 and GST is calculated on ₹9,000

AC2  Given a cashier
     When they enter a discount above 15%
     Then the system asks for manager approval

AC3  Given a discount was applied
     When the bill is printed
     Then the print shows the discount as a separate line
```

## The tester's question checklist

Read every story with these questions. Every "nobody knows" is a gap to raise **before** development.

| Area | Questions to ask |
|---|---|
| **Inputs** | What values are allowed? Min, max, decimals, negative, zero, blank, special characters, length? |
| **Rules** | What exactly is calculated, in what order (discount before or after GST)? Rounding? |
| **Roles** | Who can do it? What happens for a role that cannot? |
| **States** | Can it be done on a draft bill? A saved bill? A cancelled bill? |
| **Errors** | What message appears when it fails? Does anything get saved partly? |
| **Integration** | What else changes: stock, accounts, reports, incentives, SMS, print? |
| **Existing data** | What happens to bills created before this release? |
| **Limits** | How many? How long? What about the end of the month, financial year, a leap year? |
| **Non-functional** | Speed, security, audit log, mobile/tablet view, language? |
| **UI** | Is there a design? Field labels, order, mandatory marks, default values? |

!!! example "Real-time example: finding gaps in the discount story above"
    Applying the checklist to the three ACs gives these questions:

    1. **Inputs:** Is the discount a % only, or also a flat amount? Decimals (10.5%) allowed?
    2. **Rules:** Is the discount on making charges only (AC1), or can it be on the gold value too? Is the final amount rounded to the nearest rupee?
    3. **Roles:** AC2 says "manager approval". How? A pop-up for the manager's password, or a request in a queue?
    4. **States:** Can a discount be changed after the bill is saved? After it is printed?
    5. **Integration:** Does the discount reduce the **salesperson's incentive** (calculated on the sale amount)? Is it shown in the daily sales report?
    6. **Errors:** What happens at exactly 15% (AC2 says "above 15%": so 15% is allowed without approval)?

    Each answer becomes one or more test cases. Each unanswered question is a future bug.

## Testable and non-testable requirements

A requirement is **testable** if you can write a clear pass/fail check for it.

| Not testable (vague) | Testable (rewrite it) |
|---|---|
| "The page should load fast" | "The bill list loads within 2 seconds for 10,000 bills on the QA server" |
| "The system should be user-friendly" | "A new cashier can create a bill in under 2 minutes after 10 minutes of training" |
| "Show a proper error" | "Show 'Discount above 15% needs manager approval' under the discount field" |
| "Support all browsers" | "Chrome, Edge and Firefox (last 2 versions), Safari on iPad" |

When you find a vague requirement, propose a testable version and confirm it with the BA.

## The requirement review meeting (refinement / grooming)

In Agile this meeting happens every sprint. As a tester:

1. **Read the stories before the meeting.** Write your questions in the ticket as comments.
2. In the meeting, ask the questions that affect **many** test cases first.
3. Make sure answers are **written into the story** (or as comments) by the product owner, not just spoken.
4. Estimate the testing effort for each story (Module 12).

!!! tip "How to ask without sounding negative"
    Instead of "This story is wrong", say: **"To test this I need to know what should happen when the discount is exactly 15%. Should it need approval?"** You are asking for the expected result, which is your job.

## Requirement Traceability Matrix (RTM)

The **RTM** links every requirement to its test cases and to the defects found. It answers two questions for managers: *Is every requirement tested?* and *Which requirements have open bugs?*

| Req ID | Requirement | Test case IDs | Executed | Status | Defects |
|---|---|---|---|---|---|
| DISC-AC1 | 10% discount on making charges | TC_DISC_01, 02, 03 | 3/3 | Pass | – |
| DISC-AC2 | Above 15% needs approval | TC_DISC_04 – 08 | 5/5 | Fail | BUG-2041 |
| DISC-AC3 | Discount line on print | TC_DISC_09 | 0/1 | Blocked | BUG-2043 |

| Type of traceability | Direction | Use |
|---|---|---|
| **Forward** | Requirement → test cases | Every requirement is covered |
| **Backward** | Test case → requirement | No test case without a reason |
| **Bi-directional** | Both | Full coverage and impact analysis when a requirement changes |

## Practice task

Take this story and write at least **10 questions** using the checklist:

> As a customer, I want to log in with my mobile number and an OTP, so that I don't need a password.

Then rewrite the vague requirement "The OTP should expire quickly" into a testable one.

## Interview questions

!!! interview "Q: What do you do when the requirements are unclear?"
    "I list my questions with examples and send them to the BA or product owner, or raise them in refinement. I get the answers written in the story. If there is no answer before testing, I test with my best understanding, note the assumption in the test cases, and raise it as a risk."

!!! interview "Q: What is an RTM and why is it used?"
    "A Requirement Traceability Matrix maps requirements to test cases and defects. It shows that every requirement is covered, the execution status per requirement, and which test cases to rerun when a requirement changes."

!!! interview "Q: What are acceptance criteria?"
    "The conditions a user story must meet to be accepted as done, usually written as Given/When/Then. Testers use them as the base for test scenarios and add negative and edge cases around them."

!!! interview "Q: Functional vs non-functional requirements?"
    "Functional requirements describe what the system does, like 'apply a discount'. Non-functional ones describe how well it does it: performance, security, usability, compatibility."
