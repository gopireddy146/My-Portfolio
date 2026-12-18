---
title: The defect life cycle, severity and priority
short: Defect life cycle, severity and priority
summary: Every status a bug goes through, who moves it, severity vs priority with real examples for each combination, and how bug triage works.
part: Part 3 · Planning, execution and defects
minutes: 25
---

## What is a defect?

A **defect (bug)** is any difference between the expected result and the actual result. Expected comes from the requirement, the design, standards, or common sense when the requirement is silent (a page should not show a server error).

## The defect life cycle

```text
             ┌──────────── Rejected / Not a bug / Duplicate
             │
New ──► Assigned ──► Open (In progress) ──► Fixed ──► Ready for retest ──► Retest ──► Verified ──► Closed
             │                                                              │
             └── Deferred (fix later)                                       └──► Reopened (fix didn't work) ──► Assigned
```

| Status | Meaning | Who sets it |
|---|---|---|
| **New** | Bug just reported | Tester |
| **Assigned** | Given to a developer | Lead / triage |
| **Open / In progress** | Developer is working on it | Developer |
| **Fixed / Resolved** | Code changed | Developer |
| **Ready for retest / In QA** | Fix deployed to QA | Developer / DevOps |
| **Retest** | Tester is verifying | Tester |
| **Verified** | Fix works | Tester |
| **Closed** | Done | Tester / lead |
| **Reopened** | Fix didn't work or the bug came back | Tester |
| **Rejected / Not a bug** | Works as designed, or can't be reproduced | Developer / lead (with reason) |
| **Duplicate** | Same as an existing bug | Lead / developer (link to the original) |
| **Deferred / Postponed** | Real bug, fixed in a later release | Product owner / triage |

Each company names the statuses a little differently in Jira or Azure DevOps, but the flow is the same.

!!! tip "When a developer rejects your bug"
    Don't argue in comments. Check: is there a requirement or a design that says what should happen? Can you reproduce it again, with a video? If it's still a problem, discuss it calmly with the BA or product owner, who decides the expected behaviour. Sometimes the right outcome is a new story, not a bug.

## Severity and priority

These two fields cause more confusion than any other.

| | Severity | Priority |
|---|---|---|
| Question | **How bad is the impact** on the system? | **How soon** must it be fixed? |
| Decided by | Tester (technical impact) | Product owner / lead (business need) |
| Values | Critical / Blocker, Major / High, Minor / Medium, Trivial / Low | P1 / Urgent, P2 / High, P3 / Medium, P4 / Low |

### Severity levels

| Severity | Meaning | Example |
|---|---|---|
| **Critical / Blocker** | The system or a main function doesn't work; no workaround; data loss or security breach | Bills can't be saved; the app crashes on login; a cashier can cancel any bill via the API |
| **Major / High** | A main function works wrongly; a workaround may exist | GST calculated on the amount before discount; stock not reduced after sale |
| **Minor / Medium** | A non-main function is wrong, or a main one has a small problem | Report filter "Last month" includes the 1st of this month |
| **Trivial / Low** | Cosmetic: spelling, alignment, colour | "Recieved" instead of "Received" on a label |

### The four combinations (interview favourite)

| | **High priority** | **Low priority** |
|---|---|---|
| **High severity** | Payment fails for all UPI users on the main checkout | The app crashes when a user enters 10,000 items in one bill (no real user does that) |
| **Low severity** | The company name or logo is misspelled on the home page or on every printed invoice | A spelling mistake on an old help page few people visit |

!!! example "Why the logo is 'low severity, high priority'"
    The system works perfectly (low severity), but the wrong spelling of the client's name on every invoice is embarrassing and visible to every customer, so the business wants it fixed today (high priority).

## Bug triage

**Triage** is a regular meeting (daily near a release, or a few times a week) where the lead, product owner, developers and testers review new bugs and decide:

1. Is it a valid bug? (or duplicate, not a bug, needs more info)
2. Severity and **priority**.
3. Who fixes it, and in which sprint or release.
4. Which bugs are **deferred** and the risk accepted.

As a tester, come to triage ready to show the bug quickly: the steps, the video, and why it matters to the business.

## Defect metrics you'll hear

| Metric | Formula | Tells you |
|---|---|---|
| Defect density | Defects ÷ size (per module, per 1,000 lines, per story point) | Which modules are weakest |
| Defect leakage | Bugs found in UAT/production ÷ total bugs | How many escaped testing |
| Defect removal efficiency (DRE) | Bugs found before release ÷ total bugs × 100 | Testing effectiveness |
| Reopen rate | Reopened ÷ fixed | Quality of fixes |
| Defect age | Days from New to Closed | Speed of fixing |
| Rejection rate | Rejected ÷ reported | Quality of bug reports (yours!) |

## Practice task

Write one real-looking bug for each of the four severity/priority combinations, for a **food delivery app**, and say why you chose each value.

## Interview questions

!!! interview "Q: Explain the defect life cycle."
    "A bug starts as New, is Assigned to a developer, Open while being fixed, then Fixed and deployed for retest. I retest: if it works it's Verified and Closed; if not, Reopened. It can also be Rejected, Duplicate, or Deferred to a later release."

!!! interview "Q: Severity vs priority? Give examples of all combinations."
    "Severity is the impact on the system, set by the tester; priority is the urgency of the fix, set by the business. High-high: payment fails at checkout. High severity, low priority: a crash on a rare, extreme input. Low severity, high priority: the company name misspelled on invoices. Low-low: a typo on an old help page."

!!! interview "Q: What do you do if a developer says your bug is not reproducible?"
    "I try it again on the same build and data, add a screen recording, the exact test data, browser, user role and the network response or logs, and offer to show it live. If it really doesn't happen any more, I note the conditions and close it with a comment, and watch for it in regression."

!!! interview "Q: What is defect leakage?"
    "The share of defects found after testing, in UAT or production, compared with all defects. Low leakage means testing caught most problems."
