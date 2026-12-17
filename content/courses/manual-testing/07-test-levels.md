---
title: Levels of testing: unit, integration, system and acceptance
summary: The four levels at which software is tested, who tests at each level, what bugs each finds, and alpha, beta and UAT in real projects.
part: Part 2 · Requirements and test design
minutes: 20
---

## The four levels

Software is tested at four levels, from the smallest piece to the whole product used by real users.

```text
Acceptance testing   ← Does it meet the business need? (users, business)
System testing       ← Does the whole system work end to end? (testers)
Integration testing  ← Do the pieces work together? (developers + testers)
Unit testing         ← Does each small piece work alone? (developers)
```

| Level | What is tested | Who | Typical bugs found |
|---|---|---|---|
| **Unit** | One function, method or class, alone | Developers (JUnit, TestNG, Jest, pytest) | Wrong calculation, wrong condition (`>` vs `>=`) |
| **Integration** | Two or more modules talking to each other: screen ↔ API ↔ database, or service ↔ service | Developers and testers | Wrong data passed, field missing in the API, format mismatch (date, decimals) |
| **System** | The complete application, end to end, against the requirements | Testers (QA team) | Broken flows, missing validations, role problems, UI issues |
| **Acceptance (UAT)** | The system in real business scenarios | Business users, client, product owner | "This is not how our store works", missing business rules |

## Unit testing

A **unit** is the smallest testable part, for example the function `calculateGst(amount)`. Developers write automated unit tests:

```java
@Test
public void gstIsThreePercentOnGold() {
    assertEquals(300.0, billing.calculateGst(10000.0), 0.001);
}
```

As a manual tester you rarely write unit tests, but you should **ask** whether they exist for complex calculations, and know the term **code coverage** (the % of code lines run by unit tests).

## Integration testing

Modules that work alone can fail together. Integration testing checks the **connections**.

!!! example "Real-time example: three integrations in one bill"
    When a cashier saves a bill in a jewellery ERP:

    1. **Billing → Inventory:** the sold item's stock must reduce, and the barcode can't be sold again.
    2. **Billing → Accounts:** a sales entry and a GST entry must be posted.
    3. **Billing → Incentives:** the salesperson's incentive must increase.

    The billing screen alone can be perfect, and still the item stays in stock because the inventory API received the item code in a different format. That is an **integration bug**.

| Approach | How | When |
|---|---|---|
| **Big bang** | Combine all modules at once and test | Small systems; hard to find which part failed |
| **Top-down** | Test from the top modules (UI) down; missing lower modules are replaced by **stubs** | When the UI is ready first |
| **Bottom-up** | Test from the lowest modules (DB, services) up; missing upper modules are replaced by **drivers** | When services are ready first |
| **Sandwich / hybrid** | Both directions at once | Large systems |

**Stub:** a fake piece that is *called by* the module under test (returns a fixed answer). **Driver:** a fake piece that *calls* the module under test.

In modern projects, integration testing is mostly **API testing** (Module 19): you call the service directly and check its response and its effect on the database (Module 20).

## System testing

System testing tests the **complete, integrated application** in an environment similar to production, against all functional and non-functional requirements. This is where manual testers spend most of their time. It includes everything in the next two modules: functional testing types and non-functional testing.

!!! example "A system test (end to end)"
    Log in as cashier → search customer by mobile → add two items by barcode → apply 10% discount → pay half by UPI and half by card → save → print → log in as manager → check the daily sales report shows the bill → check stock reduced → check the salesperson's incentive increased.

## Acceptance testing

**User Acceptance Testing (UAT)** is done by the people who will use or pay for the system, to decide whether to accept it.

| Type | Who | Where | Example |
|---|---|---|---|
| **Alpha testing** | Internal users / testers acting as users | At the developer's site, staging | The company's own staff use the new app for a week |
| **Beta testing** | A group of real customers | Real environment | "Beta" version of an app released to 1,000 users |
| **UAT** | Client's business users | UAT/staging environment | Store managers test the new billing flow before go-live |
| **Operational acceptance (OAT)** | Operations / IT | Production-like | Backups, restore, failover, monitoring work |
| **Contract / regulatory acceptance** | Client, regulators | Any | GST invoice format meets the law |

**Your role during UAT:** prepare UAT test data and scenarios, help users, reproduce and log the issues they find, and quickly retest fixes.

## Practice task

For a **food delivery app**, write one example test at each level: unit, integration, system and acceptance.

## Interview questions

!!! interview "Q: What are the levels of testing?"
    "Unit testing of individual components by developers; integration testing of the interfaces between modules; system testing of the complete application by the QA team; and acceptance testing by the business or client."

!!! interview "Q: What is integration testing? Give an example."
    "Testing that modules work together correctly. For example, when a bill is saved, checking that stock is reduced in inventory and the entries are posted in accounts, not just that the bill screen shows success."

!!! interview "Q: Stub vs driver?"
    "Both are temporary replacements for missing modules. A stub is called by the module under test, used in top-down integration. A driver calls the module under test, used in bottom-up integration."

!!! interview "Q: Alpha vs beta testing?"
    "Alpha testing is done by internal people at the developer's site before release; beta testing is done by real users in the real environment before the final release."
