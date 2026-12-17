---
title: Test design techniques: find more bugs with fewer tests
summary: Equivalence partitioning, boundary value analysis, decision tables, state transition, use cases, pairwise and error guessing, each worked out step by step on a real form.
part: Part 2 · Requirements and test design
minutes: 40
---

## Why techniques?

Exhaustive testing is impossible (Module 5), so we must choose. **Test design techniques** are proven ways to choose a small set of tests that finds most bugs. Interviewers love them because they show you think, not just click.

| Technique | Best for |
|---|---|
| Equivalence partitioning | Input fields with ranges or groups of values |
| Boundary value analysis | Limits: min, max, lengths, dates |
| Decision table | Rules with several conditions together |
| State transition | Things that move through statuses (order, bill, ticket) |
| Use case / scenario testing | Complete user flows |
| Pairwise (all-pairs) | Many options that combine |
| Error guessing | Experience-based weak spots |

## 1. Equivalence partitioning (EP)

Divide the inputs into **groups (partitions)** where the system should behave the same way. Test **one value from each group**: if one works, the others in that group should too.

!!! example "Worked example: discount field (allowed 0 to 15% without approval, 15.01 to 30% with approval, above 30 not allowed)"
    | Partition | Range | Valid? | Test value | Expected |
    |---|---|---|---|---|
    | P1 | Less than 0 | Invalid | −5 | Error "Discount can't be negative" |
    | P2 | 0 to 15 | Valid | 10 | Applied directly |
    | P3 | 15.01 to 30 | Valid | 20 | Manager approval asked |
    | P4 | Above 30 | Invalid | 45 | Error "Maximum discount is 30%" |
    | P5 | Not a number | Invalid | "abc" | Error / not allowed to type |
    | P6 | Empty | Invalid or 0? (ask!) | (blank) | As per requirement |

    Six tests cover all the behaviours, instead of testing every number.

## 2. Boundary value analysis (BVA)

Bugs hide at the **edges** of ranges, because developers mix up `<` and `<=`. Test **at, just below and just above** each boundary.

!!! example "Worked example: the same discount field"
    Boundaries are 0, 15 and 30 (with 2 decimals allowed, the step is 0.01).

    | Boundary | Below | At | Above |
    |---|---|---|---|
    | 0 | −0.01 (invalid) | 0 (valid, no approval) | 0.01 (valid) |
    | 15 | 14.99 (no approval) | 15 (no approval) | 15.01 (**approval**) |
    | 30 | 29.99 (approval) | 30 (approval) | 30.01 (**error**) |

    The test at exactly **15** catches the classic bug: the code says `discount >= 15` instead of `discount > 15`.

**Two-value vs three-value BVA:** two-value tests the boundary and the value just outside (15, 15.01); three-value adds the value just inside (14.99). Many companies use three-value for money and limits.

**BVA also applies to:**

| Field type | Boundaries to test |
|---|---|
| Text length (name 2–50 characters) | 1, 2, 3 and 49, 50, 51 characters |
| Mobile number (10 digits) | 9, 10, 11 digits |
| Dates (booking within 90 days) | Today, today−1, today+89, +90, +91; 29 Feb; 31 Dec → 1 Jan |
| Quantity (1–99) | 0, 1, 2, 98, 99, 100 |
| Cash limit (below ₹2,00,000) | 1,99,999.99 · 2,00,000 · 2,00,000.01 |
| File upload (max 5 MB) | 4.99 MB, 5 MB, 5.01 MB, 0 bytes |

## 3. Decision table testing

When the result depends on **several conditions together**, list all combinations in a table, so you don't miss one.

!!! example "Worked example: can a bill be cancelled?"
    Rules from the story: *A bill can be cancelled on the same day by a cashier. After the same day, only a manager can cancel. A bill that is already delivered can't be cancelled by anyone.*

    | Rule | R1 | R2 | R3 | R4 | R5 | R6 |
    |---|---|---|---|---|---|---|
    | Same day? | Y | Y | N | N | Y | N |
    | User is manager? | N | Y | N | Y | – | – |
    | Delivered? | N | N | N | N | Y | Y |
    | **Cancel allowed?** | **Yes** | **Yes** | **No** | **Yes** | **No** | **No** |

    Each column is one test case. Building the table also exposes gaps: *Can a manager cancel the same day? (R2: assumed Yes. Confirm!)*

With n yes/no conditions there are 2ⁿ combinations; "–" (don't care) lets you merge columns where a condition doesn't matter.

## 4. State transition testing

Use it when something moves through **statuses**, and the allowed actions depend on the current status.

!!! example "Worked example: a customer order"
        Draft ──place──► Placed ──pay──► Paid ──ship──► Shipped ──deliver──► Delivered
          │                │               │
          └──delete        └──cancel──►  Cancelled ◄──cancel (refund)

    | Current state | Event | Next state | Valid? |
    |---|---|---|---|
    | Draft | Place | Placed | Valid |
    | Placed | Pay | Paid | Valid |
    | Paid | Cancel | Cancelled (+ refund) | Valid |
    | Shipped | Cancel | – | **Invalid**: should be blocked |
    | Delivered | Pay | – | **Invalid** |
    | Cancelled | Ship | – | **Invalid** |

    Test every **valid** transition once, and the important **invalid** ones (they find the worst bugs: e.g. a cancelled order that still gets shipped).

## 5. Use case / scenario testing

Test complete flows the way a user does them: the **main (happy) path**, then the **alternative** and **exception** paths.

| Path | Example: "Pay bill with UPI" |
|---|---|
| Main flow | Select UPI → scan QR → pay → success → bill marked Paid → receipt printed |
| Alternative | Customer pays half by UPI, half by cash |
| Exception | UPI payment pending for 10 minutes; payment failed but money debited; customer closes the app |

## 6. Pairwise (all-pairs) testing

When many options combine, testing all combinations explodes. **Pairwise** testing covers every **pair** of values at least once, which finds most interaction bugs with far fewer tests.

!!! example "Worked example"
    Browser (Chrome, Firefox, Safari) × OS (Windows, macOS, Android) × Payment (UPI, Card, Cash) = **27** combinations. All pairs can be covered in about **9** tests. Tools such as PICT (free, from Microsoft) generate the set for you.

[Download PICT (pairwise tool)](https://github.com/microsoft/pict/releases){.dl}

## 7. Error guessing

Using experience to guess where bugs are likely. A checklist experienced testers carry in their head:

- Empty fields, only spaces, very long text, leading/trailing spaces
- Special characters and emoji: `' " < > & % 😀`
- Zero, negative, decimals, huge numbers, numbers with commas
- Copy-paste into fields that block typing
- Double-click on Save; Back button after Save; refreshing during a payment
- Two users editing the same record at the same time
- Date edges: month end, 29 Feb, financial year end (31 March), time zones
- Session timeout in the middle of a long form
- Slow or lost network during save

## Combining techniques: a full example

**Field:** "Customer mobile number": 10 digits, must start with 6, 7, 8 or 9, mandatory.

| # | Technique | Input | Expected |
|---|---|---|---|
| 1 | EP valid | 9876543210 | Accepted |
| 2 | EP invalid (start digit) | 5876543210 | "Enter a valid mobile number" |
| 3 | BVA length | 987654321 (9) | Error |
| 4 | BVA length | 98765432101 (11) | Blocked / error |
| 5 | EP invalid (letters) | 98765abcde | Blocked / error |
| 6 | EP empty | (blank) | "Mobile number is required" |
| 7 | Error guessing | " 9876543210 " (spaces) | Trimmed and accepted, or error (ask!) |
| 8 | Error guessing | +91 9876543210 | As per requirement |
| 9 | Error guessing | Duplicate of an existing customer | "Customer already exists" with link |

Nine tests, each with a reason. That is professional test design.

## Practice task

Apply EP, BVA and error guessing to a **"Password"** field: 8–16 characters, at least one capital letter, one number and one special character. Write at least 12 test cases in a table like the one above.

## Interview questions

!!! interview "Q: What is boundary value analysis? Example?"
    "Testing at and around the edges of input ranges, where bugs are most common. For an age field from 18 to 60, I test 17, 18, 19 and 59, 60, 61."

!!! interview "Q: What is equivalence partitioning?"
    "Dividing inputs into groups that the system should treat the same, and testing one value from each valid and invalid group. It reduces the number of tests without reducing coverage."

!!! interview "Q: When do you use a decision table?"
    "When the result depends on a combination of conditions, like discount rules by customer type and bill amount. Each column of the table becomes a test case, and building it often reveals missing rules."

!!! interview "Q: What is state transition testing?"
    "Testing an object that changes status, like an order: I test the valid transitions and the important invalid ones, such as cancelling an order that's already shipped."

!!! interview "Q: Write test cases for a pen / a lift / a login page."
    "I start with the requirements (or ask), then cover functional, negative, boundary, UI, usability, performance and security angles, using EP and BVA for inputs." Then list 8–10 concrete tests out loud, in groups.
