package com.beaprogrammer.mentor;

import com.beaprogrammer.curriculum.Lang;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Offline knowledge of common errors: what they mean, how to INVESTIGATE them (not just fix them) and a question
 * that makes the learner think. Used by the rule-based mentor and the Debugging Lab.
 *
 * <p>Every entry holds its texts in English and Bangla; {@link Entry#name()}, {@link Entry#meaning()},
 * {@link Entry#investigate()} and {@link Entry#question()} answer in the language of the current request.
 */
final class ErrorKnowledge {

    record Entry(String nameEn, Pattern pattern, String meaningEn, List<String> investigateEn, String questionEn,
                 String nameBn, String meaningBn, List<String> investigateBn, String questionBn) {

        String name() {
            return Lang.pick(nameEn, nameBn);
        }

        String meaning() {
            return Lang.pick(meaningEn, meaningBn);
        }

        List<String> investigate() {
            return "bn".equals(Lang.current()) && investigateBn != null ? investigateBn : investigateEn;
        }

        String question() {
            return Lang.pick(questionEn, questionBn);
        }

        /**
         * Adds the Bangla texts, in the same order as {@link ErrorKnowledge#e}: name (null keeps the English name -
         * error names are not translated), meaning, question, then one step per English step.
         */
        Entry bn(String name, String meaning, String question, String... steps) {
            if (steps.length != investigateEn.size()) {
                throw new IllegalStateException("Bangla steps of '" + nameEn + "' do not match the English steps");
            }
            return new Entry(nameEn, pattern, meaningEn, investigateEn, questionEn, name, meaning, List.of(steps), question);
        }
    }

    private static Entry e(String name, String regex, String meaning, String question, String... steps) {
        return new Entry(name, Pattern.compile(regex, Pattern.CASE_INSENSITIVE), meaning, List.of(steps), question,
                null, null, null, null);
    }

    static final List<Entry> ENTRIES = List.of(
            e("NullPointerException", "NullPointerException|Cannot invoke .* because .* is null",
                    "Java tried to use an object reference that points to nothing (null) - calling a method or reading a field on it.",
                    "Which variable on the failing line can be null, and where should it have received a value?",
                    "Read the *first* `at ...` line that is in YOUR code - that is the failing line.",
                    "Java 14+ tells you exactly which expression was null (\"because x is null\").",
                    "Trace backwards: where was that variable assigned? Was the constructor or a setter skipped?",
                    "Fix the cause (initialise it, or handle the 'missing' case) rather than wrapping everything in `if (x != null)`.")
                    .bn(null,
                            "Java এমন একটি অবজেক্ট রেফারেন্স ব্যবহার করতে চেয়েছে যা কোনো কিছুকেই নির্দেশ করছে না (null) - অর্থাৎ তার ওপর কোনো মেথড কল করা হয়েছে বা কোনো ফিল্ড পড়া হয়েছে।",
                            "যে লাইনে এরর হচ্ছে সেখানে কোন ভেরিয়েবলটি null হতে পারে, এবং সেটির কোথায় একটি মান পাওয়ার কথা ছিল?",
                            "আপনার নিজের কোডের মধ্যে থাকা *প্রথম* `at ...` লাইনটি পড়ুন - এররটি ঠিক ওই লাইনেই হচ্ছে।",
                            "Java 14+ হুবহু বলে দেয় কোন এক্সপ্রেশনটি null ছিল (\"because x is null\")।",
                            "পেছন দিকে ট্রেস করুন: ওই ভেরিয়েবলে মান কোথায় বসানো হয়েছিল? কনস্ট্রাক্টর বা কোনো সেটার কি বাদ পড়ে গেছে?",
                            "সবকিছু `if (x != null)` দিয়ে মুড়ে না ফেলে আসল কারণটি ঠিক করুন (ভেরিয়েবলটি ইনিশিয়ালাইজ করুন, অথবা 'মান নেই' - এই অবস্থাটি সামলান)।"),
            e("IndexOutOfBounds", "(Array)?IndexOutOfBounds|StringIndexOutOfBounds|Index \\d+ out of bounds",
                    "The code asked for a position that does not exist. Valid indexes are 0 .. length-1.",
                    "What is the largest index your loop uses, and what is the length at that moment?",
                    "Note the index and the length in the message (\"Index 5 out of bounds for length 5\").",
                    "Find the loop or calculation that produced that index.",
                    "Check loop conditions: `i <= length` is the classic off-by-one; it should usually be `i < length`.",
                    "Check empty collections - index 0 does not exist when size is 0.")
                    .bn(null,
                            "কোড এমন একটি অবস্থান (position) চেয়েছে যার অস্তিত্বই নেই। বৈধ ইনডেক্স হলো 0 .. length-1।",
                            "আপনার লুপ সবচেয়ে বড় কোন ইনডেক্সটি ব্যবহার করে, এবং সেই মুহূর্তে length কত?",
                            "মেসেজে থাকা ইনডেক্স ও length লক্ষ করুন (\"Index 5 out of bounds for length 5\")।",
                            "যে লুপ বা হিসাব থেকে ওই ইনডেক্সটি তৈরি হয়েছে, সেটি খুঁজে বের করুন।",
                            "লুপের শর্তগুলো দেখুন: `i <= length` হলো চিরচেনা off-by-one ভুল; সাধারণত এটি `i < length` হওয়া উচিত।",
                            "খালি কালেকশনের ক্ষেত্রটি দেখুন - size 0 হলে ইনডেক্স 0-ও থাকে না।"),
            e("ConcurrentModificationException", "ConcurrentModificationException",
                    "A collection was changed while it was being iterated with a for-each loop.",
                    "Where is the list being modified inside the loop that walks over it?",
                    "Find the for-each loop in the stack trace and the `add`/`remove` inside it.",
                    "Use `iterator.remove()`, `removeIf(...)`, or collect changes and apply them after the loop.")
                    .bn(null,
                            "for-each লুপ দিয়ে একটি কালেকশনের ওপর ঘোরার সময়ই সেটি বদলে ফেলা হয়েছে।",
                            "যে লুপটি লিস্টের ওপর দিয়ে ঘুরছে, তার ভেতরে কোথায় লিস্টটি বদলানো হচ্ছে?",
                            "স্ট্যাক ট্রেসে for-each লুপটি এবং তার ভেতরের `add`/`remove` খুঁজে বের করুন।",
                            "`iterator.remove()` বা `removeIf(...)` ব্যবহার করুন, অথবা পরিবর্তনগুলো জমিয়ে রেখে লুপ শেষ হওয়ার পর প্রয়োগ করুন।"),
            e("ClassCastException", "ClassCastException",
                    "An object was cast to a type it is not.",
                    "What is the real runtime type of the object, and why did you expect another one?",
                    "Read both class names in the message.", "Look for raw types or `Object` collections; use generics.")
                    .bn(null,
                            "একটি অবজেক্টকে এমন টাইপে cast করা হয়েছে, যে টাইপের সে নয়।",
                            "রানটাইমে অবজেক্টটির আসল টাইপ কী, এবং আপনি অন্য টাইপ আশা করেছিলেন কেন?",
                            "মেসেজে থাকা দুটি ক্লাসের নামই পড়ুন।",
                            "raw type বা `Object`-এর কালেকশন আছে কি না খুঁজুন; generics ব্যবহার করুন।"),
            e("NumberFormatException", "NumberFormatException|invalid literal for int\\(\\)",
                    "Text that is not a valid number was converted to a number.",
                    "What exact text reached the conversion - including spaces or an empty line?",
                    "Print the value just before parsing, wrapped in quotes to see hidden spaces.",
                    "Trim input (`strip()` / `trim()`) and validate it before converting.")
                    .bn(null,
                            "এমন একটি টেক্সটকে সংখ্যায় রূপান্তর করার চেষ্টা হয়েছে, যা বৈধ সংখ্যা নয়।",
                            "রূপান্তরের জায়গায় হুবহু কোন টেক্সটটি পৌঁছেছে - স্পেস বা খালি লাইনসহ?",
                            "পার্স করার ঠিক আগে মানটি প্রিন্ট করুন, লুকিয়ে থাকা স্পেস দেখার জন্য সেটিকে কোটেশন চিহ্নের ভেতরে রাখুন।",
                            "রূপান্তরের আগে ইনপুট ট্রিম করুন (`strip()` / `trim()`) এবং যাচাই করে নিন।"),
            e("Java compile: cannot find symbol", "cannot find symbol",
                    "The compiler does not know a name you used: a typo, a missing import, or a variable used outside its scope.",
                    "Is the name spelled exactly the same (Java is case-sensitive) and is it declared in this scope?",
                    "The error shows the symbol and the line - compare it letter by letter with its declaration.",
                    "Check imports for classes like `Scanner` or `List`.",
                    "Variables declared inside `{ }` do not exist outside those braces.")
                    .bn("Java কম্পাইল: cannot find symbol",
                            "আপনি যে নামটি ব্যবহার করেছেন, কম্পাইলার সেটি চেনে না: বানান ভুল, import বাদ পড়া, অথবা ভেরিয়েবলটি তার স্কোপের বাইরে ব্যবহার করা।",
                            "নামটির বানান কি হুবহু এক (Java case-sensitive), এবং এটি কি এই স্কোপে ডিক্লেয়ার করা আছে?",
                            "এররে সিম্বল ও লাইন দেখানো থাকে - সেটিকে তার ডিক্লারেশনের সঙ্গে অক্ষর ধরে ধরে মিলিয়ে দেখুন।",
                            "`Scanner` বা `List`-এর মতো ক্লাসের জন্য import আছে কি না দেখুন।",
                            "`{ }`-এর ভেতরে ডিক্লেয়ার করা ভেরিয়েবল ওই ব্রেসের বাইরে থাকে না।"),
            e("Java compile: incompatible types", "incompatible types|possible lossy conversion",
                    "A value of one type was put where another type is required.",
                    "What type does the left side expect and what type does the right side produce?",
                    "Read both types in the message.", "Convert deliberately (parse, cast, or change the variable type).")
                    .bn("Java কম্পাইল: incompatible types",
                            "যেখানে এক টাইপের মান দরকার, সেখানে অন্য টাইপের মান বসানো হয়েছে।",
                            "বাম পাশ কোন টাইপ আশা করছে, আর ডান পাশ কোন টাইপ তৈরি করছে?",
                            "মেসেজে থাকা দুটি টাইপই পড়ুন।",
                            "জেনেবুঝে রূপান্তর করুন (parse করুন, cast করুন, অথবা ভেরিয়েবলের টাইপ বদলান)।"),
            e("Java compile: missing return", "missing return statement",
                    "A method promises to return a value but some path through it returns nothing.",
                    "Which if/else path ends without a `return`?",
                    "Follow every branch to its end.", "Add the missing return or restructure so every path returns.")
                    .bn("Java কম্পাইল: missing return",
                            "একটি মেথড মান রিটার্ন করার কথা দিয়েছে, কিন্তু তার ভেতরের কোনো একটি পথ কিছুই রিটার্ন করছে না।",
                            "কোন if/else পথটি `return` ছাড়াই শেষ হচ্ছে?",
                            "প্রতিটি ব্রাঞ্চ শেষ পর্যন্ত অনুসরণ করুন।",
                            "বাদ পড়া return যোগ করুন, অথবা কোড এমনভাবে সাজান যাতে প্রতিটি পথই রিটার্ন করে।"),
            e("Java compile: ';' expected / class expected", "';' expected|class, interface, enum, or record expected|reached end of file while parsing",
                    "The code's structure is broken - a missing semicolon or an unbalanced brace.",
                    "Do your `{` and `}` braces pair up?",
                    "The real mistake is often on the line BEFORE the reported one.", "Let your editor auto-format; mismatched indentation reveals the brace.")
                    .bn("Java কম্পাইল: ';' expected / class expected",
                            "কোডের কাঠামো ভেঙে গেছে - কোথাও সেমিকোলন বাদ পড়েছে অথবা ব্রেসের জোড়া মিলছে না।",
                            "আপনার `{` ও `}` ব্রেসগুলো কি জোড়ায় জোড়ায় মিলছে?",
                            "আসল ভুলটি প্রায়ই যে লাইনের কথা বলা হয়েছে তার আগের লাইনে থাকে।",
                            "এডিটরকে auto-format করতে দিন; ইনডেন্টেশন এলোমেলো হলেই বোঝা যায় কোন ব্রেসটি গোলমাল করছে।"),
            e("Python IndentationError", "IndentationError|TabError|unexpected indent|expected an indented block",
                    "Python uses indentation to define blocks, and this block's indentation is inconsistent.",
                    "Which block (if/for/def) does this line belong to?",
                    "Use 4 spaces everywhere, never mix tabs and spaces.", "After a line ending in `:` the next line must be indented.")
                    .bn(null,
                            "Python ইনডেন্টেশন দিয়ে ব্লক বোঝায়, আর এই ব্লকের ইনডেন্টেশন সব জায়গায় একরকম নয়।",
                            "এই লাইনটি কোন ব্লকের (if/for/def) অংশ?",
                            "সব জায়গায় ৪টি স্পেস ব্যবহার করুন, ট্যাব ও স্পেস কখনো মেশাবেন না।",
                            "`:` দিয়ে শেষ হওয়া লাইনের পরের লাইনটি অবশ্যই ইনডেন্ট করা থাকতে হবে।"),
            e("Python SyntaxError", "SyntaxError",
                    "Python could not parse the code: a missing colon, bracket or quote, or a keyword in the wrong place.",
                    "What is on the line marked with ^ - and the line before it?",
                    "Look at the caret ^ position.", "Check `:` after if/for/def/while and that every ( [ { \" is closed.")
                    .bn(null,
                            "Python কোডটি পার্স করতে পারেনি: কোলন, ব্র্যাকেট বা কোটেশন বাদ পড়েছে, অথবা কোনো কিওয়ার্ড ভুল জায়গায় বসেছে।",
                            "^ চিহ্ন দেওয়া লাইনে কী আছে - আর তার আগের লাইনে?",
                            "ক্যারেট ^ চিহ্নটি কোথায় আছে দেখুন।",
                            "if/for/def/while-এর পরে `:` আছে কি না এবং প্রতিটি ( [ { \" বন্ধ করা হয়েছে কি না দেখুন।"),
            e("Python NameError", "NameError",
                    "A name was used before it was defined, or it is misspelled.",
                    "Where is this name defined - before this line, and in this scope?",
                    "Check spelling and capitalisation.", "Make sure the variable is assigned before the line that uses it.")
                    .bn(null,
                            "একটি নাম ডিফাইন করার আগেই ব্যবহার করা হয়েছে, অথবা তার বানান ভুল।",
                            "এই নামটি কোথায় ডিফাইন করা হয়েছে - এই লাইনের আগে, এবং এই স্কোপের ভেতরে কি?",
                            "বানান এবং বড়-ছোট হাতের অক্ষর মিলিয়ে দেখুন।",
                            "যে লাইনে ভেরিয়েবলটি ব্যবহার হচ্ছে, তার আগেই যেন সেটিতে মান বসানো থাকে তা নিশ্চিত করুন।"),
            e("Python TypeError", "TypeError",
                    "An operation received a value of the wrong type (e.g. adding a str and an int, or calling with the wrong number of arguments).",
                    "What are the types of the values on the failing line? Try printing `type(x)`.",
                    "Read the last line of the traceback: it names the operation and the types.",
                    "`input()` always returns a str - convert with `int()` or `float()` when you need numbers.")
                    .bn(null,
                            "একটি অপারেশন ভুল টাইপের মান পেয়েছে (যেমন একটি str ও একটি int যোগ করা, অথবা ভুল সংখ্যক আর্গুমেন্ট দিয়ে কল করা)।",
                            "যে লাইনে এরর হচ্ছে সেখানকার মানগুলোর টাইপ কী? `type(x)` প্রিন্ট করে দেখুন।",
                            "traceback-এর শেষ লাইনটি পড়ুন: সেখানে অপারেশন ও টাইপগুলোর নাম বলা থাকে।",
                            "`input()` সব সময় str রিটার্ন করে - সংখ্যা দরকার হলে `int()` বা `float()` দিয়ে রূপান্তর করুন।"),
            e("Python IndexError", "IndexError",
                    "A list or string was indexed past its end.",
                    "How long is the list at that moment and which index was used?",
                    "Print `len(items)` and the index right before the failing line.",
                    "Prefer `for item in items:` or `enumerate()` over manual indexes.")
                    .bn(null,
                            "একটি লিস্ট বা স্ট্রিংয়ের শেষ সীমা পেরিয়ে ইনডেক্স ব্যবহার করা হয়েছে।",
                            "সেই মুহূর্তে লিস্টটি কত লম্বা এবং কোন ইনডেক্সটি ব্যবহার করা হয়েছিল?",
                            "যে লাইনে এরর হচ্ছে তার ঠিক আগে `len(items)` ও ইনডেক্সটি প্রিন্ট করুন।",
                            "হাতে ইনডেক্স সামলানোর চেয়ে `for item in items:` বা `enumerate()` ব্যবহার করাই ভালো।"),
            e("Python KeyError", "KeyError",
                    "A dictionary was asked for a key it does not contain.",
                    "Should a missing key be an error here, or should it get a default value?",
                    "Print the dictionary's keys and the key you used (watch for case and spaces).",
                    "Use `d.get(key, default)`, `setdefault`, or `collections.Counter/defaultdict` for counting.")
                    .bn(null,
                            "একটি ডিকশনারির কাছে এমন একটি key চাওয়া হয়েছে, যা তার মধ্যে নেই।",
                            "এখানে key না থাকাটা কি এরর হওয়া উচিত, নাকি তার জন্য একটি ডিফল্ট মান পাওয়া উচিত?",
                            "ডিকশনারির key-গুলো এবং আপনি যে key ব্যবহার করেছেন তা প্রিন্ট করুন (বড়-ছোট হাতের অক্ষর ও স্পেস খেয়াল করুন)।",
                            "`d.get(key, default)` বা `setdefault` ব্যবহার করুন, আর গোনার কাজে `collections.Counter/defaultdict` ব্যবহার করুন।"),
            e("Python ImportError / ModuleNotFoundError", "ModuleNotFoundError|ImportError|cannot import name",
                    "Python could not find a module, or the module does not contain the name you imported.",
                    "Is the module installed in the SAME environment you are running, and is the file name spelled correctly?",
                    "Check the file name matches the import exactly (no `.py` in the import).",
                    "For packages: activate the virtual environment, then `pip install <package>`.",
                    "`cannot import name` often means a circular import or a renamed function.",
                    "Never name your own file like a library (e.g. `random.py`, `json.py`).")
                    .bn(null,
                            "Python কোনো একটি মডিউল খুঁজে পায়নি, অথবা আপনি যে নামটি import করেছেন তা ওই মডিউলে নেই।",
                            "আপনি যে এনভায়রনমেন্টে রান করছেন, মডিউলটি কি ঠিক সেই একই এনভায়রনমেন্টে ইনস্টল করা আছে, এবং ফাইলের নামের বানান কি ঠিক আছে?",
                            "ফাইলের নাম import-এর সঙ্গে হুবহু মিলছে কি না দেখুন (import-এ `.py` থাকবে না)।",
                            "প্যাকেজের ক্ষেত্রে: virtual environment অ্যাক্টিভেট করুন, তারপর `pip install <package>` চালান।",
                            "`cannot import name` প্রায়ই বোঝায় circular import হয়েছে অথবা ফাংশনের নাম বদলে গেছে।",
                            "নিজের ফাইলের নাম কখনো কোনো লাইব্রেরির নামে রাখবেন না (যেমন `random.py`, `json.py`)।"),
            e("Python ZeroDivisionError", "ZeroDivisionError|ArithmeticException: / by zero",
                    "A number was divided by zero.",
                    "What should the program do when the divisor is 0 - e.g. an empty list's average?",
                    "Find where the divisor comes from.", "Handle the empty/zero case explicitly before dividing.")
                    .bn(null,
                            "একটি সংখ্যাকে শূন্য দিয়ে ভাগ করা হয়েছে।",
                            "ভাজক 0 হলে প্রোগ্রামের কী করা উচিত - যেমন খালি লিস্টের গড় বের করার সময়?",
                            "ভাজকটি কোথা থেকে আসছে খুঁজে বের করুন।",
                            "ভাগ করার আগে খালি/শূন্যের ক্ষেত্রটি আলাদা করে সামলান।"),
            e("RecursionError / StackOverflowError", "RecursionError|StackOverflowError|maximum recursion depth",
                    "A function kept calling itself without reaching its base case.",
                    "Which argument should get smaller on every call, and does it?",
                    "Check the base case is reachable.", "Check each recursive call moves toward the base case.")
                    .bn(null,
                            "একটি ফাংশন তার base case-এ না পৌঁছে বারবার নিজেকেই কল করে গেছে।",
                            "প্রতিটি কলে কোন আর্গুমেন্টটি ছোট হওয়ার কথা, এবং সেটি কি সত্যিই ছোট হচ্ছে?",
                            "base case-এ আদৌ পৌঁছানো যায় কি না দেখুন।",
                            "প্রতিটি recursive কল base case-এর দিকে এগোচ্ছে কি না দেখুন।"),
            e("SQL: no such table / column", "no such table|no such column|ORA-00942|ORA-00904|relation .* does not exist",
                    "The query names a table or column that does not exist (typo, wrong schema, or a missing migration).",
                    "What are the exact table and column names in the schema?",
                    "List the schema (the dataset file, `.schema`, or your migrations).",
                    "In applications: did the migration run? (`manage.py migrate`, Flyway logs).")
                    .bn("SQL: টেবিল / কলাম নেই",
                            "কুয়েরিতে এমন একটি টেবিল বা কলামের নাম আছে যার অস্তিত্ব নেই (বানান ভুল, ভুল স্কিমা, অথবা মাইগ্রেশন চালানো হয়নি)।",
                            "স্কিমায় টেবিল ও কলামের হুবহু নামগুলো কী?",
                            "স্কিমাটি দেখে নিন (ডেটাসেট ফাইল, `.schema`, অথবা আপনার মাইগ্রেশনগুলো)।",
                            "অ্যাপ্লিকেশনের ক্ষেত্রে: মাইগ্রেশন কি রান হয়েছে? (`manage.py migrate`, Flyway-এর লগ)।"),
            e("SQL: constraint violation", "UNIQUE constraint failed|FOREIGN KEY constraint failed|NOT NULL constraint failed|ORA-00001|ORA-02291|duplicate key|violates .* constraint|DataIntegrityViolation|IntegrityError",
                    "The database refused data that breaks a rule (unique value, existing parent row, required column).",
                    "Which rule does the message name, and which row breaks it?",
                    "Read the constraint name - it tells you the table and column.",
                    "For foreign keys: insert the parent row first. For unique: check for an existing row first or handle the conflict.",
                    "In code, catch the specific exception and return a clear message (e.g. HTTP 409).")
                    .bn("SQL: কনস্ট্রেইন্ট লঙ্ঘন",
                            "ডেটাবেস এমন ডেটা নিতে অস্বীকার করেছে যা কোনো নিয়ম ভাঙে (unique মান, parent রো থাকা, আবশ্যিক কলাম)।",
                            "মেসেজে কোন নিয়মের নাম বলা হয়েছে, এবং কোন রো সেটি ভাঙছে?",
                            "কনস্ট্রেইন্টের নামটি পড়ুন - তা থেকেই টেবিল ও কলাম বোঝা যায়।",
                            "foreign key-এর ক্ষেত্রে: আগে parent রো ইনসার্ট করুন। unique-এর ক্ষেত্রে: আগে দেখে নিন রো-টি আগে থেকেই আছে কি না, অথবা কনফ্লিক্টটি সামলান।",
                            "কোডে নির্দিষ্ট এক্সেপশনটি catch করুন এবং একটি স্পষ্ট মেসেজ ফেরত দিন (যেমন HTTP 409)।"),
            e("SQL syntax error", "syntax error|ORA-00933|ORA-00936",
                    "The SQL statement is not valid SQL.",
                    "Are the clauses in the right order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY?",
                    "Look just before the reported token.", "Check commas between columns and quotes around text values ('like this').")
                    .bn("SQL সিনট্যাক্স এরর",
                            "SQL স্টেটমেন্টটি বৈধ SQL নয়।",
                            "ক্লজগুলো কি সঠিক ক্রমে আছে: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY?",
                            "যে টোকেনের কথা বলা হয়েছে, তার ঠিক আগের অংশটি দেখুন।",
                            "কলামগুলোর মাঝে কমা এবং টেক্সট মানের চারপাশে কোটেশন ('like this') আছে কি না দেখুন।"),
            e("HTTP 401 Unauthorized", "\\b401\\b|Unauthorized",
                    "The server does not know who you are: the token or login is missing, expired or invalid.",
                    "Is the Authorization header actually sent, and is the token still valid?",
                    "Inspect the request in the browser Network tab or with curl -v.",
                    "Check the header format: `Authorization: Bearer <token>`.", "401 = not authenticated; 403 = authenticated but not allowed.")
                    .bn(null,
                            "সার্ভার জানে না আপনি কে: টোকেন বা লগইন নেই, মেয়াদ শেষ হয়ে গেছে, অথবা সেটি সঠিক নয়।",
                            "Authorization হেডারটি কি আসলেই পাঠানো হচ্ছে, এবং টোকেনটি কি এখনো বৈধ?",
                            "ব্রাউজারের Network ট্যাবে অথবা curl -v দিয়ে রিকোয়েস্টটি পরীক্ষা করুন।",
                            "হেডারের ফরম্যাট দেখুন: `Authorization: Bearer <token>`।",
                            "401 = পরিচয় যাচাই হয়নি; 403 = পরিচয় যাচাই হয়েছে, কিন্তু অনুমতি নেই।"),
            e("HTTP 403 Forbidden", "\\b403\\b|Forbidden|AccessDenied|CSRF verification failed",
                    "The server knows who you are but you are not allowed to do this (role/permission), or a CSRF check failed.",
                    "Which role or permission does this endpoint require, and does your user have it?",
                    "Check the security rules for the endpoint.",
                    "Spring: `hasRole('ADMIN')` expects authority `ROLE_ADMIN`.", "Django forms: include `{% csrf_token %}`.")
                    .bn(null,
                            "সার্ভার জানে আপনি কে, কিন্তু এই কাজটি করার অনুমতি আপনার নেই (role/permission), অথবা CSRF চেক ব্যর্থ হয়েছে।",
                            "এই এন্ডপয়েন্টের জন্য কোন role বা permission দরকার, এবং আপনার ইউজারের কি তা আছে?",
                            "এন্ডপয়েন্টটির সিকিউরিটি রুলগুলো দেখুন।",
                            "Spring: `hasRole('ADMIN')` আসলে `ROLE_ADMIN` authority আশা করে।",
                            "Django ফর্ম: `{% csrf_token %}` যোগ করুন।"),
            e("HTTP 404 Not Found", "\\b404\\b|Not Found|NoHandlerFound|NoReverseMatch|Page not found",
                    "The URL does not match any route, or the requested record does not exist.",
                    "Does the exact URL (method, path, trailing slash) match a defined route?",
                    "Compare the URL with your route definitions character by character.",
                    "Check the HTTP method (GET vs POST).", "If the route exists, is the record id real?")
                    .bn(null,
                            "URL-টি কোনো route-এর সঙ্গে মিলছে না, অথবা যে রেকর্ডটি চাওয়া হয়েছে সেটি নেই।",
                            "হুবহু URL-টি (মেথড, path, শেষের স্ল্যাশ) কি ডিফাইন করা কোনো route-এর সঙ্গে মিলছে?",
                            "URL-টিকে আপনার route ডেফিনিশনগুলোর সঙ্গে অক্ষর ধরে ধরে মিলিয়ে দেখুন।",
                            "HTTP মেথডটি দেখুন (GET নাকি POST)।",
                            "route যদি থেকে থাকে, তাহলে রেকর্ডের id-টি কি আসল?"),
            e("HTTP 500 Internal Server Error", "\\b500\\b|Internal Server Error",
                    "The server crashed while handling the request. The real error is in the SERVER log, not the browser.",
                    "What does the server console/log show at the time of the request?",
                    "Open the backend log and find the stack trace.", "Reproduce with the smallest request, then fix the root exception.")
                    .bn(null,
                            "রিকোয়েস্টটি সামলাতে গিয়ে সার্ভার ক্র্যাশ করেছে। আসল এররটি আছে সার্ভারের লগে, ব্রাউজারে নয়।",
                            "রিকোয়েস্টের সময় সার্ভারের কনসোল/লগে কী দেখাচ্ছে?",
                            "ব্যাকএন্ডের লগ খুলে স্ট্যাক ট্রেসটি খুঁজে বের করুন।",
                            "সবচেয়ে ছোট রিকোয়েস্ট দিয়ে সমস্যাটি আবার ঘটান, তারপর মূল এক্সেপশনটি ঠিক করুন।"),
            e("Spring bean creation failure", "UnsatisfiedDependencyException|NoSuchBeanDefinitionException|BeanCreationException|No qualifying bean",
                    "Spring could not build an object your class depends on.",
                    "Is the missing class annotated (@Service/@Component/@Repository) and inside a scanned package?",
                    "Scroll to the LAST 'Caused by' - it names the missing bean.",
                    "Check the class is under the package of your @SpringBootApplication class.",
                    "Two candidates? Use @Primary or @Qualifier.")
                    .bn("Spring bean তৈরি ব্যর্থ",
                            "আপনার ক্লাস যে অবজেক্টের ওপর নির্ভর করে, Spring সেটি তৈরি করতে পারেনি।",
                            "যে ক্লাসটি পাওয়া যাচ্ছে না তাতে কি অ্যানোটেশন (@Service/@Component/@Repository) আছে, এবং সেটি কি স্ক্যান হওয়া কোনো প্যাকেজের ভেতরে আছে?",
                            "একদম শেষের 'Caused by' পর্যন্ত স্ক্রল করুন - সেখানেই না-পাওয়া bean-টির নাম বলা থাকে।",
                            "ক্লাসটি আপনার @SpringBootApplication ক্লাসের প্যাকেজের ভেতরে আছে কি না দেখুন।",
                            "দুটি candidate আছে? @Primary অথবা @Qualifier ব্যবহার করুন।"),
            e("Hibernate LazyInitializationException", "LazyInitializationException|could not initialize proxy",
                    "A lazy relationship was loaded after the database session closed.",
                    "Where do you access the relationship - inside or outside the transaction?",
                    "Fetch what you need in the query (JOIN FETCH / @EntityGraph) or map to a DTO inside the service.")
                    .bn(null,
                            "ডেটাবেস সেশন বন্ধ হয়ে যাওয়ার পর একটি lazy রিলেশনশিপ লোড করার চেষ্টা হয়েছে।",
                            "রিলেশনশিপটি আপনি কোথায় অ্যাক্সেস করছেন - ট্রানজ্যাকশনের ভেতরে, নাকি বাইরে?",
                            "যা দরকার তা কুয়েরিতেই ফেচ করে নিন (JOIN FETCH / @EntityGraph), অথবা সার্ভিসের ভেতরেই DTO-তে ম্যাপ করে ফেলুন।"),
            e("Django migration problem", "no such table|Conflicting migrations|InconsistentMigrationHistory|makemigrations",
                    "The database schema and your models disagree, or two migration branches conflict.",
                    "Did you run `makemigrations` and `migrate` after changing models?",
                    "Run `python manage.py showmigrations`.", "Conflicts: `python manage.py makemigrations --merge`.")
                    .bn("Django মাইগ্রেশন সমস্যা",
                            "ডেটাবেসের স্কিমা আর আপনার মডেলগুলো মিলছে না, অথবা মাইগ্রেশনের দুটি ব্রাঞ্চের মধ্যে কনফ্লিক্ট হয়েছে।",
                            "মডেল বদলানোর পর আপনি কি `makemigrations` ও `migrate` চালিয়েছেন?",
                            "`python manage.py showmigrations` চালান।",
                            "কনফ্লিক্ট হলে: `python manage.py makemigrations --merge`।"),
            e("Timeout / infinite loop", "Time limit|TIMEOUT|timed out|টাইম লিমিট",
                    "The program did not finish in time - usually an infinite loop or waiting for input that never arrives.",
                    "Which loop's condition never becomes false?",
                    "Check that the loop variable changes on every iteration.", "Check that you read exactly the input that is provided.")
                    .bn("টাইমআউট / ইনফিনিট লুপ",
                            "প্রোগ্রামটি সময়মতো শেষ হয়নি - সাধারণত এর কারণ ইনফিনিট লুপ, অথবা এমন ইনপুটের জন্য অপেক্ষা করা যা কখনো আসেই না।",
                            "কোন লুপের শর্তটি কখনোই false হচ্ছে না?",
                            "প্রতিটি ইটারেশনে লুপ ভেরিয়েবলটি বদলাচ্ছে কি না দেখুন।",
                            "যতটুকু ইনপুট দেওয়া আছে, আপনি ঠিক ততটুকুই পড়ছেন কি না দেখুন।")
    );

    static Optional<Entry> match(String text) {
        if (text == null || text.isBlank()) {
            return Optional.empty();
        }
        return ENTRIES.stream().filter(e -> e.pattern().matcher(text).find()).findFirst();
    }

    private ErrorKnowledge() {
    }
}
