---
id: networking-cheatsheet
title: Networking Cheat Sheet
category: cheatsheet
tracks: [networking, cybersecurity]
languages: [bash, python, text]
summary: Layers, subnet table, address ranges, ports, header sizes, DNS records, Wi-Fi and the troubleshooting commands for Windows and Linux.
---

# Networking Cheat Sheet

For quick reference while you plan, configure or look for a fault. All addresses are private ranges or ranges reserved for documentation.
Test and capture only on networks for which you have permission.

## 1. Layers

| OSI | TCP/IP | Data unit | Examples | Read by |
|---|---|---|---|---|
| 7 Application, 6 Presentation, 5 Session | Application | message | HTTP, DNS, SMTP | end computers |
| 4 Transport | Transport | segment (TCP), datagram (UDP) | TCP, UDP | end computers, firewalls |
| 3 Network | Internet | packet | IPv4, IPv6, ICMP | routers |
| 2 Data link | Link | frame | Ethernet, Wi-Fi | switches, access points |
| 1 Physical | Link | bits | cable, fibre, radio | network cards |

TLS sits between transport and application, ARP between link and internet. On the way, MAC addresses change on every link. IP addresses
stay the same (except with NAT), and the TTL falls by one per router.

## 2. IPv4 subnets

| Prefix | Mask | Addresses | For hosts | Block size |
|---|---|---|---|---|
| /8 | 255.0.0.0 | 16,777,216 | 16,777,214 | 1 in octet 1 |
| /12 | 255.240.0.0 | 1,048,576 | 1,048,574 | 16 in octet 2 |
| /16 | 255.255.0.0 | 65,536 | 65,534 | 1 in octet 2 |
| /20 | 255.255.240.0 | 4,096 | 4,094 | 16 in octet 3 |
| /21 | 255.255.248.0 | 2,048 | 2,046 | 8 in octet 3 |
| /22 | 255.255.252.0 | 1,024 | 1,022 | 4 in octet 3 |
| /23 | 255.255.254.0 | 512 | 510 | 2 in octet 3 |
| /24 | 255.255.255.0 | 256 | 254 | 1 in octet 3 |
| /25 | 255.255.255.128 | 128 | 126 | 128 in octet 4 |
| /26 | 255.255.255.192 | 64 | 62 | 64 in octet 4 |
| /27 | 255.255.255.224 | 32 | 30 | 32 in octet 4 |
| /28 | 255.255.255.240 | 16 | 14 | 16 in octet 4 |
| /29 | 255.255.255.248 | 8 | 6 | 8 in octet 4 |
| /30 | 255.255.255.252 | 4 | 2 | 4 in octet 4 |
| /31 | 255.255.255.254 | 2 | 2 (router link, RFC 3021) | 2 in octet 4 |
| /32 | 255.255.255.255 | 1 | a single address | 1 in octet 4 |

```text
block size     256 - (last mask octet that is not 0)
network        the largest multiple of the block size that is not above the address
broadcast      network + size - 1
size needed    devices + router + network + broadcast, up to the next power of two
VLSM           largest subnet first, then no gaps appear
```

Example: `192.168.10.77/26` has block size 64, so the network is .64, the hosts are .65 to .126 and the broadcast is .127. Check it:

```python
import ipaddress

net = ipaddress.ip_interface("192.168.10.77/26").network
print(net, net.netmask, net.broadcast_address, net.num_addresses - 2)
```

It prints `192.168.10.64/26 255.255.255.192 192.168.10.127 62`.

## 3. Address ranges

| Range | Meaning |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | private (RFC 1918) |
| `100.64.0.0/10` | carrier-grade NAT, shared between provider and customer |
| `127.0.0.0/8`, `::1` | loopback, this computer |
| `169.254.0.0/16` | link-local; usually "no DHCP server answered" |
| `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, `2001:db8::/32` | documentation, use them in examples |
| `2000::/3` | global IPv6 |
| `fc00::/7`, in practice `fd...` | unique local IPv6, for inside |
| `fe80::/10` | link-local IPv6, every interface has one |
| `ff00::/8` | IPv6 multicast; IPv6 has no broadcast |

**IPv6 short form:** remove leading zeros, replace the longest run of zero groups by `::` once, lowercase letters. A LAN is a /64.

## 4. Common ports

| Port | Protocol | Service |
|---|---|---|
| 22 | TCP | SSH, SFTP |
| 25 | TCP | SMTP between mail servers |
| 53 | UDP and TCP | DNS |
| 67 / 68 | UDP | DHCP server / client |
| 80 | TCP | HTTP |
| 123 | UDP | NTP, time |
| 443 | TCP and UDP | HTTPS; UDP for HTTP/3 (QUIC) |
| 445 | TCP | SMB, Windows file sharing |
| 465 / 587 | TCP | mail submission: TLS from the start / STARTTLS |
| 853 | TCP | DNS over TLS |
| 993 | TCP | IMAP with TLS |
| 3306 | TCP | MySQL |
| 3389 | TCP and UDP | Remote Desktop |
| 5432 | TCP | PostgreSQL |

0-1023 are system ports, 1024-49151 user ports, 49152-65535 dynamic ports. A port number is only a convention: a program can listen
somewhere else. Never open 445, 3306, 3389 or 5432 to the whole internet.

## 5. Headers and sizes

| Header | Bytes | Main fields |
|---|---|---|
| Ethernet | 14 + 4 (FCS) | destination MAC, source MAC, type; + 4 bytes with a VLAN tag |
| IPv4 | 20 without options | source, destination, TTL, protocol, length |
| IPv6 | 40 | source, destination, hop limit, next header |
| UDP | 8 | ports, length, checksum |
| TCP | 20 without options | ports, sequence and ACK number, flags, window |

```text
MTU 1500 - IPv4 20 - TCP 20 = 1460 bytes of data per segment        IPv6: 1500 - 40 - 20 = 1440
MTU 1500 - IPv4 20 - ICMP 8 = 1472 bytes, the largest ping without fragmentation

EtherType   0800 IPv4     0806 ARP     86DD IPv6     8100 VLAN tag
```

| TCP flags | Meaning |
|---|---|
| SYN, SYN-ACK, ACK | the handshake; a SYN counts as one byte |
| FIN | "I have nothing more to send" |
| RST | ends the connection at once; as an answer to a SYN: nobody listens |

```text
transmission time   size in bits / bandwidth              propagation time   distance / signal speed
TCP limit           window in bits / round trip time      65,535 bytes at 80 ms: about 6.55 Mbit/s
```

## 6. DHCP, NAT, DNS

* **DHCP:** Discover, Offer, Request, Acknowledge. Renew at 50% of the lease, from 87.5% on ask any server.
* **NAT** maps private address + port to public address + port. From outside you need port forwarding. NAT is not a firewall.
* **DNS change:** the old answer lives at most until time of the change + old TTL. Lower the TTL early.

| Record | Contains |
|---|---|
| A / AAAA | IPv4 / IPv6 address |
| CNAME | alias; no other data at the same name |
| MX | mail server with priority; must not point to a CNAME |
| NS / SOA | responsible servers / basic data of the zone |
| TXT | free text, for example SPF |
| PTR | name for an address (reverse) |

## 7. Switching, routing, Wi-Fi

* **Switch:** learn from the source, look up the destination. Known: forward. Unknown or broadcast: flood.
* **VLAN:** access port = one VLAN, trunk = several with 802.1Q tags. Between VLANs you need a router or a layer 3 switch.
* **Routing:** the longest matching prefix wins, whatever the order. `0.0.0.0/0` is the last choice. The way back needs a route too.
* **2.4 GHz:** channels 1, 6 and 11, 20 MHz wide. **5 and 6 GHz:** more room, shorter range.
* **Signal:** -50 dBm very good, -67 good enough for calls, below -80 unreliable. 10 dB less = a tenth of the power.
* **Security:** WPA3, or WPA2 with AES and a long passphrase. Never WEP or WPA. Guests get their own VLAN.

## 8. Five tests, five places

| # | Question | If it fails, look at |
|---|---|---|
| 1 | Do I have a link and a correct address? | cable, Wi-Fi, DHCP |
| 2 | Does the gateway answer? | VLAN, mask, switch, router |
| 3 | Do I reach an address outside? | routing, NAT, provider |
| 4 | Is the name resolved? | DNS |
| 5 | Does the service answer on its port? | firewall, service, TLS |

The first failed test shows the place. **Refused** = the machine answered, nobody listens. **Timeout** = silence: a firewall, a wrong
address or a missing way back. A failed ping alone proves nothing, because ICMP is often blocked.

## 9. Commands for Windows and Linux

| Task | Windows | Linux |
|---|---|---|
| Address, gateway, DNS | `ipconfig /all` | `ip addr`, `ip route`, `resolvectl status` |
| New DHCP lease | `ipconfig /release`, then `ipconfig /renew` | depends on the system, for example `nmcli` |
| Neighbours (ARP cache) | `arp -a` | `ip neigh` |
| Reachable? | `ping -n 4 203.0.113.10` | `ping -c 4 203.0.113.10` |
| Way through the routers | `tracert -d 203.0.113.10` | `traceroute -n 203.0.113.10` |
| Routing table | `route print` | `ip route`, `ip route get 203.0.113.10` |
| Ask DNS | `nslookup www.example.com` | `dig www.example.com` |
| Ask a certain DNS server | `nslookup www.example.com 192.0.2.53` | `dig @192.0.2.53 www.example.com` |
| Clear the DNS cache | `ipconfig /flushdns` | `resolvectl flush-caches` |
| Is a port open? | `Test-NetConnection 192.0.2.10 -Port 443` (PowerShell) | `nc -vz 192.0.2.10 443` |
| Who listens on this machine? | `netstat -ano` | `ss -tulpn` |
| Look at HTTP and TLS | `curl.exe -v https://www.example.com/` | `curl -v https://www.example.com/` |
| Test the MTU | `ping -f -l 1472 192.0.2.10` | `ping -M do -s 1472 192.0.2.10` |

`192.0.2.x`, `198.51.100.x` and `203.0.113.x` never answer: put in an address of your own network. `resolvectl` exists only on systems
with systemd-resolved, and `dig`, `nc` and `traceroute` may have to be installed.

Record a few packets on your own machine, with a narrow filter:

```bash norun
sudo tcpdump -ni any -c 20 'host 192.0.2.10 and tcp port 443'
```

Delete the recording when you are finished. It can contain passwords and private messages.
