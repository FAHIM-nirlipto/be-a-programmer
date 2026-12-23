---
title: "VS Code ও IntelliJ IDEA ইনস্টল করা"
summary: "Visual Studio Code ও IntelliJ IDEA ইনস্টল ও কনফিগার করুন, এই অ্যাকাডেমির সুপারিশকৃত extension ও সেটিংসসহ।"
---
# VS Code ও IntelliJ IDEA ইনস্টল করা

শুরু করতে একটি এডিটরই যথেষ্ট, তবে বেশিরভাগ ডেভেলপার শেষ পর্যন্ত দুটোই ব্যবহার করেন:

| টুল | এটি কী | কীসে সবচেয়ে ভালো |
|---|---|---|
| **Visual Studio Code** | ফ্রি, হালকা কোড এডিটর, extension দিয়ে IDE হয়ে ওঠে | পাইথন, জাভাস্ক্রিপ্ট/React, ছোটখাটো এডিট, Markdown, যেকোনো ভাষা |
| **IntelliJ IDEA** | JetBrains-এর পূর্ণাঙ্গ জাভা IDE, জাভা ও Spring গভীরভাবে বোঝে | জাভা, Spring Boot, Maven/Gradle প্রজেক্ট |

IntelliJ IDEA আগে দুটি আলাদা ডাউনলোড হিসেবে আসত - Community (ফ্রি) ও Ultimate (পেইড)। 2025 সালের রিলিজগুলোতে JetBrains
সেগুলোকে একটি একীভূত IntelliJ IDEA-তে মিলিয়ে দিয়েছে। যেভাবেই হোক, মূল জাভা, Maven, Gradle ও Git ফিচারগুলো ফ্রি, আর পূর্ণ
Spring ও ডেটাবেস টুলিং-এর মতো উন্নত ফিচারের জন্য পেইড subscription বা ফ্রি educational licence লাগে। Java ট্র্যাকের সবকিছু
ফ্রি ফিচার দিয়েই চলে।

## Visual Studio Code

### ইনস্টল

* **Windows:** `winget install Microsoft.VisualStudioCode`, অথবা code.visualstudio.com থেকে installer। installer-এ
  **"Add to PATH"** এবং দুটি **"Open with Code"** context-menu option-এ টিক দিন।
* **macOS:** `brew install --cask visual-studio-code`, অথবা `.zip` ডাউনলোড করে *Visual Studio Code*-কে *Applications*-এ
  টেনে নিন, তারপর command palette থেকে **"Shell Command: Install 'code' command in PATH"** চালান।
* **Linux:** ওয়েবসাইট থেকে `.deb` / `.rpm` ইনস্টল করুন (এটি Microsoft-এর repository যোগ করে, তাই update `apt`/`dnf`-এর সাথে
  আসে), অথবা `sudo snap install code --classic`।

নতুন টার্মিনালে যাচাই করুন: `code --version`। তারপর `code .` বর্তমান ফোল্ডারটি খোলে।

### সুপারিশকৃত extension

Extensions view খুলুন (Ctrl+Shift+X, macOS-এ Cmd+Shift+X) এবং ইনস্টল করুন:

| Extension | কেন |
|---|---|
| **Python** (Microsoft) | রান করা, ডিবাগ করা এবং interpreter / virtual environment বেছে নেওয়া; code completion-এর জন্য Pylance ইনস্টল করে দেয় |
| **ESLint** ও **Prettier** | জাভাস্ক্রিপ্টের সমস্যা খোঁজে এবং কোড সামঞ্জস্যপূর্ণভাবে format করে |
| **Extension Pack for Java** (Microsoft) | শুধু তখনই, যখন VS Code-এও জাভা লিখতে চান |
| **GitLens** (ঐচ্ছিক) | প্রতিটি লাইন কে কখন বদলেছে তা দেখায় |

### শুরুতেই কাজের কিছু সেটিংস

Settings খুলুন (Ctrl+, / Cmd+,) এবং খুঁজুন:

* **Auto Save** -> `afterDelay`, যাতে কখনো ফাইলের পুরনো ভার্সন রান না করেন।
* **Format On Save** -> on।
* **Files: Trim Trailing Whitespace** -> on।

### প্রথমেই শেখার মতো shortcut

| কাজ | Windows / Linux | macOS |
|---|---|---|
| Command palette | Ctrl+Shift+P | Cmd+Shift+P |
| দ্রুত ফাইল খোলা | Ctrl+P | Cmd+P |
| Integrated terminal | Ctrl+` | Ctrl+` |
| Definition-এ যাওয়া | F12 | F12 |
| সব জায়গায় symbol rename | F2 | F2 |
| লাইন comment চালু/বন্ধ | Ctrl+/ | Cmd+/ |
| ডিবাগিং শুরু | F5 | F5 |

পাইথনের জন্য: command palette খুলে **"Python: Select Interpreter"** চালান এবং আপনার প্রজেক্টের `.venv` বেছে নিন।

## IntelliJ IDEA

### ইনস্টল

সবচেয়ে সহজ উপায় হলো ফ্রি **JetBrains Toolbox App**, যা JetBrains-এর সব IDE ইনস্টল ও update করে। বিকল্প হিসেবে:

* **Windows:** `winget install JetBrains.IntelliJIDEA.Community`, অথবা jetbrains.com/idea থেকে installer
  ("Add bin folder to PATH" ও ".java" file association-এ টিক দিন)।
* **macOS:** `brew install --cask intellij-idea-ce`, অথবা ওয়েবসাইট থেকে `.dmg`।
* **Linux:** Toolbox App, `sudo snap install intellij-idea-community --classic`, অথবা `.tar.gz` extract করে
  `bin/idea.sh` চালান।

প্রোডাক্ট একীভূত হওয়ার পর package-এর নাম ভিন্ন হতে পারে (একীভূত সংস্করণটি "Community" ছাড়াই তালিকাভুক্ত থাকতে পারে);
কোনোটি না পেলে Toolbox App বা ডাউনলোড পেজ ব্যবহার করুন।

### প্রথম প্রজেক্ট

1. আগে **JDK 21** ইনস্টল করুন (*Install JDK 21 and Maven 3.9* গাইড দেখুন), অথবা IntelliJ-কে ডাউনলোড করতে দিন:
   **File > Project Structure > SDK > Add SDK > Download JDK** এবং ভার্সন 21 বেছে নিন।
2. **New Project** > *Java*, build system **Maven**, JDK **21**।
3. বিদ্যমান Maven প্রজেক্ট খুলতে **Open** বেছে নিয়ে `pom.xml` থাকা ফোল্ডারটি select করুন - একটি মাত্র ফাইল নয়। IntelliJ
   নিজে থেকেই dependency import করে।

### প্রথমেই শেখার মতো shortcut

| কাজ | Windows / Linux | macOS |
|---|---|---|
| সব জায়গায় খোঁজা | দুবার Shift | দুবার Shift |
| cursor-এর নিচের error-এর quick fix দেখা | Alt+Enter | Option+Enter |
| Run | Shift+F10 | Ctrl+R |
| Debug | Shift+F9 | Ctrl+D |
| কোড reformat | Ctrl+Alt+L | Cmd+Option+L |
| Rename | Shift+F6 | Shift+F6 |
| Generate (constructor, getter...) | Alt+Insert | Cmd+N |

## সমস্যা সমাধান

| লক্ষণ | সমাধান |
|---|---|
| টার্মিনালে `code` চিনতে পারছে না | "Add to PATH" দিয়ে আবার ইনস্টল করুন (Windows) অথবা "Install 'code' command" action চালান (macOS), তারপর নতুন টার্মিনাল খুলুন। |
| VS Code ভুল পাইথন চালাচ্ছে | "Python: Select Interpreter" চালিয়ে আপনার প্রজেক্টের `.venv` বেছে নিন। |
| Maven প্রজেক্টে IntelliJ সব জায়গায় লাল import দেখাচ্ছে | Maven tool window খুলে *Reload All Maven Projects* চাপুন; প্রজেক্টের SDK 21 কিনা দেখুন। |
| "Project JDK is not defined" | File > Project Structure > Project > SDK: JDK 21 বেছে নিন বা ডাউনলোড করুন। |
