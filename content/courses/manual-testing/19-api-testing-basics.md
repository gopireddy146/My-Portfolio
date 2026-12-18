---
title: API testing for manual testers (with Postman)
short: API testing with Postman
summary: What an API is, HTTP methods and status codes, JSON, and how to test APIs by hand in Postman, with your first requests, checks and environment variables.
part: Part 4 · Testing in real projects
minutes: 40
---

## What is an API?

An **API (Application Programming Interface)** is how one program talks to another. When the billing screen saves a bill, it doesn't write to the database itself; it calls the **bills API** on the server. Mobile apps, websites and other systems (payment gateways, SMS, GST portals) all talk through APIs.

**Why testers test APIs directly:**

- APIs are ready **before** the screens, so you can test earlier (shift-left).
- Most business rules live in the API. If the API accepts a wrong value, a different screen or app can send it, even if your screen blocks it.
- API tests are fast and reliable, and the first thing to automate.

## Requests and responses

An API call is a **request** from a client and a **response** from the server.

| Part of the request | Example |
|---|---|
| **Method** | `POST` |
| **URL (endpoint)** | `https://erp-qa.example.com/api/bills` |
| **Query parameters** | `?status=paid&from=2026-12-01` |
| **Headers** | `Content-Type: application/json`, `Authorization: Bearer eyJhbGci…` |
| **Body** (for POST/PUT/PATCH) | `{"customerId": 4521, "items": [{"barcode": "101245"}]}` |

| Part of the response | Example |
|---|---|
| **Status code** | `201 Created` |
| **Headers** | `Content-Type: application/json` |
| **Body** | `{"billId": 98231, "total": 59220.00, "status": "Draft"}` |
| **Time** | `312 ms` |

## HTTP methods

| Method | Meaning | Example |
|---|---|---|
| **GET** | Read data | `GET /api/bills/98231` |
| **POST** | Create new data | `POST /api/bills` |
| **PUT** | Replace a whole record | `PUT /api/customers/4521` with all fields |
| **PATCH** | Change part of a record | `PATCH /api/customers/4521` with `{"city": "Hyderabad"}` |
| **DELETE** | Remove | `DELETE /api/bills/98231` |

## Status codes (learn these by heart)

| Code | Name | When you should see it |
|---|---|---|
| **200** | OK | Successful GET / PUT / PATCH |
| **201** | Created | Successful POST that created something |
| **204** | No Content | Successful DELETE (no body) |
| **400** | Bad Request | Invalid input: missing field, wrong format |
| **401** | Unauthorized | Not logged in / token missing or expired |
| **403** | Forbidden | Logged in, but not allowed (cashier calling a manager API) |
| **404** | Not Found | The record or URL doesn't exist |
| **409** | Conflict | Duplicate (customer with this mobile already exists) |
| **422** | Unprocessable Entity | Format is fine but a business rule fails |
| **429** | Too Many Requests | Rate limit hit |
| **500** | Internal Server Error | The server crashed: **always a bug** |
| **502 / 503** | Bad Gateway / Service Unavailable | Server down or overloaded |

The groups: **2xx** success, **3xx** redirection, **4xx** client mistakes, **5xx** server problems.

## JSON in five minutes

Most APIs send and receive **JSON**:

```json
{
  "billId": 98231,
  "customer": { "id": 4521, "name": "Priya Sharma", "mobile": "9876543210" },
  "items": [
    { "barcode": "101245", "weight": 10.250, "purity": "22K", "amount": 59220.00 }
  ],
  "discountPercent": 10,
  "isPrinted": false,
  "cancelledOn": null
}
```

| JSON type | Example |
|---|---|
| String | `"Priya Sharma"` |
| Number | `10.250`, `98231` |
| Boolean | `true`, `false` |
| Null | `null` |
| Object | `{ "id": 4521, "name": "…" }` |
| Array | `[ {…}, {…} ]` |

## Install Postman

[Download Postman](https://www.postman.com/downloads/){.dl}

Sign in with a free account. Create a **Workspace** called "Practice" and a **Collection** called "Practice API".

## Your first requests (practice API)

We'll use **JSONPlaceholder**, a free fake API made for practice. It answers like a real API but doesn't really save data.

**1. GET a record.** New request → method `GET` → URL `https://jsonplaceholder.typicode.com/posts/1` → **Send**. You get `200 OK` and a JSON body with `id`, `title`, `body`, `userId`.

**2. GET a list with a query parameter.** `GET https://jsonplaceholder.typicode.com/posts?userId=1` → 200, an array of posts for user 1.

**3. GET something that doesn't exist.** `GET https://jsonplaceholder.typicode.com/posts/99999` → `404 Not Found`. A negative test.

**4. POST to create.** Method `POST`, URL `https://jsonplaceholder.typicode.com/posts`, **Body → raw → JSON**:

```json
{ "title": "Gold rate today", "body": "22K: 7,100 per gram", "userId": 1 }
```

Send → `201 Created`, and the response includes a new `id` (101).

## Adding checks (tests) in Postman

In the request's **Scripts → Post-response** tab (called **Tests** in older versions), write checks that run after every send:

```javascript
pm.test("Status is 201", function () {
    pm.response.to.have.status(201);
});

pm.test("Response time is under 1 second", function () {
    pm.expect(pm.response.responseTime).to.be.below(1000);
});

pm.test("Title is saved as sent", function () {
    const body = pm.response.json();
    pm.expect(body.title).to.eql("Gold rate today");
    pm.expect(body).to.have.property("id");
});
```

The **Test Results** tab shows pass/fail for each check. This is the first step toward API automation.

## Variables and environments

Don't type the server address in every request. Create an **Environment** "QA" with a variable `baseUrl = https://jsonplaceholder.typicode.com`, and write requests as `{{baseUrl}}/posts/1`. To test on UAT, switch the environment; the requests stay the same.

Save a value from one response for the next request (**chaining**):

```javascript
// in the POST request's post-response script
const body = pm.response.json();
pm.environment.set("postId", body.id);
// next request: GET {{baseUrl}}/posts/{{postId}}
```

## What to test in an API

| Area | Tests |
|---|---|
| **Positive** | Valid request → right status, right body, data really saved (check with GET or SQL) |
| **Mandatory fields** | Remove each required field → 400 with a clear message naming the field |
| **Data types and formats** | Text in a number field, wrong date format, negative amount → 400/422 |
| **Boundaries** | Max lengths, min/max values, empty arrays |
| **Authentication** | No token → 401; expired token → 401; wrong role → 403 |
| **Not found** | Wrong id → 404 |
| **Duplicates** | Same customer twice → 409 or the defined rule |
| **Business rules** | Discount above limit without approval → rejected by the **API**, not only by the screen |
| **Response** | Field names and types as agreed (the API contract / Swagger), no extra sensitive data |
| **Performance** | Response time within the agreed limit |

!!! example "Real-time example: the API accepted what the screen blocked"
    The billing screen blocks discounts above 30%. In Postman, the tester sends `PATCH /api/bills/98231` with `{"discountPercent": 90}`. The API returns **200 OK** and saves it. Any other client, or anyone with the token and Postman, could give 90% discounts. Validation must be on the server. Severity: Critical.

## API documentation: Swagger / OpenAPI

Most teams describe their APIs in **Swagger (OpenAPI)**: a page listing every endpoint, its parameters, request body, responses and examples. Ask the developers for the Swagger URL; it's your API "requirement document".

## Practice task

In Postman, against JSONPlaceholder: create a collection with GET one, GET list with filter, GET not found, POST, PUT, PATCH and DELETE requests (`/posts/1`). Add at least two checks to each, use a `{{baseUrl}}` environment variable, and run the whole collection with the **Runner**.

## Interview questions

!!! interview "Q: What is API testing and why is it important?"
    "Testing the application's services directly by sending requests and checking responses, without the UI. It finds bugs earlier, covers business rules at the source, is faster and more stable than UI tests, and catches cases the UI hides, like validations missing on the server."

!!! interview "Q: Difference between PUT and PATCH? POST and PUT?"
    "POST creates a new resource; PUT replaces a whole resource; PATCH updates only the fields sent."

!!! interview "Q: 401 vs 403?"
    "401 means not authenticated: no valid login or token. 403 means authenticated but not allowed to do this action."

!!! interview "Q: What do you validate in an API response?"
    "Status code, response body values and data types against the contract, headers, error messages for invalid input, that the data was really saved, response time, and that no sensitive data is exposed."

!!! interview "Q: Have you used Postman? What features?"
    "Yes: collections, environments and variables, pre-request and post-response scripts for assertions, chaining values between requests, and the collection runner. For automation, the same collection can run in Newman in a CI pipeline."
