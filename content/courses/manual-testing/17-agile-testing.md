---
title: Testing in Agile and Scrum
short: Agile and Scrum
summary: How testing really works in a 2-week sprint: the Scrum roles and events, the tester's work each day, Definition of Ready and Done, three amigos, shift-left and where automation fits.
part: Part 4 · Testing in real projects
minutes: 30
---

## Scrum in two minutes

Most IT teams today work in **Scrum**, a form of Agile. Work is done in **sprints** of 1–4 weeks (usually 2). At the end of each sprint the team has a working, tested increment of the product.

| Role | Responsibility |
|---|---|
| **Product owner (PO)** | Owns the product backlog, decides priorities, accepts stories |
| **Scrum master** | Runs the process, removes blockers, protects the team |
| **Development team** | Developers, testers, designers: everyone who builds and tests. There is no "QA team" separate from it |

| Artifact | What it is |
|---|---|
| **Product backlog** | All the work wanted for the product, in priority order |
| **Sprint backlog** | The stories the team committed to in this sprint, with tasks |
| **Increment** | The working, tested product at the end of the sprint |
| **Epic → Story → Task/Sub-task** | A big feature, split into stories (fit in one sprint), split into tasks (dev, test, review) |

## The Scrum events and what the tester does

| Event | When / length | The tester's job |
|---|---|---|
| **Backlog refinement (grooming)** | Mid-sprint, 1–2 h | Read upcoming stories, ask questions, make acceptance criteria testable, estimate testing effort |
| **Sprint planning** | Day 1, 2–4 h | Help choose what fits; create testing sub-tasks with hours; flag risky stories |
| **Daily stand-up** | Every day, 15 min | Yesterday / today / blockers ("BUG-2041 blocks 5 cases; QA environment slow since morning") |
| **Sprint review (demo)** | Last day, 1 h | Show tested stories; mention known issues honestly |
| **Retrospective** | Last day, 1 h | What went well, what didn't, one improvement (e.g. "stories arrive in QA on day 9: let's merge smaller pieces earlier") |

## A tester's 2-week sprint, day by day

| Days | Testing work |
|---|---|
| 1 | Sprint planning; testing sub-tasks; questions on stories |
| 1–3 | Test scenarios and test cases while developers build; prepare test data; review unit test coverage of risky logic with developers |
| 3–8 | Stories arrive in QA one by one: smoke, test, report bugs, retest, exploratory sessions |
| 8–9 | Regression of affected areas (manual + automated suite) |
| 9 | Close stories that meet the Definition of Done; report what's left |
| 10 | Sprint review demo, retrospective; refinement of next sprint's stories |

!!! warning "The 'mini-waterfall' trap"
    If developers hand all stories to QA on day 9, the tester has 1 day to test 2 weeks of work. Ask in planning and retros for **small stories** that reach QA early, and test each story as soon as it's ready. Raise it as a risk early, not on day 10.

## Definition of Ready (DoR) and Definition of Done (DoD)

| Definition of Ready (story can enter a sprint) | Definition of Done (story is complete) |
|---|---|
| Clear user story and acceptance criteria | Code complete and peer-reviewed |
| Designs/mock-ups attached | Unit tests written and passing |
| Dependencies known | **All acceptance criteria tested and passed** |
| Estimated by the team, including testing | No open critical/major bugs for the story |
| Testable: QA questions answered | Regression of the affected area done |
| | Accepted by the product owner |

Testers help define both, and are often the people who say "this story is not Ready" or "this story is not Done".

## Three amigos

Before or during refinement, three people look at a story together: **business** (PO/BA: what is the need?), **development** (how will we build it?), **testing** (what could go wrong? how will we know it works?). Fifteen minutes of three amigos prevents days of rework.

## Shift-left and shift-right

| Shift-left (test earlier) | Shift-right (learn from production) |
|---|---|
| Review requirements and designs | Monitor errors and performance in production |
| Write tests before or while code is written | Analyse production bugs and user feedback |
| Test APIs before the UI is ready | Feature flags and gradual roll-outs |
| Developers run unit and integration tests | A/B testing, beta programs |

## The testing pyramid

```text
          /\        UI / end-to-end tests: few, slow, valuable for main flows
         /  \
        /----\      API / service / integration tests: more, fast
       /      \
      /--------\    Unit tests: many, very fast, written by developers
```

Automate mostly at the bottom and middle; keep UI automation for the important user flows; keep manual and exploratory testing for new and complex behaviour. You'll use this pyramid in the Selenium and Playwright courses.

## Agile testing quadrants (simple view)

| | Supports the team (guides development) | Critiques the product (finds problems) |
|---|---|---|
| **Business-facing** | Story tests, examples, prototypes | Exploratory, usability, UAT |
| **Technology-facing** | Unit and component tests | Performance, security, compatibility |

## Practice task

Take one feature (for example **"Customers can save their favourite items"**). Write it as an epic with 3 stories, add acceptance criteria to one story, write a Definition of Done checklist for the team, and list what you'd say in the stand-up on day 5 if one story was blocked.

## Interview questions

!!! interview "Q: What is the role of a tester in Scrum?"
    "A tester is part of the development team: I take part in refinement and planning, make acceptance criteria testable, design tests early, test stories as soon as they're ready, run regression, and help decide when a story meets the Definition of Done."

!!! interview "Q: What happens in sprint planning, daily stand-up and retrospective?"
    "Planning chooses and breaks down the sprint's stories with estimates; the stand-up is a 15-minute sync on progress and blockers; the retrospective reviews how the team worked and picks improvements."

!!! interview "Q: What is the Definition of Done?"
    "The shared checklist a story must meet to be complete: code reviewed, unit tests passing, acceptance criteria tested and passed, no open critical bugs, regression done, and accepted by the product owner."

!!! interview "Q: How do you test when there is little documentation in Agile?"
    "I rely on the acceptance criteria, talk to the PO and developers early (three amigos), use the designs, ask questions in refinement and record the answers in the story, and use exploratory testing to learn the behaviour."
