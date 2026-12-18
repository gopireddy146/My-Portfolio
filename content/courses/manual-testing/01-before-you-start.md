---
title: Before you start: set up your tester's toolkit
summary: The free tools a manual tester uses every day, where to download them, and how to set each one up in 10 minutes.
part: Part 1 · Foundations
minutes: 20
---

## What you need, and why

A manual tester does not need a powerful computer or paid software. You need a browser to use the application, a place to write test cases, a tool to report bugs, a way to call APIs, a way to look at the database, and a way to take screenshots. All of these are free.

| Tool | What a tester uses it for | Cost |
|---|---|---|
| Google Chrome (and Firefox) | Use the application, and inspect it with DevTools | Free |
| Excel or Google Sheets | Write test cases, test data and the traceability matrix | Free (Sheets) |
| Jira | Report bugs and track stories in a sprint | Free for up to 10 users |
| Postman | Test APIs by hand | Free |
| DB Browser for SQLite or MySQL Workbench | Run SQL queries to check what the screen saved | Free |
| Scrnli (screenshots and screen recording) | Attach proof to every bug: marked screenshots and short videos | Free |
| VS Code or Notepad++ | Read logs, JSON and config files | Free |

!!! tip "Install them in this order"
    Browser first, then Sheets, Jira and Scrnli (the screenshot and recording tool). You need these from Module 2. Postman and the database tool are needed from Module 19 and 20, so you can install them later.

## 1. Google Chrome and Firefox

Most companies test in Chrome first, then in Firefox, Edge and Safari. Install at least two browsers, because "it works on my machine" usually means "it works in my browser".

[Download Google Chrome](https://www.google.com/chrome/){.dl}
[Download Firefox](https://www.mozilla.org/firefox/new/){.dl}
[Download Microsoft Edge](https://www.microsoft.com/edge/download){.dl}

**Set up DevTools (2 minutes).** Open any website and press **F12** (on a Mac: Cmd + Option + I). You will use four tabs all the time:

| DevTools tab | What you check there |
|---|---|
| **Elements** | The HTML of the page: is the button really disabled? What is the field's id? |
| **Console** | Red JavaScript errors. A red error while you click is often a bug, even if the screen looks fine |
| **Network** | Every call the page makes to the server: the URL, the status code (200, 404, 500) and the response |
| **Application** | Cookies and local storage: is the login token saved? Is it removed after logout? |

!!! example "Real-time example"
    On a jewellery billing screen, you click **Save bill** and nothing happens. With the Network tab open you see `POST /api/bills` returning **500 Internal Server Error**. Now your bug report says "the server returns 500 on Save" with the response attached, instead of "the button does nothing". The developer can fix it in minutes instead of hours.

Also turn on **Device toolbar** (the phone icon in DevTools, or Ctrl + Shift + M). It shows the page as it looks on a phone, which is how you do quick mobile checks.

## 2. Google Sheets or Excel

Test cases, test data and the requirement traceability matrix (RTM) are usually kept in a spreadsheet, or in a test management tool such as TestRail, Zephyr or Xray. Learning in a spreadsheet first is best, because every tool uses the same columns.

[Open Google Sheets](https://sheets.google.com){.dl}
[Get Microsoft Excel](https://www.microsoft.com/microsoft-365/excel){.dl}

**Set up (5 minutes):** make a sheet called **Test cases** with these columns. You will fill it in Module 11.

| TC ID | Module | Scenario | Pre-conditions | Steps | Test data | Expected result | Actual result | Status | Bug ID |
|---|---|---|---|---|---|---|---|---|---|

## 3. Jira (bug and story tracking)

Jira is the most used tool for stories, tasks and bugs in Indian and global IT companies. Others you may meet: Azure DevOps, ClickUp, Linear, YouTrack, or a company's own ticket system. They all work the same way: a ticket has a type, a summary, a description, a status, an assignee, a priority and links.

[Create a free Jira account](https://www.atlassian.com/software/jira/free){.dl}

**Set up (5 minutes):**

1. Sign up with your email and create a site, for example `yourname-qa.atlassian.net`.
2. Create a **Scrum** project called **Practice**.
3. Create one **Story** ("As a cashier I want to apply a discount on a bill") and one **Bug** ("Discount accepts more than 100%").
4. Move the story across the board: To Do → In Progress → In Testing → Done.

You now know the screens you will use daily at work.

## 4. A screenshot and screen-recording tool: Scrnli

Every bug needs proof. A screenshot shows **what** went wrong; a short video shows **how** it happened, which is much better for bugs that need many steps.

The tool we recommend is **Scrnli**. It is free, does both screenshots and screen recordings in one place, and lets you mark the problem with arrows, boxes and text before you attach it to the bug. It comes as a Chrome extension (works on Windows, Mac and Linux laptops) and as a Windows app (for recording things outside the browser, such as a desktop application).

[Add Scrnli to Chrome](https://chromewebstore.google.com/detail/ijejnggjjphlenbhmjhhgcdpehhacaal){.dl}
[Download Scrnli for Windows](https://scrnli.com/scrnli-windows-application){.dl}

**Install the Chrome extension (2 minutes)**

1. Open the "Add Scrnli to Chrome" link above in Google Chrome.
2. Click **Add to Chrome**, then **Add extension**.
3. Click the puzzle-piece icon (Extensions) at the top right of Chrome and click the **pin** next to Scrnli, so its icon is always in the toolbar.
4. Click the Scrnli icon. You will see two choices: **Screenshot** and **Screen recording**.

**Take a screenshot for a bug**

1. Open the page where the bug is.
2. Click the Scrnli icon and choose what to capture: the **visible part** of the page, the **entire page** (it scrolls for you) or a **selected area**.
3. In the editor that opens, draw a **box or arrow** on the problem and add a short **text** note, such as "Total shows 0 instead of 1,250".
4. Click **Download** and save it as PNG.
5. Attach the file to the bug in Jira.

**Record a video of a bug**

1. Click the Scrnli icon and choose **Screen recording**.
2. Choose what to record: one **browser tab**, a **window** or the **whole screen**. Turn the microphone on if you want to explain while you record.
3. Do the steps that cause the bug, slowly and in order. Keep it short: 30 to 60 seconds.
4. Click **Stop**. Trim the start and end if needed.
5. Download the video. If your bug tracker or WhatsApp does not play WEBM, convert it to **MP4** in Scrnli before downloading.
6. Attach the video to the bug.

!!! warning "Hide personal data before you share"
    Mask or crop mobile numbers, emails, card numbers and passwords in every screenshot and video. Close other tabs, chats and email before you record the whole screen.

**No internet or can't install anything?** Use the shortcuts built into your laptop:

| Your computer | Screenshot | Screen recording |
|---|---|---|
| Windows 10/11 | **Win + Shift + S** (Snipping Tool) | Snipping Tool → Record, or **Win + Alt + R** (Xbox Game Bar) |
| macOS | **Cmd + Shift + 4** | **Cmd + Shift + 5** |

## 5. Postman (for API testing, Module 19)

[Download Postman](https://www.postman.com/downloads/){.dl}

Install it, sign in with a free account, and keep it for later. In Module 19 you will send your first request.

## 6. A database tool (for SQL, Module 20)

For learning SQL on your own computer, DB Browser for SQLite needs no server and no password. At work you will often use MySQL Workbench, DBeaver, pgAdmin or SQL Server Management Studio, depending on the company's database.

[Download DB Browser for SQLite](https://sqlitebrowser.org/dl/){.dl}
[Download DBeaver (any database)](https://dbeaver.io/download/){.dl}
[Download MySQL Workbench](https://dev.mysql.com/downloads/workbench/){.dl}

## 7. A text editor

Logs, JSON responses and config files are easier to read in a code editor than in Notepad. VS Code is also the editor you will use for Playwright later.

[Download VS Code](https://code.visualstudio.com/download){.dl}
[Download Notepad++ (Windows)](https://notepad-plus-plus.org/downloads/){.dl}

## Practice applications

You need applications to practise on. These are made for testers and are free to use:

| Site | Good for practising |
|---|---|
| [demoqa.com](https://demoqa.com) | Forms, tables, alerts, frames, drag and drop |
| [the-internet.herokuapp.com](https://the-internet.herokuapp.com) | Login, dropdowns, uploads, dynamic content |
| [automationexercise.com](https://automationexercise.com) | A full shopping site: sign-up, cart, checkout, and an API list |
| [practicesoftwaretesting.com](https://practicesoftwaretesting.com) | A tool shop built with known bugs for testers |
| [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com) | A free practice API for Postman (GET, POST, PUT, DELETE) |

!!! warning "Rule for practice"
    Only test sites that are made for testing, or applications you have permission to test. Never run tests, scripts or "attacks" against a real company's live website.

## Checklist

- [x] Two browsers installed, and you can open DevTools with F12
- [x] A **Test cases** sheet with the 10 columns
- [x] A Jira practice project with one story and one bug
- [x] Scrnli is pinned in Chrome, and you can take a marked screenshot and a short screen recording
- [x] Postman, a database tool and VS Code installed (or noted for later)

## Interview questions

!!! interview "Q: Which tools have you used as a manual tester?"
    Answer with what you actually used, in groups: **"For bugs and stories, Jira. For test cases, Excel (or TestRail/Zephyr). For APIs, Postman. For the database, MySQL Workbench with SQL queries. And Chrome DevTools to check the network calls and console errors when I report a bug."**

!!! interview "Q: How do you use browser DevTools in testing?"
    "I check the **Network** tab for the API call behind an action, its status code and response; the **Console** for JavaScript errors; **Elements** to inspect a field's attributes; **Application** for cookies and tokens; and the device toolbar for a quick responsive check."
