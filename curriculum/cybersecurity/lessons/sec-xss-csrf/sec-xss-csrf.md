---
id: sec-xss-csrf
title: "XSS, CSRF and the Browser's Security Features"
module: sec-xss-csrf
order: 1
difficulty: intermediate
minutes: 55
language: python
prerequisites: [sec-injection]
objectives:
  - Explain reflected, stored and DOM-based XSS and why they all come from mixing data with HTML or JavaScript.
  - Encode output correctly for its context (HTML text, quoted attribute, URL) using Python's html module.
  - Describe how a Content Security Policy and HttpOnly / Secure / SameSite cookies limit the damage.
  - Explain CSRF and implement token checks with a secret and hmac.compare_digest.
challenges: [sec-xss-csrf-ch-render-comments, sec-xss-csrf-ch-csrf-token, sec-xss-csrf-ch-cookie-settings]
quiz:
  - type: output
    question: What does this print?
    code: |
      import html
      print(html.escape('<b>"Hi"</b>'))
    answer: "&lt;b&gt;&quot;Hi&quot;&lt;/b&gt;"
    explanation: html.escape turns <, >, & and (by default) both quote characters into entities, so the browser shows the characters instead of interpreting them as markup.
  - type: output
    question: What does this print?
    code: |
      import html
      print(html.escape("Tom & Jerry's", quote=False))
    answer: "Tom &amp; Jerry's"
    explanation: With quote=False only &, < and > are escaped. That is fine for plain text between tags, but NOT for values inside attributes, where a quote could end the attribute.
  - type: choice
    question: "A search page prints 'Results for <your search>' using the raw query string. A link with a script in the query is sent to a victim. What kind of XSS is this?"
    options: ["Stored XSS", "Reflected XSS", "DOM-based XSS", "CSRF"]
    answer: 1
    explanation: The payload travels in the request and is reflected straight back in that response. Stored XSS is saved on the server (for example in a comment) and shown to everyone later.
  - type: choice
    question: What does a CSRF attack make the victim's browser do?
    options:
      - "Run the attacker's JavaScript inside your site"
      - "Send a request to your site that the victim did not intend, automatically carrying the victim's cookies"
      - "Leak the victim's password from the database"
      - "Disable HTTPS"
    answer: 1
    explanation: CSRF abuses the fact that browsers attach cookies to requests to your site, even when the request is started by another site. A per-session token the attacker cannot know, plus SameSite cookies, stops it.
  - type: choice
    question: Why should CSRF tokens be compared with hmac.compare_digest instead of ==?
    options:
      - "== does not work on strings"
      - "compare_digest takes the same time however many characters match, so timing does not reveal how much of a guess was right"
      - "compare_digest also encrypts the token"
      - "It is faster"
    answer: 1
    explanation: A normal comparison can stop at the first different character. Constant-time comparison removes that timing signal for secrets such as tokens, MACs and API keys.
  - type: output
    question: A value is placed into a URL. What does this print?
    code: |
      from urllib.parse import quote
      print(quote("tea&milk=1", safe=""))
    answer: "tea%26milk%3D1"
    explanation: In a query string & separates parameters and = separates a name from its value. Encoding them keeps the whole text inside one value.
  - type: choice
    question: A site sets its session cookie with HttpOnly, but a comment box still has an XSS bug. What can the injected script still do?
    options:
      - "Nothing at all, HttpOnly blocks every script"
      - "Send requests to the site as the logged-in user and change what the page shows, although it cannot read the cookie"
      - "Read the cookie through document.cookie"
      - "Only slow the page down"
    answer: 1
    explanation: HttpOnly hides the cookie from JavaScript. The script still runs inside your site, so the real fix is output encoding, with CSP as a second layer.
exercise:
  prompt: >
    `safe_link(url)` is used to build `<a href="...">` from a user's profile website. It must return "#" for any
    scheme other than http or https (javascript: links run code when clicked), and otherwise return the URL
    escaped for a quoted attribute. Fix it.
  language: python
  starter: |
    from urllib.parse import urlsplit
    import html

    def safe_link(url):
        return url

    for url in ["https://example.org/a?x=1&y=2", "JavaScript:alert(1)", "http://ok.example/\"x", "data:text/html,hi"]:
        print(f'<a href="{safe_link(url)}">site</a>')
  expectedOutput: |
    <a href="https://example.org/a?x=1&amp;y=2">site</a>
    <a href="#">site</a>
    <a href="http://ok.example/&quot;x">site</a>
    <a href="#">site</a>
  hint: "urlsplit(url).scheme gives the part before the colon - compare it in lower case with an allow-list, then return html.escape(url, quote=True)."
  solution: |
    from urllib.parse import urlsplit
    import html

    def safe_link(url):
        if urlsplit(url).scheme.lower() not in ("http", "https"):
            return "#"
        return html.escape(url, quote=True)

    for url in ["https://example.org/a?x=1&y=2", "JavaScript:alert(1)", "http://ok.example/\"x", "data:text/html,hi"]:
        print(f'<a href="{safe_link(url)}">site</a>')
---

## Why it matters

Your web page is a program that runs in the user's browser. If an attacker can get their own script into that
program, it runs with **your site's** permissions: it can read what the user sees, act as the user and send data
anywhere. That is cross-site scripting (XSS) - in the OWASP Top 10:2025 it is part of Injection. Cross-site request
forgery (CSRF) is its cousin: instead of injecting code, another site quietly makes the victim's browser send a
request to yours. Both bugs are common in real products, and both have well-known, cheap fixes.

As always: practise only on pages you build yourself, or on systems you have written permission to test.

## The simple explanation

**XSS** happens when user data is placed into HTML (or JavaScript) without encoding, so the browser treats it as
markup. Three flavours:

* **Reflected** - the payload is in the request (a search term in the URL) and echoed straight back.
* **Stored** - the payload is saved (a comment, a profile name) and served to every visitor later.
* **DOM-based** - front-end JavaScript copies data (for example from `location.hash`) into the page with
  `innerHTML`, without the server ever seeing it.

The fix is **output encoding for the right context**. In HTML text, `<` must become `&lt;`. Inside a quoted
attribute, quotes must be encoded too, or the value can close the attribute and add an event handler. In an `href`,
also check the URL scheme, because `javascript:alert(1)` contains no dangerous characters at all. Templating
engines (Jinja2, Django templates, React) escape by default - XSS usually appears where someone switches that off
(`|safe`, `mark_safe`, `dangerouslySetInnerHTML`, `innerHTML`).

Then add layers that limit the damage:

* **Content Security Policy (CSP)** - a response header telling the browser which scripts may run, e.g.
  `script-src 'self'` blocks inline `<script>` tags and scripts from other domains.
* **HttpOnly** cookies cannot be read by JavaScript, so an XSS bug cannot simply steal the session cookie.

**CSRF**: browsers attach your site's cookies to every request to your site - even one triggered by a form on
`evil.example`. If "transfer money" is a POST that only checks the session cookie, any page the victim visits can
submit it. Defences:

* **SameSite cookies** - `SameSite=Lax` (or `Strict`) tells the browser not to send the cookie on cross-site POSTs.
* **CSRF tokens** - a value tied to the session that the real form includes and the attacker's page cannot know.
  The server checks it on every state-changing request.
* Never change state with GET.

```text
  victim's browser                          your-bank.example
  +-----------------+   visits             +-------------------------+
  | evil.example    | -- hidden form --->  | POST /transfer          |
  | page            |   + bank cookie      | cookie OK, token? NO -> |
  +-----------------+   (unless SameSite)  | 403 Forbidden           |
                                           +-------------------------+
```

## Real-world analogy

XSS is like a notice board where anyone may pin a note, and the caretaker reads every note aloud through the
building's speakers - including "everyone, leave your keys at the door". Encoding means reading notes *as quotes*,
never as announcements. CSRF is someone slipping a signed-looking cheque into your post tray; the bank pays because
it came from your tray. A CSRF token is a secret code word that only your real cheque book prints.

## Code example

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

## Step-by-step walkthrough

1. In the unsafe line the browser would see a real `<script>` element. After `html.escape`, it sees the text
   `&lt;script&gt;...`, which it displays harmlessly.
2. The attribute example shows why context matters: `name` has no `<` at all. Its quote closes `value="..."` and
   starts an `onmouseover` attribute. With quotes encoded (`&quot;`) it stays inside the value. Always quote
   attributes; unquoted attributes can be broken with a simple space.
3. The CSP header stops inline scripts and foreign scripts even if an encoding bug slips through - defence in
   depth. `frame-ancestors 'none'` also prevents other sites from framing your page (clickjacking).
4. The cookie flags: `HttpOnly` (no JavaScript access), `Secure` (HTTPS only), `SameSite=Lax` (not sent on
   cross-site POSTs).
5. `csrf_token` is an HMAC of the session id with a server secret: the attacker cannot compute it without the
   secret, and a token from one session does not work for another.
6. `hmac.compare_digest` compares in constant time. Frameworks such as Django ship CSRF protection - use it rather
   than inventing your own; this code shows what it does inside.

## Another worked example

One value often lands in two places at once. A search page of your own wants a "search again" link: the user's term
goes **into a URL** and is also **shown as text**. Each place needs its own encoding.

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

What is new here:

* `quote(term, safe="")` turns `&`, `#`, spaces and quotes into `%..` codes, so the term cannot end the parameter or
  start a new one.
* `html.escape` is still applied, to the link text and to the whole attribute value. URL encoding is not HTML
  encoding.
* The first link is `<a href="/search?q=rice%20%26%20dal">rice &amp; dal</a>`. The second is
  `<a href="/search?q=a%231">a#1</a>`, and the third is
  `<a href="/search?q=%22%3E%3Cb%3Ehi">&quot;&gt;&lt;b&gt;hi</a>`. Each is followed by
  `server receives the same text: True`.
* The last line prints `without URL encoding: ['rice ']`: everything from `&` onwards was lost.

## Common mistakes

* **Sanitising input instead of encoding output.** Removing `<script>` misses `<img onerror=...>` and many others.
  Encode at the moment you write into HTML, for that exact context. (If users must submit rich HTML, use a
  well-maintained sanitiser library with an allow-list of tags.)
* **Using `quote=False` for attributes**, or putting user data inside `<script>` blocks, `style` or event handlers,
  where HTML escaping is not the right encoding.
* **Thinking HttpOnly fixes XSS.** It protects the cookie, but the injected script can still act as the user.
* **CSRF protection on forms but not on JSON endpoints** that accept cookie authentication.
* **Relying only on browser defaults** for SameSite. Set it explicitly and still use tokens for sensitive actions.

## Try it yourself

Three short drills. Write each one in the Playground. Nothing is sent over a network.

1. **Text context.** Print `html.escape("5 < 7")`.
   *Expected:* `5 &lt; 7`.
2. **URL context.** Print `quote("a&b c", safe="")`.
   *Expected:* `a%26b%20c`.
3. **Only state changes need a token.** Using `csrf_valid` and `token` from the code example, write
   `allowed(method, session_id, submitted)` that always allows `GET` and allows other methods only with a valid token.
   Print the result for a `GET` with an empty token, a `POST` with an empty token and a `POST` with `token`, all for
   `sess-42`. *Expected:* `True`, `False`, `True`.

Before you encode a value, say where it is going: text, attribute or URL.

## Mini assignment

Build a tiny guestbook page in your own project (any framework). Post a comment containing
`<b>bold</b>` and `" onmouseover="x` and confirm it is shown as text. Then find every place your templates disable
auto-escaping and justify or remove it. Add a CSP header and check the browser's developer console for blocked
scripts. Finally, confirm that a POST without the CSRF token returns 403.

## Summary

* XSS = user data interpreted as HTML/JavaScript; reflected, stored and DOM-based variants.
* Fix with context-aware output encoding (`html.escape`, auto-escaping templates) and URL scheme allow-lists.
* CSP and HttpOnly cookies limit the damage when a bug slips through.
* CSRF = a forged cross-site request carrying the victim's cookies; stop it with SameSite cookies and tokens.
* Compare tokens with `hmac.compare_digest`; never change state with GET.
