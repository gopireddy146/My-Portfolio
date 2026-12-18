---
title: Test execution, daily status and the test summary report
short: Test execution and reporting
summary: How to run tests in a real cycle, track progress, send a daily status your manager can read in 30 seconds, and write the test summary report and metrics at the end.
part: Part 3 · Planning, execution and defects
minutes: 25
topics: A test cycle in practice: the order to run tests on a new build | Marking results while executing: Pass, Fail, Blocked and Not run | The daily status report: a ready-to-use email format | Test execution metrics: progress, pass rate, fail rate, blocked, defects by severity | The test summary (closure) report: results, defects, open risks and the go / no-go recommendation
---

## A test cycle in practice

A **test cycle** (or test run) is one pass of executing a set of test cases on a build.

| Order | What you do |
|---|---|
| 1 | Read the release notes for the build |
| 2 | **Smoke test**. If it fails, stop and report |
| 3 | **Retest** bugs marked fixed in this build |
| 4 | Execute **high-priority** test cases of new features |
| 5 | Execute medium and low priority cases |
| 6 | **Exploratory** session on the riskiest area |
| 7 | **Regression** of related modules |
| 8 | Update results and send the status |

**While executing:**

- Mark each case Pass / Fail / Blocked as you go, not at the end of the day.
- For each Fail, report the bug immediately and link it to the test case.
- For each Blocked, write what blocks it (bug ID, missing data, environment down).
- Note anything strange even if no test case covers it. Strange often means bug.

## The daily status report

Your lead and manager want to know in 30 seconds: **what is done, what is broken, what is at risk**.

!!! example "Daily status email (format used in many companies)"
    **Subject:** Daily status – QA – 17-12-2026

    Good evening Sir,

    **Today's work**

    | S.No | Task | Estimated | Actual | Status |
    |---|---|---|---|---|
    | 1 | RTL-18333 Discount on bill: execution | 6 h | 6 h | 34/40 executed |
    | 2 | Retest of fixed bugs BUG-2038, BUG-2039 | 1 h | 1 h | Both verified |
    | 3 | Billing regression (partial) | 2 h | 2 h | 22/60 executed |

    **Summary:** 34 of 40 discount test cases executed: 29 passed, 3 failed, 2 blocked. Bugs raised: BUG-2041 (Major, GST before discount), BUG-2042 (Minor), BUG-2043 (Major, blocks 2 print cases).

    **Risks/blockers:** BUG-2043 blocks the print cases; the printer on QA is shared with another team on Friday.

    **Tomorrow:** remaining 6 discount cases, retest of BUG-2041 when fixed, regression of billing (38 left).

    Thanks and regards,

## Test execution metrics

| Metric | Formula | Example |
|---|---|---|
| Execution progress | Executed ÷ planned × 100 | 34/40 = 85% |
| Pass rate | Passed ÷ executed × 100 | 29/34 = 85.3% |
| Fail rate | Failed ÷ executed × 100 | 3/34 = 8.8% |
| Blocked | Blocked count (with reasons) | 2 |
| Defects by severity | Count per Critical/Major/Minor/Trivial | 0 / 2 / 1 / 0 |
| Open vs closed defects | Over time (a trend chart) | Open should fall toward release |

## The test summary report (test closure report)

At the end of testing for a release, write a short report that helps the team decide **go or no-go**.

| Section | Content (example) |
|---|---|
| Release and scope | Release 4.2: discounts, approvals, print, report |
| What was tested | 4 stories, 160 test cases, billing regression (60 cases), 2 exploratory sessions |
| What was not tested, and why | Mobile app (out of scope); load test (planned for next release) |
| Results | 160 planned: 158 executed (154 passed, 4 failed), 2 blocked → 97.5% pass rate of executed cases |
| Defects | 14 found: 0 critical, 5 major (all fixed and verified), 7 minor (5 fixed, 2 deferred), 2 trivial (deferred) |
| Open risks | 2 deferred minor bugs (listed, with workarounds); print not tested on the new printer model |
| Recommendation | **Go**, with the 4 deferred bugs accepted by the product owner on 16-12-2026 |
| Lessons learned | Discount rules were unclear until mid-sprint; next time, review AC with the BA before sprint planning |

!!! tip "Give a recommendation, with facts"
    Managers value a tester who says "I recommend go, because…" or "I recommend no-go, because…", supported by numbers and named risks. The final decision belongs to the business, but your clear view helps them make it.

## Practice task

Using imaginary numbers for a 2-week sprint with 3 stories, write: one daily status email (mid-sprint) and a one-page test summary report with a go/no-go recommendation.

## Interview questions

!!! interview "Q: What do you include in a daily status report?"
    "What I tested today with numbers, pass/fail/blocked counts, new and retested bugs with severity, blockers and risks, and the plan for tomorrow."

!!! interview "Q: What is a test summary report?"
    "A report at the end of a test cycle or release that summarises scope, what was and wasn't tested, execution results, defect status, open risks and a go/no-go recommendation."

!!! interview "Q: What would make you recommend no-go?"
    "Open critical or major defects in key flows without workarounds, failed exit criteria such as incomplete regression of a core module, or untested high-risk areas. I'd present the facts and the risks to the stakeholders."
