---
title: Web and mobile application testing
short: Web and mobile testing
summary: A complete checklist for testing web pages (forms, navigation, sessions, cookies, browsers, responsive) and the extra things mobile apps need, with real bugs found by each check.
part: Part 4 · Testing in real projects
minutes: 30
topics: How a web application works: browser, server and database, just enough to test it | Web checklist: forms and fields, navigation and links | Web checklist: sessions, cookies and login | Web checklist: data display, browsers and screen sizes, errors and messages | Mobile app checklist: install and update, permissions, interruptions, network changes | Mobile app checklist: devices and OS versions, orientation, background, gestures, notifications | Types of mobile apps: native, hybrid, cross-platform and mobile web | Tools: emulators, real devices, cloud device farms, and Appium for automation later
---

## How a web application works (just enough)

```text
Browser (HTML, CSS, JavaScript)  ──HTTP request──►  Web/API server  ──SQL──►  Database
         ◄──────── HTTP response (HTML or JSON) ────────
```

When you click **Save**, the browser sends a request (you can see it in DevTools → Network), the server checks and saves the data in the database, and returns a response. A bug can be in any of the three layers, and a good tester can tell which one: the **screen** (front end), the **API** (back end), or the **data** (database).

## Web testing checklist

### Forms and fields

- Mandatory fields marked and enforced; the error appears next to the field and says how to fix it
- Field lengths, types and formats (EP and BVA from Module 10)
- Leading/trailing spaces trimmed; copy-paste works; autofill doesn't fill wrong fields
- Tab order is logical; Enter submits where expected
- Default values and placeholders are right
- Dropdowns: correct options, order, and the default
- Data is kept when a validation error happens (the user doesn't retype everything)
- Double-click on Save doesn't create duplicates

### Navigation and links

- Every menu item and link opens the right page; no broken links (404)
- Browser **Back** and **Refresh** behave sensibly (no duplicate submission, no lost data warning missing)
- Deep links: opening a page's URL directly works, or redirects to login if needed
- Breadcrumbs and page titles are correct

### Sessions, cookies and login

- Login, logout and "remember me"
- After logout, Back doesn't show private pages
- Session expiry after inactivity, with a clear message; unsaved work is handled
- Two tabs / two devices logged in at the same time: what is allowed?
- Cookies are set and cleared as expected (DevTools → Application → Cookies)

### Data display

- Lists: sorting, filtering, search, pagination ("Showing 21–40 of 312"), empty state ("No bills found")
- Numbers: currency format, decimals, rounding; dates in the right format and time zone
- Long text doesn't break the layout; very large and zero values display properly

### Browsers and screen sizes

- Chrome, Edge, Firefox, Safari as agreed in the test plan
- Responsive: desktop (1920, 1366), tablet (768–1024), phone (360–430 width) using DevTools device mode
- Zoom 125–200%; print preview for printable pages

### Errors and messages

- No raw technical errors ("NullPointerException", SQL text) shown to users
- Friendly 404 and 500 pages
- Console (F12) has no red errors during normal use

!!! example "Real bugs found with this checklist"
    - **Back after Save:** pressing Back after saving a bill and then Save again created a second bill.
    - **Pagination:** the last page showed 0 items because the total count included cancelled bills.
    - **Time zone:** bills saved at 11:30 PM IST appeared under the next day in the report, because the server used UTC.
    - **Trimming:** customer search failed for "9876543210 " with a trailing space copied from WhatsApp.

## Mobile app testing

Mobile apps need everything above, plus checks that only phones have.

| Area | What to check |
|---|---|
| **Install / update / uninstall** | Fresh install; update from the previous version keeps data and login; uninstall removes data |
| **Permissions** | Camera, location, notifications: asked at the right time; app works (or explains) if denied |
| **Interruptions** | Phone call, SMS, low battery alert, alarm while using the app; app resumes correctly |
| **Network** | Wi-Fi ↔ mobile data switch, airplane mode, slow 3G; offline messages; retry |
| **Device and OS** | Several screen sizes, Android versions and iOS versions; notch and gesture areas |
| **Orientation** | Portrait/landscape (if supported); data kept after rotating |
| **Background / foreground** | Send app to background during a payment; come back after 10 minutes |
| **Gestures** | Tap, double tap, long press, swipe, pinch zoom, pull to refresh |
| **Battery, memory, storage** | Battery use is reasonable; app works with low storage |
| **Push notifications** | Received, open the right screen, not shown after logout |
| **App store** | Version number, screenshots and descriptions correct |

### Types of mobile apps

| Type | Built with | Testing note |
|---|---|---|
| **Native** | Kotlin/Java (Android), Swift (iOS) | Separate apps to test per platform |
| **Hybrid** | Web views inside an app (Ionic, Cordova) | Web and app issues both |
| **Cross-platform** | Flutter, React Native | One code base, still test on both platforms |
| **Mobile web / PWA** | Website in the phone's browser | Browser and responsive testing |

### Tools

[Download Android Studio (emulators)](https://developer.android.com/studio){.dl}

- **Real devices** are best for final checks; **emulators/simulators** are fine for most functional tests.
- Android: turn on **Developer options** to see logs (with `adb logcat`) and to simulate slow networks.
- Cloud device farms (BrowserStack, LambdaTest, Sauce Labs) give access to many real devices.
- Automation later: **Appium** (works with Java, like Selenium).

## Practice task

Choose a shopping practice site from Module 1 and test it for 45 minutes with the web checklist. Then open it on your phone (or DevTools device mode) and repeat the forms, navigation and display checks. Report at least 3 findings as proper bug reports.

## Interview questions

!!! interview "Q: What do you check while testing a web application?"
    "Functionality, forms and validations, navigation and links, sessions and cookies, data display like sorting and pagination, browser compatibility and responsiveness, error handling, console errors, basic security like role access, and performance of key pages."

!!! interview "Q: What is different about mobile app testing?"
    "Installation and updates, permissions, interruptions like calls, network changes and offline mode, many devices and OS versions, orientation, gestures, background/foreground behaviour, battery and memory, and push notifications."

!!! interview "Q: Emulator or real device?"
    "Emulators are fast and good for most functional tests; real devices are needed for performance, hardware, gestures, camera and final sign-off. I use both."
