---
title: Functional testing types: smoke, sanity, regression and more
summary: Every functional testing type you will hear at work, what it means, when it is done, and how they differ, with a real release-day example.
part: Part 2 · Requirements and test design
minutes: 30
topics: Functional vs non-functional testing | Black box, white box and grey box testing | Smoke testing and sanity testing, and the difference between them | Retesting (confirmation testing) vs regression testing | Exploratory, ad-hoc and monkey testing | End-to-end (E2E) testing and UI / GUI testing | Other types you should know: positive, negative, database, API, localization, installation, recovery, compliance | Release-day example: which testing type happens when
---

## Functional vs non-functional

**Functional testing** checks **what** the system does: features, rules, calculations, flows. **Non-functional testing** checks **how well** it does it: speed, security, usability (next module).

## Black box, white box and grey box

| | Black box | White box | Grey box |
|---|---|---|---|
| Knowledge of the code | None | Full | Partial (DB, APIs, architecture) |
| Based on | Requirements and behaviour | Code structure: statements, branches, paths | Behaviour plus internal knowledge |
| Who | Testers | Developers | Testers with technical knowledge |
| Example | Enter 16% discount, expect approval request | Make sure both branches of `if (discount > 15)` are run | Check the `bills` table after saving, or the API response in the Network tab |

Most manual testers do **black box** testing, and the best ones do **grey box**: they check the database and the network calls too.

## The testing types, one by one

### Smoke testing

A quick check of the **most important functions** on a new build, to decide if the build is stable enough to test further. Also called **build verification testing (BVT)**.

- **When:** every time a new build is deployed to QA.
- **How long:** 15–30 minutes.
- **If it fails:** reject the build; don't waste the team's time.

!!! example "Smoke test for a jewellery billing app"
    1. The login page opens and a cashier can log in.
    2. The dashboard loads.
    3. A customer can be searched.
    4. An item can be added by barcode.
    5. A bill can be saved and printed.
    6. The bill list opens.
    If any of these fail, nothing else can be tested properly.

### Sanity testing

A quick, **narrow** check of a specific function after a small change or bug fix, to see that it works and makes sense, before deeper testing.

- **When:** after a bug fix or a small change.
- **Example:** the "discount rounding" bug was fixed. You quickly check a few discounts round correctly and that the bill total still looks right.

| | Smoke | Sanity |
|---|---|---|
| Scope | Broad: the main functions of the whole app | Narrow: one changed area |
| When | New build | After a fix / small change |
| Goal | Is the build testable? | Does this change work and make sense? |
| Documented | Usually a fixed checklist | Usually unscripted |

### Retesting (confirmation testing)

Running the **exact steps of a failed test again** after the bug is fixed, to confirm the fix.

### Regression testing

Testing **existing, unchanged** features after a change, to make sure the change didn't break them. Regression is why automation exists: the regression suite grows every sprint.

!!! example "Why regression matters"
    A developer changes the rounding of GST to fix a bug in billing. The **sales return** screen uses the same rounding function, and now returns are off by ₹1. Nobody touched the returns screen, but it broke. Only regression testing catches this.

| | Retesting | Regression testing |
|---|---|---|
| What | The failed test case, again | Existing passed features |
| Why | Confirm the fix | Confirm nothing else broke |
| Which tests | Specific failed cases | A selected set or the full suite |
| Automation | Usually manual | Best automated |

**Types of regression:** *unit regression* (only the changed unit), *partial / regional regression* (the changed module and its neighbours), *full regression* (everything, before a major release).

### Exploratory testing

Learning the application, designing tests and running them **at the same time**, without written test cases, guided by your experience and curiosity. Done in time-boxed **sessions** (for example 60 minutes) with a **charter**: "Explore cancelling bills with mixed payment modes, to find refund problems."

It finds bugs that written test cases miss. Write down what you tested and what you found at the end of each session.

### Ad-hoc testing and monkey testing

| | Ad-hoc testing | Monkey testing |
|---|---|---|
| What | Informal, unplanned testing by someone who knows the app | Random inputs and clicks, without knowing the app |
| Goal | Find bugs quickly with experience-based guesses | See if random use crashes the app |
| Example | "Let me try to cancel a bill while it's printing" | Typing random keys and clicking everywhere |

### End-to-end (E2E) testing

Testing a complete **business flow** across all systems involved, as the user would do it, from start to finish: order → payment → invoice → stock → delivery → SMS.

### User interface (UI) / GUI testing

Checking the screens: labels, alignment, fonts, colours, spelling, field order, mandatory marks, error message placement, and that the UI matches the design (Figma).

### Other types you should know

| Type | One-line meaning |
|---|---|
| **Positive testing** | Valid inputs: the system should accept them |
| **Negative testing** | Invalid inputs: the system should reject them clearly and safely |
| **Database testing** | Checking the data saved, its integrity and rules (Module 20) |
| **API testing** | Testing services directly, without the UI (Module 19) |
| **Localization (L10n)** | Correct for one region: language, currency (₹), date format, GST |
| **Globalization / Internationalization (I18n)** | Works for many regions and languages |
| **Installation testing** | Install, upgrade and uninstall of desktop or mobile apps |
| **Recovery testing** | The system recovers after a crash, network loss or power cut |
| **Compliance testing** | Meets laws and standards (GST invoices, data privacy) |

## Release-day example: which types happen when

| Moment | Testing type |
|---|---|
| New build arrives on QA | **Smoke** |
| Developer fixes bug BUG-2041 | **Retesting** of BUG-2041, then **sanity** of the discount area |
| Story testing during the sprint | **Functional** (positive + negative), **UI**, **exploratory** |
| End of sprint, before UAT | **Regression** of related modules, **E2E** of main flows |
| UAT | **Acceptance** by store managers |
| Release night on production | **Smoke** on production (read-only checks) |

## Practice task

For a **"Forgot password"** feature, write: 3 smoke checks for the whole login module, 5 positive and 5 negative tests, and 3 regression areas that could break if the developer changes the password rules.

## Interview questions

!!! interview "Q: Smoke vs sanity testing?"
    "Smoke testing is a broad, shallow check of the main functions on a new build to decide if it's testable. Sanity testing is a narrow check of a specific area after a fix or small change. Smoke is usually scripted; sanity is often unscripted."

!!! interview "Q: Retesting vs regression testing?"
    "Retesting runs the failed test again to confirm the fix. Regression testing checks that the change didn't break existing features that were working. Retesting is for specific failed cases; regression covers passed ones."

!!! interview "Q: How do you choose regression test cases when time is short?"
    "By risk: tests for the changed area and the modules connected to it, the core business flows like billing and payment, areas with many past defects, and recently fixed bugs. Then lower-priority areas if time allows."

!!! interview "Q: What is exploratory testing?"
    "Simultaneous learning, test design and execution, guided by a charter and time-boxed. I note what I covered and what I found. It finds bugs scripted tests miss, especially in complex flows."
