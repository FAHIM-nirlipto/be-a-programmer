---
id: http-status-codes
title: HTTP Status Codes
category: cheatsheet
tracks: [fundamentals, java, python, django, full-stack, qa-automation, ai-engineering]
languages: [text]
summary: What each common HTTP status code means, who caused it, and when a REST API should return it.
---
# HTTP Status Codes

Every HTTP response starts with a three-digit **status code**. The first digit tells you the family; the rest
gives detail. When something breaks, the first question is: *is it a 4xx (the request was wrong) or a 5xx
(the server failed)?*

```text
1xx  informational   "keep going"
2xx  success         "here you go"
3xx  redirection     "look over there"
4xx  client error    "your request is the problem"
5xx  server error    "I am the problem"
```

## 2xx - Success

| Code | Name | Meaning and typical use |
|---|---|---|
| 200 | OK | The request worked and the body contains the result. Default for successful `GET`. |
| 201 | Created | A new resource was created, usually after `POST`. Good APIs add a `Location` header pointing to it. |
| 202 | Accepted | The request was accepted but the work happens later (e.g. a queued report). |
| 204 | No Content | Success with no body, common for `DELETE` or an update that returns nothing. |

## 3xx - Redirection

| Code | Name | Meaning and typical use |
|---|---|---|
| 301 | Moved Permanently | The resource has a new permanent URL; browsers and search engines remember it. |
| 302 | Found | Temporary redirect, e.g. sending a user to the login page. |
| 304 | Not Modified | The cached copy the client already has is still valid, so no body is sent. |
| 307 / 308 | Temporary / Permanent Redirect | Like 302 / 301 but the client must repeat the same method and body. |

## 4xx - Client errors

| Code | Name | Meaning and typical use |
|---|---|---|
| 400 | Bad Request | The request is malformed or fails validation (missing field, invalid JSON). |
| 401 | Unauthorized | Really means *unauthenticated*: no valid login or token was sent. |
| 403 | Forbidden | You are logged in, but not allowed to do this. |
| 404 | Not Found | Nothing exists at this URL (or the server hides that it exists). |
| 405 | Method Not Allowed | The URL exists but not for this method, e.g. `DELETE` on a read-only resource. |
| 409 | Conflict | The request clashes with the current state, e.g. a username that is already taken. |
| 415 | Unsupported Media Type | The body format is not accepted, e.g. sending XML to a JSON-only API. |
| 422 | Unprocessable Content | The syntax is fine but the data makes no sense; some frameworks use this for validation errors instead of 400. |
| 429 | Too Many Requests | Rate limit hit; slow down and retry later (often with a `Retry-After` header). |

## 5xx - Server errors

| Code | Name | Meaning and typical use |
|---|---|---|
| 500 | Internal Server Error | An unhandled exception or bug on the server. Check the server logs, not the browser. |
| 502 | Bad Gateway | A proxy or load balancer got an invalid answer from the app behind it (app crashed or not started). |
| 503 | Service Unavailable | The server is overloaded or down for maintenance; usually temporary. |
| 504 | Gateway Timeout | A proxy waited too long for the app behind it to respond. |

## Choosing codes for a REST API

| Action | Success | Common failures |
|---|---|---|
| `GET /students` | 200 | 401, 403 |
| `GET /students/7` | 200 | 404 |
| `POST /students` | 201 | 400 or 422 (validation), 409 (duplicate) |
| `PUT /students/7` | 200 (with body) or 204 | 400, 404 |
| `DELETE /students/7` | 204 | 404, 403 |

## Debugging tips

* Open the browser's DevTools **Network** tab to see the real status code - the page text can lie.
* `curl -i https://example.com/api/health` (or `curl.exe -i` in Windows PowerShell 5.1) prints the status
  line and headers.
* A 4xx means: read your request (URL, method, headers, body). A 5xx means: read the **server** log and stack
  trace.
* Never return 200 with `{"error": "..."}` in the body - clients, monitoring tools and tests all rely on the
  status code.
