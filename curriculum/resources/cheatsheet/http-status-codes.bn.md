---
title: HTTP Status Code
summary: প্রতিটি সাধারণ HTTP status code-এর অর্থ কী, দায় কার, এবং REST API কখন সেটি ফেরত দেবে।
---
# HTTP Status Code

প্রতিটি HTTP রেসপন্স শুরু হয় তিন অঙ্কের একটি **status code** দিয়ে। প্রথম অঙ্কটি পরিবার বলে দেয়; বাকিটা
বিস্তারিত জানায়। কিছু ভেঙে গেলে প্রথম প্রশ্ন হলো: *এটি কি 4xx (রিকোয়েস্টে ভুল) নাকি 5xx
(সার্ভার ব্যর্থ)?*

```text
1xx  informational   "চালিয়ে যান"
2xx  success         "এই নিন"
3xx  redirection     "ওদিকে দেখুন"
4xx  client error    "সমস্যা আপনার রিকোয়েস্টে"
5xx  server error    "সমস্যা আমার"
```

## 2xx - সফল

| Code | Name | অর্থ ও সাধারণ ব্যবহার |
|---|---|---|
| 200 | OK | রিকোয়েস্ট কাজ করেছে এবং body-তে ফলাফল আছে। সফল `GET`-এর default। |
| 201 | Created | একটি নতুন resource তৈরি হয়েছে, সাধারণত `POST`-এর পর। ভালো API সেটির দিকে নির্দেশ করা একটি `Location` header যোগ করে। |
| 202 | Accepted | রিকোয়েস্ট গ্রহণ করা হয়েছে, কিন্তু কাজটি পরে হবে (যেমন queue-তে রাখা রিপোর্ট)। |
| 204 | No Content | সফল, তবে কোনো body নেই; `DELETE` বা কিছু ফেরত না দেওয়া update-এ প্রচলিত। |

## 3xx - Redirection

| Code | Name | অর্থ ও সাধারণ ব্যবহার |
|---|---|---|
| 301 | Moved Permanently | resource-টির একটি নতুন স্থায়ী URL হয়েছে; ব্রাউজার ও search engine তা মনে রাখে। |
| 302 | Found | অস্থায়ী redirect, যেমন ইউজারকে login পেজে পাঠানো। |
| 304 | Not Modified | client-এর কাছে থাকা cache করা কপিটি এখনো বৈধ, তাই কোনো body পাঠানো হয় না। |
| 307 / 308 | Temporary / Permanent Redirect | 302 / 301-এর মতো, তবে client-কে একই মেথড ও body আবার পাঠাতে হয়। |

## 4xx - Client-এর ভুল

| Code | Name | অর্থ ও সাধারণ ব্যবহার |
|---|---|---|
| 400 | Bad Request | রিকোয়েস্টটি ভুল গঠনের বা validation-এ ব্যর্থ (field অনুপস্থিত, অবৈধ JSON)। |
| 401 | Unauthorized | আসল অর্থ *unauthenticated*: কোনো বৈধ login বা token পাঠানো হয়নি। |
| 403 | Forbidden | আপনি logged in, কিন্তু এই কাজের অনুমতি নেই। |
| 404 | Not Found | এই URL-এ কিছু নেই (অথবা সার্ভার এর অস্তিত্ব গোপন রাখছে)। |
| 405 | Method Not Allowed | URL-টি আছে, কিন্তু এই মেথডের জন্য নয়, যেমন read-only resource-এ `DELETE`। |
| 409 | Conflict | রিকোয়েস্টটি বর্তমান অবস্থার সাথে সংঘাত করছে, যেমন আগেই নেওয়া হয়ে গেছে এমন username। |
| 415 | Unsupported Media Type | body-র format গ্রহণযোগ্য নয়, যেমন শুধু JSON নেওয়া API-তে XML পাঠানো। |
| 422 | Unprocessable Content | syntax ঠিক আছে কিন্তু ডেটার কোনো অর্থ হয় না; কিছু framework validation error-এ 400-এর বদলে এটি ব্যবহার করে। |
| 429 | Too Many Requests | rate limit ছাড়িয়ে গেছে; ধীরে চলুন ও পরে আবার চেষ্টা করুন (প্রায়ই `Retry-After` header থাকে)। |

## 5xx - সার্ভারের ভুল

| Code | Name | অর্থ ও সাধারণ ব্যবহার |
|---|---|---|
| 500 | Internal Server Error | সার্ভারে একটি unhandled exception বা বাগ। ব্রাউজার নয়, সার্ভারের log দেখুন। |
| 502 | Bad Gateway | proxy বা load balancer তার পেছনের app থেকে অবৈধ উত্তর পেয়েছে (app crash করেছে বা চালুই হয়নি)। |
| 503 | Service Unavailable | সার্ভার অতিরিক্ত চাপে আছে বা maintenance-এর জন্য বন্ধ; সাধারণত অস্থায়ী। |
| 504 | Gateway Timeout | proxy তার পেছনের app-এর উত্তরের জন্য অনেকক্ষণ অপেক্ষা করেছে। |

## REST API-র জন্য code বাছাই

| Action | সফল হলে | সাধারণ ব্যর্থতা |
|---|---|---|
| `GET /students` | 200 | 401, 403 |
| `GET /students/7` | 200 | 404 |
| `POST /students` | 201 | 400 বা 422 (validation), 409 (duplicate) |
| `PUT /students/7` | 200 (body সহ) বা 204 | 400, 404 |
| `DELETE /students/7` | 204 | 404, 403 |

## ডিবাগিং টিপস

* আসল status code দেখতে ব্রাউজারের DevTools-এর **Network** ট্যাব খুলুন - পেজের লেখা বিভ্রান্ত করতে পারে।
* `curl -i https://example.com/api/health` (বা Windows PowerShell 5.1-এ `curl.exe -i`) status
  line ও header প্রিন্ট করে।
* 4xx মানে: নিজের রিকোয়েস্টটি পড়ুন (URL, মেথড, header, body)। 5xx মানে: **সার্ভারের** log ও stack
  trace পড়ুন।
* body-তে `{"error": "..."}` দিয়ে কখনো 200 ফেরত দেবেন না - client, monitoring টুল ও টেস্ট সবাই
  status code-এর উপর নির্ভর করে।
