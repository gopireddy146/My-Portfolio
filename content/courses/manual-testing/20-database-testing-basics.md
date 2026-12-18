---
title: Database testing with SQL for manual testers
short: Database testing with SQL
summary: Why testers check the database, the SQL you need (SELECT, WHERE, ORDER BY, GROUP BY, JOIN), and the checks that find real bugs: saved data, duplicates, orphans and totals.
part: Part 4 · Testing in real projects
minutes: 40
---

## Why testers look at the database

The screen can say "Bill saved successfully" while the database saved the wrong amount, saved it twice, or didn't reduce stock. The database is the **truth**. Testers use SQL to:

- Verify that what the screen saved is correct and complete.
- Find test data quickly ("a customer with more than 5 bills").
- Check reports by calculating the numbers themselves.
- Find duplicates, missing links and wrong totals after a feature or migration.

!!! warning "Read-only, on QA"
    As a tester, run SELECT queries on the QA database. Don't run UPDATE or DELETE unless your team allows it for test data, and **never** on production.

## Tables, rows and keys

A database stores data in **tables**. Example: a jewellery billing database.

**customers**

| customer_id | name | mobile | city |
|---|---|---|---|
| 1 | Priya Sharma | 9876543210 | Hyderabad |
| 2 | Ravi Kumar | 9123456780 | Vijayawada |
| 3 | Anita Rao | 9988776655 | NULL |

**bills**

| bill_id | customer_id | bill_date | total | mode | status |
|---|---|---|---|---|---|
| 101 | 1 | 2026-12-01 | 59220.00 | UPI | Paid |
| 102 | 2 | 2026-12-01 | 18500.00 | Cash | Paid |
| 103 | 1 | 2026-12-02 | 7400.00 | Card | Cancelled |

| Term | Meaning |
|---|---|
| **Primary key** | Unique id of each row (`bill_id`) |
| **Foreign key** | A column pointing to another table's row (`bills.customer_id` → `customers.customer_id`) |
| **NULL** | No value (Anita's city) |

## Install a database tool

[Download DB Browser for SQLite](https://sqlitebrowser.org/dl/){.dl}
[Download DBeaver](https://dbeaver.io/download/){.dl}

In DB Browser: **New Database** → **Execute SQL** tab → paste the script below → run (F5). You now have a practice database.

```sql
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, mobile TEXT, city TEXT);
CREATE TABLE bills (bill_id INTEGER PRIMARY KEY, customer_id INTEGER, bill_date TEXT,
                    total REAL, mode TEXT, status TEXT);
INSERT INTO customers VALUES (1,'Priya Sharma','9876543210','Hyderabad'),
                             (2,'Ravi Kumar','9123456780','Vijayawada'),
                             (3,'Anita Rao','9988776655',NULL),
                             (4,'Priya S','9876543210','Hyderabad');
INSERT INTO bills VALUES (101,1,'2026-12-01',59220.00,'UPI','Paid'),
                         (102,2,'2026-12-01',18500.00,'Cash','Paid'),
                         (103,1,'2026-12-02',7400.00,'Card','Cancelled'),
                         (104,9,'2026-12-02',12000.00,'Cash','Paid');
```

(Customer 4 is a duplicate mobile on purpose, and bill 104 points to customer 9, who doesn't exist. You'll find both with SQL.)

## The SQL you need

### SELECT and WHERE: read and filter

```sql
SELECT * FROM bills;                                   -- everything
SELECT bill_id, total FROM bills WHERE mode = 'Cash';  -- some columns, filtered
SELECT * FROM bills WHERE total >= 15000 AND status = 'Paid';
SELECT * FROM customers WHERE city IS NULL;            -- NULL needs IS NULL, not = NULL
SELECT * FROM customers WHERE name LIKE 'Priya%';      -- starts with Priya
SELECT * FROM bills WHERE bill_date BETWEEN '2026-12-01' AND '2026-12-31';
```

### ORDER BY and LIMIT: sort

```sql
SELECT * FROM bills ORDER BY total DESC LIMIT 3;       -- top 3 bills
```

### Aggregates and GROUP BY: totals and counts

```sql
SELECT COUNT(*) FROM bills WHERE status = 'Paid';
SELECT SUM(total) AS paid_total FROM bills WHERE status = 'Paid';
SELECT mode, COUNT(*) AS bills, SUM(total) AS amount
FROM bills WHERE status = 'Paid'
GROUP BY mode;                                         -- one row per payment mode
SELECT customer_id, COUNT(*) FROM bills
GROUP BY customer_id HAVING COUNT(*) > 1;              -- HAVING filters groups
```

### JOIN: combine tables

```sql
-- Bills with the customer name
SELECT b.bill_id, c.name, b.total
FROM bills b
JOIN customers c ON c.customer_id = b.customer_id;

-- LEFT JOIN keeps all bills, even without a matching customer
SELECT b.bill_id, b.customer_id, c.name
FROM bills b
LEFT JOIN customers c ON c.customer_id = b.customer_id;
```

| Join | Returns |
|---|---|
| **INNER JOIN** (JOIN) | Only rows that match in both tables |
| **LEFT JOIN** | All rows of the left table, plus matches (NULL where none) |
| **RIGHT JOIN** | All rows of the right table, plus matches |
| **FULL JOIN** | All rows from both |

## Checks that find real bugs

| Check | Query | Bug it finds |
|---|---|---|
| **Was it saved correctly?** | `SELECT * FROM bills WHERE bill_id = 101;` | Wrong amount, mode or status saved |
| **Duplicates** | `SELECT mobile, COUNT(*) FROM customers GROUP BY mobile HAVING COUNT(*) > 1;` | Same customer created twice (finds Priya) |
| **Orphans** | `SELECT b.* FROM bills b LEFT JOIN customers c ON c.customer_id = b.customer_id WHERE c.customer_id IS NULL;` | Bills with no customer (finds bill 104) |
| **Missing mandatory data** | `SELECT * FROM customers WHERE city IS NULL;` | Required field saved empty |
| **Report totals** | `SELECT SUM(total) FROM bills WHERE status = 'Paid' AND bill_date = '2026-12-01';` | Daily sales report shows a different number |
| **Status rules** | `SELECT * FROM bills WHERE status = 'Cancelled' AND bill_id IN (SELECT bill_id FROM deliveries);` | A cancelled bill that was delivered |

!!! example "Real-time example: testing 'Save bill' with SQL"
    1. Create a bill on the screen: customer Priya, one item, ₹59,220, UPI.
    2. `SELECT * FROM bills ORDER BY bill_id DESC LIMIT 1;` → check total, mode, status, customer_id, date and time.
    3. `SELECT * FROM bill_items WHERE bill_id = <new id>;` → one item line, correct weight and amount.
    4. `SELECT qty FROM stock WHERE barcode = '101245';` → reduced by 1.
    5. Double-click Save on a new bill, then check for two rows with the same time and total. A duplicate is a bug.

## CRUD: the four actions to check for any feature

| Screen action | SQL behind it | What to verify in the DB |
|---|---|---|
| **C**reate | INSERT | One new row, every column right |
| **R**ead | SELECT | The screen shows what the DB has |
| **U**pdate | UPDATE | Only that row and those columns changed |
| **D**elete | DELETE or status change | Removed or marked, no orphans left |

## Practice task

On the practice database above, write queries to: (1) list paid bills with customer names, newest first; (2) total paid amount per payment mode; (3) find the duplicate mobile; (4) find the orphan bill; (5) customers with no bills at all (hint: LEFT JOIN from customers).

## Interview questions

!!! interview "Q: Why do you do database testing?"
    "To confirm that what the UI or API saves is correct and complete, that data integrity holds: no duplicates or orphans, that reports match the data, and to prepare or find test data."

!!! interview "Q: Write a query to find duplicate records."
    "`SELECT mobile, COUNT(*) FROM customers GROUP BY mobile HAVING COUNT(*) > 1;`"

!!! interview "Q: WHERE vs HAVING?"
    "WHERE filters rows before grouping; HAVING filters groups after GROUP BY, usually on an aggregate like COUNT or SUM."

!!! interview "Q: INNER JOIN vs LEFT JOIN?"
    "INNER JOIN returns only matching rows from both tables; LEFT JOIN returns all rows from the left table and the matches from the right, with NULLs where there is no match. I use LEFT JOIN with IS NULL to find orphan records."

!!! interview "Q: Second highest bill amount?"
    "`SELECT MAX(total) FROM bills WHERE total < (SELECT MAX(total) FROM bills);`"
