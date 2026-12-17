---
title: Non-functional testing: performance, security, usability and more
summary: How well the system works, not just what it does: performance, load and stress, security, usability, compatibility, accessibility and localization, with the free tools to start.
part: Part 2 · Requirements and test design
minutes: 30
---

## What non-functional testing checks

A billing screen can calculate every rupee correctly and still fail: if it takes 20 seconds to save on a busy festival day, if a cashier can see the manager's reports, or if it doesn't work on the shop's old tablet. **Non-functional testing** checks these qualities.

| Quality | The question | Main testing type |
|---|---|---|
| Performance | Is it fast enough? | Performance, load, stress |
| Security | Is data safe? Can only the right people do things? | Security testing |
| Usability | Is it easy to use? | Usability testing |
| Compatibility | Does it work on all browsers, devices, OS? | Compatibility / cross-browser |
| Accessibility | Can people with disabilities use it? | Accessibility testing |
| Reliability | Does it keep working over time and recover from failures? | Reliability, recovery |
| Localization | Is it right for the region: language, currency, dates? | Localization |

## Performance testing

| Type | What you do | Question it answers |
|---|---|---|
| **Load testing** | Run the expected number of users (e.g. 500 cashiers billing at once) | Does it meet the response-time goals at normal peak? |
| **Stress testing** | Increase users beyond the limit until it breaks | Where does it break, and does it recover cleanly? |
| **Spike testing** | Jump suddenly from 50 to 2,000 users | What happens at 12:00 on a sale day? |
| **Endurance (soak) testing** | Normal load for many hours | Memory leaks, slowdowns over time |
| **Volume testing** | Huge data (10 million bills) | Do searches and reports still work? |
| **Scalability testing** | Add servers/resources | Does performance grow with resources? |

**Key measurements:** response time (e.g. 95% of requests under 2 seconds), throughput (requests per second), error rate, CPU and memory use.

As a manual tester you won't usually run load tests, but you will:

- Notice and report slow screens with **numbers** (use the DevTools Network tab: "the bill list API took 8.4 seconds for 3,000 bills").
- Check pages with **Lighthouse** (built into Chrome DevTools → Lighthouse tab) for page speed.
- Support performance engineers with scenarios and data.

[Download Apache JMeter](https://jmeter.apache.org/download_jmeter.cgi){.dl}
[Learn k6 (load testing)](https://grafana.com/docs/k6/latest/){.dl}

## Security testing

Security testing checks that data and functions are protected. Specialist security testers do deep work (penetration testing), but every functional tester must check the basics in the application they test.

| Basic check | Example test |
|---|---|
| **Authentication** | Wrong password is rejected; account locks after N attempts; password rules are enforced |
| **Authorization (roles)** | A cashier opens the manager's URL directly (e.g. `/reports/profit`) → must be refused, not just hidden from the menu |
| **Session** | After logout, the browser Back button must not show the data; session expires after inactivity |
| **Input validation** | Special characters like `' " < > ;` in text fields don't break the page or show errors with database details |
| **Data exposure** | Passwords never shown or sent in plain text; card/Aadhaar numbers masked; API responses don't include other customers' data |
| **HTTPS** | All pages use https; no mixed content warnings |
| **Error messages** | No stack traces or SQL errors shown to users |

!!! example "Real-time example: a real authorization bug"
    In a store app, the **Cancel bill** button is hidden for cashiers. A tester copies the cancel API call from the Network tab (logged in as manager), then logs in as a cashier and sends the same call from Postman. The bill is cancelled. The button was hidden, but the **server didn't check the role**. This is one of the most common serious bugs in real applications, and a functional tester found it.

!!! warning "Only test what you are allowed to test"
    Security checks are done only on your project's QA environment, with permission. Never try them on other websites or on production.

## Usability testing

Is the system easy to learn, quick to use and pleasant? Check:

- Can a new user complete the main task without help?
- How many clicks or fields does a common task need?
- Are labels and messages clear? Does an error say how to fix it?
- Is the most used button the easiest to reach? Does Enter/Tab work as expected for fast data entry?
- Are dangerous actions (delete, cancel) confirmed?

## Compatibility testing

| Kind | Check on |
|---|---|
| Browser | Chrome, Edge, Firefox, Safari (the versions your users use) |
| OS | Windows 10/11, macOS, Android, iOS |
| Device / screen | Desktop, laptop, tablet, phone; different resolutions |
| Hardware | Bill printers, barcode scanners, weighing scales (in retail) |
| Backward compatibility | Old data, old app versions still work after the update |

Use the browser's **device toolbar** for quick responsive checks, and real devices for final checks. Cloud services such as BrowserStack or LambdaTest provide many real browsers and devices.

## Accessibility testing

Accessibility (often written **a11y**) means people with disabilities can use the app: blind users with screen readers, people who use only a keyboard, people with low vision or colour blindness. Many countries require it by law, and the standard is **WCAG**.

| Check | How |
|---|---|
| Keyboard only | Use Tab, Shift+Tab, Enter, Space, Esc. Can you reach and use everything? Is focus visible? |
| Labels | Every field has a label; images have alt text |
| Colour contrast | Text is readable; information is not shown by colour alone |
| Screen reader | Try NVDA (Windows) or VoiceOver (Mac/iPhone) on the main flow |
| Zoom | The page works at 200% zoom |

[Install axe DevTools (browser extension)](https://www.deque.com/axe/devtools/){.dl}
[Download NVDA screen reader](https://www.nvaccess.org/download/){.dl}

## Localization and globalization

- Currency shown as **₹1,50,000.00** (Indian grouping), not 150,000.00, where required.
- Dates in **DD-MM-YYYY** where users expect it; time zones (IST).
- Translations fit in buttons; Hindi/Telugu text displays correctly.
- Tax rules for the region (GST in India).

## Reliability and recovery

- Kill the network while saving a bill: is the bill saved once, or twice, or not at all? Does the user get a clear message?
- Restart the server during use: can users continue after it returns?
- Double-click **Save**: is the bill created only once?

!!! tip "The double-click test"
    Double-clicking Save, or pressing Enter twice, creates duplicate records in a surprising number of applications. Try it on every important save button.

## Practice task

Pick any web app you are allowed to test (for example a practice site from Module 1) and do a 30-minute non-functional session: run Lighthouse, navigate it with the keyboard only, run axe, check it on a phone size, and try the double-click test. Write down 5 findings.

## Interview questions

!!! interview "Q: Load vs stress testing?"
    "Load testing checks behaviour under the expected peak load against response-time goals. Stress testing goes beyond the limit to find the breaking point and see whether the system fails and recovers gracefully."

!!! interview "Q: What security checks do you do as a functional tester?"
    "Authentication rules, role-based access including opening restricted URLs and APIs directly, session expiry and logout, input validation with special characters, masking of sensitive data, and that errors don't expose technical details. Only in the QA environment."

!!! interview "Q: What is compatibility testing?"
    "Checking the app works across browsers, operating systems, devices and screen sizes, and with older data or versions. I use the browsers and devices our users actually use, from analytics or the client."

!!! interview "Q: What is accessibility testing?"
    "Checking that people with disabilities can use the app: keyboard-only navigation, screen reader support, labels, alt text, colour contrast, following WCAG."
