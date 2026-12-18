---
title: SDLC: how software is built, and where the tester fits
summary: The phases every software project goes through, the Waterfall, V-Model and Agile ways of running them, and what the tester does in each.
part: Part 1 · Foundations
minutes: 25
topics: What the SDLC is: the 7 phases from requirement gathering to maintenance | Who leads each phase, and what the tester does in each one | A real-time example: building an "Old gold exchange" feature phase by phase | Waterfall model: how it works, when it fits, and its drawbacks | V-Model: every development phase paired with a testing level | Agile (Scrum): building and testing in short sprints | Other models to recognise: iterative, spiral, prototype and DevOps | Comparison table of the models (an interview favourite)
---

## What is the SDLC?

The **Software Development Life Cycle (SDLC)** is the series of steps a team follows to build software, from the first idea to the live product and its maintenance. Every company follows some version of it, even if it does not use the name.

| Phase | Question it answers | Who leads | What the tester does |
|---|---|---|---|
| 1. Requirement gathering | What does the customer need? | Business analyst, product owner | Reads requirements, asks questions, finds gaps |
| 2. Analysis and planning | Is it possible? How long, how much? | Project manager, architect | Estimates testing effort, plans the test approach |
| 3. Design | How will it be built? Screens, database, APIs | Architect, designer | Reviews designs and prototypes for testability |
| 4. Development (coding) | Build it | Developers | Writes test scenarios and test cases |
| 5. Testing | Does it work? | Testers | Executes tests, reports and retests bugs |
| 6. Deployment | Put it live | DevOps, release manager | Smoke test on production after release |
| 7. Maintenance | Keep it working, add changes | Support, developers | Tests fixes and changes, runs regression |

!!! example "Real-time example: a new 'Old gold exchange' feature in a jewellery ERP"
    1. **Requirement:** the store wants customers to exchange old gold against new jewellery.
    2. **Analysis:** the BA learns the rules: purity test, deduction %, today's rate.
    3. **Design:** a new screen, a new database table `old_gold_receipts`, and an API.
    4. **Development:** developers build the screen and the calculation.
    5. **Testing:** testers check weight × purity × rate − deduction, the print, the stock entry, the bill adjustment.
    6. **Deployment:** released to stores on a Sunday night.
    7. **Maintenance:** a store reports the print shows grams with 2 decimals instead of 3; a fix is tested and released.

## SDLC models

A **model** is the way the phases are arranged in time. You will hear about three in every interview.

### Waterfall

Each phase finishes completely before the next starts, like water falling down steps. Testing happens only after all coding is finished.

```text
Requirements → Design → Coding → Testing → Deployment → Maintenance
```

| Good | Bad |
|---|---|
| Simple, easy to manage, clear documents | Bugs are found very late, when they are expensive |
| Works when requirements never change (rare) | The customer sees nothing until the end |
| | A change in requirements means going back to the start |

Where you still see it: government projects, fixed-price contracts, some banking and defence projects.

### V-Model (Verification and Validation model)

The V-Model fixes Waterfall's biggest problem: testing is **planned** at every stage on the left, and **executed** at the matching stage on the right.

```text
Requirements analysis  ─────────────────────►  Acceptance testing (UAT)
   System design  ────────────────────►  System testing
      Architecture design  ────────►  Integration testing
         Module design  ───────►  Unit testing
                      \           /
                        Coding
```

| Left side (verification) | Test written at this time | Right side (validation) |
|---|---|---|
| Requirements | Acceptance test plan | User acceptance testing |
| System design | System test cases | System testing |
| Architecture design | Integration test cases | Integration testing |
| Module design | Unit test cases | Unit testing |

**Key idea:** testers start working on day one, by reviewing requirements and writing acceptance tests, not after coding.

### Agile (Scrum)

Agile builds software in **small pieces**, delivered every 1 to 4 weeks. Each piece goes through all the SDLC phases quickly: plan, build, test, show to the customer. The most common Agile method is **Scrum**, and most Indian IT companies today run 2-week **sprints**.

```text
Product backlog → Sprint planning → [ 2-week sprint: build + test daily ] → Sprint review → Retrospective → next sprint
```

| Good | Things to watch |
|---|---|
| The customer sees working software every 2 weeks | Less documentation: testers must ask questions actively |
| Changes are welcome | Regression grows every sprint: automation becomes important |
| Testers work with developers daily | Testing time is short: risk-based priorities matter |

You will learn Agile testing in detail in Module 17.

### Other models you should recognise

| Model | One-line idea | Used when |
|---|---|---|
| Iterative / Incremental | Build the system in versions, each adding features | Large products built in releases |
| Spiral | Repeat plan → risk analysis → build → evaluate, in loops | High-risk projects |
| Prototype | Build a quick model first, get feedback, then build properly | Requirements are unclear |
| DevOps | Development + operations together, with continuous integration and delivery (CI/CD) | Frequent releases, many times a day or week |

## Comparison table (interview favourite)

| | Waterfall | V-Model | Agile (Scrum) |
|---|---|---|---|
| When testing starts | After coding | Planning starts at requirements | From the first sprint, every day |
| Requirement changes | Very hard | Hard | Expected and welcome |
| Customer feedback | At the end | At the end | Every sprint |
| Documentation | Heavy | Heavy | Light (stories, acceptance criteria) |
| Best for | Fixed, clear requirements | Safety-critical, fixed requirements | Changing requirements, products |

## Practice task

Take a feature you know, such as "Forgot password" on any app. Write one line for each SDLC phase describing what would happen in that phase, and one line for what the tester does in it.

## Interview questions

!!! interview "Q: What is SDLC? Name its phases."
    "The Software Development Life Cycle is the process of building software: requirement gathering, analysis and planning, design, development, testing, deployment and maintenance."

!!! interview "Q: What is the V-Model? How is it better than Waterfall?"
    "In the V-Model every development phase has a matching test phase, and the tests are planned at the same time as the development phase. So testers start from the requirements, and defects are found earlier than in Waterfall, where testing starts only after coding."

!!! interview "Q: Which model does your project follow?"
    Answer honestly, with detail: **"Agile Scrum with 2-week sprints. We have sprint planning, daily stand-up, refinement, sprint review and retrospective. I test stories in the same sprint, and we run a regression before each release."**

!!! interview "Q: When should testing start?"
    "As early as possible: from requirement review. Early testing finds defects when they are cheapest to fix. This is the 'early testing' principle, also called shift-left."
