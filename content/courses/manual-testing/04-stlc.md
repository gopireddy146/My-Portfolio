---
title: STLC: the six phases of testing
summary: The Software Testing Life Cycle step by step, with the entry criteria, activities, deliverables and exit criteria of each phase.
part: Part 1 · Foundations
minutes: 25
---

## What is the STLC?

The SDLC is how the whole team builds software. The **Software Testing Life Cycle (STLC)** is the testing part of it: the steps testers follow, from reading the requirement to closing the testing.

```text
1. Requirement analysis → 2. Test planning → 3. Test case design → 4. Environment setup → 5. Test execution → 6. Test closure
```

Each phase has:

- **Entry criteria:** what must be ready before the phase starts.
- **Activities:** what you do.
- **Deliverables:** what you produce.
- **Exit criteria:** what must be true to finish the phase.

## 1. Requirement analysis

**Goal:** understand **what** to test, and find unclear or missing requirements early.

| | |
|---|---|
| **Entry** | Requirement documents (BRS/SRS) or user stories with acceptance criteria |
| **Activities** | Read every requirement; identify testable and non-testable requirements; list questions; meet the BA/product owner; decide the types of testing needed; check automation candidates |
| **Deliverables** | Query list (questions and answers), list of testable requirements, first version of the RTM (traceability matrix) |
| **Exit** | All questions answered or noted as risks; the team agrees what is in scope |

!!! example "Real-time example"
    Requirement: *"The system should allow a cashier to apply a discount."*
    The tester's questions: Is the discount a % or an amount? What is the maximum? Can a cashier give any discount, or is there a limit above which a manager must approve? Is the discount on making charges only, or on the gold value too? Is GST calculated before or after the discount? Is it shown on the printed bill?
    **None** of these are in the one-line requirement, and each one is a future bug if nobody asks.

## 2. Test planning

**Goal:** decide **how** testing will be done: scope, approach, people, time, tools, risks.

| | |
|---|---|
| **Entry** | Requirements analysed, project plan available |
| **Activities** | Define scope (in and out); choose test types; estimate effort; assign people; plan environments and test data; identify risks; define entry/exit criteria for execution |
| **Deliverables** | **Test plan** document (or a test strategy section in the project's wiki); effort estimate |
| **Exit** | Test plan reviewed and approved by the lead / manager |

You will write a test plan in Module 12.

## 3. Test case design (test development)

**Goal:** write the actual tests.

| | |
|---|---|
| **Entry** | Requirements and test plan ready |
| **Activities** | Write test scenarios, then test cases with steps and expected results; prepare test data; map every test case to a requirement in the RTM; review test cases with peers or the BA |
| **Deliverables** | Test scenarios, test cases, test data, updated RTM |
| **Exit** | Test cases reviewed and approved; every requirement has at least one test case |

## 4. Test environment setup

**Goal:** have a place to run the tests that behaves like production.

| | |
|---|---|
| **Entry** | Build deployed to the QA environment, test data available |
| **Activities** | Check the QA URL works; get user accounts for each role (cashier, manager, admin); load test data; run a **smoke test** to confirm the build is testable |
| **Deliverables** | Ready environment, smoke test result |
| **Exit** | Smoke test passed. If it fails, the build is **rejected** and sent back |

| Environment | Who uses it | Data |
|---|---|---|
| **Dev** | Developers | Anything |
| **QA / Test** | Testers | Test data |
| **Staging / UAT / Pre-prod** | Business users, final checks | Copy of production (masked) |
| **Production (Live)** | Real customers | Real data: never test freely here |

## 5. Test execution

**Goal:** run the tests, find and report defects, retest fixes.

| | |
|---|---|
| **Entry** | Test cases ready, environment ready, smoke test passed |
| **Activities** | Execute test cases and record Pass / Fail / Blocked / Not run; log defects with evidence; retest fixed defects; run regression; send daily status |
| **Deliverables** | Execution results, defect reports, daily status reports |
| **Exit** | All planned tests executed; no open critical or high defects (or accepted by the business); exit criteria from the test plan met |

| Test status | Meaning |
|---|---|
| **Pass** | Actual result = expected result |
| **Fail** | Actual result differs: a defect is raised |
| **Blocked** | Cannot run because of another defect or a missing environment/data |
| **Not run** | Not executed yet |
| **Skipped / N/A** | Not applicable to this release |

## 6. Test closure

**Goal:** finish testing formally and learn for next time.

| | |
|---|---|
| **Entry** | Execution complete, defects closed or deferred |
| **Activities** | Prepare the test summary report; collect metrics; archive test cases and results; hold a lessons-learned meeting |
| **Deliverables** | **Test summary (closure) report**, metrics, lessons learned |
| **Exit** | Report signed off; the release is approved (go/no-go) |

## STLC in Agile

In a 2-week sprint, the six phases still happen, but **per story** and in days instead of weeks:

| Sprint day | STLC phase for the stories in this sprint |
|---|---|
| Before sprint (refinement) | Requirement analysis: ask questions on acceptance criteria |
| Day 1 (planning) | Test planning: estimate testing hours per story |
| Days 1–4 | Test design: scenarios and cases while developers code |
| When a story is "Ready for QA" | Environment: build on QA, quick smoke |
| Days 4–9 | Execution: test stories, report and retest bugs |
| Day 10 | Closure: regression, sprint test report, retrospective |

## Practice task

For the feature **"Customer registration with mobile number OTP"**, write one line for each STLC phase: the entry criterion, one activity and the deliverable.

## Interview questions

!!! interview "Q: What is STLC? Explain the phases."
    "The Software Testing Life Cycle: requirement analysis, test planning, test case design, test environment setup, test execution and test closure. Each phase has entry criteria, activities, deliverables and exit criteria."

!!! interview "Q: What are entry and exit criteria?"
    "Entry criteria are the conditions that must be met before a phase starts, for example 'smoke test passed' before execution. Exit criteria are the conditions to finish it, for example 'all critical defects closed and 95% of test cases executed'."

!!! interview "Q: SDLC vs STLC?"
    "The SDLC covers the whole development of the product; the STLC is the testing part inside it, with its own phases from requirement analysis to test closure."

!!! interview "Q: What do you do if the smoke test fails?"
    "I stop further testing, report the blocking issue with evidence, and inform the lead and developers. The build is rejected and we wait for a fixed build, so the team doesn't waste time testing a broken build."
