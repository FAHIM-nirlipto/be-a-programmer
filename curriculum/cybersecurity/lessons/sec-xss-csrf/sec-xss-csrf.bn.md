---
title: "XSS, CSRF এবং ব্রাউজারের সিকিউরিটি ফিচার"
objectives:
  - reflected, stored ও DOM-based XSS ব্যাখ্যা করা এবং সবগুলোই কেন ডেটাকে HTML বা JavaScript-এর সাথে মেশানো থেকে আসে তা বলা।
  - পাইথনের html মডিউল দিয়ে প্রসঙ্গ অনুযায়ী (HTML text, quote করা attribute, URL) সঠিকভাবে output encode করা।
  - Content Security Policy এবং HttpOnly / Secure / SameSite cookie কীভাবে ক্ষতি সীমিত করে তা বর্ণনা করা।
  - CSRF ব্যাখ্যা করা এবং secret ও hmac.compare_digest দিয়ে token যাচাই বাস্তবায়ন করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: html.escape <, >, & এবং (ডিফল্টে) দুই ধরনের quote-কেই entity-তে বদলায়, তাই ব্রাউজার অক্ষরগুলো markup হিসেবে না ধরে দেখায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: quote=False দিলে শুধু &, < ও > escape হয়। tag-এর মাঝের সাধারণ টেক্সটের জন্য এটি ঠিক, কিন্তু attribute-এর ভেতরের মানের জন্য নয়, যেখানে একটি quote attribute-টি শেষ করে দিতে পারে।
  - question: "একটি search পেজ কাঁচা query string দিয়ে 'Results for <আপনার অনুসন্ধান>' প্রিন্ট করে। query-তে স্ক্রিপ্টওয়ালা একটি লিংক ভুক্তভোগীকে পাঠানো হলো। এটি কোন ধরনের XSS?"
    options: ["Stored XSS", "Reflected XSS", "DOM-based XSS", "CSRF"]
    explanation: payload রিকোয়েস্টে করে যায় এবং সেই রেসপন্সেই সোজা প্রতিফলিত হয়ে ফেরে। Stored XSS সার্ভারে সংরক্ষিত হয় (যেমন কমেন্টে) এবং পরে সবাইকে দেখানো হয়।
  - question: CSRF আক্রমণ ভুক্তভোগীর ব্রাউজারকে দিয়ে কী করায়?
    options:
      - "আপনার সাইটের ভেতরে আক্রমণকারীর JavaScript চালায়"
      - "ভুক্তভোগী চাননি এমন একটি রিকোয়েস্ট আপনার সাইটে পাঠায়, যাতে ভুক্তভোগীর cookie আপনা-আপনি চলে যায়"
      - "ডেটাবেস থেকে ভুক্তভোগীর পাসওয়ার্ড ফাঁস করে"
      - "HTTPS বন্ধ করে দেয়"
    explanation: ব্রাউজার আপনার সাইটে যাওয়া রিকোয়েস্টে cookie জুড়ে দেয়, রিকোয়েস্টটি অন্য সাইট থেকে শুরু হলেও - CSRF এরই অপব্যবহার করে। আক্রমণকারী জানতে পারে না এমন per-session token, সাথে SameSite cookie, এটি থামায়।
  - question: CSRF token == এর বদলে hmac.compare_digest দিয়ে তুলনা করা উচিত কেন?
    options:
      - "== স্ট্রিংয়ে কাজ করে না"
      - "যতগুলো অক্ষরই মিলুক, compare_digest একই সময় নেয়, তাই সময় মেপে বোঝা যায় না অনুমানের কতটা সঠিক ছিল"
      - "compare_digest token-টি encrypt-ও করে"
      - "এটি দ্রুততর"
    explanation: সাধারণ তুলনা প্রথম অমিল অক্ষরেই থেমে যেতে পারে। token, MAC ও API key-র মতো secret-এর ক্ষেত্রে constant-time তুলনা সেই সময়ের সংকেতটি মুছে দেয়।
  - question: একটি মান URL-এ বসানো হচ্ছে। এটি কী প্রিন্ট করে?
    explanation: query string-এ & parameter আলাদা করে আর = নাম থেকে মান আলাদা করে। এগুলো encode করলে পুরো টেক্সটটি একটি মানের ভেতরেই থাকে।
  - question: একটি সাইট তার session cookie HttpOnly দিয়ে সেট করে, কিন্তু কমেন্ট বক্সে এখনো XSS বাগ আছে। inject করা স্ক্রিপ্ট তবুও কী করতে পারে?
    options:
      - "কিছুই না, HttpOnly সব স্ক্রিপ্ট আটকায়"
      - "লগইন করা ব্যবহারকারী হিসেবে সাইটে রিকোয়েস্ট পাঠাতে ও পেজে যা দেখা যায় তা বদলাতে পারে, যদিও cookie পড়তে পারে না"
      - "document.cookie দিয়ে cookie পড়তে পারে"
      - "শুধু পেজটি ধীর করতে পারে"
    explanation: HttpOnly cookie-টিকে JavaScript থেকে লুকায়। স্ক্রিপ্টটি তবুও আপনার সাইটের ভেতরেই চলে, তাই আসল সমাধান output encoding, আর দ্বিতীয় স্তর হিসেবে CSP।
exercise:
  prompt: >
    ব্যবহারকারীর profile-এর ওয়েবসাইট থেকে `<a href="...">` বানাতে `safe_link(url)` ব্যবহার হয়। http বা https ছাড়া অন্য
    যেকোনো scheme-এর জন্য এটিকে "#" ফেরত দিতে হবে (javascript: লিংকে ক্লিক করলে কোড চলে), আর অন্যথায় quote করা
    attribute-এর জন্য escape করা URL ফেরত দিতে হবে। এটি ঠিক করুন।
  hint: "urlsplit(url).scheme কোলনের আগের অংশটি দেয় - ছোট হাতের অক্ষরে নিয়ে allow-list-এর সাথে মেলান, তারপর html.escape(url, quote=True) ফেরত দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনার ওয়েব পেজ হলো ব্যবহারকারীর ব্রাউজারে চলা একটি প্রোগ্রাম। আক্রমণকারী যদি সেই প্রোগ্রামে নিজের স্ক্রিপ্ট ঢোকাতে পারে, সেটি
চলে **আপনার সাইটের** ক্ষমতায়: ব্যবহারকারী যা দেখেন তা পড়তে, ব্যবহারকারীর হয়ে কাজ করতে এবং যেখানে খুশি ডেটা পাঠাতে পারে।
এটাই cross-site scripting (XSS) - OWASP Top 10:2025-এ এটি Injection-এর অংশ। Cross-site request forgery (CSRF) তার জ্ঞাতিভাই:
কোড ঢোকানোর বদলে অন্য একটি সাইট চুপচাপ ভুক্তভোগীর ব্রাউজারকে দিয়ে আপনার সাইটে রিকোয়েস্ট পাঠায়। দুটি বাগই আসল প্রোডাক্টে
প্রচলিত, আর দুটিরই সুপরিচিত ও সস্তা সমাধান আছে।

বরাবরের মতো: অনুশীলন করুন শুধু নিজের বানানো পেজে, বা যে সিস্টেম টেস্ট করার লিখিত অনুমতি আছে সেখানে।

## সহজ ব্যাখ্যা

**XSS** ঘটে যখন ব্যবহারকারীর ডেটা encode না করে HTML (বা JavaScript)-এ বসানো হয়, তাই ব্রাউজার সেটিকে markup হিসেবে ধরে। তিন
রকম:

* **Reflected** - payload থাকে রিকোয়েস্টে (URL-এর search term) এবং সোজা ফেরত আসে।
* **Stored** - payload সংরক্ষিত হয় (কমেন্ট, profile-এর নাম) এবং পরে প্রতিটি দর্শককে পরিবেশন করা হয়।
* **DOM-based** - front-end JavaScript `innerHTML` দিয়ে ডেটা (যেমন `location.hash` থেকে) পেজে বসায়, সার্ভার কখনো তা দেখেই
  না।

সমাধান হলো **সঠিক প্রসঙ্গ অনুযায়ী output encoding**। HTML text-এ `<` হতে হবে `&lt;`। quote করা attribute-এর ভেতরে quote-ও
encode করতে হবে, নইলে মানটি attribute বন্ধ করে একটি event handler জুড়ে দিতে পারে। `href`-এ URL-এর scheme-ও যাচাই করুন, কারণ
`javascript:alert(1)`-এ কোনো বিপজ্জনক অক্ষরই নেই। templating engine (Jinja2, Django templates, React) ডিফল্টে escape করে -
XSS সাধারণত দেখা দেয় যেখানে কেউ সেটি বন্ধ করে দিয়েছেন (`|safe`, `mark_safe`, `dangerouslySetInnerHTML`, `innerHTML`)।

তারপর ক্ষতি সীমিত করার স্তর যোগ করুন:

* **Content Security Policy (CSP)** - একটি response header, যা ব্রাউজারকে বলে কোন স্ক্রিপ্ট চলতে পারবে, যেমন
  `script-src 'self'` inline `<script>` tag ও অন্য ডোমেইনের স্ক্রিপ্ট আটকায়।
* **HttpOnly** cookie JavaScript পড়তে পারে না, তাই XSS বাগ দিয়ে সোজাসুজি session cookie চুরি করা যায় না।

**CSRF**: ব্রাউজার আপনার সাইটে যাওয়া প্রতিটি রিকোয়েস্টে আপনার সাইটের cookie জুড়ে দেয় - `evil.example`-এর কোনো form থেকে
শুরু হলেও। "টাকা পাঠাও" যদি এমন একটি POST হয় যা শুধু session cookie দেখে, ভুক্তভোগী যে পেজেই যান সেটি তা submit করতে পারে।
প্রতিরক্ষা:

* **SameSite cookie** - `SameSite=Lax` (বা `Strict`) ব্রাউজারকে বলে cross-site POST-এ cookie না পাঠাতে।
* **CSRF token** - session-এর সাথে বাঁধা একটি মান, যা আসল form-এ থাকে আর আক্রমণকারীর পেজ জানতে পারে না। সার্ভার অবস্থা বদলানো
  প্রতিটি রিকোয়েস্টে এটি যাচাই করে।
* GET দিয়ে কখনো অবস্থা বদলাবেন না।

```text
  victim's browser                          your-bank.example
  +-----------------+   visits             +-------------------------+
  | evil.example    | -- hidden form --->  | POST /transfer          |
  | page            |   + bank cookie      | cookie OK, token? NO -> |
  +-----------------+   (unless SameSite)  | 403 Forbidden           |
                                           +-------------------------+
```

## বাস্তব জীবনের উপমা

XSS হলো এমন একটি নোটিশ বোর্ডের মতো, যেখানে যে কেউ চিরকুট সাঁটতে পারে, আর তত্ত্বাবধায়ক প্রতিটি চিরকুট ভবনের স্পিকারে পড়ে
শোনান - "সবাই দরজায় চাবি রেখে যান" লেখাটিসহ। encoding মানে চিরকুটগুলো *উদ্ধৃতি হিসেবে* পড়া, ঘোষণা হিসেবে কখনো নয়। CSRF হলো
কেউ আপনার চিঠির ট্রেতে সই করা-দেখতে একটি চেক গুঁজে দিল; আপনার ট্রে থেকে এসেছে বলে ব্যাংক টাকা দিয়ে দেয়। CSRF token হলো এমন
একটি গোপন সংকেত শব্দ, যা শুধু আপনার আসল চেকবই ছাপে।

## কোড উদাহরণ

```python
import hashlib
import hmac
import html
import secrets

# 1. HTML text context
comment = '<script>steal(document.cookie)</script>'
print("unsafe:", f"<p>{comment}</p>")
print("safe:  ", f"<p>{html.escape(comment)}</p>")

# 2. Quoted attribute context - quotes must be encoded too
name = '" onmouseover="steal()'
print("unsafe:", f'<input value="{name}">')
print("safe:  ", f'<input value="{html.escape(name, quote=True)}">')

# 3. Security headers your server should send
print("Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'")
print("Set-Cookie: session=<id>; HttpOnly; Secure; SameSite=Lax; Path=/")

# 4. CSRF token bound to the session with a server-side secret
SECRET = secrets.token_bytes(32)          # in real apps: loaded from configuration, never hard-coded

def csrf_token(session_id):
    return hmac.new(SECRET, session_id.encode(), hashlib.sha256).hexdigest()

def csrf_valid(session_id, submitted):
    return hmac.compare_digest(csrf_token(session_id), submitted)

token = csrf_token("sess-42")
print("own form:", csrf_valid("sess-42", token))
print("forged:  ", csrf_valid("sess-42", "0" * 64))
print("other session's token:", csrf_valid("sess-43", token))
```

## ধাপে ধাপে বিশ্লেষণ

1. অনিরাপদ লাইনে ব্রাউজার একটি সত্যিকারের `<script>` element দেখত। `html.escape`-এর পর সে দেখে `&lt;script&gt;...` টেক্সট,
   যা সে নিরীহভাবে দেখায়।
2. attribute-এর উদাহরণ দেখায় প্রসঙ্গ কেন গুরুত্বপূর্ণ: `name`-এ কোনো `<`-ই নেই। এর quote `value="..."` বন্ধ করে একটি
   `onmouseover` attribute শুরু করে। quote encode (`&quot;`) করলে এটি মানের ভেতরেই থাকে। attribute সবসময় quote করুন; quote
   ছাড়া attribute একটি সাধারণ স্পেসেই ভেঙে যায়।
3. encoding-এর কোনো বাগ ফসকে গেলেও CSP header inline ও বাইরের স্ক্রিপ্ট থামায় - defence in depth। `frame-ancestors 'none'`
   অন্য সাইটকে আপনার পেজ frame করা থেকেও আটকায় (clickjacking)।
4. cookie-র flag: `HttpOnly` (JavaScript-এর অ্যাক্সেস নেই), `Secure` (শুধু HTTPS), `SameSite=Lax` (cross-site POST-এ যায়
   না)।
5. `csrf_token` হলো সার্ভারের secret দিয়ে session id-র HMAC: secret ছাড়া আক্রমণকারী এটি হিসাব করতে পারে না, আর এক session-এর
   token অন্যটিতে কাজ করে না।
6. `hmac.compare_digest` constant time-এ তুলনা করে। Django-র মতো framework-এ CSRF সুরক্ষা আগে থেকেই থাকে - নিজে বানানোর বদলে
   সেটিই ব্যবহার করুন; এই কোড দেখায় ভেতরে সেটি কী করে।

## আরেকটি উদাহরণ

একটি মান প্রায়ই একসাথে দুই জায়গায় বসে। আপনার নিজের একটি search পেজে "আবার খুঁজুন" লিংক দরকার: ব্যবহারকারীর term যায় **URL-এর
ভেতরে**, আবার **টেক্সট হিসেবেও দেখানো হয়**। প্রতিটি জায়গার নিজস্ব encoding লাগে।

```python
import html
from urllib.parse import parse_qs, quote, urlsplit

def search_link(term):
    url = "/search?q=" + quote(term, safe="")          # 1) encode for the URL
    return f'<a href="{html.escape(url)}">{html.escape(term)}</a>'   # 2) encode for HTML

def read_back(term):
    url = "/search?q=" + quote(term, safe="")
    return parse_qs(urlsplit(url).query)["q"][0]

for term in ["rice & dal", "a#1", '"><b>hi']:
    print(search_link(term))
    print("server receives the same text:", read_back(term) == term)

broken = "/search?q=" + "rice & dal"
print("without URL encoding:", parse_qs(urlsplit(broken).query)["q"])
```

এখানে নতুন যা আছে:

* `quote(term, safe="")` `&`, `#`, স্পেস ও quote-কে `%..` কোডে বদলায়, তাই term কোনো parameter শেষ করতে বা নতুন একটি শুরু করতে
  পারে না।
* লিংকের টেক্সট ও পুরো attribute মানে তবুও `html.escape` চলে। URL encoding আর HTML encoding এক জিনিস নয়।
* প্রথম লিংকটি `<a href="/search?q=rice%20%26%20dal">rice &amp; dal</a>`। দ্বিতীয়টি `<a href="/search?q=a%231">a#1</a>`,
  আর তৃতীয়টি `<a href="/search?q=%22%3E%3Cb%3Ehi">&quot;&gt;&lt;b&gt;hi</a>`। প্রতিটির পরে আসে
  `server receives the same text: True`।
* শেষ লাইনটি প্রিন্ট করে `without URL encoding: ['rice ']`: `&` থেকে পরের সবকিছু হারিয়ে গেছে।

## সাধারণ ভুলগুলো

* **output encode না করে ইনপুট sanitise করা।** `<script>` সরালে `<img onerror=...>` সহ আরও অনেক কিছু বাদ পড়ে যায়। HTML-এ
  লেখার মুহূর্তে, ঠিক সেই প্রসঙ্গের জন্য encode করুন। (ব্যবহারকারীদের rich HTML জমা দিতেই হলে, tag-এর allow-list সহ ভালোভাবে
  রক্ষণাবেক্ষণ হয় এমন sanitiser library ব্যবহার করুন।)
* attribute-এ **`quote=False` ব্যবহার**, অথবা ব্যবহারকারীর ডেটা `<script>` block, `style` বা event handler-এর ভেতরে বসানো,
  যেখানে HTML escaping সঠিক encoding নয়।
* **HttpOnly দিলেই XSS ঠিক হয়ে যায় ভাবা।** এটি cookie রক্ষা করে, কিন্তু inject করা স্ক্রিপ্ট তবুও ব্যবহারকারীর হয়ে কাজ করতে
  পারে।
* form-এ CSRF সুরক্ষা আছে, কিন্তু cookie authentication গ্রহণ করা **JSON endpoint-এ নেই**।
* SameSite-এর জন্য **শুধু ব্রাউজারের ডিফল্টে ভরসা**। স্পষ্ট করে সেট করুন, আর সংবেদনশীল কাজে তবুও token ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন। নেটওয়ার্কে কিছুই পাঠানো হয় না।

1. **Text প্রসঙ্গ।** `html.escape("5 < 7")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `5 &lt; 7`।
2. **URL প্রসঙ্গ।** `quote("a&b c", safe="")` প্রিন্ট করুন।
   *প্রত্যাশিত:* `a%26b%20c`।
3. **শুধু অবস্থা বদলানো কাজেই token লাগে।** কোড উদাহরণের `csrf_valid` ও `token` দিয়ে
   `allowed(method, session_id, submitted)` লিখুন, যা `GET` সবসময় অনুমোদন করে আর অন্য method শুধু বৈধ token থাকলে। `sess-42`-এর
   জন্য খালি token সহ একটি `GET`, খালি token সহ একটি `POST` এবং `token` সহ একটি `POST`-এর ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `True`, `False`, `True`।

কোনো মান encode করার আগে বলুন সেটি কোথায় যাচ্ছে: text, attribute নাকি URL।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের প্রজেক্টে (যেকোনো framework) একটি খুদে guestbook পেজ বানান। `<b>bold</b>` ও `" onmouseover="x` সহ একটি কমেন্ট পোস্ট
করুন এবং নিশ্চিত করুন সেটি টেক্সট হিসেবেই দেখাচ্ছে। এরপর আপনার template-গুলোতে যেখানে যেখানে auto-escaping বন্ধ করা হয়েছে তা
খুঁজে বের করে যৌক্তিকতা দেখান বা সরিয়ে দিন। একটি CSP header যোগ করুন এবং ব্রাউজারের developer console-এ আটকে যাওয়া স্ক্রিপ্ট
দেখুন। শেষে নিশ্চিত করুন CSRF token ছাড়া POST করলে 403 আসে।

## সারসংক্ষেপ

* XSS = ব্যবহারকারীর ডেটা HTML/JavaScript হিসেবে ব্যাখ্যা হওয়া; reflected, stored ও DOM-based তিন রূপ।
* প্রসঙ্গ-সচেতন output encoding (`html.escape`, auto-escaping template) ও URL scheme-এর allow-list দিয়ে ঠিক করুন।
* কোনো বাগ ফসকে গেলে CSP ও HttpOnly cookie ক্ষতি সীমিত করে।
* CSRF = ভুক্তভোগীর cookie বহন করা জাল cross-site রিকোয়েস্ট; SameSite cookie ও token দিয়ে থামান।
* `hmac.compare_digest` দিয়ে token তুলনা করুন; GET দিয়ে কখনো অবস্থা বদলাবেন না।
