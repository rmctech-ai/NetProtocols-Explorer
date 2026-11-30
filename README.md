# 🛰️ NetProtocols Explorer — How the Network Really Works

Interactive lessons on the network protocols behind cloud and security work (DNS, TLS/HTTPS, SSH, SMTP, VPNs and more), with animated packet flows and hands-on labs. One lesson per protocol: **Ethernet & ARP, IP & ICMP, DHCP, TCP, UDP & NTP, DNS, NAT, TLS & HTTPS, SSH, WireGuard & IPsec, proxies & SOCKS5, HTTP/2, HTTP/3 & WebSocket, SMTP/IMAP/POP3, SPF/DKIM/DMARC, FTP/SFTP/SMB, MQTT & gRPC**, ending with a layer-by-layer incident capstone. Every lesson animates what is happening on the wire, with analogies, memory hooks, trigger words, quizzes and a **Network Lab** that runs real-looking commands against a simulated network and captures every packet like Wireshark.

> Created by **Raul** ([@rmctech-ai](https://github.com/rmctech-ai)) · Freelance AI Automation Specialist on the path to Cloud Security.
> 🏠 Part of **[Raul's Cloud Learning Hub](https://rmctech-ai.github.io/)** · Live course: https://rmctech-ai.github.io/NetProtocols-Explorer/
> The Explorer course format is inspired by [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) by Dilum Sanjaya. All lessons, the network simulator and study tools are my own work.

![NetProtocols Explorer](docs/screenshots/hero.png)

---

## 📘 HOW IT WORKS

**Where it fits:** Cloud Engineer lane, step 6 of the [post-CCP study roadmap](https://rmctech-ai.github.io/roadmap.html).

| | |
|---|---|
| **The lab** | **Network lab**: a simulated home LAN, router, public servers (web, bastion, mail, VPN, MQTT) and a private app. Each run produces a packet capture and security findings. |
| **What you type** | A `lab.yaml`: config sections change the healthy default world; a `run: |` block lists commands such as `dig`, `curl`, `openssl s_client`, `ssh -J`, `traceroute`. Prefix a command with `@web`, `@bastion`, `@vpn`… to run it on that host. |
| **Course tip** | Read the packet-flow table top to bottom and name the protocol on each line, then read the findings. |
| **Then do it for real** | Run the same `dig`, `curl -v` and `openssl s_client` against your own portfolio domain. |

Everything runs in your browser. Nothing touches a real AWS account, so break things freely.

**The study loop (60–90 min per lesson)**

1. Read the overview and the "why" (5 min). Say where you'd use it at work.
2. Walk the 5 steps with the **Diagram** tab open (20 min). Write down each Memory Hook.
3. Retype the commands or code in the lab. Don't copy-paste (15 min).
4. Take the quiz (5 min). Reread the step behind every wrong answer.
5. Do the ⚑ challenge **without the hint** (15–30 min). Hint only after 15 minutes stuck.
6. Log it (5 min): one line in your learning log with what you built and what surprised you.

Progress and XP live in this browser's local storage, so study on one browser profile. Sunday: reread the Cheat Sheet and redo one old challenge with no hints.

---

## ▶ Run it

No build step. Plain HTML/CSS/JS.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

### Publish on GitHub Pages
GitHub → **Settings → Pages → Deploy from a branch → `main` / root → Save** → `https://rmctech-ai.github.io/NetProtocols-Explorer/`

---

## 🧭 How to use it

| Area | What it does |
|---|---|
| **Protocols** (left) | 18 lessons in four tracks: core, secure transport, application, troubleshooting. |
| **◈ DIAGRAM** tab | Animated scene for every step: client, router, DNS, internet and servers, with the packet moving between them. |
| **$_ COMMANDS** tab | Types out real `dig`, `curl -v`, `openssl s_client`, `ssh`, `wg`, `swaks`, `tcpdump` and AWS CLI commands with realistic output. |
| **▶ NETWORK LAB** tab | Edit `lab.yaml`, run commands, read the terminal, the **packet flow** and the security findings. |
| **Step Details** (right) | Explanation, **Analogy**, **Memory Hook**, **Trigger Words**. |
| **Command Flow** (bottom) | Log of every command so far with type, output and status. |
| **XP, review & flashcards** | Earn XP for steps, quizzes and challenges; spaced-repetition review of quiz questions. Saved in your browser. |
| **Cheat Sheet** | Key commands for every protocol (also [`CHEATSHEET.md`](CHEATSHEET.md)). |

**Keyboard:** `→` / `←` steps · `Space` play · `Ctrl+K` search · `Ctrl+Enter` run the lab · `Esc` close. Dark theme by default, light theme one click away.

### The Network Lab

Nothing leaves your browser. The lab simulates a small but complete network:

- **Home LAN** `192.168.1.0/24`: you (`raul@msi`, 192.168.1.10), the router/NAT (192.168.1.1, public 198.51.100.7), a NAS and a home-lab server, and sometimes an attacker at .66.
- **The internet**: public DNS, NTP servers, `ifconfig.me`, a receiving mail server and a scanner (`@internet`).
- **shelter.example in an AWS VPC**: web (203.0.113.10, nginx + reverse proxy + HTTP/2/3 + WebSocket + gRPC), bastion, mail (Postfix/Dovecot), WireGuard VPN, MQTT broker, and a private app at 10.0.1.20.

`lab.yaml` has config sections (client, lan, dhcp, router, egress, dns zone, firewall/security groups, tls, http, proxy, ssh, wireguard, ntp, mail, files, mqtt, grpc) that override a healthy default network, plus a `run: |` block. Commands include `ip`, `arp`, `ping`, `traceroute`, `dhclient`, `dig`, `nslookup`, `nc`, `ss`, `curl` (HTTP/1.1, h2, h3, SOCKS), `websocat`, `openssl s_client`, `ssh` (keys, `-J`, `-D`), `sftp`, `ftp`, `smbclient`, `wg-quick`/`wg`, `chronyc`, `ntpdate`, `swaks`, `mosquitto_pub/sub` and `grpcurl`. Prefix a command with `@internet`, `@web`, `@bastion`, `@mail`, `@vpn` or `@nas` to run it there.

The engine models what matters for each protocol: ARP caches and spoofing, routing and gateways, DORA and rogue DHCP, TCP open/closed/filtered, stateful security groups, egress rules, NTP and clock skew breaking TLS, DNS zones with real validation (CNAME at apex, MX to IP), NAT and port forwards, TLS versions/SAN/expiry, SSH host keys and authorized_keys, WireGuard handshakes and AllowedIPs, X-Forwarded-For and proxy bypass, ALPN/QUIC/WebSocket upgrades, SMTP relay rules and STARTTLS, SPF/DKIM/DMARC evaluation, SMB dialects and encryption, MQTT ACLs and gRPC TLS. Every packet appears in the capture, and findings flag insecure configurations and anything the capture shows in plain text.

![Packet flow](docs/screenshots/lab-packets.png)
![Capstone lab](docs/screenshots/lab-capstone.png)

---

## 📚 Curriculum (18 lessons · 90 steps · 72 quiz questions · 18 hands-on challenges)

| # | Protocol(s) | Track | Lab challenge |
|---|---|---|---|
| 01 | The Layer Model (OSI, TCP/IP) | CORE | Map protocols to layers and put ICMP, DNS and TLS on the wire |
| 02 | Ethernet & ARP | CORE | Detect ARP spoofing and pin the real gateway MAC |
| 03 | IP, Subnets & ICMP | CORE | Fix a bad gateway; ping vs a filtered host vs its open port |
| 04 | DHCP | CORE | Block a rogue DHCP server and fix an exhausted pool |
| 05 | TCP | CORE | Lock down a security group; open vs refused vs filtered |
| 06 | UDP & NTP | CORE | Fix NTP so a two-years-wrong clock stops breaking TLS |
| 07 | DNS | CORE | Repair a zone that won't load (apex CNAME, MX to IP, stale A) |
| 08 | NAT & Port Forwarding | CORE | Remove SMB/RDP forwards and UPnP, publish one app |
| 09 | TLS & HTTPS | SECURE TRANSPORT | Renew the cert, fix SANs, TLS 1.2/1.3 only, HSTS |
| 10 | SSH | SECURE TRANSPORT | Keys only, no root, office-only port 22, ProxyJump to a private host |
| 11 | VPNs: WireGuard & IPsec | SECURE TRANSPORT | Fix keys, endpoint and AllowedIPs for a split tunnel |
| 12 | Proxies: Forward, Reverse & SOCKS5 | SECURE TRANSPORT | Stop proxy bypass, pass X-Forwarded-For, SOCKS via ssh -D |
| 13 | HTTP/2, HTTP/3 & WebSocket | APPLICATION | Enable h2, h3 (UDP 443) and WebSocket upgrades |
| 14 | Email: SMTP, IMAP & POP3 | APPLICATION | Close an open relay, require STARTTLS + auth, IMAPS only |
| 15 | SPF, DKIM & DMARC | APPLICATION | Make a spoofed CEO email bounce while real mail passes |
| 16 | FTP, SFTP & SMB | APPLICATION | Kill FTP and SMB1, require SMB3 encryption |
| 17 | MQTT & gRPC | APPLICATION | TLS-only broker, no anonymous, ACLs; gRPC over TLS |
| 18 | Capstone: Troubleshoot Like an Engineer | TROUBLESHOOTING | A three-cause outage fixed with dig → nc → openssl → curl |

## 🎯 Study plan (about 25 hours/week)

- **Week 1:** Lessons 1–8, the core protocols every other lesson builds on.
- **Week 2:** Lessons 9–18, secure transport, application protocols and the capstone. Then open Wireshark on your own laptop and find each protocol in real traffic.

Pairs well with **VPC Explorer**, **HTTP & API Explorer** and **Cloud Security Explorer** in the hub.

---

## 🗂 Project structure

```
index.html              app shell
css/style.css           theme (dark default + light)
js/course.js            course constants (tracks, levels, command types)
js/lessons/*.js         18 lessons: steps, diagrams, commands, quizzes, challenges
js/net.js               Network Lab engine: simulated hosts, protocols, commands and packet capture
js/yaml.js              small YAML parser for lab.yaml
js/lab.js               Network Lab UI (terminal, packet flow, findings)
js/app.js, diagram.js, explain.js, study.js, icons.js   Explorer framework
tools/check-challenges.js   every hint must pass and every starter must fail
tools/validate.js           lesson data checks
tools/build-cheatsheet.js   regenerates CHEATSHEET.md
```

```bash
node tools/validate.js js/lessons   # 18 lessons 90 steps 72 quiz Qs 18 challenges; errors 0
node tools/check-challenges.js      # 18 challenges, problems 0
```

## ⚠️ Accuracy notes

The lab is a teaching simulator, not a network stack: it uses documentation IP ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) and invented hosts, and models protocol behaviour, command output and packet sequences closely but not byte for byte (timings, sizes and some fields are illustrative). Keys, fingerprints and passwords in the lab are demo values. Practise on real traffic only on networks you own or are authorised to test.

## License

MIT © Raul (rmctech-ai)
