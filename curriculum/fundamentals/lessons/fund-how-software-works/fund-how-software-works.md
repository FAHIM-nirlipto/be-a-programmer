---
id: fund-how-software-works
title: How Software Applications Work
module: fund-how-software-works
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-source-code-languages]
objectives:
  - Name the three main parts of most applications - frontend, backend and database - and say what each one does.
  - Describe, step by step, what happens between typing a web address and seeing the page.
  - Explain what an API is using the request and response idea.
  - Read a tiny Python program that behaves like an API handler.
challenges: [fund-how-software-works-ch-read-api-handler]
quiz:
  - type: choice
    question: In a food delivery app, which part stores the list of all restaurants and past orders so they are still there tomorrow?
    options: ["The frontend", "The database", "The browser's address bar", "The Wi-Fi router"]
    answer: 1
    explanation: The database is the long-term memory of an application. The frontend only shows data; the database keeps it.
  - type: choice
    question: You type a web address and press Enter. What normally happens FIRST?
    options:
      - "The server sends you the finished page"
      - "The browser asks DNS for the IP address of the domain name"
      - "The database saves your password"
      - "The browser draws the page on the screen"
    answer: 1
    explanation: Before the browser can talk to the server it needs the server's numeric address. DNS translates the name into an IP address.
  - type: output
    question: This tiny program pretends to be an API. What does it print?
    code: |
      prices = {"tea": 20, "coffee": 50}
      request = "coffee"
      if request in prices:
          print(200, prices[request])
      else:
          print(404, "not found")
    answer: "200 50"
    explanation: The text "coffee" is a key in the dictionary, so the program answers with status 200 and the price 50.
  - type: output
    question: Same idea, different request. What does it print?
    code: |
      prices = {"tea": 20, "coffee": 50}
      request = "juice"
      if request in prices:
          print(200, prices[request])
      else:
          print(404, "not found")
    answer: "404 not found"
    explanation: '"juice" is not in the dictionary, so the else branch runs. 404 is the famous "not found" status code.'
  - type: choice
    question: Which sentence describes an API best?
    options:
      - "A programming language made by Google"
      - "An agreed menu of requests one program can send to another, and the responses it will get back"
      - "A type of computer screen"
      - "The place where images are stored"
    answer: 1
    explanation: An API (Application Programming Interface) is a contract between programs - which requests are allowed and what comes back.
  - type: output
    question: The frontend asks to pay 1 taka for a bag, but the backend looks up the price itself. What does it print?
    code: |
      prices = {"bag": 900}
      request = {"item": "bag", "price": 1}
      print(200, prices[request["item"]])
    answer: "200 900"
    explanation: The backend reads only the item name from the request and takes the price from its own data, so the fake price is ignored.
  - type: choice
    question: A shop's backend team rewrites all the server code, but every API request and response stays exactly the same. What must the frontend team change?
    options:
      - "Everything, because the server code is new"
      - "Nothing, because the agreement between them did not change"
      - "Only the colours of the buttons"
      - "The users' passwords"
    answer: 1
    explanation: The frontend depends on the API contract, not on how the backend is written inside.
---

## Why it matters

You use dozens of applications every day: a bank app, a messaging app, a video site, an online shop. They look
completely different, but under the surface almost all of them are built from the same few parts that talk to each
other in the same few ways. Once you see those parts, software stops feeling like magic. You will also know which
part a job advert means when it says *frontend developer*, *backend developer* or *full-stack developer* - and
which part is broken when something goes wrong.

## The simple explanation

Most modern applications have three main parts:

* **Frontend** - everything you see and touch: buttons, text, pictures, forms. On the web it is made of HTML
  (structure), CSS (style) and JavaScript (behaviour) running inside your browser. On a phone it is the app screen.
* **Backend** - a program running on a computer somewhere else, called a **server**. It does the real work:
  checks your password, calculates the total price, decides what you are allowed to see.
* **Database** - the long-term memory. It stores users, products, messages and orders so they are still there
  after the server restarts.

The parts talk to each other with **requests** and **responses**. The frontend sends a request ("give me my last
10 messages"), the backend reads or writes the database, and sends back a response (the 10 messages).

An **API** (Application Programming Interface) is the agreed list of requests a program will accept and the
shape of the answers it gives. It is a contract: "if you send me *this*, I will send you *that*". Web APIs usually
travel over **HTTP**, the same language your browser uses, and the answer is often written in **JSON**, a simple
text format for data. Every response carries a **status code**: `200` means OK, `404` means not found, `500`
means the server itself had a problem.

## Real-world analogy

Think of a restaurant.

* The **dining room** is the frontend: the menu, the tables, the nice lighting. It is what the customer sees.
* The **kitchen** is the backend: cooks follow recipes, check what is available and prepare the food. Customers
  never walk into the kitchen.
* The **store room and fridge** are the database: ingredients kept safely for tomorrow.
* The **waiter** carries orders and plates between them, and the **menu** is the API. You can only order what
  is on the menu, written the way the menu says. Ask for something that is not there and the waiter comes back
  with "sorry, we don't have that" - a polite 404.

The menu is the important idea: the customer does not need to know how the kitchen works, only what can be ordered.
The kitchen can change its cooks, ovens or recipes without the customer noticing, as long as the menu stays the same.

## Visual explanation: what happens when you open a website

```text
 You type  shop.example.com  and press Enter

  [1] Browser ---- "what is the IP of shop.example.com?" ----> DNS server
      Browser <--- "it is 93.184.216.34" ---------------------  DNS server

  [2] Browser ==== opens a connection (TCP), then a secure tunnel (TLS/HTTPS) ====> Web server

  [3] Browser ---- HTTP request:  GET /  -------------------------------------> Backend
                                                 [4] Backend --- query ---> Database
                                                     Backend <-- rows ----- Database
  [5] Browser <--- HTTP response: 200 OK + HTML -------------------------------- Backend

  [6] Browser reads the HTML, finds CSS, JavaScript and images,
      sends MORE requests for each of them

  [7] Browser draws (renders) the page; JavaScript runs and may call
      APIs again later, e.g.  GET /api/cart  -> {"items": 2}
```

Step by step in words:

1. **DNS lookup.** Computers find each other by numeric **IP addresses**, not names. The browser asks a DNS
   server, the internet's phone book, to turn `shop.example.com` into an IP address.
2. **Connect.** The browser opens a connection to that address. With `https://` it also sets up encryption so
   nobody in between can read the traffic.
3. **Request.** The browser sends an HTTP request such as `GET /` - "please give me the home page".
4. **Backend work.** The server program runs code: maybe it checks who you are and reads today's products from
   the database.
5. **Response.** The server sends back a status code (`200 OK`) and the content, usually HTML.
6. **More requests.** The HTML mentions style sheets, scripts and pictures, so the browser requests each one.
7. **Render.** The browser turns all of it into the page you see. Later, when you click "Add to cart", JavaScript
   sends a small API request and updates only part of the page.

All of this usually takes less than a second.

## Code example

Real APIs run on servers, but the core idea - look at the request, decide, send back a status and some data - fits
in a few lines of Python. Press **Run**.

```python
# A pretend "backend" with a pretend "database"
products = {
    "pen": 15,
    "notebook": 60,
    "bag": 900,
}

def handle_request(path):
    # path looks like "/price/pen"
    parts = path.split("/")
    if len(parts) == 3 and parts[1] == "price":
        name = parts[2]
        if name in products:
            return 200, {"product": name, "price": products[name]}
        return 404, {"error": "no such product"}
    return 400, {"error": "bad request"}

for path in ["/price/pen", "/price/laptop", "/hello"]:
    status, body = handle_request(path)
    print(path, "->", status, body)
```

## Step-by-step walkthrough

1. `products = {...}` is a **dictionary**: names linked to prices. Here it plays the role of the database.
2. `def handle_request(path):` defines a function - a named block of steps. This is our tiny backend. It receives
   one request, the `path`.
3. `path.split("/")` cuts `"/price/pen"` into the pieces `["", "price", "pen"]`.
4. If there are three pieces and the middle one is `price`, the request is one our API understands.
5. If the product exists, the function returns the status `200` and some data. If not, it returns `404`.
6. Anything else, like `/hello`, is not on our "menu", so the answer is `400` - bad request.
7. The `for` loop at the bottom plays the role of a frontend sending three requests and printing what came back.

The output shows three typical API outcomes: success, not found, and a request the API does not understand. Real
web frameworks such as Django, Flask or Spring Boot do exactly this job, plus networking, security and much more.

## Another worked example

An online shop must work out the total of an order. The frontend sends the items and quantities, and someone has
tampered with it to send a fake price too. The backend has to protect the shop.

```python
# The "database": only the backend can change these
prices = {"pen": 15, "notebook": 60}
stock = {"pen": 100, "notebook": 2}

def place_order(order):
    total = 0
    for item, quantity in order:
        if item not in prices:
            return 404, "no such product: " + item
        if quantity < 1:
            return 400, "quantity must be at least 1"
        if quantity > stock[item]:
            return 409, "not enough stock: " + item
        total = total + prices[item] * quantity
    for item, quantity in order:
        stock[item] = stock[item] - quantity      # save the change
    return 200, "total " + str(total)

print(place_order([("pen", 4), ("notebook", 1)]))
print(place_order([("notebook", 5)]))
print(place_order([("pen", -3)]))
print("pens left:", stock["pen"])
```

What is new here:

* The request carries **no price**. The backend looks the price up in its own data, so a tampered frontend cannot
  buy a notebook for 1 taka.
* The backend **writes** to the database (the stock goes down), not only reads from it.
* Every check happens before anything is saved, so a rejected order changes nothing.
* `409` means "conflict": the request is understandable, but the current data does not allow it.
* The output is `(200, 'total 120')`, `(409, 'not enough stock: notebook')`, `(400, 'quantity must be at least 1')`
  and `pens left: 96`.

## Common mistakes

* **Thinking the website lives in your browser.** The browser only shows a copy. The real data lives on servers
  and in databases, which is why the same account looks the same on your phone and laptop.
* **Mixing up frontend and backend.** If a button is the wrong colour, that is a frontend problem. If the button
  shows the wrong account balance, the bug is usually in the backend or the data.
* **Believing an API is a website.** A website returns pages for humans. An API returns data (often JSON) for
  other programs. Many apps have both.
* **Ignoring status codes.** A response can arrive and still be a failure. Always check: `2xx` success, `4xx`
  "you asked wrongly", `5xx` "the server broke".
* **Trusting the frontend for security.** Anyone can change what their own browser sends. Rules such as "only the
  owner may delete this" must be checked on the backend.

## Try it yourself

In the worked example, replace the calls at the bottom with your own, so the stock starts fresh. Predict each result
before you press **Run**.

1. Order 2 pens and print the answer.
   *Expected:* `(200, 'total 30')`.
2. Order 1 `eraser`.
   *Expected:* `(404, 'no such product: eraser')`.
3. Order 2 notebooks, then order 1 notebook again.
   *Expected:* first `(200, 'total 120')`, then `(409, 'not enough stock: notebook')`.

For each answer, say out loud which part decided it: the frontend, the backend or the database.

## Mini assignment

1. Open any website, press **F12** to open the browser's developer tools and click the **Network** tab. Reload
   the page. Count how many requests the browser made, and find one with status `200` and, if you can, one
   that is not 200.
2. Pick an app you use every day. On paper, write down one thing its frontend does, one thing its backend
   probably does, and three kinds of data its database probably stores.
3. In the code example, add a new product and a new path such as `/count` that returns `200` and the number of
   products. Run it and check the output.

## Summary

* Most applications are a **frontend** (what you see), a **backend** (the logic on a server) and a **database**
  (long-term memory).
* Opening a website means: DNS lookup, connection, HTTP request, backend work, response, more requests for files,
  and finally rendering.
* An **API** is the agreed menu of requests and responses between programs; web APIs use HTTP and often JSON.
* Status codes tell you how it went: `200` OK, `404` not found, `500` server error.
* Next you will see what a developer's working day looks like when they build these parts.
