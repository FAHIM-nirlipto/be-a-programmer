---
title: "পাওয়ার বাটন থেকে ডেস্কটপ"
objectives:
  - পাওয়ার বাটন থেকে login screen পর্যন্ত ধাপগুলো ক্রমে সাজানো, আর কোন ধাপ পরেরটির হাতে কী তুলে দেয় তা বলা।
  - BIOS ও MBR-এর সঙ্গে UEFI ও GPT-র তুলনা করা।
  - kernel, driver, user mode ও kernel mode কী তা বোঝানো।
  - interrupt ও system call বোঝানো, আর polling ও খুব ছোট ছোট write কেন সময় নষ্ট করে তা হিসাব করে দেখানো।
  - স্ক্রিনের শেষ বার্তা দেখে কম্পিউটার কোন ধাপে আটকেছে তা বলা।
quiz:
  - question: আধুনিক PC-র জন্য কোন ক্রমটি ঠিক?
    options:
      - "Boot loader, firmware, kernel, login screen, driver"
      - "Firmware, kernel, boot loader, প্রথম process, login screen"
      - "Firmware, boot loader, kernel, প্রথম process, login screen"
      - "Kernel, firmware, boot loader, প্রথম process, login screen"
    explanation: firmware থাকে বোর্ডের একটি chip-এ, তাই সঙ্গে সঙ্গে চলতে পারে। সে ডিস্কে boot loader খুঁজে পায়, loader kernel-কে RAM-এ আনে, আর kernel প্রথম process চালু করে।
  - question: UEFI firmware boot loader খোঁজে কোথায়?
    options:
      - "ডিস্কের প্রথম 512 byte-এর sector-এ, partition-গুলোর আগে"
      - "EFI system partition-এর একটি ফাইলে"
      - "Windows partition-এর master file table-এ"
      - "RAM-এ, আগেরবার যেখানে রেখে গিয়েছিল"
    explanation: UEFI সরল একটি FAT file system পড়তে পারে, আর EFI system partition থেকে একটি .efi ফাইল চালু করে। প্রথম sector হলো পুরোনো BIOS-এর পথ। আর চালু করার পর RAM ফাঁকাই থাকে।
  - question: প্রতিটি write call মানে kernel পর্যন্ত একবার যাওয়া-আসা। এই প্রোগ্রাম কয়বার গোনে?
    explanation: 10000 -> 5904 -> 1808 -> শূন্যের নিচে। দুটি ভরা buffer আর একটি আংশিক ভরা, মোট তিনটি call। এক byte করে লিখলে লাগত 10000টি।
  - question: একটি প্রোগ্রাম একটি লিস্ট ভাগ করে, সাজায়, তারপর ফল একটি ফাইলে save করে। কোন অংশে system call লাগে?
    options: ["লিস্ট সাজানো", "নিজের ফাংশন কল করা", "দুটি সংখ্যা ভাগ করা", "ফাইলে save করা"]
    explanation: নিজের মেমরিতে হিসাব করতে kernel-এর সাহায্য লাগে না। ডিস্ক kernel-এর হাতে, তাই ফাইল খোলা আর লেখা হলো system call।
  - question: CPU একটি ভিডিও প্রোগ্রাম চালাচ্ছে, এমন সময় আপনি একটি key চাপলেন। সবার আগে কী হয়?
    options:
      - "একটি interrupt চলমান প্রোগ্রামকে থামায়, আর kernel ছোট একটি handler চালায়"
      - "ভিডিও প্রোগ্রামই key-টা টের পায়, কারণ সে লুপে key-এর খোঁজ নেয়"
      - "ভিডিও প্রোগ্রাম শেষ না হওয়া পর্যন্ত key অপেক্ষা করে"
      - "CPU instruction-টি গোড়া থেকে আবার শুরু করে"
    explanation: CPU চলতি instruction শেষ করে, কোথায় ছিল তা লিখে রাখে, handler চালায়, তারপর আবার এগোয়। ভিডিও প্রোগ্রাম কিছুই টের পায় না।
  - question: একটি ডিভাইসকে সেকেন্ডে 1000 বার জিজ্ঞেস করা হয়, প্রতিবার 2 microsecond লাগে। এটি কী প্রিন্ট করে?
    explanation: 1,000,000 microsecond-এর মধ্যে 2000 যায় শুধু জিজ্ঞেস করতে। শুনতে সামান্য, কিন্তু প্রতিটি ডিভাইসের জন্যই যায়, এমনকি কেউ keyboard না ছুঁলেও।
  - question: স্ক্রিনে লেখা "No bootable device"। fan ঘুরছে, firmware-এর মেনুও ঠিকমতো খোলে। প্রথমে কী দেখবেন?
    options:
      - "অপারেটিং সিস্টেমের graphics driver"
      - "login-এর সময় বেশি প্রোগ্রাম চালু হয় কি না"
      - "keyboard layout"
      - "boot order, ভুলে লাগিয়ে রাখা USB stick, আর firmware ডিস্কটা দেখতে পাচ্ছে কি না"
    explanation: firmware কাজ করছে, কিন্তু কোনো boot loader পায়নি। driver আর startup প্রোগ্রাম আসে এই শিকলের অনেক পরে, তাই দোষ তাদের হতে পারে না।
exercise:
  prompt: >
    4096 byte-এর buffer দিয়ে 1,000,000 byte লিখতে প্রতিটি ভরা buffer-এর জন্য একটি system call লাগে, আর বাকিটুকুর জন্য আরও একটি।
    প্রোগ্রামটির call-এর সংখ্যা `245` প্রিন্ট করার কথা, কিন্তু সে বাকিটুকু ভুলে যায়। এমনভাবে ঠিক করুন যেন কিছু বাকি না থাকলেও ফল
    ঠিক আসে।
  hint: ভাগশেষ দেখুন, size % buffer। শূন্য না হলে আরও একটি call লাগবে।
---

## কেন এটা গুরুত্বপূর্ণ

পাওয়ার বাটন আর ডেস্কটপের মাঝখানে আছে কয়েকটি সেকেন্ড আর ছোট ছোট প্রোগ্রামের একটা শিকল, যাদের প্রত্যেকে শুধু পরেরজনকে চালু করার
মতোটুকুই জানে। কম্পিউটার "চালু হচ্ছে না" মানে শিকলটা কোথাও ছিঁড়েছে, আর যিনি আংটাগুলো চেনেন তিনি কয়েক মিনিটেই জায়গাটা খুঁজে পান।
একই জ্ঞান আপনার প্রোগ্রামের আচরণও বোঝায়: এক byte এক byte করে save করা ধীর কেন, এক অ্যাপ আরেক অ্যাপের মেমরি পড়তে পারে না কেন, আর
খারাপ driver পুরো মেশিন থামিয়ে দিতে পারলেও খারাপ অ্যাপ পারে না কেন।

অপারেটিং সিস্টেমের লেসনে জেনেছেন OS *কী* করে। এখানে দেখব সে *কীভাবে* নিয়ন্ত্রণ হাতে নেয়, আর কীভাবে ধরে রাখে।

## সহজ ব্যাখ্যা

**সাহায্যকারীদের শিকল।** চালু করার পর RAM থাকে ফাঁকা, আর CPU নিজে নিজে ফাইল পড়তে জানে না। তাই তাকে শুরু করতে হয় এমন কোড দিয়ে, যা
বিদ্যুৎ ছাড়াও টিকে থাকে:

1. **Firmware।** motherboard-এর একটি flash chip-এ থাকা প্রোগ্রাম। সবচেয়ে জরুরি হার্ডওয়্যারগুলো পরীক্ষা করে তৈরি করে (**POST**,
   power-on self-test), তারপর চালু করার মতো কিছু খোঁজে।
2. **Boot loader।** ডিস্কে থাকা ছোট একটি প্রোগ্রাম, যেমন GRUB বা Windows Boot Manager। kernel-কে RAM-এ এনে তার হাতে দায়িত্ব দেয়।
3. **Kernel।** অপারেটিং সিস্টেমের কেন্দ্র। মেমরির ব্যবস্থাপনা গুছিয়ে নেয়, নিজের driver-গুলো চালু করে, আর মূল file system mount
   করে।
4. **প্রথম process।** বেশির ভাগ Linux সিস্টেমে এটি **systemd**, যার process ID 1। সে service-গুলো চালু করে: network, শব্দ, login।
5. **Login screen ও ডেস্কটপ।** সাধারণ প্রোগ্রামই, আগেরগুলো এদের চালু করে।

**পুরোনো ও নতুন firmware:**

| | BIOS (পুরোনো) | UEFI (এখনকার) |
|---|---|---|
| loader খোঁজে | ডিস্কের প্রথম 512 byte-এর sector-এ | **EFI system partition** (FAT)-এর একটি ফাইলে |
| প্রচলিত partition table | MBR | GPT |
| সুরক্ষা | নেই | **Secure Boot** loader-এর স্বাক্ষর যাচাই করে |

অনেকে এখনো দুটোকেই "BIOS" বলেন, UEFI-র সেটিংস মেনুর কথা বোঝাতেও।

**Driver।** পৃথিবীর সব প্রিন্টার kernel চেনে না। সাধারণ নির্দেশকে ("এই block-টা লেখো") একটি নির্দিষ্ট ডিভাইসের ভাষায় অনুবাদ করে
**driver**। অনেক driver চলে kernel-এর পুরো ক্ষমতা নিয়ে, তাই একটা খারাপ driver গোটা সিস্টেম ক্র্যাশ করাতে পারে।

**দুটি mode।** স্তর দুটো আলাদা রাখে CPU নিজেই। **Kernel mode**-এ সব instruction-এর অনুমতি আছে। আপনার প্রোগ্রাম চলে **user mode**-এ;
সেখানে ডিস্ক বা অন্য প্রোগ্রামের মেমরি ছোঁয়া নিষেধ, আর নিষেধটা কার্যকর করে হার্ডওয়্যার।

**System call: প্রোগ্রাম অনুরোধ করে।** কোনো প্রোগ্রামের ফাইল দরকার হলে সে register-এ একটি নম্বর আর আর্গুমেন্টগুলো রেখে বিশেষ একটি
instruction চালায়। CPU তখন kernel mode-এ যায়, kernel অধিকার যাচাই করে, কাজটা করে, আর ফল ফেরত দেয়।

**Interrupt: হার্ডওয়্যার খবর দেয়।** key চাপা, ডিস্ক পড়া শেষ হওয়া বা timer - এগুলো সংকেত পাঠায়। CPU চলতি instruction শেষ করে, কোথায়
ছিল লিখে রাখে, kernel-এর ছোট একটি **handler** চালায়, তারপর যেখানে ছিল সেখান থেকে এগোয়। এর উল্টোটা হলো **polling**: বারবার জিজ্ঞেস
করা, "কিছু আছে নাকি?"।

সবচেয়ে গুরুত্বপূর্ণ হলো timer interrupt। কোনো প্রোগ্রাম অসীম লুপে আটকে গেলেও এটি সেকেন্ডে বহুবার kernel-এর হাতে নিয়ন্ত্রণ ফিরিয়ে
দেয়।

## বাস্তব জীবনের উপমা

একটা শপিং সেন্টারের ভোরবেলা। **দারোয়ানের** (firmware) কাছে আছে একটা চাবি আর ছোট একটা তালিকা। তিনি আলো আর পানি দেখে নিয়ে
**কেয়ারটেকারকে** (boot loader) জাগান, যাঁর একমাত্র কাজ **ম্যানেজারকে** (kernel) ডেকে আনা। ম্যানেজার এসে অফিস খোলেন, লিফট আর এসি
বোঝেন এমন মিস্ত্রিদের (driver) ডাকেন, তারপর দোকানগুলো (process) খুলতে দেন।

দিনের বেলা কোনো দোকানদার মেইন ফিউজে হাত দেন না। অফিসের জানালায় ফর্ম জমা দেন, সিদ্ধান্ত নেয় অফিস: এটাই **system call**। আর ম্যানেজারও
দরজায় দরজায় গিয়ে "আগুন লেগেছে নাকি?" জিজ্ঞেস করেন না। একটা অ্যালার্ম আছে: সেটাই **interrupt**। অ্যালার্মের কাজ সেরে তিনি যে পৃষ্ঠা
পড়ছিলেন, সেখানেই ফেরেন।

## ছবিতে ব্যাখ্যা

```text
 power on
    |
    v
 [firmware]     in a chip         POST, finds a disk        stuck here: beeps, no logo
    |
    v
 [boot loader]  on the disk       loads the kernel          stuck here: "No bootable device"
    |
    v
 [kernel]       now in RAM        memory, drivers, disk     stuck here: kernel panic, blue screen
    |
    v
 [first process]  PID 1           starts services           stuck here: waits for a service
    |
    v
 [login, desktop]                 your programs             stuck here: black screen after login


 user mode      program ----------------+             +-------> program goes on
                                        | system call | result
 ---------------------------------------v-------------+----------------------------
 kernel mode                 check rights -> driver -> device
                                                         |
                                        interrupt: "ready" when the data is there
```

polling-এর খরচ কত? একটি keyboard-কে সেকেন্ডে 1000 বার জিজ্ঞেস করা হয়, প্রতিবার 2 µs। আপনি সেকেন্ডে 10টি key চাপেন, আর একটি interrupt
সামলাতে লাগে 5 µs। (হিসাবের সুবিধার জন্য ধরে নেওয়া সংখ্যা।)

```text
polling:     1000 x 2 us = 2000 us per second = 0.2 %     also when nobody types
interrupts:    10 x 5 us =   50 us per second = 0.005 %   40 times less, and nothing when idle
```

## কোড উদাহরণ

শিকলটার একটা মডেল। প্রতিটি ধাপ হয় পরেরটির হাতে দায়িত্ব দেয়, নয় জানায় কোথায় থামল।

```python
def boot(name, order, disks, drivers):
    print(f"--- {name}")
    print("firmware: POST ok")
    disk = None
    for device in order:                       # try the devices one after the other
        content = disks.get(device)
        if content is None:
            print(f"firmware: {device} not connected")
        elif "loader" not in content:
            print(f"firmware: {device} has no boot loader")
        else:
            disk = device
            break
    if disk is None:
        return "No bootable device"
    print(f"boot loader: started from {disk}")
    if "kernel" not in disks[disk]:
        return "kernel file not found"
    print("kernel: in RAM, starting drivers")
    if disks[disk]["needs"] not in drivers:
        return f"kernel panic: no driver for {disks[disk]['needs']}"
    print("kernel: root file system mounted")
    print("first process: PID 1 starts the services")
    return "login screen"

ssd = {"loader": "grub", "kernel": "vmlinuz", "needs": "nvme"}
photos = {}                                    # a USB stick with pictures only

print("=>", boot("office PC", ["usb", "ssd"], {"usb": photos, "ssd": ssd}, ["nvme", "usb"]))
print("=>", boot("wrong order", ["usb"], {"usb": photos, "ssd": ssd}, ["nvme", "usb"]))
print("=>", boot("old kernel", ["ssd"], {"ssd": ssd}, ["usb"]))
```

## ধাপে ধাপে বিশ্লেষণ

1. `order` হলো firmware মেনুর **boot order**। যে ডিভাইসটি প্রথমে আছে firmware সেটি নেয় না, নেয় প্রথম যেটিতে boot loader আছে।
2. অফিসের PC ছবিভরা USB stick পায়, দেখে তাতে loader নেই, তারপর SSD-তে যায়: `firmware: usb has no boot loader`, এরপর
   `boot loader: started from ssd`। ফল `=> login screen`। আসল PC এমন stick-এ এসে error দেখিয়ে থেমেও যেতে পারে; তাই "আগে সব USB
   stick খুলুন" ভালো একটা প্রথম পরামর্শ।
3. "wrong order"-এ SSD একদম ভালো, কিন্তু তালিকায় নেই, তাই ফল `=> No bootable device`। ডেটা নিরাপদেই আছে। ভুলটা একটা সেটিংয়ে।
4. "old kernel" RAM-এ আছে, কিন্তু যে ডিস্ক থেকে এসেছে সেটাই পড়তে পারে না: `=> kernel panic: no driver for nvme`। Linux এটা এড়ায়
   **initramfs** দিয়ে, দরকারি driver-সহ ছোট একটি অস্থায়ী file system, যা boot loader kernel-এর সঙ্গেই RAM-এ আনে।
5. প্রথম সমস্যাতেই ফাংশনটি ফেরত আসে। আসল boot-ও তা-ই করে: **শেষ** বার্তাটি বলে কোন আংটা পর্যন্ত ঠিক ছিল, আর সন্দেহ যায় তার পরেরটির
   ওপর।

## আরেকটি উদাহরণ

সাধারণ ফাংশন কলের চেয়ে system call অনেক খরুচে। তাই প্রোগ্রাম ডেটা জমায় একটি **buffer**-এ, আর kernel-কে ডাকে কম। নিচের ক্লাসটি সত্যি
সত্যি না লিখে শুধু call গোনে।

```python
class Kernel:
    def __init__(self):
        self.calls = 0

    def write(self, data):              # stands for the real system call
        self.calls += 1

class BufferedWriter:
    def __init__(self, kernel, size):
        self.kernel, self.size, self.buffer = kernel, size, b""

    def write(self, data):
        self.buffer += data
        while len(self.buffer) >= self.size:
            self.kernel.write(self.buffer[:self.size])
            self.buffer = self.buffer[self.size:]

    def flush(self):
        if self.buffer:
            self.kernel.write(self.buffer)
            self.buffer = b""

CALL_US = 0.5                           # model: one system call costs 0.5 microseconds
for size in (1, 100, 4096):
    kernel = Kernel()
    out = BufferedWriter(kernel, size)
    for _ in range(2000):               # 2000 log lines of 50 bytes = 100,000 bytes
        out.write(b"x" * 50)
    out.flush()
    print(f"buffer {size:4}: {kernel.calls:6} calls, {kernel.calls * CALL_US:8.1f} us")
```

এখানে নতুন যা আছে:

* প্রোগ্রামটি একই 100,000 byte তিনবার লেখে। বদলায় শুধু kernel পর্যন্ত যাওয়ার সংখ্যা: buffer 1 হলে 100,000টি call, তারপর 1000টি,
  তারপর 25টি।
* হাতে হিসাব: 100,000 / 4096 = 24.4, অর্থাৎ 24টি ভরা buffer আর একটি বাকি অংশ: 25টি call, 50,000 µs-এর বদলে 12.5 µs।
* বাকি অংশটা পাঠায় `flush`। এটি না থাকলে শেষ 1696 byte কখনো kernel-এ পৌঁছাত না। এ কারণেই ক্র্যাশ করা প্রোগ্রামের log-এর শেষ কয়েকটি
  লাইন হারাতে পারে, আর পাইথনের `with open(...)` আপনার হয়ে ফাইল flush করে বন্ধ করে।
* পাইথনের `open` আর `print` আগে থেকেই buffer ব্যবহার করে। প্রতি লাইনের পর flush না করলে এই লাভ আপনি এমনিতেই পান।

## সাধারণ ভুলগুলো

* **Firmware আর অপারেটিং সিস্টেম গুলিয়ে ফেলা।** কোনো ডিস্ক না থাকলেও firmware-এর মেনু খোলে। সেটা ঠিক থাকলে শিকলের পরের দিকে খুঁজুন।
* **একসঙ্গে কয়েকটি firmware সেটিং বদলানো।** একটি বদলান, আগের মান লিখে রাখুন, পরীক্ষা করুন।
* **প্রথমেই নতুন করে install করা।** "No bootable device"-এর কারণ প্রায়ই ভুলে লাগানো USB stick, বদলে যাওয়া boot order বা ঢিলা cable।
  reinstall ডেটা মুছে দেয়, অথচ এর একটাও সারায় না।
* **Firmware update-এর মাঝখানে বন্ধ করা।** তখন chip-এ থাকে অর্ধেক প্রোগ্রাম, বোর্ড হয়তো আর চালুই হবে না। চার্জ দেওয়া ব্যাটারি বা UPS
  ব্যবহার করুন; যেখানে ঘন ঘন বিদ্যুৎ যায়, সেখানে এটা খুব জরুরি।
* **Kernel-এ ঢোকা মানেই interrupt বলা।** system call আসে প্রোগ্রাম থেকে, ইচ্ছা করে। interrupt আসে হার্ডওয়্যার থেকে, যেকোনো সময়।
* **"free driver" সাইট থেকে driver নামানো।** সিস্টেমের নিজস্ব update বা নির্মাতার কাছ থেকে নিন। driver চলে সর্বোচ্চ ক্ষমতা নিয়ে।

## নিজে চেষ্টা করুন

1. **বার্তাটা পড়ুন।** একটি Linux PC-তে GRUB মেনু আসে, একটি entry বাছার পর দেখায়
   `kernel panic - not syncing: VFS: Unable to mount root fs`। কোন ধাপগুলো ঠিক ছিল, আর সন্দেহ কোনটির ওপর?
   *প্রত্যাশিত:* firmware আর boot loader কাজ করেছে, kernel-ও চলছে। সে root file system পড়তে পারছে না: driver নেই, ডিস্কের নাম ভুল,
   অথবা file system নষ্ট।
2. **খরচ তুলনা করুন।** একটি network card-এ সেকেন্ডে 200,000 packet আসে। প্রতি interrupt-এ যায় 5 µs। এক সেকেন্ডের কত ভাগ?
   *প্রত্যাশিত:* 1,000,000 µs = একটি core-এর 100%। এ কারণেই দ্রুত network card এক interrupt-এ অনেক packet-এর খবর দেয়।
3. **ভালো buffer খুঁজুন।** দ্বিতীয় প্রোগ্রামের tuple-এ 1000 আর 65536 যোগ করুন।
   *প্রত্যাশিত:* 100টি call আর 2টি call। একটা আকারের পর লাভ প্রায় থাকে না, কারণ বাঁচানোর মতো call-ই আর বাকি নেই।

আটকে গেলে নিজেকে একটাই প্রশ্ন করুন: এখানে প্রোগ্রাম কিছু চাইছে, নাকি হার্ডওয়্যার কিছু জানাচ্ছে?

## ছোট অ্যাসাইনমেন্ট

কম্পিউটার restart করে যা দেখেন সময়সহ লিখুন: logo, ঘুরতে থাকা চক্র, login screen, ব্যবহার করার মতো ডেস্কটপ। প্রতিটিকে ছবির একটি
ধাপের সঙ্গে মেলান। তারপর startup প্রোগ্রামের তালিকা খুলুন (Windows: Task Manager-এর *Startup apps*; systemd-সহ Linux:
`systemd-analyze blame`) আর সবচেয়ে ধীর বা সবচেয়ে কম কাজের তিনটির নাম লিখুন। যেটা কী তা বোঝাতে পারবেন না, সেটা বন্ধ করবেন না। শেষে
"লক্ষণ, ধাপ, প্রথমে কী দেখব" নামে পাঁচ সারির একটি টেবিল বানান, যা প্রযুক্তি না জানা কোনো সহকর্মীকে দেওয়া যায়।

## সারসংক্ষেপ

* Firmware → boot loader → kernel → প্রথম process → ডেস্কটপ। প্রতিটি ধাপ পরেরটিকে চালু করে।
* BIOS পড়ে ডিস্কের প্রথম sector; UEFI চালু করে EFI system partition-এর একটি ফাইল, আর স্বাক্ষর যাচাই করতে পারে।
* প্রোগ্রাম চলে user mode-এ। হার্ডওয়্যার ছুঁতে পারে শুধু kernel আর তার driver।
* System call আসে প্রোগ্রাম থেকে, interrupt আসে হার্ডওয়্যার থেকে। দুটোই নিয়ে যায় kernel-এ।
* অনেক ছোট ছোট system call-এর চেয়ে অল্প কয়েকটি বড় call দ্রুত: buffer-এর কাজই সেটা।
* শেষ বার্তা দেখায় শেষ কোন ধাপ ঠিক ছিল। এরপর: একসঙ্গে অনেক **process** থাকলে kernel কী করে।
