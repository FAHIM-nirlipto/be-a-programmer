---
title: "সিকিউরিটির জন্য Linux: User, Permission, Process এবং Log"
objectives:
  - user, group, root এবং যে ফাইলগুলোতে এগুলো থাকে (/etc/passwd, /etc/shadow, /etc/group) তা ব্যাখ্যা করা।
  - rwx permission স্ট্রিং পড়া এবং সেটিকে octal-এ ও আবার ফেরত রূপান্তর করা।
  - SUID ফাইল ও world-writable ফাইল কেন সিকিউরিটি ঝুঁকি তা ব্যাখ্যা করা।
  - Linux কোথায় authentication ও system log রাখে তা জানা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "Owner rwx = 4+2+1 = 7, group r-x = 4+0+1 = 5, others --- = 0।"
  - question: একজন ব্যবহারকারীর umask 027। নতুন ফাইল কোন permission পাবে? এটি কী প্রিন্ট করে?
    explanation: নতুন ফাইল শুরু হয় 666 থেকে (execute ছাড়া), আর umask কিছু bit সরিয়ে দেয়। 027 group থেকে write এবং others থেকে সবকিছু সরায়, বাকি থাকে rw-r----- = 640।
  - question: একটি ফাইলের মালিক alice, permission ----r--r-- (044)। alice সেটি পড়তে চেষ্টা করল। কী হবে?
    options:
      - "অনুমতি পাবে - others পড়তে পারে, আর alice-ও others-এর একজন"
      - "প্রত্যাখ্যাত - মালিকের জন্য Linux শুধু owner bit দেখে, আর owner bit হলো ---"
      - "অনুমতি পাবে - মালিক সবসময় নিজের ফাইল পড়তে পারে"
      - "group-এর উপর নির্ভর করে"
    explanation: Linux ঠিক একটি শ্রেণি বেছে নেয় - owner, না হলে group, না হলে others - এবং শুধু সেই bit-গুলোই যাচাই করে। (alice chmod দিয়ে permission ফিরিয়ে নিতে পারবে, কারণ মালিক permission বদলাতে পারেন।)
  - question: অপ্রত্যাশিত একটি SUID-root প্রোগ্রাম কেন গুরুতর finding?
    options:
      - "এটি ডিস্ক ধীর করে দেয়"
      - "যে-ই চালাক, এটি ফাইলের মালিকের (root) ক্ষমতায় চলে, তাই এর যেকোনো বাগ একজন সাধারণ ব্যবহারকারীকে root দিয়ে দিতে পারে"
      - "শুধু root এটি পড়তে পারে"
      - "SUID ফাইল মোছা যায় না"
    explanation: কয়েকটি টুলের জন্য SUID বৈধ (passwd-কে /etc/shadow হালনাগাদ করতে হয়), কিন্তু প্রতিটি SUID-root প্রোগ্রামই privilege escalation-এর একটি সম্ভাব্য পথ। নিজের সিস্টেমে এগুলো audit করুন।
  - question: একটি Ubuntu সার্ভারে ব্যর্থ SSH লগইন আগে কোথায় খুঁজবেন?
    options: ["/etc/passwd", "/var/log/auth.log (অথবা systemd journal)", "/home/root/errors.txt", "/tmp"]
    explanation: Debian ও Ubuntu authentication-এর ঘটনা /var/log/auth.log-এ লেখে; Red Hat পরিবারের সিস্টেম ব্যবহার করে /var/log/secure। journalctl একই ঘটনাগুলো systemd journal থেকে দেখায়।
  - question: কোডটি তিনটি mode-এর "others can write" bit পরীক্ষা করে। এটি কী প্রিন্ট করে?
    explanation: 0o002 হলো others-এর write bit। 644-এ এটি বন্ধ, 666-এ চালু, 1777-এও চালু - শুরুর 1 হলো sticky bit, যা write permission সরায় না।
  - question: একটি ওয়েব অ্যাপ্লিকেশনের `.env` ফাইলে ডেটাবেস পাসওয়ার্ড আছে। অ্যাপটি চলে `webapp` user হিসেবে। কোন mode ও মালিক সবচেয়ে মানানসই?
    options:
      - "777, মালিক root, যাতে কখনো কিছু ব্যর্থ না হয়"
      - "644, মালিক webapp"
      - "600, মালিক webapp"
      - "666, মালিক webapp"
    explanation: ফাইলটি শুধু সার্ভিস অ্যাকাউন্টের পড়া দরকার। 600 হলে মালিক পড়তে ও লিখতে পারে, group-এর সদস্য ও others কিছুই পায় না (root তবুও এটি পরিচালনা করতে পারে)।
exercise:
  prompt: >
    নতুন ফাইল শুরু হয় 666 permission দিয়ে এবং নতুন ডিরেক্টরি 777 দিয়ে; umask সেখান থেকে কিছু bit সরিয়ে দেয়।
    প্রোগ্রামটি সম্পূর্ণ করুন যাতে প্রতিটি umask-এর জন্য ফলস্বরূপ ফাইল ও ডিরেক্টরির permission তিন অঙ্কের octal-এ
    প্রিন্ট হয়।
  hint: "bit সরানো মানে উল্টানো mask-এর সাথে bitwise AND: 0o666 & ~umask।"
---

## কেন এটা গুরুত্বপূর্ণ

ইন্টারনেটের বেশিরভাগ সার্ভার Linux-এ চলে, বেশিরভাগ container আর cloud মেশিনও। কোনো আক্রমণকারী পা রাখার জায়গা পেলে তার
পরের ধাপ সাধারণত হয় এমন কিছু পড়া যা তার পড়ার কথা নয় (ডেটাবেস পাসওয়ার্ডওয়ালা config ফাইল), এমন কিছু লেখা যা লেখার কথা
নয় (root প্রতি রাতে যে স্ক্রিপ্ট চালায়), অথবা সাধারণ অ্যাকাউন্টকে root বানানো। পথে বাধা হয়ে দাঁড়ায় ফাইল permission আর
user অ্যাকাউন্ট। কিছু ভুল হলে কী ঘটেছিল তা জানা যায় log থেকে। যে defender `ls -l`-এর আউটপুট পড়তে পারেন আর জানেন
`auth.log` কোথায় থাকে, তিনি মিনিটের মধ্যেই অনেক সমস্যা ধরতে পারেন।

## সহজ ব্যাখ্যা

**User ও group।** প্রতিটি process কোনো একজন **user** হিসেবে চলে। user-রা **group**-এর সদস্য হয়, যা দিয়ে কয়েকজন মিলে
অ্যাক্সেস ভাগাভাগি করা যায়। বিশেষ user **root** (user id 0) প্রায় সবকিছুই করতে পারে। গুরুত্বপূর্ণ ফাইল:

* `/etc/passwd` - অ্যাকাউন্টের তালিকা (নাম, id, home ফোল্ডার, shell)। সবাই পড়তে পারে; আজকাল এতে কোনো পাসওয়ার্ড থাকে না।
* `/etc/shadow` - পাসওয়ার্ডের **hash**। শুধু root পড়তে পারে। এই ফাইল world-readable হলে সেটি critical।
* `/etc/group` - group ও তাদের সদস্য। `sudo` বা `wheel`-এর মতো group-এর সদস্য হওয়া মানে admin অধিকার।

ভালো অভ্যাস: সাধারণ user হিসেবে লগইন করুন এবং যে অল্প কয়েকটি কমান্ডে root লাগে সেগুলোতে `sudo` ব্যবহার করুন, তাতে কাজের
রেকর্ড থাকে এবং ভুলের ক্ষতি কম হয়।

**Permission।** `ls -l` 10 অক্ষরের একটি mode স্ট্রিং দেখায়:

```text
  -  rwx  r-x  ---      owner = alice, group = dev
  |   |    |    |
  |   |    |    +-- others (everyone else): nothing
  |   |    +------- group  (members of dev): read and execute
  |   +------------ owner  (alice): read, write, execute
  +---------------- type: - file, d directory, l symbolic link

  r = 4   w = 2   x = 1      rwx = 7   r-x = 5   --- = 0    -> octal 750
```

**ফাইলের** ক্ষেত্রে r মানে ভেতরের লেখা পড়া, w মানে বদলানো আর x মানে চালানো। **ডিরেক্টরির** ক্ষেত্রে r মানে নামের তালিকা
দেখা, w মানে এন্ট্রি তৈরি, নাম বদল বা মোছা, আর x মানে ভেতরে ঢোকা এবং ভেতরের ফাইলে পৌঁছানো।

Linux **ঠিক একটি** শ্রেণি যাচাই করে: আপনি মালিক হলে শুধু owner bit গোনা হয়; না হলে ফাইলের group-এ থাকলে শুধু group bit;
তা-ও না হলে others bit। `chmod 640 file` bit সেট করে; `chown` মালিক বদলায়। **umask** নতুন ফাইলের permission ঠিক করে:
umask `022` হলে 666 হয়ে যায় 644।

**বিশেষ bit** দেখা যায় execute-এর জায়গায়:

* **SUID** (owner-এর জায়গায় `s`, octal 4000) - যে-ই চালাক, প্রোগ্রামটি ফাইলের **মালিক** হিসেবে চলে।
  `/usr/bin/passwd` SUID root, যাতে ব্যবহারকারীরা নিজের পাসওয়ার্ড বদলাতে পারেন। SUID-root প্রোগ্রামের যেকোনো বাগ root
  হাতছাড়া করতে পারে, তাই অপ্রত্যাশিত প্রতিটিই একটি finding।
* **SGID** (group-এর জায়গায় `s`, 2000) - ফাইলের group হিসেবে চলে; ডিরেক্টরিতে দিলে নতুন ফাইল সেই group পায়।
* **Sticky** (others-এর জায়গায় `t`, 1000) - ডিরেক্টরিতে দিলে ব্যবহারকারীরা শুধু নিজের ফাইল মুছতে পারে। `/tmp` হলো
  `drwxrwxrwt`: world-writable কিন্তু sticky, যা নিরাপদ ও প্রত্যাশিত সেটিং।

**World-writable** ফাইল (others-এর `w` আছে) মেশিনের যেকোনো অ্যাকাউন্ট বদলাতে পারে। root যদি সেটি চালায়, যে কেউ root হতে
পারে।

**Process।** `ps aux` ও `top` চলমান process এবং কোনটি কোন user হিসেবে চলছে তা দেখায়। root হিসেবে চলা ওয়েব সার্ভার একটি
ঝুঁকি: তার কোনো বাগ আক্রমণকারীকে সীমিত সার্ভিস অ্যাকাউন্টের বদলে root দিয়ে দেয়।

**Log।** বেশিরভাগ থাকে `/var/log`-এ: লগইন ও sudo-র জন্য `auth.log` (Debian/Ubuntu) বা `secure` (Red Hat পরিবার), সাধারণ
ঘটনার জন্য `syslog` বা `messages`, আর অ্যাপ্লিকেশনের ফোল্ডার যেমন `/var/log/nginx/`। systemd ব্যবহার করা সিস্টেম একটি
journal-ও রাখে, যা `journalctl` দিয়ে পড়েন (যেমন `journalctl -u ssh`)।

## বাস্তব জীবনের উপমা

একটি Linux মেশিন হলো একটি অফিস ভবন। user-রা আইডি কার্ডওয়ালা কর্মী, group হলো বিভাগ, আর root হলেন মাস্টার চাবিওয়ালা
facilities manager। permission হলো প্রতিটি দরজার নোটিশ: "মালিক ঢুকে অদলবদল করতে পারেন, বিভাগ দেখতে পারে, অতিথিদের প্রবেশ
নিষেধ"। SUID প্রোগ্রাম হলো এমন একজন কর্মী যিনি মাস্টার চাবি নিয়ে ঘোরেন এবং যে-কারও ফরমায়েশ খাটেন - সতর্ক হলে ভালো,
তাঁকে ঠকানো গেলে বিপজ্জনক। log হলো সিকিউরিটি ডেস্কের অতিথি খাতা।

## কোড উদাহরণ

`ls -l` ধাঁচের লাইনকে octal-এ বদলানো এবং world-writable এন্ট্রি চিহ্নিত করা। এটি শুধু টেক্সট পড়ে - কোনো আসল ফাইলে হাত
দেয় না:

```python
LINES = [
    "-rw-r--r-- notes.txt",
    "-rwxr-x--- backup.sh",
    "-rw-rw-rw- config.ini",
    "drwxrwxr-x shared",
]

def to_octal(perms):
    digits = ""
    for i in range(0, 9, 3):
        triplet = perms[i:i + 3]
        value = 0
        if triplet[0] == "r":
            value += 4
        if triplet[1] == "w":
            value += 2
        if triplet[2] == "x":
            value += 1
        digits += str(value)
    return digits

for line in LINES:
    mode, name = line.split(maxsplit=1)
    kind = "directory" if mode[0] == "d" else "file"
    perms = mode[1:]
    warning = "  <-- anyone can write!" if perms[7] == "w" else ""
    print(f"{name:<11} {mode}  {to_octal(perms)}  {kind}{warning}")
```

আউটপুট:

```text
notes.txt   -rw-r--r--  644  file
backup.sh   -rwxr-x---  750  file
config.ini  -rw-rw-rw-  666  file  <-- anyone can write!
shared      drwxrwxr-x  775  directory
```

## ধাপে ধাপে বিশ্লেষণ

1. `line.split(maxsplit=1)` নাম থেকে mode আলাদা করে, আর স্পেসওয়ালা নাম অক্ষত রাখে।
2. `mode[0]` হলো ধরন; `mode[1:]` হলো নয়টি permission অক্ষর।
3. `to_octal` তিনটি triplet ধরে ধরে এগোয়। নির্দিষ্ট জায়গার প্রতিটি অক্ষর 4, 2 বা 1 যোগ করে, তাই প্রতিটি triplet 0 থেকে 7-এর
   একটি অঙ্ক হয়ে যায়।
4. `perms[7]` হলো others triplet-এর write-এর অবস্থান (অবস্থান 6, 7, 8)। এটি `w` হলে মেশিনের যেকোনো অ্যাকাউন্ট ফাইলটি
   বদলাতে পারে - `config.ini`-তে হয়তো ডেটাবেস পাসওয়ার্ড আছে, যা এখন যে কেউ পাল্টে দিতে পারে।
5. `shared` হলো 775: group-এর সদস্যরা ভেতরে ফাইল বানাতে পারে, অন্যরা শুধু তালিকা দেখতে ও ঢুকতে পারে। এটি ঠিক কি না তা
   নির্ভর করে group-এ কে আছে তার উপর - permission ততটাই ভালো যতটা group-এর সদস্যপদ।
6. আসল audit-এ এই তালিকা আপনি নিজের সিস্টেম থেকে `ls -l`-এর মতো কমান্ডে পেতেন, অথবা `find / -perm -0002 -type f`
   (world-writable ফাইল) ও `find / -perm -4000` (SUID ফাইল) দিয়ে - শুধু নিজের মালিকানার বা audit করার অনুমোদন থাকা মেশিনে
   চালাবেন।

## আরেকটি উদাহরণ

permission বলে কে কী করতে **পারে**; log বলে কে কী করতে **চেষ্টা করেছে**। এখানে আমরা `auth.log` ধাঁচের কয়েকটি বানানো লাইন
পড়ে সেই প্যাটার্ন খুঁজি যা defender সবচেয়ে ভয় পান: অনেকগুলো ব্যর্থ লগইনের পর একটি সফল লগইন।

```python
LOG = [
    "sshd: Failed password for alice from 203.0.113.7",
    "sshd: Failed password for invalid user admin from 203.0.113.7",
    "sshd: Accepted password for bob from 192.168.10.5",
    "sshd: Failed password for alice from 203.0.113.7",
    "sshd: Accepted password for alice from 203.0.113.7",
    "sshd: Failed password for bob from 192.168.10.5",
]

failures = {}
alerts = []
for line in LOG:
    words = line.split()
    ip = words[-1]
    user = words[-3]
    if "Failed" in words:
        failures[ip] = failures.get(ip, 0) + 1
    elif failures.get(ip, 0) >= 3:
        alerts.append(f"{user} logged in from {ip} after {failures[ip]} failures")

for ip, count in sorted(failures.items()):
    print(f"{ip}: {count} failed")
print("ALERT:", alerts)
```

এখানে নতুন যা আছে:

* শব্দ গোনা হয় লাইনের **শেষ** দিক থেকে, কারণ `invalid user admin`-এ `alice`-এর চেয়ে বেশি শব্দ। `words[-1]` সবসময়
  address আর `words[-3]` user নাম।
* লাইনের ক্রম গুরুত্বপূর্ণ: সফল লগইন তখনই সন্দেহজনক যখন একই address থেকে ব্যর্থ চেষ্টাগুলো তার **আগে** এসেছে।
* `192.168.10.5` থেকে একটি মাত্র ব্যর্থ লগইন সাধারণ টাইপিং ভুল, এতে কোনো alert ওঠে না।
* আউটপুট হলো `192.168.10.5: 1 failed`, `203.0.113.7: 3 failed` এবং তারপর
  `ALERT: ['alice logged in from 203.0.113.7 after 3 failures']`।

## সাধারণ ভুলগুলো

* **error "ঠিক করতে" `chmod 777`।** এতে প্রতিটি অ্যাকাউন্ট পূর্ণ নিয়ন্ত্রণ পায়। কোন user-এর অ্যাক্সেস দরকার তা খুঁজে বের
  করে ঠিক সেটুকুই দিন।
* **world-readable ফাইলে secret।** `.env` ফাইল, private key আর backup হওয়া উচিত 600 এবং মালিক সার্ভিস user। অন্যরা পড়তে
  পারে এমন private key SSH প্রত্যাখ্যান করে, সঙ্গত কারণেই।
* **root হিসেবে সার্ভিস চালানো।** প্রতিটি সার্ভিসের জন্য আলাদা কম-ক্ষমতার অ্যাকাউন্ট ব্যবহার করুন।
* **ডিরেক্টরির কথা ভুলে যাওয়া।** world-writable ডিরেক্টরিতে (sticky bit ছাড়া) রাখা 600-এর ফাইলও যে কেউ মুছে বদলে দিতে
  পারে।
* **SUID/SGID-এর পরিবর্তন উপেক্ষা।** কোনো package ইনস্টল করেনি এমন নতুন SUID binary সিস্টেম compromise হওয়ার জোরালো লক্ষণ।
* **কোন log পড়তে হবে না জানা।** আপনার distribution-এর path-গুলো ঘটনার আগে শিখুন, ঘটনার মাঝখানে নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন। এগুলো শুধু টেক্সট নিয়ে কাজ করে, তাই কোনো আসল ফাইলে হাত পড়ে না।

1. **octal-এ।** `rwxr-xr-x`-এর উপর `to_octal` চালিয়ে ফলাফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `755`।
2. **এবং উল্টো পথে।** এমন একটি ফাংশন লিখুন যা `640` অঙ্কগুলোকে permission স্ট্রিংয়ে বদলায়। প্রতিটি অঙ্কের জন্য `r`, `w`,
   `x` অথবা তার জায়গায় `-` যোগ করুন। *প্রত্যাশিত:* `rw-r-----`।
3. **বিশেষ bit খুঁজুন।** `rwsr-xr-x passwd`, `rwxr-xr-x ls` ও `rwxrwxrwt tmp`-এর জন্য, তৃতীয় অক্ষর `s` হলে `name: SUID`
   এবং শেষ অক্ষর `t` হলে `name: sticky` প্রিন্ট করুন। বাকিগুলোর জন্য কিছু প্রিন্ট করবেন না।
   *প্রত্যাশিত:* `passwd: SUID`, তারপর `tmp: sticky`।

খেয়াল করুন, উপরের `to_octal` `s` ও `t` বোঝে না: এগুলোকে "execute নেই" ধরে। আসল টুলগুলো এগুলো সামলায়।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের একটি Linux ভার্চুয়াল মেশিনে (VirtualBox, WSL বা নিজের পয়সায় নেওয়া cloud VM) দুটি user ও একটি shared group
তৈরি করুন। 600, 640, 664 ও 777 mode-এর ফাইল বানিয়ে পরীক্ষা করুন কোন user কোনটি পড়তে ও লিখতে পারে। এরপর সিস্টেমের SUID
ফাইলগুলোর তালিকা করুন, প্রতিটির কেন SUID দরকার তা খুঁজে দেখুন, এবং authentication log বা `journalctl`-এ নিজের ব্যর্থ `su`
চেষ্টাটি খুঁজে বের করুন। যা পেলেন তার একটি সংক্ষিপ্ত রিপোর্ট লিখুন।

## সারসংক্ষেপ

* প্রতিটি process কোনো user হিসেবে চলে; root (id 0) সর্বক্ষমতাবান, তাই কম ব্যবহার করুন এবং `sudo` দিয়ে।
* owner, group ও others-এর জন্য আলাদা `rwx`; r=4, w=2, x=1; যাচাই হয় শুধু একটি শ্রেণি।
* umask নতুন ফাইল (666) ও ডিরেক্টরি (777) থেকে bit সরিয়ে দেয়।
* SUID, SGID ও world-writable ফাইল privilege escalation-এর চিরচেনা পথ - এগুলো audit করুন।
* authentication log থাকে `/var/log/auth.log` বা `/var/log/secure`-এ, এবং systemd journal-এ।
