# Network Protocols Cheat Sheet

_Auto-generated from the NetProtocols Explorer lessons. One master memory hook + the key commands per lesson._

## 01 · The Layer Model

> ★ "Please Do Not Throw Sausage Pizza Away": Physical, Data link, Network, Transport, Session, Presentation, Application.

| Command | What it does |
|---|---|
| `OSI: Physical · Data link · Network · Transport · Session · Presentation · Application` | the 7 layers |
| `TCP/IP: Link · Internet · Transport · Application` | the 4 layers |
| `ip addr` | L2 MAC + L3 IP |
| `ping → dig → nc -vz → curl -v` | bottom-up checks |
| `SG = L3/L4, WAF = L7` | controls by layer |

**Memory hooks:**

- **Why layers**: Bits → frames → packets → segments → messages.
- **Encapsulation**: Eth | IP | TCP | TLS | HTTP.
- **Where each protocol lives**: SG = L3/L4 · ALB/WAF = L7 · NLB = L4.
- **Troubleshoot bottom-up**: ip → ping → dig → nc → curl -v.
- **Your lab network**: Edit config → run commands → read the capture.

## 02 · Ethernet & ARP

> ★ "IP says where; MAC says which box on this wire."

| Command | What it does |
|---|---|
| `ip link / ip neigh / arp -a` | see MACs and the ARP cache |
| `Who has X? Tell Y → X is at MAC` | ARP exchange |
| `ip neigh replace … nud permanent` | static entry |
| `Dynamic ARP Inspection` | switch defence |
| `ff:ff:ff:ff:ff:ff` | broadcast MAC |

**Memory hooks:**

- **Ethernet frames and MACs**: MACs change every hop; IPs stay end to end.
- **Switches learn**: Broadcasts stay inside the VLAN.
- **ARP**: ARP: IP → MAC, broadcast ask, unicast answer.
- **ARP spoofing**: Same MAC on two IPs = suspicious.
- **Defences**: Static ARP · DAI · encrypt everything.

## 03 · IP, Subnets & ICMP

> ★ "Local? Deliver. Not local? Send to the gateway."

| Command | What it does |
|---|---|
| `ip addr / ip route` | address + routes |
| `/24 = 256 · /16 = 65,536 · /28 = 16` | CIDR sizes |
| `10/8 · 172.16/12 · 192.168/16` | private ranges |
| `ping -c 3 host` | ICMP echo |
| `traceroute / mtr host` | the path |
| `ping fails? nc -vz host port` | test the service |

**Memory hooks:**

- **Addresses and CIDR**: Smaller prefix number = bigger network.
- **The routing decision**: Longest prefix wins; default = 0.0.0.0/0.
- **TTL and traceroute**: TTL hits 0 → Time Exceeded → that's a hop.
- **ICMP and ping**: Ping fails? Try the port (nc -vz).
- **IPv6 in one minute**: /64 subnets · NDP · SLAAC.

## 04 · DHCP

> ★ "DORA: Discover, Offer, Request, Acknowledge."

| Command | What it does |
|---|---|
| `dhclient -v / ipconfig /renew` | get a lease |
| `Discover → Offer → Request → ACK` | DORA |
| `UDP 67/68` | DHCP ports |
| `option 3 gateway · 6 DNS · 51 lease` | key options |
| `169.254.x.x` | no DHCP answer |
| `ip dhcp snooping trust` | block rogue servers |

**Memory hooks:**

- **DORA**: UDP 67 (server) / 68 (client).
- **What a lease contains**: Option 3 = gateway · option 6 = DNS.
- **When it fails**: 169.254.x.x = no DHCP answer.
- **Rogue DHCP**: Unexpected gateway in ip route = investigate.
- **DHCP snooping**: Snooping: trusted uplink, untrusted access ports.

## 05 · TCP

> ★ "SYN, SYN-ACK, ACK. RST = closed. Silence = firewall."

| Command | What it does |
|---|---|
| `SYN → SYN-ACK → ACK` | handshake |
| `nc -vz host port` | test a TCP port |
| `refused = RST · timed out = dropped` | read failures |
| `ss -tlnp` | who listens where |
| `bind 127.0.0.1 for local-only` | private services |
| `SG stateful · NACL stateless` | AWS filters |

**Memory hooks:**

- **The three-way handshake**: 1 RTT before the first byte.
- **Ports and sockets**: 0.0.0.0 = all interfaces · 127.0.0.1 = this machine only.
- **Open, closed, filtered**: Refused → app. Timeout → firewall/route.
- **Reliability and flow control**: FIN = goodbye · RST = slam the door.
- **Stateful firewalls**: SG stateful · NACL stateless.

## 06 · UDP & NTP

> ★ "UDP: fire and forget. NTP: keep everyone on the same second."

| Command | What it does |
|---|---|
| `UDP: no handshake, 8-byte header` | basics |
| `nc -vzu host port` | weak UDP test |
| `chronyc sources / tracking` | NTP status |
| `ntpdate -q pool.ntp.org` | one-off check |
| `169.254.169.123 / time.aws.com` | AWS time |
| `egress: allow udp 123` | let NTP out |

**Memory hooks:**

- **UDP in one packet**: No handshake = fast, and spoofable.
- **Testing UDP is tricky**: Test UDP with the real protocol.
- **How NTP works**: 4 timestamps → offset + delay.
- **When clocks are wrong**: "Not yet valid" → check the clock.
- **Time on AWS**: 169.254.169.123 inside EC2 · time.aws.com outside.

## 07 · DNS

> ★ "Root → TLD → authoritative → cached for TTL."

| Command | What it does |
|---|---|
| `dig name [TYPE] [+short] [@server]` | query |
| `dig +trace name` | walk the delegation |
| `A · AAAA · CNAME · MX · NS · TXT · CAA` | record types |
| `no CNAME at apex (use alias)` | rule |
| `MX 10 mail (hostname!)` | mail routing |
| `lower TTL before migrating` | change safely |

**Memory hooks:**

- **The lookup chain**: dig +trace shows the walk.
- **Record types**: MX → hostname. CNAME → alone.
- **The apex problem**: Apex: A or ALIAS. www: CNAME is fine.
- **TTL and caching**: Lower TTL before you move.
- **DNS security**: DNSSEC signs · DoH/DoT encrypts.

## 08 · NAT & Port Forwarding

> ★ "Out: rewrite source. In: only what you forward."

| Command | What it does |
|---|---|
| `curl ifconfig.me` | your public IP |
| `tcp 8443 -> 192.168.1.20:8080` | port forward |
| `never forward 445 / 3389 / DBs` | rule |
| `upnp: false` | no auto-open ports |
| `private subnet → NAT GW → IGW` | AWS |
| `100.64.0.0/10` | CGNAT |

**Memory hooks:**

- **Source NAT**: ifconfig.me shows the NAT IP.
- **Why NAT feels like a firewall**: NAT hides; it doesn't protect. Turn off UPnP.
- **Port forwarding**: Forward one service, not a whole machine.
- **NAT in AWS**: Private subnet → NAT GW → IGW.
- **CGNAT and its quirks**: 100.64.0.0/10 on the WAN = CGNAT.

## 09 · TLS & HTTPS

> ★ "Hello, here's who I am (signed), now we share a secret."

| Command | What it does |
|---|---|
| `openssl s_client -connect host:443 [-servername h] [-tls1_2]` | inspect TLS |
| `openssl x509 -noout -dates -ext subjectAltName` | cert details |
| `curl -v https://…` | handshake + cert |
| `TLSv1.2 + TLSv1.3 only` | versions |
| `301 → https + HSTS` | HTTPS everywhere |
| `ACM / certbot renew` | never expire |

**Memory hooks:**

- **The TLS 1.3 handshake**: TLS 1.3 = 1 RTT (0-RTT on resumption).
- **Certificates and chains**: Name must be in the SAN; dates must be valid.
- **When validation fails**: -k is for debugging, never for production.
- **Versions and ciphers**: TLS 1.2 + 1.3 only.
- **HTTPS everywhere**: 301 to https + HSTS.

## 10 · SSH

> ★ "Private key stays home; public key goes to the server."

| Command | What it does |
|---|---|
| `ssh-keygen -t ed25519` | create a key |
| `ssh-copy-id raul@host` | install the public key |
| `ssh -J bastion user@10.0.1.20` | ProxyJump |
| `PasswordAuthentication no · PermitRootLogin no` | harden sshd |
| `SG: 22 from office /32 only` | exposure |
| `aws ssm start-session` | no port 22 at all |

**Memory hooks:**

- **The SSH connection**: Host key proves the server; user key proves you.
- **Key pairs**: .pub goes to the server; the other file never leaves.
- **Hardening sshd**: PasswordAuthentication no · PermitRootLogin no.
- **Bastions and ProxyJump**: ssh -J bastion target.
- **Beyond port 22**: -L local forward · -D SOCKS · SSM = no port 22.

## 11 · VPNs: WireGuard & IPsec

> ★ "Swap public keys, aim at the endpoint, route AllowedIPs."

| Command | What it does |
|---|---|
| `wg genkey \| wg pubkey` | key pair |
| `wg-quick up wg0 / wg show` | bring up / inspect |
| `AllowedIPs 10.0.0.0/16 vs 0.0.0.0/0` | split vs full |
| `no handshake → endpoint/port/SG/keys` | debug order |
| `IKE udp/500+4500 · ESP` | IPsec |
| `AWS Site-to-Site = 2 IPsec tunnels` | AWS |

**Memory hooks:**

- **What a tunnel does**: Inner IP packet, outer UDP packet.
- **WireGuard keys and peers**: Wrong key = silence, no error.
- **AllowedIPs: split vs full tunnel**: Split = only private ranges · full = 0.0.0.0/0.
- **Debugging a tunnel**: No handshake → endpoint/port/SG/keys.
- **IPsec and AWS VPNs**: IKE 500/4500 + ESP · AWS gives 2 tunnels.

## 12 · Proxies: Forward, Reverse & SOCKS5

> ★ "Forward: protects clients. Reverse: protects servers."

| Command | What it does |
|---|---|
| `HTTPS_PROXY=http://proxy:3128` | forward proxy |
| `proxy_pass http://127.0.0.1:8080` | reverse proxy |
| `X-Forwarded-For / -Proto` | real client |
| `app bind 127.0.0.1, SG 80/443 only` | no bypass |
| `ssh -D 1080 -N user@bastion` | SOCKS5 |
| `curl --socks5-hostname localhost:1080` | use it |

**Memory hooks:**

- **Forward proxies**: HTTPS through a proxy = CONNECT tunnel.
- **Reverse proxies**: App binds 127.0.0.1; only the proxy is public.
- **The real client IP**: Pass XFF; trust it only from your proxy.
- **Bypassing the proxy**: If :8080 answers from the internet, you're bypassed.
- **SOCKS5 and ssh -D**: ssh -D 1080 + --socks5-hostname.

## 13 · HTTP/2, HTTP/3 & WebSocket

> ★ "h2 over TCP, h3 over UDP, ws via Upgrade."

| Command | What it does |
|---|---|
| `curl --http2 / --http3-only` | force a version |
| `ALPN h2,http/1.1` | negotiate h2 |
| `Alt-Svc: h3=":443"` | advertise h3 |
| `open udp/443` | QUIC |
| `Upgrade: websocket → 101` | WebSocket |
| `proxy_set_header Upgrade / Connection` | nginx |

**Memory hooks:**

- **HTTP/1.1 limits**: 1.1 = one at a time per connection.
- **HTTP/2 and ALPN**: ALPN picks h2 during the TLS handshake.
- **HTTP/3 and QUIC**: Alt-Svc advertises h3; open UDP 443.
- **WebSocket**: Upgrade + Connection headers → 101.
- **Proxies and WebSockets**: nginx: Upgrade + Connection "upgrade".

## 14 · Email: SMTP, IMAP & POP3

> ★ "587 to send, 25 between servers, 993 to read."

| Command | What it does |
|---|---|
| `587 submit · 25 relay · 993 IMAPS · 995 POP3S` | ports |
| `EHLO · MAIL FROM · RCPT TO · DATA · .` | SMTP dialogue |
| `swaks --to … --server host:587 --tls --auth-user …` | test SMTP |
| `openssl s_client -starttls smtp -connect host:587` | inspect STARTTLS |
| `554 Relay access denied` | not an open relay |
| `smtpd_tls_auth_only = yes` | TLS before AUTH |

**Memory hooks:**

- **The journey of a message**: Submit 587 · relay 25 · read 993.
- **An SMTP conversation**: Envelope (MAIL FROM) ≠ header (From:).
- **STARTTLS and submission**: STARTTLS required · AUTH only after TLS.
- **Open relays**: Relay only for authenticated users.
- **Reading mail: IMAP vs POP3**: IMAPS 993 · no plaintext 110/143.

## 15 · SPF, DKIM & DMARC

> ★ "SPF: who may send. DKIM: was it signed. DMARC: what to do if not."

| Command | What it does |
|---|---|
| `@ TXT v=spf1 mx include:amazonses.com -all` | SPF |
| `s1._domainkey TXT v=DKIM1; k=rsa; p=…` | DKIM |
| `_dmarc TXT v=DMARC1; p=reject; rua=mailto:…` | DMARC |
| `dig +short TXT _dmarc.domain` | check |
| `Authentication-Results: spf= dkim= dmarc=` | debug |
| `none → quarantine → reject` | rollout |

**Memory hooks:**

- **The spoofing problem**: Without DMARC, spoofs reach the inbox.
- **SPF**: One SPF record, ending in -all.
- **DKIM**: selector._domainkey holds the public key.
- **DMARC**: none → quarantine → reject.
- **Reading Authentication-Results**: Read spf= dkim= dmarc= first.

## 16 · FTP, SFTP & SMB

> ★ "FTP shouts, SFTP whispers, SMB3 encrypts."

| Command | What it does |
|---|---|
| `sftp user@host / scp / rsync -e ssh` | secure transfer |
| `FTP 21 = plaintext` | avoid |
| `smbclient //host/share -m SMB3` | test SMB |
| `server min protocol = SMB3 · smb encrypt = required` | harden Samba |
| `never expose 445` | rule |
| `AWS Transfer Family` | managed SFTP → S3 |

**Memory hooks:**

- **FTP in plain text**: See PASS in the capture? Stop using FTP.
- **SFTP**: SFTP = SSH + files.
- **SMB versions**: min protocol = SMB3, SMB1 off.
- **SMB3 encryption**: Encrypted SMB3 = Transform header only.
- **Files in the cloud**: Partners → Transfer Family SFTP → S3.

## 17 · MQTT & gRPC

> ★ "MQTT: topics through a broker. gRPC: typed calls over HTTP/2."

| Command | What it does |
|---|---|
| `mosquitto_pub/sub -h … -p 8883 --cafile … -u … -P "$MQTT_PASS" -t …` | MQTT test |
| `+ one level · # all below` | wildcards |
| `8883 TLS · no anonymous · ACL` | secure MQTT |
| `-V mqttv5` | see refusals |
| `grpcurl host:443 list` | discover services |
| `grpcurl -d '{…}' host:443 pkg.Service/Method` | call gRPC |

**Memory hooks:**

- **Publish/subscribe**: + one level · # everything below.
- **Securing MQTT**: 8883 + TLS · no anonymous · per-device ACL.
- **Silent drops in MQTT 3.1.1**: Use -V mqttv5 to see refusals.
- **gRPC and Protocol Buffers**: .proto → stubs → protobuf over HTTP/2.
- **Calling and securing gRPC**: grpcurl host:443 list · TLS always.

## 18 · Capstone: Troubleshoot Like an Engineer

> ★ "dig → nc → openssl → curl. Fix the lowest broken layer first."

| Command | What it does |
|---|---|
| `curl -sI https://host` | reproduce |
| `dig +short host` | L: names |
| `nc -vz host 443` | L: reachability |
| `openssl s_client -connect host:443 -servername host` | L: TLS |
| `curl -v https://host` | L: HTTP |
| `health check + cert alarm + post-mortem` | prevent |

**Memory hooks:**

- **Reproduce and scope**: Reproduce · scope · "what changed?"
- **Layer 1: name resolution**: Right IP? Then move up.
- **Layer 2: reachability**: Timeout → filter. Refused → service.
- **Layer 3: TLS**: Verify return code: 0 (ok) or bust.
- **Layer 4: HTTP, then close out**: Fix · verify · monitor · post-mortem.

