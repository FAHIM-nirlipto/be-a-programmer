---
id: net-wireless
title: Wireless Networks
module: net-wireless
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [net-ethernet-switching]
objectives:
  - Compare the 2.4, 5 and 6 GHz bands by range, speed and interference.
  - Choose a channel from a list of neighbouring networks and explain the choice.
  - Read signal strength in dBm and estimate what distance and walls cost.
  - Choose a safe security mode for a home, an office and a guest network.
  - Describe how a mobile network differs from Wi-Fi.
challenges: [net-wireless-ch-pick-channel, net-wireless-ch-clinic-wifi]
projects: [net-office-design]
quiz:
  - type: choice
    question: Your three access points stand close together and all use 2.4 GHz. Which channels do you give them?
    options: ["1, 2 and 3", "6, 6 and 6", "1, 4 and 8", "1, 6 and 11"]
    answer: 3
    explanation: Neighbouring channels are only 5 MHz apart, but a signal is about 20 MHz wide. Channels 1, 6 and 11 are 25 MHz apart and do not disturb each other.
  - type: output
    question: What does this print?
    code: |
      signals = {"desk": -48, "kitchen": -71, "roof": -83}
      best = max(signals, key=signals.get)
      print(best, signals[best])
    answer: "desk -48"
    explanation: dBm values are usually negative at a receiver. The value nearest to zero is the strongest, and -48 is greater than -71.
  - type: choice
    question: The signal drops from -50 dBm to -60 dBm. What happened to the received power?
    options:
      - "It fell to one tenth"
      - "It fell by 10 percent"
      - "It fell by half"
      - "It doubled"
    answer: 0
    explanation: The scale is logarithmic. Every 10 dB less is a tenth of the power, and every 3 dB less is about half.
  - type: choice
    question: Which measure protects a Wi-Fi network best?
    options:
      - "Hiding the network name"
      - "Allowing only a list of MAC addresses"
      - "WPA3 or WPA2 with a long, random passphrase"
      - "Reducing the transmission power"
    answer: 2
    explanation: Only the encryption with a good key keeps strangers out and data private. Hidden names and MAC addresses are sent openly by the devices and can be read by anyone nearby.
  - type: output
    question: What does this print?
    code: |
      def centre(channel):
          return 2407 + 5 * channel
      print(centre(1), centre(6), centre(6) - centre(1))
    answer: "2412 2437 25"
    explanation: In the 2.4 GHz band the centre frequencies of channels 1 to 13 follow this formula, in MHz. Channels 1 and 6 are 25 MHz apart.
  - type: choice
    question: 30 people sit in one meeting room with full signal bars, and the Wi-Fi is still slow. What is the most likely reason?
    options:
      - "The walls are too thick"
      - "All devices share the same airtime on one channel"
      - "The SSID is too long"
      - "The switch does not know the MAC addresses"
    answer: 1
    explanation: On one channel only one device can send at a time. Signal bars show strength, not how busy the channel is.
  - type: choice
    question: You walk through the city while making a mobile call, and it continues without a break. What makes this possible?
    options:
      - "The phone changes its SIM card number"
      - "The phone uses a single very strong tower"
      - "The call is stored in the phone and sent later"
      - "The network hands the connection over from cell to cell"
    answer: 3
    explanation: This is called handover. The mobile network controls it, and neighbouring cells prepare the change.
exercise:
  prompt: >
    The program should print the number of neighbouring networks that disturb channel 6. Two networks disturb each other when their channels are fewer
    than 5 apart. At the moment it only counts networks on exactly the same channel. Correct the condition.
  language: python
  starter: |
    neighbours = [1, 3, 6, 6, 8, 11]
    mine = 6
    count = sum(1 for c in neighbours if c == mine)
    print("disturbed by", count)
  expectedOutput: "disturbed by 4"
  hint: Use abs() for the distance, because a neighbour can be above or below your channel.
  solution: |
    neighbours = [1, 3, 6, 6, 8, 11]
    mine = 6
    count = sum(1 for c in neighbours if abs(c - mine) < 5)
    print("disturbed by", count)
---

## Why it matters

A cable has two ends, and you know who sits there. A radio signal has neither walls nor a fixed end. It fades with every metre, shares the air with all neighbours and
can be received in the street. That is why "the Wi-Fi is bad" has completely different reasons from "the cable is bad", and why the security of
a wireless network has to be chosen consciously. In a block of flats in Dhaka, your router may hear thirty other networks. After this lesson you can say
which channel is the right one, where the access point belongs and which security mode to click.

## The simple explanation

**Wi-Fi** is the family of standards IEEE 802.11. An **access point** (AP) connects wireless devices with the LAN. The name you see is the **SSID**. Several access points can
use the same SSID, and your phone then changes from one to the other as you walk (**roaming**). Each radio has its own **BSSID**, which looks like a MAC address.

**Bands**

| Band | Strength | Weakness |
|---|---|---|
| 2.4 GHz | reaches far, gets through walls better | only three channels without overlap, also used by Bluetooth and microwave ovens |
| 5 GHz | many channels, faster | shorter range, some channels must give way to radar |
| 6 GHz | much free space, wide channels | shortest range, new devices only, not allowed in every country |

Which channels and powers are allowed is decided by each country. So set the correct country in the access point and do not work around it.

**Generations**

| Name | Standard | Bands |
|---|---|---|
| Wi-Fi 4 | 802.11n | 2.4 and 5 GHz |
| Wi-Fi 5 | 802.11ac | 5 GHz |
| Wi-Fi 6 / 6E | 802.11ax | 2.4 and 5 GHz / also 6 GHz |
| Wi-Fi 7 | 802.11be | 2.4, 5 and 6 GHz |

**Shared air.** On one channel only one device can send at a time. Wi-Fi therefore listens first and waits a random moment before it sends (CSMA/CA). More devices means
more waiting. Two laptops that both reach the AP but cannot hear each other may still send at the same time (the *hidden node* problem).

**Signal strength** is given in **dBm**, a logarithmic scale where 0 dBm is 1 milliwatt. Receivers see negative numbers. As a rule of thumb: about -50 is very good, -67 is still good enough for calls, below -80 it gets
unreliable. Minus 10 dB is a tenth of the power, minus 3 dB is about half.

**Security modes**

| Mode | Use it? |
|---|---|
| Open | only for guests, isolated from your network. Without encryption, unless "Enhanced Open" is used |
| WEP, WPA | never, both are broken or outdated |
| WPA2-Personal (AES) | acceptable, with a long random passphrase |
| WPA3-Personal | the best choice for homes and small offices. It protects better against password guessing |
| WPA2/WPA3-Enterprise | for organisations: every person has their own login, which can be blocked individually |

**Mobile networks** also use radio, but are built differently: the country is divided into **cells**, each with a base station. An operator owns licensed frequencies and plans every cell. The **SIM** proves who
you are, and the network hands you over from cell to cell. The generations 2G to 5G brought first text and calls, then data, and finally higher speeds with less delay.

## Real-world analogy

A channel is a room in which people talk. In one room, only one person can speak at a time, and everybody else has to wait. 2.4 GHz is a house with thin walls between 13 small rooms: a
conversation in room 3 can be heard in rooms 1 to 7. Only rooms 1, 6 and 11 are far enough apart. 5 GHz is a large new building with many well-insulated rooms, but the voices do not carry as far. The
passphrase is the language in which your family talks: neighbours can hear that you are speaking, but they do not understand a word.

## Visual explanation

Why 1, 6 and 11 (2.4 GHz, every signal is about 20 MHz wide):

```text
 MHz      2412      2422      2432      2442      2452      2462
 channel  1    2    3    4    5    6    7    8    9    10   11
[=========1=========]    [=========6=========]    [=========11========]
          [=========3=========]
                    ^ overlaps with 1 and with 6, disturbs both

 distance 1 to 6:  5 channels x 5 MHz = 25 MHz, wide enough
 distance 1 to 3:  2 channels x 5 MHz = 10 MHz, too close
```

Three access points on one floor, and three groups of users:

```text
    AP1 ch 1           AP2 ch 6           AP3 ch 11         <- same SSIDs on all three
   (( . ))            (( . ))            (( . ))
       \                 |                  /
        +------------ switch (trunk) ------+
             SSID "Office"   -> VLAN 10    WPA3
             SSID "Devices"  -> VLAN 30    printers, cameras
             SSID "Guests"   -> VLAN 20    internet only
```

## Code example

By hand first. Which of the channels 1, 6 and 11 is best if the neighbours use 1, 1, 3, 6 and 11?

```text
 disturbed when the distance is less than 5 channels (25 MHz)

 channel 1:   1 yes  1 yes  3 yes (2)  6 no (5)   11 no (10)   -> 3 neighbours
 channel 6:   1 no   1 no   3 yes (3)  6 yes      11 no (5)    -> 2 neighbours
 channel 11:  1 no   1 no   3 no (8)   6 no (5)   11 yes       -> 1 neighbour    <- best
```

The program does the same and also shows how strong the loudest neighbour is:

```python
NEEDED_MHZ = 25

def centre(channel):
    return 2407 + 5 * channel

def disturbs(a, b):
    return abs(centre(a) - centre(b)) < NEEDED_MHZ

neighbours = [("Karim-Home", 1, -62), ("TeaStall", 1, -80), ("Flat-3B", 3, -55),
              ("Pharmacy", 6, -78), ("Coaching", 11, -84)]

for mine in (1, 6, 11, 4):
    hits = [(rssi, name) for name, channel, rssi in neighbours if disturbs(mine, channel)]
    loudest = max(hits, default=(None, "nobody"))
    print(f"channel {mine:2} ({centre(mine)} MHz): {len(hits)} neighbours, loudest {loudest[1]} {loudest[0]} dBm")
```

Output:

```text
channel  1 (2412 MHz): 3 neighbours, loudest Flat-3B -55 dBm
channel  6 (2437 MHz): 2 neighbours, loudest Flat-3B -55 dBm
channel 11 (2462 MHz): 1 neighbours, loudest Coaching -84 dBm
channel  4 (2427 MHz): 4 neighbours, loudest Flat-3B -55 dBm
```

## Step-by-step walkthrough

1. `centre` calculates the middle frequency of a channel. Channel 1 is 2412 MHz, and each following channel is 5 MHz higher.
2. `disturbs` compares two centres. `abs` makes the order unimportant.
3. The list comprehension keeps all neighbours that overlap with our channel. The signal strength comes first in the pair, so `max` finds the loudest.
4. `max` on negative numbers: -55 is greater than -84, so -55 is the strong neighbour.
5. Channel 11 wins twice: only one neighbour, and a weak one. Such a distant network hardly costs any time.
6. Channel 4 looks clever because "nobody uses it". In fact it is the worst: it overlaps with 1, 3 and 6.

You get the real list from your own device. These commands only show what every device sees anyway:

```bash norun
nmcli device wifi list                  # Linux with NetworkManager
netsh wlan show networks mode=bssid     # Windows
```

## Another worked example

Where should the access point go? Radio loses strength with the distance, and at higher frequencies the loss is greater. The formula for free space is, with the distance in
metres and the frequency in MHz: loss in dB = 20 log10(distance) + 20 log10(frequency) - 27.55. For walls we add an assumed value.

```python
import math

def received(power_dbm, metres, mhz, walls, db_per_wall):
    loss = 20 * math.log10(metres) + 20 * math.log10(mhz) - 27.55
    return power_dbm - loss - walls * db_per_wall

# assumed loss per brick wall: 6 dB at 2.4 GHz, 12 dB at 5 GHz
for place, metres, walls in [("same room", 5, 0), ("next room", 10, 1), ("two rooms on", 15, 3)]:
    low = received(20, metres, 2437, walls, 6)
    high = received(20, metres, 5180, walls, 12)
    print(f"{place:13} 2.4 GHz {low:6.1f} dBm   5 GHz {high:6.1f} dBm")
```

What is new here:

* By hand for 10 m at 2437 MHz: 20 x 1 + 20 x 3.387 - 27.55 = 60.2 dB. An access point with 20 dBm (100 mW) arrives with 20 - 60.2 = -40.2 dBm, and one wall
  makes it -46.2 dBm.
* The output is `same room     2.4 GHz  -34.2 dBm   5 GHz  -40.7 dBm`, then `next room     2.4 GHz  -46.2 dBm   5 GHz  -58.7 dBm` and
  `two rooms on  2.4 GHz  -61.7 dBm   5 GHz  -86.3 dBm`.
* Three walls cost 5 GHz so much that hardly anything is left, while 2.4 GHz still works. Moving the access point to avoid one wall helps more than a stronger transmitter.
* This is an estimate. Furniture, people and steel change the result, so measure with a phone before you drill holes.

## Common mistakes

* **Choosing the channel with no neighbours on the exact number.** Look at the overlap, not only at the number.
* **Turning the power to maximum.** The AP becomes louder, but the phone does not. The phone hears the AP, the AP does not hear the phone. And you disturb more neighbours.
* **Hiding the router** in a metal cabinet, behind the television or on the floor. High up and in the middle of the area is better.
* **Taking a hidden SSID or a MAC filter for security.** Both send their information openly. Use a proper encryption mode.
* **Leaving the factory settings.** Change the administrator password, install updates, turn off WPS if you do not need it, and do not allow administration from the internet.
* **One password for everyone.** Guests get their own SSID in their own VLAN. When an employee leaves an office with WPA-Personal, the passphrase must be changed. With Enterprise, one account is blocked.
* **Using 40 MHz channels at 2.4 GHz in a crowded house.** They take up most of the band. Use 20 MHz there.

## Try it yourself

1. Which channel should you choose out of 1, 6 and 11 if the neighbours use 2, 6, 7 and 11 (all equally strong)?
   *Expected:* channel 1. It has 1 neighbour (channel 2), channel 6 has 3 (2, 6, 7), channel 11 has 2 (7, 11).
2. A signal weakens from -44 dBm to -74 dBm. To what fraction of the power?
   *Expected:* 30 dB less is three times a tenth: 1/1000.
3. In the second program, calculate `received(20, 20, 2437, 0, 6)` and compare it with 10 m without a wall.
   *Expected:* -46.2 dBm instead of -40.2 dBm. Double the distance costs about 6 dB.

Always say what a dB value refers to: strength is dBm, a difference is dB.

## Mini assignment

Walk through your home, your department or your office (your own network, with permission) with a phone app that shows signal strength. Note the dBm value in six places and draw them into a simple floor plan. Then write a page:
where the access point stands now and where it should stand, which channel you choose and why, which security mode is set, and which three settings of the router you would check
this week. Do not write any password into the document.

## Summary

* 2.4 GHz reaches further, 5 and 6 GHz offer more room. At 2.4 GHz use only channels 1, 6 and 11.
* One channel is shared airtime: signal bars say nothing about how busy it is.
* dBm is logarithmic. Closer to zero is stronger, and 10 dB less is a tenth.
* Use WPA3, or WPA2 with AES and a long passphrase. Enterprise mode gives each person their own login.
* Hidden names and MAC filters are not protection. Guests belong in a separate network.
* Mobile networks use cells, licensed frequencies, SIM cards and handover.
* Next come the addresses that work across all these links: IPv4 and subnetting.
