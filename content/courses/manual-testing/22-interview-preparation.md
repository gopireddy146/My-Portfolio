---
title: Interview preparation: questions, project story and resume
summary: How manual testing interviews run, 60 frequently asked questions with model answers, scenario questions, how to explain your project in 2 minutes, and a resume checklist.
part: Part 5 · Career
minutes: 50
topics: How a testing interview usually runs: the rounds and what each one checks | Fundamentals, questions 1–14: what testing is, error vs defect vs failure, verification vs validation, SDLC, STLC, V-Model, Waterfall vs Agile, the 7 principles, entry and exit criteria | Levels and types, questions 15–28: unit to UAT, smoke vs sanity, retesting vs regression, black, white and grey box, positive and negative testing, load vs stress, compatibility and accessibility | Test design and documentation, questions 29–41: scenario vs test case, BVA, equivalence partitioning, decision tables, state transition, RTM, test plan vs strategy, estimation, risk-based testing, test data | Defects and reporting, questions 42–50: defect life cycle, severity vs priority with examples, a good bug report, bugs the developer can't reproduce or rejects, defect leakage, test summary report | Agile, API and SQL, questions 51–60: Scrum events, the tester's role, Definition of Done, story points, testing pyramid, status codes, PUT vs PATCH, what to check in an API, duplicates and joins in SQL | Scenario questions and how to think: test cases for a login page, too little time, a critical bug on release day, a bug missed in production, no requirements | Explain your project in 2 minutes: a 6-step answer with a sample you can adapt | Resume checklist for testers | Final checklist before the interview
---

## How a testing interview usually runs

| Round | What they check | How to prepare |
|---|---|---|
| Online test / screening | Basics, logic, sometimes SQL | Modules 2–16, the SQL module |
| Technical round 1 | Concepts, test design, bug reports, Agile | This page; practise answers out loud |
| Technical round 2 / manager | Your project, scenarios, how you handle problems | Your project story; scenario answers |
| HR | Communication, salary, joining, attitude | Clear, honest, positive |

!!! tip "The three rules of a good answer"
    1. **Define** in one sentence. 2. **Give an example** from a project (yours, or the jewellery billing examples in this course). 3. **Stop.** Don't talk for five minutes; let them ask the next question.

## Fundamentals (Modules 2–5)

| # | Question | Model answer |
|---|---|---|
| 1 | What is software testing? | Checking that software meets requirements and user needs, and finding defects before release; it gives information about quality and risk |
| 2 | Why is testing needed? | People make mistakes; finding them early saves money, protects reputation and gives confidence to release |
| 3 | Error vs defect vs failure | Human mistake → fault in the code → wrong behaviour the user sees |
| 4 | Verification vs validation | Building it right (reviews against specs) vs building the right thing (running it against user needs) |
| 5 | QA vs QC vs testing | Process improvement vs product checking; testing is a QC activity |
| 6 | SDLC phases | Requirements, analysis/planning, design, development, testing, deployment, maintenance |
| 7 | STLC phases | Requirement analysis, test planning, test case design, environment setup, execution, closure |
| 8 | V-Model | Each development phase has a matching test level; testing is planned from requirements |
| 9 | Waterfall vs Agile | Sequential with late testing vs iterative sprints with continuous testing and feedback |
| 10 | Seven principles | Presence of defects, exhaustive impossible, early testing, clustering, pesticide paradox, context, absence-of-errors fallacy |
| 11 | Static vs dynamic testing | Reviewing without running code vs executing the software |
| 12 | When to start testing? | From requirements: early testing (shift-left) |
| 13 | When to stop testing? | When exit criteria are met: planned tests run, no open critical defects, risk accepted, or deadline with agreed risk |
| 14 | Entry and exit criteria | Conditions to start / finish a phase, e.g. smoke passed / 0 critical bugs open |

## Levels and types (Modules 7–9)

| # | Question | Model answer |
|---|---|---|
| 15 | Levels of testing | Unit, integration, system, acceptance |
| 16 | Integration testing approaches | Big bang, top-down (stubs), bottom-up (drivers), sandwich |
| 17 | Smoke vs sanity | Broad check that a new build is testable vs narrow check of a changed area |
| 18 | Retesting vs regression | Rerun the failed case after a fix vs check unchanged features still work |
| 19 | Black, white, grey box | No code knowledge / full code / partial (DB, APIs) |
| 20 | Exploratory vs ad-hoc | Structured learning-and-testing with a charter vs informal, unplanned testing |
| 21 | Positive vs negative testing | Valid inputs accepted vs invalid inputs rejected safely |
| 22 | Alpha vs beta | Internal users before release vs real users in the real environment |
| 23 | UAT | Business users confirm the system meets their needs before go-live |
| 24 | Load vs stress | Expected peak vs beyond the limit to find the breaking point |
| 25 | Functional vs non-functional | What it does vs how well (speed, security, usability…) |
| 26 | End-to-end testing | A complete business flow across all systems as a user does it |
| 27 | Compatibility testing | Browsers, OS, devices, screen sizes, versions |
| 28 | Accessibility testing | Usable by people with disabilities: keyboard, screen reader, contrast, WCAG |

## Test design and documentation (Modules 6, 10–13)

| # | Question | Model answer |
|---|---|---|
| 29 | Test scenario vs test case | One-line what vs detailed how with steps, data, expected result |
| 30 | Fields of a test case | ID, title, requirement, pre-conditions, data, steps, expected, actual, status, priority, defect |
| 31 | BVA example | Age 18–60: test 17, 18, 19, 59, 60, 61 |
| 32 | Equivalence partitioning | Groups that behave the same; one value from each valid and invalid group |
| 33 | Decision table | For combinations of conditions; each column is a test case |
| 34 | State transition | For status flows; test valid and important invalid transitions |
| 35 | Error guessing | Experience-based tests: blanks, special characters, double-clicks, edge dates |
| 36 | What is an RTM? | Maps requirements to test cases and defects for coverage and impact |
| 37 | Test plan contents | Scope, approach, criteria, resources, schedule, environment, risks, deliverables |
| 38 | Test plan vs strategy | Release-specific vs organisation-level |
| 39 | How to estimate | Work breakdown + buffer; three-point; past data |
| 40 | Risk-based testing | Prioritise by likelihood × impact |
| 41 | Test data sources | Created via UI, SQL/API scripts, masked production copies |

## Defects and reporting (Modules 14–16)

| # | Question | Model answer |
|---|---|---|
| 42 | Defect life cycle | New → Assigned → Open → Fixed → Retest → Verified → Closed; Reopened, Rejected, Duplicate, Deferred |
| 43 | Severity vs priority | Impact (tester) vs urgency (business) |
| 44 | High severity, low priority | Crash on a rare extreme input |
| 45 | Low severity, high priority | Company name misspelled on invoices |
| 46 | Good bug report | Title, environment, severity/priority, steps, expected, actual, evidence, links |
| 47 | Bug not reproducible by dev | Re-verify, add video/data/logs, show live; note conditions |
| 48 | Developer rejects a valid bug | Refer to requirement, provide evidence, involve BA/PO to decide calmly |
| 49 | Defect leakage | Bugs found after testing ÷ total |
| 50 | Test summary report | Scope, results, defects, risks, go/no-go recommendation |

## Agile, API and SQL (Modules 17–20)

| # | Question | Model answer |
|---|---|---|
| 51 | Scrum events | Planning, daily stand-up, refinement, review, retrospective |
| 52 | Tester's role in Scrum | Refine stories, testable AC, early test design, test in sprint, regression, DoD |
| 53 | Definition of Done | Code reviewed, unit tests, AC tested and passed, no critical bugs, PO accepted |
| 54 | Story points | Relative estimate of effort/complexity, including testing |
| 55 | Testing pyramid | Many unit, fewer API, few UI tests |
| 56 | Status codes 200, 201, 400, 401, 403, 404, 500 | OK, Created, Bad request, Not authenticated, Forbidden, Not found, Server error |
| 57 | PUT vs PATCH | Replace whole vs update part |
| 58 | What do you check in an API? | Status, body vs contract, errors, auth, data saved, time |
| 59 | Find duplicates in SQL | `GROUP BY col HAVING COUNT(*) > 1` |
| 60 | INNER vs LEFT JOIN | Only matches vs all left rows plus matches |

## Scenario questions (how to think)

!!! interview "Q: Write test cases for a login page."
    Group them out loud: **functional** (valid login, each role lands on the right page), **negative** (wrong password, unknown user, blank fields, SQL-like input), **boundary** (password length limits), **security** (lock after N attempts, password masked, no password in URL, session expiry, Back after logout), **UI** (labels, tab order, show-password icon, error placement), **usability** (Enter submits, remember me), **compatibility** (browsers, mobile), **performance** (login time under load).

!!! interview "Q: You have 1 day to test a release that needs 3 days. What do you do?"
    "Prioritise by risk: core flows, new and changed features, high-defect areas; run the automated regression if available; tell the lead early what will not be covered and get the risk accepted in writing; and suggest what to test after release."

!!! interview "Q: You found a critical bug on release day. What do you do?"
    "Report it immediately with full evidence, inform the lead and PO directly (not only in Jira), explain the impact and whether there's a workaround, and support the go/no-go decision with facts. The business decides; I make sure they decide with the full picture."

!!! interview "Q: A bug you missed was found in production. How do you handle it?"
    "Own it, help reproduce and verify the fix quickly, then find why it was missed (missing scenario, data, environment difference) and add a test case or checklist item so it doesn't happen again."

!!! interview "Q: How do you test a feature with no requirements?"
    "Talk to the PO, developers and users; use similar existing features, competitors and common sense as the 'oracle'; do exploratory testing; write down my assumptions and get them confirmed."

## Explain your project in 2 minutes

Interviewers almost always ask "Tell me about your project". Use this structure, with your own real details in place of the example:

1. **The product (20 s):** "A retail ERP for jewellery stores: billing, inventory, schemes, staff incentives and reports."
2. **The team and process (15 s):** "Agile Scrum, 2-week sprints, 6 developers, 2 testers, Jira."
3. **Your modules (20 s):** "I own testing of billing, inventory and reports."
4. **What you do (30 s):** "I review stories in refinement, write test cases in Excel/TestRail, test the UI, check APIs in the Network tab and Postman, verify data with SQL, report bugs in Jira, and run regression before each release."
5. **One achievement with a number (20 s):** "I found a GST-before-discount calculation bug before UAT that would have affected every discounted bill."
6. **What you're learning (15 s):** "I'm automating our regression with Selenium/Playwright."

Practise it until it takes 2 minutes without notes.

## Resume checklist for testers

- [x] Title: "QA Engineer / Software Test Engineer", with years of experience
- [x] A 3-line summary: domain, testing types, tools
- [x] Skills grouped: Testing (functional, regression, API, DB, Agile), Tools (Jira, Postman, SQL, TestRail), Automation (if any)
- [x] Project section: product, your role, responsibilities with verbs (designed, executed, reported, verified), one result with a number
- [x] No skill you can't answer two questions about
- [x] One page for 0–3 years; no photo needed unless asked; consistent dates; a professional email
- [x] A link to your portfolio (this site!) and GitHub with your practice projects

## Final checklist before the interview

- [x] Revise this page and the interview questions at the end of each module
- [x] Practise the 2-minute project story out loud
- [x] Prepare 2 real bugs you found and how you found them
- [x] Know your project's tools, sprint length, team size and release frequency
- [x] Prepare 2 questions to ask them ("How do testers and developers work together here?", "What does the testing process look like for a release?")

Good luck. You are ready for the automation courses next: **Selenium with Java** and **Playwright with TypeScript**.
