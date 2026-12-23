---
title: "Node.js (LTS) ইনস্টল করা"
summary: "version manager বা অফিসিয়াল installer দিয়ে Windows, Linux বা macOS-এ npm-সহ বর্তমান Node.js LTS রিলিজ (20 বা নতুন) ইনস্টল করুন।"
---
# Node.js (LTS) ইনস্টল করা

Node.js ব্রাউজারের বাইরে জাভাস্ক্রিপ্ট চালায়। frontend tooling (Vite, React), জাভাস্ক্রিপ্টের লেসন এবং Playwright-এর মতো
টেস্ট টুলের জন্য এটি লাগবে। এই অ্যাকাডেমির জন্য **Node 20 বা নতুন** দরকার; সবসময় সবচেয়ে নতুন "Current" রিলিজ না নিয়ে
একটি **LTS** (long-term support) রিলিজ বেছে নিন - 22 বা 24-এর মতো জোড় নম্বরের ভার্সন। Node ইনস্টল করলে তার package manager
**npm**-ও ইনস্টল হয়ে যায়।

## সুপারিশকৃত: একটি version manager ব্যবহার করুন

বিভিন্ন প্রজেক্টে প্রায়ই Node-এর আলাদা ভার্সন লাগে। version manager দিয়ে এক কমান্ডে ভার্সন বদলানো যায় এবং global package-এর
permission সমস্যাও এড়ানো যায়।

### Windows - nvm-windows বা fnm

```powershell
winget install CoreyButler.NVMforWindows   # then open a NEW terminal
nvm install lts
nvm use lts
```

`fnm` (`winget install Schniz.fnm`) একটি দ্রুত, cross-platform বিকল্প; PowerShell-এর জন্য এর shell-setup ধাপটি অনুসরণ করুন।

### macOS ও Linux - nvm

অফিসিয়াল nvm GitHub repository-র এক লাইনের script দিয়ে nvm ইনস্টল করুন (README-তে বর্তমান ভার্সন দেখানো থাকে), তারপর নতুন
টার্মিনাল খুলুন:

```bash
nvm install --lts
nvm use --lts
nvm alias default 'lts/*'
```

## বিকল্প: অফিসিয়াল installer

* **Windows / macOS:** nodejs.org থেকে LTS installer ডাউনলোড করে ডিফল্ট option দিয়েই চালান। Windows-এ "Add to PATH" চালু
  রাখুন।
* **Homebrew-সহ macOS:** `brew install node@22` (PATH-এ যোগ করার মেসেজটি অনুসরণ করুন)।
* **Linux:** distribution-এর package প্রায়ই পুরনো হয়। উপরের nvm ব্যবহার করুন, অথবা আপনার distribution-এর NodeSource
  repository।

## যাচাই করা

একটি **নতুন** টার্মিনাল খুলুন:

```bash
node --version    # v20.x or higher
npm --version
```

`main.js` নামে সেভ করে `node main.js` চালান:

```javascript
const name = "developer";
console.log(`Hello, ${name}! Node ${process.version} is working.`);
```

## প্রতিদিনের npm কমান্ড

| কমান্ড | কী করে |
|---|---|
| `npm init -y` | নতুন প্রজেক্টের জন্য একটি `package.json` তৈরি করে |
| `npm install` | `package.json`-এ তালিকাভুক্ত সবকিছু ইনস্টল করে (`node_modules/` তৈরি হয়) |
| `npm install express` | একটি dependency যোগ করে |
| `npm install -D vitest` | শুধু development-এর জন্য একটি dependency যোগ করে |
| `npm run dev` | `package.json`-এ সংজ্ঞায়িত `dev` script চালায় |
| `npx <tool>` | global ইনস্টল ছাড়াই একটি package-এর কমান্ড চালায় |

`package.json` ও `package-lock.json` commit করুন; `node_modules/` কখনো commit করবেন না (`.gitignore`-এ রাখুন)।

## সমস্যা সমাধান

| লক্ষণ | সমাধান |
|---|---|
| ইনস্টলের পর `'node' is not recognized` | নতুন টার্মিনাল খুলুন। nvm-windows হলে একবার `nvm use lts` চালান। |
| `npm.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `npm install -g`-তে `EACCES: permission denied` (Linux/macOS) | `sudo npm` ব্যবহার করবেন না। nvm-এ চলে যান, যা আপনার home ফোল্ডারেই ইনস্টল করে। |
| প্রজেক্ট বলছে "requires Node >= 20" | `node --version` দেখুন; nvm থাকলে `nvm install 22` ও `nvm use 22` চালান। অনেক প্রজেক্টে একটি `.nvmrc` ফাইল থাকে - সেই ফোল্ডারে `nvm use` চালান। |
