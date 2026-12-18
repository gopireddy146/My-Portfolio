---
title: The 7 testing principles and the words testers use
short: 7 testing principles and key terms
summary: The seven principles every interviewer asks about, explained with real project situations, plus static vs dynamic testing and the main testing roles.
part: Part 1 · Foundations
minutes: 20
---

## Why principles matter

The seven testing principles (from ISTQB, the international testing board) are not theory for exams. Each one explains a situation you will meet at work, and each one helps you answer a real question from your manager, such as "Why didn't you find this bug?" or "Can you test everything by Friday?".

## Principle 1: Testing shows the presence of defects, not their absence

Testing can prove that bugs exist. It can never prove that there are none.

!!! example "At work"
    Your manager asks: *"Is the billing module bug-free?"* The right answer is: **"I executed 180 test cases covering all the acceptance criteria and the main risks; 178 passed, 2 bugs are open and low priority. No critical issues are known."** Never say "bug-free".

## Principle 2: Exhaustive testing is impossible

You cannot test every combination. A bill screen with 5 payment modes, 4 metal types, 3 purity levels, discount 0–100% (with 2 decimals) and 10,000 items already gives billions of combinations.

**What we do instead:** risk-based testing and test design techniques (Module 10): boundary values, equivalence classes, pairwise combinations. They choose a **small set of tests that finds most bugs**.

## Principle 3: Early testing saves time and money

A question in a requirement meeting costs minutes. The same problem found in production costs days. This is why testers review stories in refinement meetings (**shift-left**).

## Principle 4: Defects cluster together

Most bugs are found in a small number of modules (the 80/20 rule: about 80% of bugs in about 20% of modules). These are usually the most complex modules, the newest ones, or the ones changed most often.

!!! example "At work"
    In a jewellery ERP, the modules with the most bugs are usually **billing calculations** (rates, purity, making charges, GST, discounts) and **reports**, not the master screens like "Add city". After a few sprints, put more testing time where the bugs cluster.

## Principle 5: Beware of the pesticide paradox

If you run the same tests again and again, they stop finding new bugs, just as insects become resistant to the same pesticide.

**What we do:** review and update test cases every release, add new tests for every bug found in production, and do exploratory testing with fresh ideas.

## Principle 6: Testing is context dependent

How you test depends on the product. A banking app needs deep security and data accuracy testing; a game needs performance and fun; a medical app needs safety and strict regulation; a marketing website needs browser compatibility and speed.

## Principle 7: Absence-of-errors is a fallacy

Software with no known bugs can still be useless, if it does not solve the user's problem.

!!! example "At work"
    A new billing screen passes all 200 test cases, but cashiers now need 9 clicks to make a bill that used to take 4. The store refuses to use it. The software "works" but fails the user. This is why testers also think about **usability** and talk to real users when they can.

## Static and dynamic testing

| | Static testing | Dynamic testing |
|---|---|---|
| Is the code run? | No | Yes |
| What is checked | Documents, designs, code, test cases | The running application |
| How | Reviews, walkthroughs, inspections, code analysis tools | Executing test cases |
| Finds | Defects in requirements and design: missing rules, conflicts, ambiguity | Failures in behaviour |
| When | Early, before coding or before execution | After a build is available |
| Example | Reading the story and finding "max discount is not defined" | Entering 150% discount and seeing it accepted |

### Types of review

| Review | Formality | What happens |
|---|---|---|
| Informal review | Low | A colleague looks at your test cases and gives comments |
| Walkthrough | Medium | The author explains the document to the team, step by step |
| Technical review | Medium–high | Experts check the technical content, e.g. a design review |
| Inspection | High | A trained moderator, a checklist, defects logged and measured |

## Who does what in a project

| Role | Main responsibility | How a tester works with them |
|---|---|---|
| Product owner / Business analyst | Decides what to build; writes stories and acceptance criteria | Clarify requirements; confirm expected behaviour |
| Developer | Builds and unit-tests the feature | Reproduce bugs together; review fixes |
| Tester / QA engineer | Tests the product, reports defects, gives quality status | |
| QA lead / Test manager | Plans testing, allocates work, reports to management | Daily status, estimates, risks |
| Scrum master | Removes blockers, runs the Scrum events | Raise blockers (e.g. "QA environment is down") |
| DevOps engineer | Builds, environments, deployments | Ask for builds, logs, environment fixes |
| UAT / Business users | Confirm it works for the business | Support them during UAT; reproduce their issues |

## Practice task

For each of the seven principles, write one sentence from your own experience or from an app you use, like the examples above. Saying the principle with your own example is the best way to answer in an interview.

## Interview questions

!!! interview "Q: Explain the seven testing principles."
    "1) Testing shows the presence of defects, not their absence. 2) Exhaustive testing is impossible, so we prioritise by risk. 3) Early testing saves cost. 4) Defects cluster in a few modules. 5) The pesticide paradox: tests must be updated or they stop finding bugs. 6) Testing depends on the context. 7) Absence of errors doesn't mean the product is useful."

!!! interview "Q: What is the pesticide paradox and how do you handle it?"
    "Running the same tests repeatedly stops finding new bugs. I handle it by reviewing and updating test cases each release, adding tests for production bugs, and doing exploratory sessions in risky areas."

!!! interview "Q: Static vs dynamic testing?"
    "Static testing checks work products without running the code: requirement reviews, walkthroughs, inspections. Dynamic testing runs the application. Static testing finds defects earlier, so they are cheaper to fix."
