---
id: programming-glossary
title: Programming Glossary
category: glossary
tracks: [fundamentals, java, python, django, full-stack, database, qa-automation, machine-learning, ai-engineering]
languages: [text]
summary: Plain-language definitions of the words developers use every day, from algorithm to YAML.
---
# Programming Glossary

Short, plain-language definitions of terms you will meet in lessons, documentation and job interviews.
Terms are in alphabetical order. When a definition uses another glossary word, that word is in **bold**.

## A

**Abstraction** - Hiding the messy details of something behind a simpler idea. You press "send" on a message
without thinking about radio waves; that button is an abstraction.

**Agile** - A way of building software in short cycles (often one to four weeks), showing working results often
and adjusting the plan based on feedback instead of planning everything up front.

**Algorithm** - A finite, ordered list of steps that solves a problem. A recipe and the directions to a friend's
house are both algorithms.

**API (Application Programming Interface)** - A defined way for one piece of software to ask another for data or
actions. A weather app calls a weather service's API instead of measuring the sky itself.

**Argument** - The actual value you pass into a **function** when you call it. In `greet("Rina")`, `"Rina"` is the
argument.

**Array** - A collection that stores values one after another, each reachable by a numbered position called an
**index**. Many languages start counting at 0.

**Assignment** - Putting a value into a **variable**. In `age = 21` the single `=` means "store 21 in age", not
"age equals 21" as in maths.

**Asynchronous** - Code that starts a slow task (like a network request) and continues with other work instead of
waiting, handling the result later when it arrives.

**Authentication** - Proving who you are, for example with a password, a fingerprint or a one-time code.

**Authorization** - Deciding what an already identified user is allowed to do. Logging in is authentication;
being allowed to delete other people's posts is authorization.

## B

**Backend** - The part of an application that runs on a server: business rules, database access and APIs. Users
never see it directly.

**Binary** - The base-2 number system that uses only 0 and 1. Computers store everything - numbers, text,
pictures - as patterns of binary digits.

**Bit / Byte** - A bit is a single 0 or 1. A byte is a group of 8 bits and can hold 256 different values.

**Boolean** - A data type with exactly two values: true and false. Every `if` statement ultimately asks a boolean
question.

**Branch (Git)** - A separate line of development in a **repository**. You build a feature on its own branch so the
main code stays stable until the feature is ready.

**Breakpoint** - A marker you put on a line in a **debugger** so the program pauses there and you can inspect the
values of variables.

**Bug** - A mistake in a program that makes it behave differently from what was intended.

**Build** - The process of turning source code into something that can run or be shipped, such as compiling, running
tests and packaging files.

**Bytecode** - An in-between form of code produced by a **compiler** for a virtual machine rather than a real CPU.
Java source becomes `.class` files full of bytecode that the **JVM** runs.

## C

**Cache** - A small, fast storage place that keeps copies of data you are likely to need again, so you do not have to
fetch it slowly every time.

**CI/CD** - Continuous Integration and Continuous Delivery/Deployment. Every change is automatically built and
tested (CI), and passing changes can be released automatically (CD).

**Class** - A blueprint that describes what data an **object** holds and what it can do. `Car` is a class; your
particular red car is an object.

**CLI (Command-Line Interface)** - A way to control a program by typing text commands instead of clicking buttons.

**Client** - The program that asks for something, usually a browser or mobile app talking to a **server**.

**Commit (Git)** - A saved snapshot of your project in Git, with a message explaining what changed and why.

**Compiler** - A program that translates source code into a lower-level form (machine code or **bytecode**) before
the program runs. Java's `javac` is a compiler.

**Concatenation** - Joining pieces of text together, such as `"Hello, " + "Rina"` producing `"Hello, Rina"`.

**Condition** - An expression that is either true or false and decides which code runs, as in `if age >= 18`.

**Constant** - A named value that is not supposed to change while the program runs, such as `MAX_USERS = 100`.

**Container** - A lightweight, isolated package that holds an application plus its libraries and settings, so it
behaves the same on a laptop and on a server.

**CPU (Central Processing Unit)** - The chip that executes instructions one after another, billions of times per
second. It is the "worker" of the computer.

**CRUD** - Create, Read, Update, Delete: the four basic operations almost every data-driven app performs.

## D

**Data type** - The kind of value something is - a whole number, a decimal, text, a boolean - which decides what you
can do with it.

**Database** - An organised store of data that can be searched and updated safely by many users at once.

**Debugger** - A tool that runs your program step by step, lets you pause at **breakpoints** and shows the values of
variables, so you can see exactly where things go wrong.

**Debugging** - The process of finding the real cause of a **bug** and fixing it.

**Dependency** - Someone else's code (a library or package) that your project needs in order to work.

**Deployment** - Putting a new version of software onto the servers or devices where real users run it.

**Dictionary / Map** - A collection of key-value pairs, where you look up a value by its key, like finding a word's
meaning in a real dictionary.

**DNS (Domain Name System)** - The internet's phone book: it turns names such as `example.com` into the numeric
**IP addresses** computers use.

**Docker** - A tool that packages an application together with everything it needs into a **container**, so it runs
the same way on every machine.

## E

**Encryption** - Scrambling data with a key so only someone with the right key can read it. HTTPS encrypts traffic
between your browser and a website.

**Environment variable** - A named setting stored by the operating system, such as `PATH` or `JAVA_HOME`, that
programs can read without it being written into their code.

**Exception** - An object or signal that says "something went wrong here", which stops normal flow unless the program
handles it.

**Expression** - Any piece of code that produces a value, such as `2 + 3`, `name.upper()` or `age > 18`.

## F

**Framework** - A large, opinionated foundation for building applications (such as Spring Boot or Django) that calls
your code at the right moments. With a library you call it; a framework calls you.

**Frontend** - The part of an application that runs in the user's browser or device: the screens, buttons and forms.

**Function** - A named, reusable block of code that takes inputs (**parameters**), does a job and can return a result.

## G

**Garbage collection** - Automatic memory clean-up: the language runtime finds objects nothing uses any more and
frees their memory. Java and Python both do this.

**Git** - A version control system that records every change to your files so you can review history, undo mistakes and
work in parallel with others.

**GitHub** - A website that hosts Git repositories online and adds collaboration tools such as pull requests, issues
and automated workflows.

## H

**Hash function** - A function that turns any input into a fixed-size "fingerprint". Good password hashes are one-way:
you cannot get the password back from the hash.

**Heap and stack (memory)** - The stack holds short-lived data for the function currently running; the heap holds
objects that may live longer and are shared. You will meet both again in the Java track.

**HTTP / HTTPS** - The protocol browsers and servers use to send requests and responses. HTTPS is HTTP wrapped in
encryption (TLS) so nobody in between can read or alter it.

## I

**IDE (Integrated Development Environment)** - An editor packed with developer tools: code completion, error
highlighting, a **debugger**, refactoring and a run button. IntelliJ IDEA and PyCharm are IDEs.

**Immutable** - Cannot be changed after it is created. Python strings are immutable: "changing" one actually creates a
new string.

**Index** - The position number of an item in an ordered collection. In most languages the first item is at index 0.

**Integer** - A whole number with no fractional part, such as -3, 0 or 42.

**Interpreter** - A program that reads source code and executes it directly, line by line or statement by statement,
without a separate compile step you run yourself. `python` is an interpreter.

**IP address** - The numeric address of a device on a network, such as `192.168.1.10` (IPv4) or a longer IPv6 address.

**Iteration** - One pass through a **loop**. "The third iteration" means the third time the loop body runs.

## J

**JSON (JavaScript Object Notation)** - A plain-text format for structured data using `{}` objects, `[]` lists, strings,
numbers, booleans and `null`. It is the most common format for APIs.

**JVM (Java Virtual Machine)** - The program that runs compiled Java **bytecode**, which is why the same Java program can
run on Windows, Linux and macOS.

## K

**Keyword** - A word reserved by a language with a special meaning, such as `if`, `for`, `class` or `return`. You
cannot use it as a variable name.

## L

**Library** - A collection of ready-made code you can call from your own program, such as a library for dates or for
reading JSON.

**Linter** - A tool that reads your code without running it and warns about likely bugs and style problems.

**Localhost** - The name your computer uses for itself, address `127.0.0.1`. A server on `localhost:8080` is running
on your own machine.

**Loop** - Code that repeats while a condition holds or once for each item in a collection.

## M

**Merge (Git)** - Combining the changes from one **branch** into another.

**Merge conflict** - What happens when two branches changed the same lines differently and Git cannot decide which
version to keep, so a human must choose.

**Method** - A **function** that belongs to a **class** or object, such as `text.upper()` in Python.

**Module / Package** - A file or folder of code grouped under a name so it can be imported and reused elsewhere.

## N

**Null / None** - A special value meaning "nothing here". Java calls it `null`, Python calls it `None`. Using it as if
it were a real object is a classic source of errors.

## O

**Object** - A concrete thing created from a **class**, holding its own data and able to perform the class's methods.

**Open source** - Software whose source code is published so anyone can read, use and usually modify it, under a
licence.

**Operating system (OS)** - The software that manages the hardware and lets programs share it: Windows, Linux, macOS,
Android.

**Operator** - A symbol that performs an operation, such as `+`, `-`, `==`, `and` or `%`.

## P

**Parameter** - The name a **function** uses for an input it expects. In `def greet(name):`, `name` is the parameter.

**PATH** - An **environment variable** listing the folders the terminal searches when you type a command such as
`python` or `git`.

**Port** - A number (0-65535) that identifies which program on a computer should receive network traffic. Web servers
usually listen on port 80 (HTTP) or 443 (HTTPS).

**Process** - A running instance of a program, with its own memory, managed by the operating system.

**Protocol** - An agreed set of rules for how two parties communicate, such as HTTP, DNS or TCP.

**Pull request (PR)** - A request on GitHub (GitLab calls it a merge request) to merge your branch into another, where
teammates review and discuss the change first.

## Q

**Query** - A request for data, most often written in SQL, such as `SELECT name FROM students WHERE age > 18`.

**Queue** - A collection where the first item added is the first item removed (FIFO), like people waiting in line.

## R

**RAM (memory)** - Fast, temporary storage the computer uses for running programs. It is erased when the power goes off.

**Recursion** - When a function solves a problem by calling itself on a smaller version of the same problem.

**Refactoring** - Improving the structure of code without changing what it does, so it becomes easier to read and change.

**Repository (repo)** - A project folder tracked by Git, including the full history of every commit.

**REST** - A popular style for designing web APIs where URLs name resources (`/students/7`) and HTTP methods (GET, POST,
PUT, DELETE) say what to do with them.

**Return value** - The result a **function** hands back to the code that called it.

**Runtime** - The time when a program is actually running, and also the software that supports it while it runs (for
example the JVM). A "runtime error" happens while running, not while compiling.

## S

**SDK (Software Development Kit)** - A bundle of tools, libraries and documentation for building software for a
particular platform. The JDK is Java's SDK.

**Server** - A computer or program that waits for requests from **clients** and sends back responses.

**Source code** - The human-readable instructions a programmer writes, saved in text files such as `main.py`.

**SQL** - Structured Query Language, the standard language for reading and changing data in relational databases.

**Stack** - A collection where the last item added is the first removed (LIFO), like a stack of plates. Also the
memory area used for function calls.

**Stack trace** - The list of function calls printed when an error happens, showing where it happened and how the
program got there. Read it from the line that mentions your own file.

**Statement** - One complete instruction, such as an assignment, an `if` or a `return`.

**String** - A sequence of characters - text - usually written in quotes, such as `"hello"`.

**Syntax** - The grammar rules of a programming language. A syntax error means the code is not written in a form the
language understands.

## T

**Terminal / Shell** - A text window where you type commands. The shell (PowerShell, bash, zsh) is the program that reads
and runs those commands.

**Test (automated)** - Code that runs your code with known inputs and checks the outputs, so mistakes are caught
automatically every time something changes.

**Type error** - An error caused by using a value of the wrong kind, such as adding a number to a piece of text.

## U

**Unit test** - A small automated test that checks one function or class in isolation.

**URL** - The address of a resource on the web, such as `https://example.com/products?page=2`, made of a scheme, host,
optional port, path and optional query.

## V

**Variable** - A named place in memory that holds a value which can change while the program runs.

**Version control** - A system (usually **Git**) that tracks changes to files over time and lets many people work on
the same code safely.

**Virtual environment** - An isolated folder with its own Python packages, so each project can use different
library versions without clashing.

## W

**Web server** - A program that listens on a **port** for HTTP requests and returns pages or data, such as Nginx,
Tomcat or Django's development server.

## Y

**YAML** - A human-friendly text format for configuration that uses indentation instead of braces. This curriculum's
`track.yaml` files are written in YAML.
