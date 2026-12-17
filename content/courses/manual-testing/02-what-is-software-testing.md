---
title: What is software testing?
summary: What testing really is, why companies pay testers, what a tester does all day, and the words you must use correctly from day one.
part: Part 1 · Foundations
minutes: 25
---

## Software, in one minute

**Software** is a set of instructions that tells a computer what to do. The billing screen in a jewellery shop, the UPI app on your phone, the website where you book train tickets: all are software.

Software is written by people, and people make mistakes. A developer may forget a rule, misunderstand the requirement, or change one screen and break another. **Testing exists because mistakes are normal.**

## What is software testing?

> **Software testing** is checking that software does what it should, does not do what it should not, and finding the problems before the customer does.

There are two halves to that sentence:

1. **Verification of the requirement:** does the feature work as written? (A 10% discount on ₹50,000 gives ₹45,000.)
2. **Finding problems nobody wrote down:** what happens with a 0% discount, a 100% discount, a negative discount, the letter "A" in the discount box, or two cashiers applying a discount to the same bill at the same time?

A good tester does both. The second half is where most real bugs are found.

## Why companies pay for testing

| Without testing | Real cost |
|---|---|
| A billing app calculates GST wrongly | The shop pays penalties and must correct hundreds of invoices |
| A bank app shows another customer's balance | Loss of customer trust, regulator action |
| An e-commerce sale page crashes at 12:00 on sale day | Lost sales worth crores in one hour |
| A hospital app records the wrong dose unit | Risk to a patient's life |

There is also a simple money rule: **the later a bug is found, the more it costs to fix.**

| Bug found during | Relative cost to fix |
|---|---|
| Requirement review | 1× (change a sentence) |
| Development | ~5× (change code) |
| Testing | ~10× (change code, retest, re-deploy to QA) |
| Production (live) | 30–100× (hotfix, customer support, data correction, reputation) |

That is why testers are now involved from the very first requirement meeting, not only at the end. This is called **shift-left testing**.

!!! example "Real-time example: a jewellery ERP"
    The story says: "Staff incentive = 1% of the sale amount." The tester asks in the review meeting: *Is the sale amount before or after GST? Before or after discount? What if the bill is cancelled the next day? Is the incentive for the salesperson or for the cashier who billed it?* Four questions in a 30-minute meeting prevent four bugs that would each take days to find and fix after release.

## What does a tester do all day?

A typical day for a tester in an Agile team:

| Time | Activity |
|---|---|
| 10:00 | **Daily stand-up** (15 min): what I tested yesterday, what I test today, what is blocking me |
| 10:15 | Retest bugs that developers fixed yesterday |
| 11:00 | Test a new story: run the test cases, explore around them |
| 13:00 | Lunch |
| 14:00 | Report the bugs found, with steps, screenshots and network details |
| 15:00 | **Refinement meeting**: read the next sprint's stories and ask questions |
| 16:00 | Write test cases for the next stories |
| 17:00 | Run the regression checklist on the build that will go to UAT |
| 18:00 | Send the daily status: what was tested, bugs found, what is pending |

## Manual testing and automation testing

| | Manual testing | Automation testing |
|---|---|---|
| Who runs the test | A person, using the application | A program (Selenium, Playwright) |
| Best for | New features, exploring, usability, one-time checks | Regression: the same checks on every build |
| Speed | Slow for repeated checks | Very fast once written |
| Finds | New, unexpected bugs | Bugs in things that used to work |
| Needs | Testing knowledge | Testing knowledge **plus** programming |

Automation does not replace manual testing; it replaces **repetition**. Every good automation tester is first a good manual tester, because a program can only check what a person decided to check. That is why this course comes before the Selenium and Playwright courses.

## Words you must use correctly

Interviewers check these words on purpose. Use them correctly from day one.

| Term | Meaning | Example |
|---|---|---|
| **Error (mistake)** | A human action that is wrong | The developer typed `>` instead of `>=` |
| **Defect / bug** | The fault in the code or document caused by the error | The check `amount > 200000` is in the code |
| **Failure** | What the user sees when the defect runs | A bill of exactly ₹2,00,000 in cash is allowed, though the law says it must be blocked |
| **Verification** | "Are we building the product right?" Checking documents and work against the specification, often without running the code (reviews, walkthroughs) | Reviewing the requirement and the design |
| **Validation** | "Are we building the right product?" Running the software to see that it meets the user's real need | Testing the billing screen with real-like bills |
| **QA (Quality Assurance)** | Improving the **process** so fewer defects are made | Code review rules, definition of done, checklists |
| **QC (Quality Control)** | Checking the **product** to find defects | Running test cases, reporting bugs |
| **Testing** | A QC activity: executing the software to find defects and give information | |

!!! tip "One sentence to remember"
    A human makes an **error**, which leaves a **defect** in the code, which causes a **failure** when the user runs it.

## Qualities of a good tester

- **Curious:** "What happens if…?" is your most useful question.
- **Detail-minded:** ₹1,99,999.99 and ₹2,00,000 are different test cases.
- **A clear writer:** a bug report a developer can reproduce in one try.
- **A user's mind:** you think like a cashier who is in a hurry, not like the developer.
- **Diplomatic:** you report the bug, not the person. "The total is wrong when…" never "You made a mistake".
- **Business knowledge:** a tester who understands GST, old-gold exchange or EMI finds bugs others miss.

## Practice task

Open any shopping website you use, and in 20 minutes write down:

1. Five things the **Search** box should do (the requirement half).
2. Ten unusual inputs you would try in it (the finding-problems half). For example: a 300-character text, only spaces, an emoji, `<script>`, a product code, a misspelled word.

## Interview questions

!!! interview "Q: What is software testing?"
    "Testing is the process of checking that the software meets the requirements and the user's needs, and finding defects before release. It gives the team information about the quality and the risk of releasing."

!!! interview "Q: Why is testing needed?"
    "Because people make mistakes. Testing finds them early, when they are cheap to fix; it protects the company's money and reputation, and gives confidence that the product is ready."

!!! interview "Q: What is the difference between error, defect and failure?"
    "An error is a human mistake, a defect is the fault it leaves in the code, and a failure is the wrong behaviour the user sees when that code runs."

!!! interview "Q: Verification vs validation?"
    "Verification asks 'are we building it right?': reviews of documents and design against the specification. Validation asks 'are we building the right thing?': running the software against the user's need."

!!! interview "Q: QA vs QC?"
    "QA improves the process to prevent defects; QC checks the product to find them. Testing is part of QC."
