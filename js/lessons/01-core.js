window.LESSONS = window.LESSONS || [];
/* challenge helpers (shared by every lesson file) */
window.N = {
  why: r => r.error ? 'the lab file is rejected: ' + r.error.split('\n').slice(0, 2).join(' ') : null,
  cmd: (r, re, from) => r.results.find(x => re.test(x.cmd) && (from ? x.from === from : true)),
  all: (r, re, from) => r.results.filter(x => re.test(x.cmd) && (from ? x.from === from : true)),
  okCmd: (r, re, from) => r.results.find(x => re.test(x.cmd) && x.ok && (from ? x.from === from : true)),
  sev: (r, lv) => (r.findings || []).filter(f => lv.includes(f.sev)),
  pk: (r, re) => r.packets.some(p => re.test(p.proto + ' ' + p.info))
};
window.HOME_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 330, icon: 'laptop', label: 'Client (msi)', sub: '192.168.1.10' },
  { id: 'router', x: 320, y: 250, icon: 'hardware', label: 'Router', sub: '192.168.1.1 · 198.51.100.7' },
  { id: 'dns', x: 560, y: 90, icon: 'server', label: 'DNS Resolver', sub: '8.8.8.8' },
  { id: 'net', x: 560, y: 380, icon: 'cloud', label: 'Internet', sub: 'ISP · many hops' },
  { id: 'web', x: 790, y: 230, icon: 'server', label: 'Web Server', sub: '203.0.113.10' }
], edges: [{ a: 'client', b: 'router' }, { a: 'router', b: 'dns' }, { a: 'router', b: 'net' }, { a: 'net', b: 'web' }, { a: 'dns', b: 'net' }] };
window.LAYER_SCENE = { type: 'graph', nodes: [
  { id: 'app', x: 120, y: 80, icon: 'screen', label: 'L7 Application', sub: 'HTTP · DNS · SSH' },
  { id: 'tls', x: 120, y: 190, icon: 'lock', label: 'L5–6 Session / TLS', sub: 'encryption' },
  { id: 'tr', x: 120, y: 300, icon: 'pipe', label: 'L4 Transport', sub: 'TCP · UDP · ports' },
  { id: 'nw', x: 120, y: 410, icon: 'globe', label: 'L3 Network', sub: 'IP · ICMP · routing' },
  { id: 'frame', x: 520, y: 250, icon: 'box', label: 'Frame on the wire', sub: 'Eth | IP | TCP | TLS | HTTP' },
  { id: 'l2', x: 800, y: 410, icon: 'hardware', label: 'L2 Data Link', sub: 'Ethernet · Wi-Fi · ARP' },
  { id: 'l1', x: 800, y: 110, icon: 'pipe', label: 'L1 Physical', sub: 'copper · fibre · radio' }
], edges: [{ a: 'app', b: 'tls' }, { a: 'tls', b: 'tr' }, { a: 'tr', b: 'nw' }, { a: 'nw', b: 'frame' }, { a: 'frame', b: 'l2' }, { a: 'l2', b: 'l1' }, { a: 'app', b: 'frame' }] };
window.LAN_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 100, y: 250, icon: 'laptop', label: 'msi', sub: '192.168.1.10 · 3c:22:fb:…' },
  { id: 'switch', x: 360, y: 250, icon: 'hardware', label: 'Switch / Wi-Fi AP', sub: 'learns MAC → port' },
  { id: 'router', x: 620, y: 110, icon: 'hardware', label: 'Router (gateway)', sub: '192.168.1.1 · e4:8d:8c:01:01:01' },
  { id: 'nas', x: 620, y: 400, icon: 'disk', label: 'NAS', sub: '192.168.1.50' },
  { id: 'evil', x: 830, y: 250, icon: 'bug', label: 'Attacker', sub: '192.168.1.66 · 0a:66:…' }
], edges: [{ a: 'client', b: 'switch' }, { a: 'switch', b: 'router' }, { a: 'switch', b: 'nas' }, { a: 'switch', b: 'evil' }] };
window.FW_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 110, icon: 'laptop', label: 'You (office)', sub: 'via 198.51.100.7' },
  { id: 'attacker', x: 90, y: 400, icon: 'bug', label: 'Internet scanner', sub: '203.0.113.99' },
  { id: 'sg', x: 380, y: 250, icon: 'firewall', label: 'Security group', sub: 'stateful allow-list' },
  { id: 'web', x: 640, y: 250, icon: 'server', label: 'web', sub: '203.0.113.10' },
  { id: 'db', x: 840, y: 400, icon: 'disk', label: 'MySQL :3306', sub: 'must stay private' },
  { id: 'nginx', x: 840, y: 110, icon: 'gear', label: 'nginx :80/:443', sub: 'public' }
], edges: [{ a: 'client', b: 'sg' }, { a: 'attacker', b: 'sg' }, { a: 'sg', b: 'web' }, { a: 'web', b: 'db' }, { a: 'web', b: 'nginx' }] };
window.NAT_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 110, icon: 'laptop', label: 'msi', sub: '192.168.1.10' },
  { id: 'homelab', x: 90, y: 400, icon: 'server', label: 'homelab', sub: '192.168.1.20:8080' },
  { id: 'router', x: 380, y: 250, icon: 'hardware', label: 'NAT router', sub: 'public 198.51.100.7' },
  { id: 'net', x: 620, y: 250, icon: 'cloud', label: 'Internet', sub: 'sees only 198.51.100.7' },
  { id: 'visitor', x: 840, y: 250, icon: 'users', label: 'Visitor / scanner', sub: '203.0.113.99' }
], edges: [{ a: 'client', b: 'router' }, { a: 'homelab', b: 'router' }, { a: 'router', b: 'net' }, { a: 'net', b: 'visitor' }] };

/* ============ 01 LAYERS ============ */
LESSONS.push({
  id: 'layers', num: 1, cat: 'core', layer: 1, mins: 13, lab: 'net',
  title: 'The Layer Model', short: 'OSI, TCP/IP and encapsulation',
  overview: `<p>Networking is split into <b>layers</b>, each solving one problem and handing its data to the layer below. The <b>OSI model</b> has seven (Physical, Data Link, Network, Transport, Session, Presentation, Application); the <b>TCP/IP model</b> used on the real internet has four (Link, Internet, Transport, Application). When you load a web page, HTTP is wrapped in TLS, then TCP, then IP, then an Ethernet or Wi-Fi frame: <b>encapsulation</b>. Every protocol in this course sits on one of these layers.</p>`,
  hook: `<b>"Please Do Not Throw Sausage Pizza Away": Physical, Data link, Network, Transport, Session, Presentation, Application.</b>`,
  why: `Troubleshooting is layer by layer: "is it the cable, the IP, the port or the app?". Security controls are also described by layer (security groups at L3/L4, WAF at L7), and interviewers love "which layer is X on?".`,
  scene: LAYER_SCENE,
  steps: [
    { t: 'Why layers', sub: 'Each layer solves one problem',
      body: `<p>The physical layer moves bits; the data link layer moves frames between neighbours (MAC addresses); the network layer moves packets across networks (IP addresses, routing); the transport layer connects programs (ports, TCP reliability or UDP speed); the application layer is the conversation itself (HTTP, DNS, SSH). Because of the layers, HTTP works the same over Wi-Fi, fibre or 5G.</p>`,
      analogy: `Sending a letter: <b>you write it (app), put it in an envelope with a room number (port), add the street address (IP), and the postal van (link) carries it</b>.`,
      hook: `<b>Bits → frames → packets → segments → messages.</b>`,
      words: ['OSI model', 'TCP/IP model', 'layer', 'PDU', 'frame', 'packet', 'segment'],
      flow: { from: 'app', to: 'tr', label: 'DOWN', detail: ['each layer adds a header'], color: 'purple' }, focus: ['app', 'tls', 'tr', 'nw'],
      cmds: [{ c: 'ip addr show wlan0', o: '2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    link/ether 3c:22:fb:10:aa:01 brd ff:ff:ff:ff:ff:ff     ← layer 2 (MAC)\n    inet 192.168.1.10/24 brd 192.168.1.255 scope global   ← layer 3 (IP)', k: 'cli' }] },
    { t: 'Encapsulation', sub: 'Headers inside headers',
      body: `<p>An HTTP request becomes the payload of a TLS record, which becomes the payload of a TCP segment (adds ports and sequence numbers), which becomes the payload of an IP packet (adds source and destination IP and TTL), which becomes the payload of an Ethernet frame (adds MAC addresses and a checksum). The receiver unwraps them in reverse. Wireshark shows each header as one line of a packet.</p>`,
      analogy: `<b>Russian dolls</b>: the smallest doll is your HTTP request.`,
      hook: `<b>Eth | IP | TCP | TLS | HTTP.</b>`,
      words: ['encapsulation', 'header', 'payload', 'decapsulation', 'MTU'],
      flow: { from: 'nw', to: 'frame', label: 'WRAP', detail: ['Eth | IP | TCP | TLS | HTTP'], color: 'blue' }, focus: ['nw', 'frame', 'l2'],
      cmds: [{ c: 'tshark -r capture.pcap -c 1 -V | grep -E "^(Frame|Ethernet|Internet|Transmission|Transport Layer|Hypertext)"', o: 'Frame 18: 583 bytes on wire\nEthernet II, Src: 3c:22:fb:10:aa:01, Dst: e4:8d:8c:01:01:01\nInternet Protocol Version 4, Src: 192.168.1.10, Dst: 203.0.113.10\nTransmission Control Protocol, Src Port: 52344, Dst Port: 443\nTransport Layer Security', k: 'pkt' }] },
    { t: 'Where each protocol lives', sub: 'A cheat map',
      body: `<p><b>L2</b>: Ethernet, Wi-Fi, ARP (glue between L2 and L3). <b>L3</b>: IP, ICMP, IPsec. <b>L4</b>: TCP, UDP, QUIC (over UDP). <b>L5–6</b>: TLS (it encrypts above TCP and below the app; many people just call it "between 4 and 7"). <b>L7</b>: HTTP, DNS, DHCP, SSH, SMTP, IMAP, FTP, SMB, NTP, MQTT, gRPC. Cloud tools follow the same split: a security group filters L3/L4, an ALB routes L7, an NLB routes L4.</p>`,
      analogy: `A <b>building directory</b>: each company sits on its floor.`,
      hook: `<b>SG = L3/L4 · ALB/WAF = L7 · NLB = L4.</b>`,
      words: ['L2', 'L3', 'L4', 'L7', 'NLB', 'ALB', 'security group'],
      flow: { from: 'tr', to: 'app', label: 'PORT', detail: ['443 → https'], color: 'green' }, focus: ['tr', 'app'],
      cmds: [{ c: 'grep -E "^(ssh|domain|https|ntp|submission)\\s" /etc/services', o: 'ssh             22/tcp\ndomain          53/tcp\ndomain          53/udp\nhttps           443/tcp\nntp             123/udp\nsubmission      587/tcp', k: 'cli' }] },
    { t: 'Troubleshoot bottom-up', sub: 'Is it the link, the IP, the port or the app?',
      body: `<p>When "the site is down": L1/L2, is the interface up and does it have a MAC? L3, do I have an IP and can I ping my gateway and 8.8.8.8? DNS, does the name resolve? L4, is the port open (<code>nc -vz host 443</code>)? L5–7, does TLS verify and does HTTP return 200 (<code>curl -v</code>)? Each tool tests one layer.</p>`,
      analogy: `A <b>doctor's checklist</b>: pulse, breathing, then the specialist tests.`,
      hook: `<b>ip → ping → dig → nc → curl -v.</b>`,
      words: ['bottom-up troubleshooting', 'ping', 'dig', 'nc', 'curl -v'],
      flow: { from: 'l1', to: 'app', label: 'TEST', detail: ['one tool per layer'], color: 'amber' }, focus: ['l1', 'l2', 'nw', 'tr', 'app'],
      cmds: [{ c: 'ping -c 1 192.168.1.1 && dig +short shelter.example && nc -vz shelter.example 443', o: '64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=2.1 ms\n203.0.113.10\nConnection to shelter.example (203.0.113.10) 443 port [tcp/https] succeeded!', k: 'cli' }] },
    { t: 'Your lab network', sub: 'What the Network Lab simulates',
      body: `<p>In every lab you are <b>raul@msi</b> at <code>192.168.1.10</code> on a home LAN behind a NAT router (<code>192.168.1.1</code>, public <code>198.51.100.7</code>). On the internet, <code>shelter.example</code> runs in an AWS VPC: web <code>203.0.113.10</code>, bastion <code>.20</code>, mail <code>.25</code>, VPN <code>.30</code>, MQTT <code>.40</code> and a private app at <code>10.0.1.20</code>. You change config sections in <code>lab.yaml</code>, list commands under <code>run: |</code>, and every packet is captured.</p>`,
      analogy: `A <b>flight simulator</b> for networks: break things safely.`,
      hook: `<b>Edit config → run commands → read the capture.</b>`,
      words: ['lab.yaml', 'run', '@internet', 'packet capture', 'Wireshark'],
      flow: { from: 'frame', to: 'l2', label: 'WIRE', detail: ['captured'], color: 'teal' }, focus: ['frame'],
      cmds: [{ c: 'run: |\n  ping -c 2 8.8.8.8\n  curl -sI https://shelter.example\n  @internet nc -vz shelter.example 22', o: '', k: 'conf', f: 'lab.yaml' }] }
  ],
  summary: { title: 'You think in layers', sub: 'OSI · TCP/IP · encapsulation · troubleshooting', text: `<p>Each layer solves one problem and wraps the layer above: frames carry packets, packets carry segments, segments carry application messages. Knowing which layer a protocol lives on tells you which tool tests it and which control protects it.</p>` },
  quiz: [
    { q: 'On which layer do IP addresses live?', a: ['Layer 2', 'Layer 3', 'Layer 4', 'Layer 7'], c: 1, why: 'Network layer: IP, ICMP, routing.', w: ['MAC addresses.', null, 'Ports.', 'Applications.'] },
    { q: 'Which device or service filters by IP and port only?', a: ['AWS WAF', 'A security group', 'An ALB path rule', 'A DNS resolver'], c: 1, why: 'Security groups are stateful L3/L4 filters.', w: ['L7 (HTTP).', null, 'L7 routing.', 'Not a filter.'] },
    { q: 'What is encapsulation?', a: ['Encrypting data', 'Each layer wrapping the data from above in its own header', 'Compressing packets', 'Splitting files'], c: 1, why: 'Eth | IP | TCP | payload.', w: ['That\'s TLS.', null, 'No.', 'No.'] },
    { q: 'nc -vz host 443 succeeds but curl https://host fails with a certificate error. Which layer is the problem?', a: ['L2', 'L3', 'L4', 'L5–7 (TLS/HTTP)'], c: 3, why: 'TCP works; the TLS layer fails.', w: ['The link works.', 'IP works.', 'The TCP port is open.', null] }
  ],
  challenge: {
    task: 'Fill in the layers map (OSI layer numbers) for Ethernet, ARP, IP, ICMP, TCP, UDP, DNS and HTTP (TLS may be 5, 6 or 7), then run commands that put ICMP (ping), DNS (dig) and HTTPS (curl) on the wire.',
    starter: `# Which OSI layer does each protocol live on?
layers:
  Ethernet: 7
  ARP: 4
  IP: 2
  ICMP: 7
  TCP: 3
  UDP: 3
  DNS: 4
  HTTP: 4
  TLS: 1
run: |
  ip addr
`,
    hint: `layers:
  Ethernet: 2
  ARP: 2
  IP: 3
  ICMP: 3
  TCP: 4
  UDP: 4
  TLS: 6
  DNS: 7
  HTTP: 7
run: |
  ip addr
  ping -c 2 8.8.8.8
  dig shelter.example
  curl -sI https://shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const L = r.layers || {}; const want = { Ethernet: 2, ARP: 2, IP: 3, ICMP: 3, TCP: 4, UDP: 4, DNS: 7, HTTP: 7 };
      for (const [k, v] of Object.entries(want)) if (+L[k] !== v) return `${k} is not on layer ${L[k] == null ? '(blank)' : L[k]}`; if (L.TLS != null && ![5, 6, 7].includes(+L.TLS)) return 'TLS sits above TCP: 5, 6 or 7';
      if (!N.pk(r, /^ICMP/)) return 'run a ping to put ICMP on the wire'; if (!N.pk(r, /^DNS/)) return 'run dig to see DNS'; if (!N.pk(r, /^TLS/)) return 'run curl -sI https://shelter.example to see TCP + TLS'; return true; } },
  next: `Let's start at the bottom: how frames find the right machine on your LAN with <b>Ethernet and ARP</b>.`,
  cheat: [['OSI: Physical · Data link · Network · Transport · Session · Presentation · Application', 'the 7 layers'], ['TCP/IP: Link · Internet · Transport · Application', 'the 4 layers'], ['ip addr', 'L2 MAC + L3 IP'], ['ping → dig → nc -vz → curl -v', 'bottom-up checks'], ['SG = L3/L4, WAF = L7', 'controls by layer']]
});

/* ============ 02 ETHERNET & ARP ============ */
LESSONS.push({
  id: 'arp', num: 2, cat: 'core', layer: 1, mins: 14, lab: 'net',
  title: 'Ethernet & ARP', short: 'MAC addresses, switches and ARP spoofing',
  overview: `<p>On a local network, frames are delivered by <b>MAC address</b> (48 bits, like <code>3c:22:fb:10:aa:01</code>). Your laptop knows the <b>IP</b> it wants (the gateway <code>192.168.1.1</code>) but needs its MAC, so it broadcasts an <b>ARP</b> request: "who has 192.168.1.1?". The owner replies and the answer is cached. ARP has no authentication, so an attacker on the same Wi-Fi can answer first: <b>ARP spoofing</b>, a classic man-in-the-middle.</p>`,
  hook: `<b>"IP says where; MAC says which box on this wire."</b>`,
  why: `Every packet you send off your machine starts with ARP. Understanding it explains why VPCs don't let you spoof (AWS answers ARP itself), why public Wi-Fi is risky, and how Dynamic ARP Inspection works on switches.`,
  scene: LAN_SCENE,
  steps: [
    { t: 'Ethernet frames and MACs', sub: 'Layer 2 delivery',
      body: `<p>A frame has a destination MAC, source MAC, a type (0x0800 = IPv4, 0x0806 = ARP) and a payload up to the <b>MTU</b> (1500 bytes). MACs are burned into the network card (first half = vendor). Frames never leave the local network: at each router hop the frame is rebuilt with new MACs while the IP header stays.</p>`,
      analogy: `MAC = the <b>name on a hotel room door</b>; IP = the <b>hotel's street address</b>.`,
      hook: `<b>MACs change every hop; IPs stay end to end.</b>`,
      words: ['MAC address', 'Ethernet frame', 'EtherType', 'MTU', 'OUI'],
      flow: { from: 'client', to: 'switch', label: 'FRAME', detail: ['dst e4:8d:8c:01:01:01'], color: 'purple' }, focus: ['client', 'switch'],
      cmds: [{ c: 'ip link show wlan0', o: '2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP\n    link/ether 3c:22:fb:10:aa:01 brd ff:ff:ff:ff:ff:ff', k: 'cli' }] },
    { t: 'Switches learn', sub: 'MAC address tables',
      body: `<p>A switch (or Wi-Fi access point) remembers which MAC appeared on which port and forwards frames only there. Unknown destinations and broadcasts (<code>ff:ff:ff:ff:ff:ff</code>) go to every port in the same <b>VLAN</b>. VLANs split one physical switch into separate broadcast domains (guests vs office vs cameras).</p>`,
      analogy: `A <b>mail room</b> that learns which desk each person sits at.`,
      hook: `<b>Broadcasts stay inside the VLAN.</b>`,
      words: ['switch', 'MAC table', 'broadcast', 'VLAN', 'broadcast domain'],
      flow: { from: 'switch', to: 'nas', label: 'FORWARD', detail: ['only to port 4'], color: 'blue' }, focus: ['switch', 'nas', 'router'],
      cmds: [{ c: 'bridge fdb show br0 | head -3', o: '3c:22:fb:10:aa:01 dev wlan0 master br0\ne4:8d:8c:01:01:01 dev eth0 master br0\n52:54:00:50:aa:bb dev eth1 master br0', k: 'cli' }] },
    { t: 'ARP', sub: 'Who has 192.168.1.1?',
      body: `<p>To send to an IP on the same subnet (or to the gateway for everything else), the host broadcasts <b>ARP request</b> "Who has 192.168.1.1? Tell 192.168.1.10"; the owner unicasts <b>ARP reply</b> "192.168.1.1 is at e4:8d:8c:01:01:01". The result sits in the <b>ARP cache</b> for a few minutes (<code>ip neigh</code> / <code>arp -a</code>). IPv6 uses NDP instead.</p>`,
      analogy: `Shouting <b>"Who's Maria?"</b> in an office and Maria waving back.`,
      hook: `<b>ARP: IP → MAC, broadcast ask, unicast answer.</b>`,
      words: ['ARP request', 'ARP reply', 'ARP cache', 'ip neigh', 'NDP'],
      flow: { from: 'client', to: 'router', label: 'ARP', detail: ['who has 192.168.1.1?'], color: 'amber' }, focus: ['client', 'switch', 'router'],
      cmds: [{ c: 'ping -c 1 192.168.1.1 > /dev/null; arp -a', o: '_gateway (192.168.1.1) at e4:8d:8c:01:01:01 [ether] on wlan0', k: 'cli' }] },
    { t: 'ARP spoofing', sub: 'Lying about who you are',
      body: `<p>ARP accepts unsolicited replies. An attacker at <code>192.168.1.66</code> keeps sending "192.168.1.1 is at 0a:66:66:66:66:66", so your laptop sends all internet traffic to the attacker, who forwards it on and reads everything not encrypted. Signs: two IPs with the same MAC in <code>arp -a</code>, or the gateway's MAC changing. Tools like Bettercap automate it on café Wi-Fi.</p>`,
      analogy: `Someone <b>changing the name plate</b> on the post room door.`,
      hook: `<b>Same MAC on two IPs = suspicious.</b>`,
      words: ['ARP spoofing', 'ARP poisoning', 'man-in-the-middle', 'gratuitous ARP'],
      flow: { from: 'evil', to: 'client', label: 'SPOOF', detail: ['192.168.1.1 is at 0a:66…'], color: 'red' }, focus: ['evil', 'switch', 'client'],
      cmds: [{ c: 'arp -a', o: '_gateway (192.168.1.1) at 0a:66:66:66:66:66 [ether] on wlan0\n? (192.168.1.66) at 0a:66:66:66:66:66 [ether] on wlan0', k: 'err' }] },
    { t: 'Defences', sub: 'Static entries, DAI, encryption',
      body: `<p>On your machine: pin the gateway with a <b>static ARP entry</b> (<code>ip neigh replace 192.168.1.1 lladdr e4:8d:8c:01:01:01 nud permanent dev wlan0</code>). On managed switches: <b>Dynamic ARP Inspection</b> drops ARP replies that don't match DHCP snooping records. Everywhere: use <b>TLS/VPN</b> so a man-in-the-middle sees only ciphertext. In AWS VPCs, the hypervisor answers ARP, so spoofing other instances isn't possible.</p>`,
      analogy: `Writing the post room's real name <b>in permanent ink</b> in your notebook.`,
      hook: `<b>Static ARP · DAI · encrypt everything.</b>`,
      words: ['static ARP', 'Dynamic ARP Inspection', 'DHCP snooping', 'nud permanent', 'VPC ARP'],
      flow: { from: 'client', to: 'router', label: 'PERM', detail: ['pinned real MAC'], color: 'green' }, focus: ['client', 'router'],
      cmds: [{ c: 'sudo ip neigh replace 192.168.1.1 lladdr e4:8d:8c:01:01:01 nud permanent dev wlan0 && ip neigh show 192.168.1.1', o: '192.168.1.1 dev wlan0 lladdr e4:8d:8c:01:01:01 PERMANENT', k: 'cli' }] }
  ],
  summary: { title: 'You know who is on the wire', sub: 'MAC · switch · ARP · spoofing · defence', text: `<p>Frames are delivered by MAC within one network; ARP maps IPs to MACs with a broadcast question and an unauthenticated answer. That trust lets attackers spoof the gateway. Pin critical entries, use switch protections like DAI, and encrypt traffic so a man-in-the-middle learns nothing.</p>` },
  quiz: [
    { q: 'What does ARP translate?', a: ['Names to IPs', 'IPs to MAC addresses', 'Ports to services', 'Private to public IPs'], c: 1, why: 'Address Resolution Protocol: IPv4 → MAC on the local link.', w: ['That\'s DNS.', null, 'That\'s /etc/services.', 'That\'s NAT.'] },
    { q: 'arp -a shows 192.168.1.1 and 192.168.1.66 with the same MAC. Likely cause?', a: ['Normal DHCP', 'ARP spoofing: .66 claims to be the gateway', 'A DNS cache', 'IPv6'], c: 1, why: 'Two IPs on one MAC (and the gateway\'s MAC changed) is the classic sign.', w: ['DHCP doesn\'t do that.', null, 'Unrelated.', 'Unrelated.'] },
    { q: 'Why does a frame\'s MAC address change at every router?', a: ['Encryption', 'MACs only matter on the local link; each hop builds a new frame', 'NAT', 'TTL'], c: 1, why: 'L2 is hop-by-hop; L3 is end-to-end.', w: ['No.', null, 'NAT changes IPs.', 'TTL is an IP field.'] },
    { q: 'Best protection when you must use café Wi-Fi?', a: ['Disable ARP', 'Use HTTPS everywhere and a VPN', 'Use a static IP', 'Turn off DHCP'], c: 1, why: 'Even if traffic is intercepted, it is encrypted.', w: ['You can\'t use IPv4 without ARP.', null, 'Doesn\'t stop spoofing.', 'Doesn\'t stop spoofing.'] }
  ],
  challenge: {
    task: 'Someone on your Wi-Fi is spoofing the gateway. Run ping and arp -a to see it, then pin the real router MAC from the sticker (E4:8D:8C:01:01:01) with lan.static_arp, and also ping the NAS (192.168.1.50) to watch a normal ARP exchange. arp -a must show the real gateway MAC as PERM, zero HIGH findings.',
    starter: `lan:
  arp_spoofing: true
run: |
  ping -c 1 192.168.1.1
  arp -a
`,
    hint: `lan:
  arp_spoofing: true
  static_arp:
    192.168.1.1: e4:8d:8c:01:01:01
run: |
  ping -c 1 192.168.1.1
  ping -c 1 192.168.1.50
  arp -a
`,
    check: r => { if (N.why(r)) return N.why(r); const a = N.all(r, /^arp -a|^ip neigh/).pop(); if (!a) return 'run arp -a'; if (a.data.gatewayMac !== 'e4:8d:8c:01:01:01') return `the gateway still maps to ${a.data.gatewayMac || '(nothing)'}: add lan.static_arp: { 192.168.1.1: e4:8d:8c:01:01:01 }`;
      if (!/PERM/.test(a.out)) return 'make the gateway entry permanent (static_arp)'; if (!r.results.some(x => /^ping .*192\.168\.1\.50/.test(x.cmd) && x.ok)) return 'ping the NAS 192.168.1.50 to see a normal ARP exchange'; const h = N.sev(r, ['HIGH', 'CRITICAL']); if (h.length) return h[0].msg; return true; } },
  next: `Now one layer up: <b>IP addresses, subnets and ICMP</b>, and how packets leave your LAN.`,
  cheat: [['ip link / ip neigh / arp -a', 'see MACs and the ARP cache'], ['Who has X? Tell Y → X is at MAC', 'ARP exchange'], ['ip neigh replace … nud permanent', 'static entry'], ['Dynamic ARP Inspection', 'switch defence'], ['ff:ff:ff:ff:ff:ff', 'broadcast MAC']]
});

/* ============ 03 IP & ICMP ============ */
LESSONS.push({
  id: 'ip-icmp', num: 3, cat: 'core', layer: 2, mins: 15, lab: 'net',
  title: 'IP, Subnets & ICMP', short: 'Addresses, gateways, ping and traceroute',
  overview: `<p>An <b>IPv4 address</b> plus a <b>prefix</b> (<code>192.168.1.10/24</code>) says which addresses are local (<code>192.168.1.0–255</code>) and which must go to the <b>default gateway</b>. Routers forward packets hop by hop, decreasing the <b>TTL</b> each time. <b>ICMP</b> is IP's messaging protocol: <code>ping</code> uses echo request/reply, and <code>traceroute</code> uses "time exceeded" messages to reveal every hop.</p>`,
  hook: `<b>"Local? Deliver. Not local? Send to the gateway."</b>`,
  why: `Subnets and CIDR are the heart of AWS VPCs, security groups and route tables. And "ping fails" is the most misunderstood symptom in networking: many servers block ICMP on purpose.`,
  scene: HOME_SCENE,
  steps: [
    { t: 'Addresses and CIDR', sub: '/24 means the first 24 bits are the network',
      body: `<p><code>192.168.1.10/24</code>: network <code>192.168.1.0</code>, 256 addresses (254 usable). <code>/16</code> = 65,536, <code>/28</code> = 16. Private ranges (RFC 1918): <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>; they are not routed on the internet. AWS reserves 5 addresses in every subnet.</p>`,
      analogy: `A <b>street name</b> (network) and a <b>house number</b> (host).`,
      hook: `<b>Smaller prefix number = bigger network.</b>`,
      words: ['IPv4', 'CIDR', 'prefix', 'subnet mask', 'RFC 1918', 'private address'],
      flow: { from: 'client', to: 'router', label: '/24', detail: ['192.168.1.0–255 local'], color: 'purple' }, focus: ['client', 'router'],
      cmds: [{ c: 'ipcalc 192.168.1.10/24', o: 'Address:   192.168.1.10\nNetmask:   255.255.255.0 = 24\nNetwork:   192.168.1.0/24\nHostMin:   192.168.1.1\nHostMax:   192.168.1.254\nHosts/Net: 254                   Class C, Private Internet', k: 'cli' }] },
    { t: 'The routing decision', sub: 'Default gateway',
      body: `<p>For every packet the OS checks its <b>routing table</b>: is the destination inside a connected subnet? Then ARP for it directly. Otherwise use the most specific matching route, usually <code>default via 192.168.1.1</code>. A gateway outside your own subnet is invalid: the kernel answers "Network is unreachable". AWS route tables make the same decision for a whole subnet (<code>0.0.0.0/0 → igw-…</code>).</p>`,
      analogy: `Anything not on your street goes to <b>the post office</b>.`,
      hook: `<b>Longest prefix wins; default = 0.0.0.0/0.</b>`,
      words: ['routing table', 'default route', 'gateway', 'longest prefix match', 'route table'],
      flow: { from: 'router', to: 'net', label: 'ROUTE', detail: ['0.0.0.0/0 → ISP'], color: 'blue' }, focus: ['router', 'net'],
      cmds: [{ c: 'ip route', o: 'default via 192.168.1.1 dev wlan0 proto static\n192.168.1.0/24 dev wlan0 proto kernel scope link src 192.168.1.10', k: 'cli' }] },
    { t: 'TTL and traceroute', sub: 'Counting the hops',
      body: `<p>Each router subtracts 1 from the packet's <b>TTL</b>; at 0 it drops it and sends back <b>ICMP Time Exceeded</b>. <code>traceroute</code> sends probes with TTL 1, 2, 3… and lists who answered, revealing the path. <code>* * *</code> means that hop didn't answer (often filtered, not broken). The TTL in ping replies hints at the OS (Linux starts at 64, Windows at 128).</p>`,
      analogy: `A parcel with <b>"discard after 30 stops"</b>, where each depot mails you a postcard when it discards it.`,
      hook: `<b>TTL hits 0 → Time Exceeded → that's a hop.</b>`,
      words: ['TTL', 'hop', 'traceroute', 'ICMP Time Exceeded', 'mtr'],
      flow: { from: 'net', to: 'web', label: 'HOP 5', detail: ['TTL expired at each router'], color: 'amber' }, focus: ['client', 'router', 'net', 'web'],
      cmds: [{ c: 'traceroute shelter.example', o: 'traceroute to shelter.example (203.0.113.10), 30 hops max, 60 byte packets\n 1  _gateway (192.168.1.1)  1.900 ms\n 2  100.64.0.1 (100.64.0.1)  8.700 ms\n 3  core1.mnl.isp.example (202.90.128.33)  11.200 ms\n 4  ae-1.aws-sin.example (203.0.113.1)  34.800 ms\n 5  shelter.example (203.0.113.10)  38.912 ms', k: 'cli' }] },
    { t: 'ICMP and ping', sub: 'Echo request, echo reply',
      body: `<p><code>ping</code> sends ICMP echo requests and measures replies (latency, loss). Other ICMP types carry errors: Destination Unreachable, Time Exceeded, Fragmentation Needed (used by Path MTU Discovery, so never block all ICMP blindly). AWS security groups block ICMP unless you allow it, so <b>a failed ping does not mean a host is down</b>: test the real service port.</p>`,
      analogy: `Knocking on the door: no answer might mean <b>nobody's home</b> or <b>they don't open for knocks</b>.`,
      hook: `<b>Ping fails? Try the port (nc -vz).</b>`,
      words: ['ICMP', 'echo request', 'echo reply', 'Destination Unreachable', 'Path MTU Discovery'],
      flow: { from: 'client', to: 'web', label: 'ICMP', detail: ['echo request → reply'], color: 'green' }, focus: ['client', 'web'],
      cmds: [{ c: 'ping -c 2 bastion.shelter.example; nc -vz bastion.shelter.example 22', o: '2 packets transmitted, 0 received, 100% packet loss, time 1001ms\nConnection to bastion.shelter.example (203.0.113.20) 22 port [tcp/ssh] succeeded!', k: 'cli' }] },
    { t: 'IPv6 in one minute', sub: '128 bits, no NAT needed',
      body: `<p>IPv6 addresses are 128 bits (<code>2001:db8::10</code>), so every device can have a global address; subnets are usually <code>/64</code>. ARP becomes NDP, DHCP is optional (SLAAC), and ICMPv6 is essential. AWS VPCs support dual-stack; an <b>egress-only internet gateway</b> gives IPv6 the "outbound only" behaviour NAT gives IPv4.</p>`,
      analogy: `Moving from 4-digit to <b>32-digit house numbers</b>: plenty for everyone.`,
      hook: `<b>/64 subnets · NDP · SLAAC.</b>`,
      words: ['IPv6', 'dual-stack', 'SLAAC', 'NDP', 'egress-only internet gateway'],
      flow: { from: 'dns', to: 'client', label: 'AAAA', detail: ['2001:db8::10'], color: 'teal' }, focus: ['dns', 'client'],
      cmds: [{ c: 'dig +short AAAA shelter.example', o: '2001:db8::10', k: 'cli' }] }
  ],
  summary: { title: 'You can route a packet in your head', sub: 'CIDR · gateway · TTL · ICMP', text: `<p>An address plus prefix defines what is local; everything else goes to the default gateway, which must be inside your subnet. TTL and ICMP Time Exceeded power traceroute. Ping is a useful but filterable probe: confirm with the real port.</p>` },
  quiz: [
    { q: 'How many addresses does a /28 contain?', a: ['8', '16', '28', '256'], c: 1, why: '2^(32−28) = 16 (AWS lets you use 11).', w: ['That\'s /29.', null, 'No.', 'That\'s /24.'] },
    { q: 'IP 192.168.1.10/24, gateway 192.168.2.1. Pinging 8.8.8.8 gives…', a: ['Success', 'Network is unreachable: the gateway is outside the subnet', 'DNS error', 'Time exceeded'], c: 1, why: 'The kernel can\'t reach a gateway that isn\'t on a connected network.', w: ['The route is invalid.', null, 'No name involved.', 'No.'] },
    { q: 'traceroute shows "* * *" at hop 6, then hop 7 answers. What does that mean?', a: ['The path is broken at hop 6', 'Hop 6 just doesn\'t send ICMP replies; traffic passes', 'DNS failed', 'The TTL is too high'], c: 1, why: 'Routers often rate-limit or filter ICMP; later hops prove it forwards.', w: ['Hop 7 answered, so it isn\'t.', null, 'No.', 'No.'] },
    { q: 'A server doesn\'t answer ping but serves HTTPS fine. Why?', a: ['It is down', 'Its firewall/security group blocks ICMP', 'Wrong DNS', 'TTL too low'], c: 1, why: 'AWS security groups block ICMP by default.', w: ['HTTPS works.', null, 'It resolves.', 'No.'] }
  ],
  challenge: {
    task: 'Your laptop can\'t reach the internet. Fix the gateway, then prove connectivity layer by layer: ping 8.8.8.8, traceroute shelter.example to the end, and show that the bastion ignores ping (100% loss) while its SSH port still answers (nc -vz bastion.shelter.example 22).',
    starter: `client:
  ip: 192.168.1.10
  prefix: 24
  gateway: 192.168.2.1
run: |
  ip route
  ping -c 2 8.8.8.8
`,
    hint: `client:
  ip: 192.168.1.10
  prefix: 24
  gateway: 192.168.1.1
run: |
  ip route
  ping -c 2 8.8.8.8
  traceroute shelter.example
  ping -c 2 bastion.shelter.example
  nc -vz bastion.shelter.example 22
`,
    check: r => { if (N.why(r)) return N.why(r); if (!N.okCmd(r, /^ping .*8\.8\.8\.8/)) { const p = N.cmd(r, /^ping .*8\.8\.8\.8/); return 'ping 8.8.8.8 must work' + (p ? ': ' + p.out.split('\n')[0] : ''); }
      const t = N.cmd(r, /^traceroute .*shelter/); if (!t || !t.data.reached) return 'traceroute shelter.example must reach the server'; const b = N.cmd(r, /^ping .*bastion/); if (!b || b.data.loss !== 100) return 'ping bastion.shelter.example and see 100% loss (ICMP is not allowed by its security group)';
      if (!N.okCmd(r, /^nc .*bastion.* 22$/)) return 'then prove the host is up: nc -vz bastion.shelter.example 22'; return true; } },
  next: `Your laptop had a static address. Most devices get theirs automatically: <b>DHCP</b>.`,
  cheat: [['ip addr / ip route', 'address + routes'], ['/24 = 256 · /16 = 65,536 · /28 = 16', 'CIDR sizes'], ['10/8 · 172.16/12 · 192.168/16', 'private ranges'], ['ping -c 3 host', 'ICMP echo'], ['traceroute / mtr host', 'the path'], ['ping fails? nc -vz host port', 'test the service']]
});

/* ============ 04 DHCP ============ */
LESSONS.push({
  id: 'dhcp', num: 4, cat: 'core', layer: 4, mins: 14, lab: 'net',
  title: 'DHCP', short: 'Discover, Offer, Request, Acknowledge',
  overview: `<p>When a device joins a network it has no IP, so it broadcasts a <b>DHCP Discover</b>. A DHCP server answers with an <b>Offer</b> (IP, subnet, gateway, DNS, lease time), the client <b>Requests</b> it, and the server <b>Acknowledges</b>: <b>DORA</b>. Because anyone can answer a broadcast, a <b>rogue DHCP server</b> can hand out its own gateway and DNS and silently intercept traffic; switches defend with <b>DHCP snooping</b>.</p>`,
  hook: `<b>"DORA: Discover, Offer, Request, Acknowledge."</b>`,
  why: `DHCP explains why "I have no internet" often means "I got no lease" (pool exhausted, 169.254.x.x address). AWS uses DHCP option sets for every instance's DNS and domain, and rogue DHCP is a real LAN attack.`,
  scene: LAN_SCENE,
  steps: [
    { t: 'DORA', sub: 'Four broadcasts to get an address',
      body: `<p>The client (with source IP <code>0.0.0.0</code>) broadcasts <b>Discover</b> to UDP port 67. Servers reply with an <b>Offer</b>. The client broadcasts a <b>Request</b> naming the chosen server (so others withdraw their offers), and that server sends <b>ACK</b>. The client then usually checks with ARP that nobody else uses the address.</p>`,
      analogy: `Walking into a hotel: <b>"Any rooms?" "Room 112." "I'll take 112." "Here's your key."</b>`,
      hook: `<b>UDP 67 (server) / 68 (client).</b>`,
      words: ['DHCP', 'DORA', 'Discover', 'Offer', 'Request', 'ACK', 'UDP 67/68'],
      flow: { from: 'client', to: 'router', label: 'DISCOVER', detail: ['0.0.0.0 → 255.255.255.255'], color: 'purple' }, focus: ['client', 'switch', 'router'],
      cmds: [{ c: 'sudo dhclient -v wlan0', o: 'DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 3\nDHCPOFFER of 192.168.1.112 from 192.168.1.1\nDHCPREQUEST for 192.168.1.112 on wlan0 to 255.255.255.255 port 67\nDHCPACK of 192.168.1.112 from 192.168.1.1\nbound to 192.168.1.112 -- renewal in 43200 seconds.', k: 'cli' }] },
    { t: 'What a lease contains', sub: 'Options: router, DNS, lease time',
      body: `<p>Besides the address, DHCP <b>options</b> set the subnet mask (1), default gateway / "router" (3), DNS servers (6), domain name (15), lease time (51) and more. Clients renew at 50% of the lease (T1). In AWS, a VPC's <b>DHCP options set</b> controls the DNS servers and domain name your instances receive.</p>`,
      analogy: `The key card also comes with <b>the Wi-Fi password and the breakfast time</b>.`,
      hook: `<b>Option 3 = gateway · option 6 = DNS.</b>`,
      words: ['DHCP options', 'option 3 router', 'option 6 DNS', 'lease time', 'renewal T1', 'DHCP options set'],
      flow: { from: 'router', to: 'client', label: 'OFFER', detail: ['IP · gw · DNS · lease'], color: 'blue' }, focus: ['router', 'client'],
      cmds: [{ c: 'aws ec2 describe-dhcp-options --query "DhcpOptions[0].DhcpConfigurations"', o: '[\n    { "Key": "domain-name", "Values": [ { "Value": "ap-southeast-1.compute.internal" } ] },\n    { "Key": "domain-name-servers", "Values": [ { "Value": "AmazonProvidedDNS" } ] }\n]', k: 'aws' }] },
    { t: 'When it fails', sub: 'Exhausted pools and 169.254.x.x',
      body: `<p>If the pool is full (too many phones, short-lived guests, long leases) the server stays silent: "No DHCPOFFERS received". Windows and macOS then self-assign a <b>link-local</b> <code>169.254.x.x</code> address (APIPA), which can't reach the internet. Fix by widening the pool, shortening leases, or splitting guests onto another VLAN.</p>`,
      analogy: `A <b>fully booked hotel</b>: the receptionist just shrugs.`,
      hook: `<b>169.254.x.x = no DHCP answer.</b>`,
      words: ['pool exhaustion', 'APIPA', '169.254.0.0/16', 'lease', 'scope'],
      flow: { from: 'client', to: 'switch', label: 'RETRY', detail: ['no offer'], color: 'red' }, focus: ['client', 'switch'],
      cmds: [{ c: 'sudo dhclient -v wlan0', o: 'DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 3\nDHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 7\nNo DHCPOFFERS received.\nNo working leases in persistent database - sleeping.', k: 'err' }] },
    { t: 'Rogue DHCP', sub: 'The first answer wins',
      body: `<p>Clients accept the first Offer. An attacker (or a misconfigured home router plugged into the office) answers faster and hands out <b>itself</b> as gateway and DNS: every lookup can be forged and all traffic flows through it. <code>ip route</code> showing an unexpected gateway, or DNS answers pointing to a LAN address, are the tell-tales.</p>`,
      analogy: `A stranger in a hotel uniform <b>handing out keys to a room he controls</b>.`,
      hook: `<b>Unexpected gateway in ip route = investigate.</b>`,
      words: ['rogue DHCP', 'DHCP starvation', 'man-in-the-middle', 'DNS hijack'],
      flow: { from: 'evil', to: 'client', label: 'FAKE OFFER', detail: ['gw 192.168.1.66'], color: 'red' }, focus: ['evil', 'switch', 'client'],
      cmds: [{ c: 'ip route; dig +short shelter.example', o: 'default via 192.168.1.66 dev wlan0 proto dhcp\n192.168.1.66', k: 'err' }] },
    { t: 'DHCP snooping', sub: 'Only trusted ports may offer',
      body: `<p>Managed switches mark the uplink to the real DHCP server as <b>trusted</b>; Offers and ACKs arriving on any other port are dropped. Snooping also builds a binding table (MAC ↔ IP ↔ port) that <b>Dynamic ARP Inspection</b> uses to stop ARP spoofing. Home routers rarely offer it, so on untrusted networks rely on encryption.</p>`,
      analogy: `Only the <b>front desk</b> may hand out keys; anyone else is escorted out.`,
      hook: `<b>Snooping: trusted uplink, untrusted access ports.</b>`,
      words: ['DHCP snooping', 'trusted port', 'binding table', 'DAI'],
      flow: { from: 'switch', to: 'evil', label: 'DROP', detail: ['untrusted port'], color: 'green' }, focus: ['switch', 'evil', 'router'],
      cmds: [{ c: 'switch(config)# ip dhcp snooping\nswitch(config)# ip dhcp snooping vlan 10\nswitch(config)# interface gi1/0/48\nswitch(config-if)# ip dhcp snooping trust', o: '', k: 'conf', f: 'switch.cfg' }] }
  ],
  summary: { title: 'You know where addresses come from', sub: 'DORA · options · exhaustion · rogue servers', text: `<p>DHCP hands out an address, gateway and DNS through four broadcasts. Full pools mean silence and 169.254.x.x addresses; rogue servers mean someone else controls your gateway and DNS. Snooping on switches lets only the trusted port answer.</p>` },
  quiz: [
    { q: 'What does DORA stand for?', a: ['Domain, Origin, Route, Address', 'Discover, Offer, Request, Acknowledge', 'DNS, OSPF, RIP, ARP', 'Deliver, Order, Reply, Accept'], c: 1, why: 'The four DHCP messages.', w: ['No.', null, 'No.', 'No.'] },
    { q: 'A laptop shows 169.254.23.7. Meaning?', a: ['VPN connected', 'No DHCP server answered; it self-assigned a link-local address', 'IPv6', 'Static IP'], c: 1, why: 'APIPA happens when DHCP fails.', w: ['No.', null, 'That\'s IPv4 link-local.', 'Unlikely.'] },
    { q: 'Which DHCP option tells clients their DNS servers?', a: ['Option 3', 'Option 6', 'Option 51', 'Option 15'], c: 1, why: '3 = router, 6 = DNS, 51 = lease time, 15 = domain.', w: ['Gateway.', null, 'Lease time.', 'Domain name.'] },
    { q: 'What stops a rogue DHCP server on a managed switch?', a: ['Port mirroring', 'DHCP snooping with a trusted uplink', 'Longer leases', 'Static DNS'], c: 1, why: 'Offers from untrusted ports are dropped.', w: ['That\'s for monitoring.', null, 'No.', 'Partial at best.'] }
  ],
  challenge: {
    task: 'Your laptop uses DHCP and something is wrong: run dhclient -v and look at who answers. Turn on DHCP snooping to block the rogue server, then fix whatever stops the real router from offering an address. You must end up with a lease from 192.168.1.1, gateway 192.168.1.1, DNS 192.168.1.1, and dig must return the real IP. No HIGH/CRITICAL findings.',
    starter: `client:
  mode: dhcp
dhcp:
  pool: 192.168.1.100-192.168.1.110
  in_use: 11
  rogue_server: true
  snooping: false
run: |
  dhclient -v
  ip route
  dig +short shelter.example
`,
    hint: `client:
  mode: dhcp
dhcp:
  pool: 192.168.1.100-192.168.1.199
  in_use: 11
  gateway: 192.168.1.1
  dns: 192.168.1.1
  rogue_server: true
  snooping: true
run: |
  dhclient -v
  ip route
  dig +short shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const d = N.cmd(r, /^dhclient/); if (!d) return 'run dhclient -v'; if (!d.data.bound) return 'no lease: ' + (d.data.why || d.out.split('\n').pop());
      if (d.data.server !== '192.168.1.1') return `the lease came from ${d.data.server}: block the rogue server (dhcp.snooping: true)`; if (d.data.gateway !== '192.168.1.1' || d.data.dns !== '192.168.1.1') return 'the lease must give gateway 192.168.1.1 and DNS 192.168.1.1';
      const g = N.cmd(r, /^dig /); if (!g || !(g.data.final || []).includes('203.0.113.10')) return 'dig shelter.example must return 203.0.113.10'; const h = N.sev(r, ['HIGH', 'CRITICAL']); if (h.length) return h[0].msg; return true; } },
  next: `You have an IP. Now how do two programs actually talk reliably? <b>TCP</b>: handshakes, ports and firewalls.`,
  cheat: [['dhclient -v / ipconfig /renew', 'get a lease'], ['Discover → Offer → Request → ACK', 'DORA'], ['UDP 67/68', 'DHCP ports'], ['option 3 gateway · 6 DNS · 51 lease', 'key options'], ['169.254.x.x', 'no DHCP answer'], ['ip dhcp snooping trust', 'block rogue servers']]
});

/* ============ 05 TCP ============ */
LESSONS.push({
  id: 'tcp', num: 5, cat: 'core', layer: 3, mins: 16, lab: 'net',
  title: 'TCP', short: 'Handshakes, ports, open vs closed vs filtered',
  overview: `<p><b>TCP</b> gives two programs a reliable, ordered byte stream. It starts with a <b>three-way handshake</b> (SYN, SYN-ACK, ACK), numbers every byte so lost segments are retransmitted, controls speed with windows, and ends with FIN or RST. <b>Ports</b> pick the program (443 = HTTPS, 22 = SSH). How a port answers tells you a lot: <b>open</b> (SYN-ACK), <b>closed</b> (RST: "Connection refused") or <b>filtered</b> (silence: "timed out", a firewall dropped it).</p>`,
  hook: `<b>"SYN, SYN-ACK, ACK. RST = closed. Silence = firewall."</b>`,
  why: `Reading "refused" vs "timed out" instantly tells you whether to look at the app or the security group. Security groups are stateful TCP filters, and closing database ports to the internet is basic cloud hygiene.`,
  scene: FW_SCENE,
  steps: [
    { t: 'The three-way handshake', sub: 'SYN → SYN-ACK → ACK',
      body: `<p>The client picks a random source port (e.g. 52344) and sends <b>SYN</b> with an initial sequence number. The server, if listening, replies <b>SYN-ACK</b>; the client confirms with <b>ACK</b>. That's one round trip before any data, which is why HTTPS over TCP+TLS needs 2 RTTs before the first byte (and why QUIC exists).</p>`,
      analogy: `<b>"Can you hear me?" "Yes, can you hear me?" "Yes."</b>`,
      hook: `<b>1 RTT before the first byte.</b>`,
      words: ['SYN', 'SYN-ACK', 'ACK', 'sequence number', 'source port', 'RTT'],
      flow: { from: 'client', to: 'web', label: 'SYN', detail: ['52344 → 443'], color: 'green' }, focus: ['client', 'sg', 'web'],
      cmds: [{ c: 'sudo tcpdump -ni wlan0 "tcp[tcpflags] & (tcp-syn|tcp-ack) != 0" and host 203.0.113.10 -c 3', o: '15:30:00.001 IP 192.168.1.10.52344 > 203.0.113.10.443: Flags [S], seq 1904857612\n15:30:00.039 IP 203.0.113.10.443 > 192.168.1.10.52344: Flags [S.], seq 3822104417, ack 1904857613\n15:30:00.039 IP 192.168.1.10.52344 > 203.0.113.10.443: Flags [.], ack 1', k: 'pkt' }] },
    { t: 'Ports and sockets', sub: 'Which program gets the data',
      body: `<p>A connection is identified by the 4-tuple <b>source IP, source port, destination IP, destination port</b>. Servers <b>listen</b> on well-known ports (0–1023) or registered ones; clients use ephemeral ports (32768–60999 on Linux). <code>ss -tlnp</code> shows what listens where; binding to <code>127.0.0.1</code> instead of <code>0.0.0.0</code> keeps a service local-only.</p>`,
      analogy: `IP is the <b>building</b>, the port is the <b>apartment number</b>.`,
      hook: `<b>0.0.0.0 = all interfaces · 127.0.0.1 = this machine only.</b>`,
      words: ['port', 'socket', '4-tuple', 'ephemeral port', 'listen', 'ss -tlnp', 'bind address'],
      flow: { from: 'web', to: 'nginx', label: 'LISTEN', detail: [':80 :443'], color: 'purple' }, focus: ['web', 'nginx', 'db'],
      cmds: [{ c: '@web ss -tlnp', o: 'State  Recv-Q Send-Q  Local Address:Port  Process\nLISTEN 0      511           0.0.0.0:443   users:(("nginx",pid=812))\nLISTEN 0      511         127.0.0.1:3306  users:(("mysqld",pid=901))', k: 'cli' }] },
    { t: 'Open, closed, filtered', sub: 'Read the failure',
      body: `<p><b>Open</b>: SYN-ACK, connection succeeds. <b>Closed</b>: the host answers <b>RST</b> immediately ("Connection refused"): the network path is fine, nothing listens. <b>Filtered</b>: no answer at all, the client retransmits SYNs and gives up ("timed out"): a firewall or security group dropped the packet. Security groups drop silently; NACLs can too.</p>`,
      analogy: `Refused = someone <b>shouts "go away"</b>. Timed out = the door is <b>bricked up</b>.`,
      hook: `<b>Refused → app. Timeout → firewall/route.</b>`,
      words: ['open', 'closed', 'filtered', 'RST', 'Connection refused', 'timed out'],
      flow: { from: 'attacker', to: 'sg', label: 'DROP', detail: ['3306 silently dropped'], color: 'red' }, focus: ['attacker', 'sg'],
      cmds: [{ c: 'nc -vz homelab.lan 9999; @internet nc -vz shelter.example 3306', o: 'nc: connect to homelab.lan (192.168.1.20) port 9999 (tcp) failed: Connection refused\nnc: connect to shelter.example (203.0.113.10) port 3306 (tcp) timed out: Operation now in progress', k: 'err' }] },
    { t: 'Reliability and flow control', sub: 'ACKs, retransmissions, windows',
      body: `<p>The receiver acknowledges bytes; missing ACKs trigger <b>retransmission</b>. The <b>receive window</b> stops a fast sender drowning a slow receiver, and <b>congestion control</b> (CUBIC, BBR) backs off when the network drops packets. Connections end with <b>FIN</b> (graceful) or <b>RST</b> (abort). Lots of retransmissions in a capture point to a lossy link.</p>`,
      analogy: `Registered mail: <b>"got pages 1–20, please resend 21"</b>.`,
      hook: `<b>FIN = goodbye · RST = slam the door.</b>`,
      words: ['ACK', 'retransmission', 'window', 'congestion control', 'FIN', 'RST', 'TIME_WAIT'],
      flow: { from: 'web', to: 'client', label: 'ACK', detail: ['window 64 KB'], color: 'blue' }, focus: ['web', 'client'],
      cmds: [{ c: 'ss -ti dst 203.0.113.10 | grep -o "rtt:[^ ]* .*retrans:[^ ]*"', o: 'rtt:38.6/1.2 ato:40 mss:1448 cwnd:10 retrans:0/0', k: 'cli' }] },
    { t: 'Stateful firewalls', sub: 'Security groups remember connections',
      body: `<p>A <b>stateful</b> firewall (AWS security group, iptables conntrack) tracks connections: if you allow inbound 443, the replies flow back automatically, and outbound connections' replies are allowed in. <b>NACLs</b> are stateless, so return traffic on ephemeral ports needs its own rule. Expose only what you serve: 80/443 to the world, 22 to your office or VPN, databases to nobody on the internet.</p>`,
      analogy: `A <b>doorman who remembers</b> who stepped out and lets them back in.`,
      hook: `<b>SG stateful · NACL stateless.</b>`,
      words: ['stateful', 'stateless', 'security group', 'NACL', 'conntrack', 'least exposure'],
      flow: { from: 'sg', to: 'web', label: 'ALLOW', detail: ['443 from 0.0.0.0/0'], color: 'amber' }, focus: ['client', 'sg', 'web'],
      cmds: [{ c: 'aws ec2 revoke-security-group-ingress --group-id sg-0web --protocol tcp --port 3306 --cidr 0.0.0.0/0', o: '{\n    "Return": true\n}', k: 'aws' }] }
  ],
  summary: { title: 'You read TCP like a book', sub: 'handshake · ports · open/closed/filtered · state', text: `<p>TCP opens with SYN, SYN-ACK, ACK, numbers bytes for reliability and closes with FIN or RST. Ports pick the program; bind private services to localhost. "Refused" means nothing listens; "timed out" means a firewall or route drops the packet. Stateful security groups make least-exposure rules simple.</p>` },
  quiz: [
    { q: 'nc says "Connection refused". What is it?', a: ['A firewall dropped it', 'The host answered with RST: nothing listens on that port', 'DNS failure', 'TLS error'], c: 1, why: 'A refusal proves the path works; the service isn\'t there.', w: ['Drops cause timeouts.', null, 'No.', 'No.'] },
    { q: 'You allow inbound tcp/443 in a security group. Do you need an outbound rule for the replies?', a: ['Yes, ephemeral ports', 'No: security groups are stateful', 'Only for HTTP/2', 'Only in IPv6'], c: 1, why: 'Return traffic of tracked connections is allowed automatically (NACLs differ).', w: ['That\'s NACLs.', null, 'No.', 'No.'] },
    { q: 'Which order is the TCP handshake?', a: ['ACK, SYN, FIN', 'SYN, SYN-ACK, ACK', 'SYN, ACK, RST', 'HELLO, SYN, ACK'], c: 1, why: 'Three messages, one round trip.', w: ['No.', null, 'No.', 'That\'s TLS vocabulary.'] },
    { q: 'MySQL listens on 127.0.0.1:3306 and the SG opens 3306 to 0.0.0.0/0. From the internet you get…', a: ['A login prompt', 'Connection refused (nothing listens on the public interface), but the SG rule is still a finding', 'A timeout', 'TLS error'], c: 1, why: 'Bound to localhost, so RST; still remove the rule (defence in depth).', w: ['It isn\'t bound publicly.', null, 'The SG allows it, so the host answers.', 'No.'] }
  ],
  challenge: {
    task: 'The web server\'s security group exposes SSH and MySQL to the whole internet. Allow only 80 and 443 (tcp, plus udp 443 and icmp) from anywhere and SSH only from your office (198.51.100.7/32). Prove it: from @internet 443 succeeds while 22 and 3306 time out; from your laptop 22 succeeds. Also show a "Connection refused" (try a closed port on homelab.lan) and list the listeners with @web ss -tlnp. No MEDIUM+ findings.',
    starter: `firewall:
  web:
    - tcp 22 from 0.0.0.0/0
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - tcp 3306 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
run: |
  @internet nc -vz shelter.example 3306
`,
    hint: `firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - udp 443 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
    - tcp 22 from 198.51.100.7/32
run: |
  @web ss -tlnp
  @internet nc -vz shelter.example 443
  @internet nc -vz shelter.example 22
  @internet nc -vz shelter.example 3306
  nc -vz shelter.example 22
  nc -vz homelab.lan 9999
`,
    check: r => { if (N.why(r)) return N.why(r); const st = (re, from) => { const x = r.results.find(y => re.test(y.cmd) && y.from === from); return x ? x.data.status : null; };
      if (st(/^nc .*shelter\.example 443$/, 'internet') !== 'open') return 'from @internet, nc -vz shelter.example 443 must succeed'; if (st(/^nc .*shelter\.example 3306$/, 'internet') !== 'timeout') return 'from @internet, 3306 must time out (filtered by the SG)';
      if (st(/^nc .*shelter\.example 22$/, 'internet') !== 'timeout') return 'from @internet, 22 must time out'; if (st(/^nc .*shelter\.example 22$/, 'client') !== 'open') return 'from your laptop (office IP), nc -vz shelter.example 22 must succeed';
      if (!r.results.some(x => x.data.status === 'refused')) return 'show a "Connection refused": nc -vz a port nobody listens on (e.g. homelab.lan 9999)'; if (!N.cmd(r, /^ss -tlnp/, 'web')) return 'list the listeners: @web ss -tlnp';
      const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `TCP's reliability costs a handshake. <b>UDP</b> skips it, and the internet's clock (<b>NTP</b>) is a perfect example.`,
  cheat: [['SYN → SYN-ACK → ACK', 'handshake'], ['nc -vz host port', 'test a TCP port'], ['refused = RST · timed out = dropped', 'read failures'], ['ss -tlnp', 'who listens where'], ['bind 127.0.0.1 for local-only', 'private services'], ['SG stateful · NACL stateless', 'AWS filters']]
});

/* ============ 06 UDP & NTP ============ */
LESSONS.push({
  id: 'udp-ntp', num: 6, cat: 'core', layer: 3, mins: 15, lab: 'net',
  title: 'UDP & NTP', short: 'No handshake, and why clocks break TLS',
  overview: `<p><b>UDP</b> sends independent datagrams: no handshake, no retransmission, no ordering, very little overhead. That's ideal for DNS, voice/video, games, QUIC and <b>NTP</b>, the protocol that keeps clocks in sync on UDP port 123. Clocks matter more than you think: TLS certificates, Kerberos, TOTP codes, JWT expiry and log correlation all break when a clock drifts.</p>`,
  hook: `<b>"UDP: fire and forget. NTP: keep everyone on the same second."</b>`,
  why: `Firewalls that block UDP 123 or 53 cause baffling failures. On AWS every instance can use the Amazon Time Sync Service at 169.254.169.123 (and time.aws.com publicly). Wrong time = "certificate is not yet valid".`,
  scene: HOME_SCENE,
  steps: [
    { t: 'UDP in one packet', sub: '8-byte header, no connection',
      body: `<p>A UDP header has just source port, destination port, length and checksum. The app decides what to do about loss: DNS simply retries, video skips a frame, QUIC rebuilds reliability itself. Because there is no handshake, the source IP is easy to fake, which enables <b>reflection/amplification</b> DDoS (small spoofed request, large response to the victim).</p>`,
      analogy: `<b>Postcards</b>, not phone calls.`,
      hook: `<b>No handshake = fast, and spoofable.</b>`,
      words: ['UDP', 'datagram', 'connectionless', 'amplification', 'reflection DDoS'],
      flow: { from: 'client', to: 'dns', label: 'UDP', detail: ['one datagram each way'], color: 'blue' }, focus: ['client', 'dns'],
      cmds: [{ c: 'dig shelter.example | grep -E "SERVER|Query time"', o: ';; Query time: 23 msec\n;; SERVER: 192.168.1.1#53(192.168.1.1) (UDP)', k: 'cli' }] },
    { t: 'Testing UDP is tricky', sub: '"Succeeded" may mean nothing',
      body: `<p><code>nc -vzu host 123</code> sends a datagram and reports success unless an <b>ICMP Port Unreachable</b> comes back. A firewall that silently drops looks exactly like success. Test UDP with the real protocol instead: <code>dig</code> for DNS, <code>ntpdate -q</code> or <code>chronyc sources</code> for NTP.</p>`,
      analogy: `Dropping a postcard in the box doesn't prove <b>it arrived</b>.`,
      hook: `<b>Test UDP with the real protocol.</b>`,
      words: ['nc -u', 'ICMP Port Unreachable', 'open|filtered', 'ntpdate -q'],
      flow: { from: 'client', to: 'net', label: '?', detail: ['no reply ≠ success'], color: 'amber' }, focus: ['client', 'router', 'net'],
      cmds: [{ c: 'nc -vzu pool.ntp.org 123', o: 'Connection to pool.ntp.org (192.0.2.123) 123 port [udp/ntp] succeeded!', k: 'cli' }] },
    { t: 'How NTP works', sub: 'Four timestamps, stratum levels',
      body: `<p>The client records when it sent, the server when it received and replied, the client when the reply arrived; from these four timestamps it computes <b>offset</b> and <b>round-trip delay</b>. Servers form <b>strata</b>: stratum 0 atomic/GPS clocks, stratum 1 servers attached to them, then 2, 3… Daemons like <b>chrony</b> poll several servers and slew the clock gradually.</p>`,
      analogy: `Asking a friend the time on the phone and <b>subtracting half the call delay</b>.`,
      hook: `<b>4 timestamps → offset + delay.</b>`,
      words: ['NTP', 'UDP 123', 'stratum', 'offset', 'chrony', 'slew', 'step'],
      flow: { from: 'client', to: 'net', label: 'NTP', detail: ['udp/123'], color: 'green' }, focus: ['client', 'net'],
      cmds: [{ c: 'chronyc sources', o: 'MS Name/IP address         Stratum Poll Reach LastRx Last sample\n===============================================================================\n^* time.aws.com                  2   6   377    34   +12us[ +15us] +/-   18ms\n^- pool.ntp.org                  2   6   377    35   -84us[ -81us] +/-   25ms', k: 'cli' }] },
    { t: 'When clocks are wrong', sub: 'TLS, Kerberos, TOTP, logs',
      body: `<p>A laptop whose CMOS battery died boots in 2024: every HTTPS site fails with <b>certificate is not yet valid</b>. Kerberos rejects tickets with more than 5 minutes skew; TOTP 2FA codes stop matching; JWT <code>exp</code> checks and AWS SigV4 requests (15-minute window: <code>RequestTimeTooSkewed</code>) fail; incident timelines across servers become impossible to correlate.</p>`,
      analogy: `Showing up to a meeting with a <b>watch two years slow</b>.`,
      hook: `<b>"Not yet valid" → check the clock.</b>`,
      words: ['clock skew', 'certificate validity', 'Kerberos', 'TOTP', 'RequestTimeTooSkewed'],
      flow: { from: 'web', to: 'client', label: 'CERT', detail: ['valid from 2026-09-01'], color: 'red' }, focus: ['web', 'client'],
      cmds: [{ c: 'date; curl -sI https://shelter.example', o: 'Sat, 30 Nov 2024 15:30:00 UTC\ncurl: (60) SSL certificate problem: certificate is not yet valid', k: 'err' }] },
    { t: 'Time on AWS', sub: 'Amazon Time Sync Service',
      body: `<p>EC2 instances reach the Amazon Time Sync Service at the link-local address <code>169.254.169.123</code> (and <code>fd00:ec2::123</code>), which only exists <b>inside</b> EC2. Outside AWS use <code>time.aws.com</code> or <code>pool.ntp.org</code>. Outbound firewalls must allow <b>udp/123</b>. Amazon Linux and Ubuntu AMIs configure chrony for you.</p>`,
      analogy: `The office has its <b>own wall clock</b>; at home you use the radio time signal.`,
      hook: `<b>169.254.169.123 inside EC2 · time.aws.com outside.</b>`,
      words: ['Amazon Time Sync Service', '169.254.169.123', 'time.aws.com', 'link-local', 'chrony.conf'],
      flow: { from: 'router', to: 'net', label: 'ALLOW', detail: ['egress udp/123'], color: 'teal' }, focus: ['router', 'net'],
      cmds: [{ c: 'grep ^server /etc/chrony/chrony.conf', o: 'server 169.254.169.123 prefer iburst minpoll 4 maxpoll 4', k: 'conf' }] }
  ],
  summary: { title: 'Fast datagrams, correct clocks', sub: 'UDP · testing UDP · NTP · skew · AWS time', text: `<p>UDP trades reliability for speed and simplicity, which also makes it spoofable and hard to test with generic tools. NTP keeps clocks within milliseconds over udp/123; when it can't, TLS, Kerberos, 2FA and AWS signatures break. Use the right time source for where you are and let udp/123 out.</p>` },
  quiz: [
    { q: 'Which is NOT a UDP property?', a: ['No handshake', 'Ordered, guaranteed delivery', 'Small header', 'Used by DNS'], c: 1, why: 'That\'s TCP.', w: ['True of UDP.', null, 'True (8 bytes).', 'True.'] },
    { q: 'nc -vzu host 123 says "succeeded". Is NTP working?', a: ['Yes', 'Not necessarily: silently dropped UDP looks the same; test with ntpdate/chronyc', 'Only on IPv6', 'Only if TTL > 64'], c: 1, why: 'Only an ICMP error would show failure.', w: ['UDP has no handshake.', null, 'No.', 'No.'] },
    { q: 'All HTTPS sites say "certificate is not yet valid". First thing to check?', a: ['DNS', 'The system clock / NTP', 'The router', 'IPv6'], c: 1, why: 'A clock in the past makes valid certs look not yet valid.', w: ['Names resolve.', null, 'Unlikely.', 'No.'] },
    { q: 'Why does 169.254.169.123 time out from your home laptop?', a: ['Blocked by AWS', 'It\'s a link-local address that exists only inside EC2', 'It\'s IPv6', 'Wrong port'], c: 1, why: 'Use time.aws.com or pool.ntp.org outside AWS.', w: ['Not blocked, just not there.', null, 'It\'s IPv4.', 'Port 123 is right.'] }
  ],
  challenge: {
    task: 'Your laptop\'s clock is two years behind, so HTTPS fails. NTP isn\'t syncing: the server list only works inside EC2 and the outbound firewall blocks udp/123. Fix ntp.servers (time.aws.com and pool.ntp.org) and allow udp 123 in egress, then show chronyc tracking synchronised and curl -sI https://shelter.example returning 200. No MEDIUM+ findings.',
    starter: `client:
  clock_offset_s: -63072000
ntp:
  servers: [169.254.169.123]
egress:
  - allow udp 53
  - allow tcp 80
  - allow tcp 443
  - deny all
run: |
  date
  chronyc tracking
  curl -sI https://shelter.example
`,
    hint: `client:
  clock_offset_s: -63072000
ntp:
  servers: [time.aws.com, pool.ntp.org]
egress:
  - allow udp 53
  - allow udp 123
  - allow tcp 80
  - allow tcp 443
  - deny all
run: |
  chronyc sources
  chronyc tracking
  date
  curl -sI https://shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const t = N.cmd(r, /^chronyc tracking/); if (!t) return 'run chronyc tracking'; if (!t.data.synced) return 'chrony is not synchronised: make an NTP server reachable over udp/123 (servers + egress)';
      const c = N.cmd(r, /^curl .*https:\/\/shelter\.example/); if (!c || c.data.status !== 200) return 'curl -sI https://shelter.example must return 200' + (c && c.data.error ? ': ' + c.data.error.split('\n')[0] : ''); const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `UDP's most famous protocol turns names into addresses: <b>DNS</b>.`,
  cheat: [['UDP: no handshake, 8-byte header', 'basics'], ['nc -vzu host port', 'weak UDP test'], ['chronyc sources / tracking', 'NTP status'], ['ntpdate -q pool.ntp.org', 'one-off check'], ['169.254.169.123 / time.aws.com', 'AWS time'], ['egress: allow udp 123', 'let NTP out']]
});

/* ============ 07 DNS ============ */
LESSONS.push({
  id: 'dns', num: 7, cat: 'core', layer: 4, mins: 17, lab: 'net',
  title: 'DNS', short: 'Records, resolvers, zones and +trace',
  overview: `<p><b>DNS</b> turns names into answers. Your <b>stub resolver</b> asks a <b>recursive resolver</b> (your router, 8.8.8.8, Route 53 Resolver), which walks the hierarchy (root → <code>.example</code> TLD → the domain's <b>authoritative</b> name servers) and caches the result for its <b>TTL</b>. A <b>zone</b> holds the domain's <b>records</b>: A/AAAA (addresses), CNAME (alias), MX (mail), NS (delegation), TXT (verification, SPF, DKIM, DMARC). DNS mostly runs over UDP 53.</p>`,
  hook: `<b>"Root → TLD → authoritative → cached for TTL."</b>`,
  why: `"It's always DNS." Route 53 is the AWS service with a 100% SLA; misconfigured records, CNAMEs at the apex and forgotten TTLs cause outages and failed migrations. DNS is also the foundation for email security (lessons 14–15).`,
  scene: HOME_SCENE,
  steps: [
    { t: 'The lookup chain', sub: 'Stub → recursive → authoritative',
      body: `<p>Your OS asks the configured resolver (from DHCP option 6). If the answer isn't cached, the resolver asks a root server where <code>.example</code> lives, then the TLD where <code>shelter.example</code> is delegated (its NS records), then the authoritative server for the final answer. <code>dig +trace</code> performs that walk itself so you can see each step.</p>`,
      analogy: `Asking reception → the <b>city directory</b> → the <b>building directory</b> → the <b>office</b>.`,
      hook: `<b>dig +trace shows the walk.</b>`,
      words: ['stub resolver', 'recursive resolver', 'authoritative server', 'root servers', 'TLD', 'delegation'],
      flow: { from: 'client', to: 'dns', label: 'QUERY', detail: ['A shelter.example?'], color: 'blue' }, focus: ['client', 'router', 'dns'],
      cmds: [{ c: 'dig +trace www.shelter.example', o: '.                518400  IN  NS  a.root-servers.net.\nexample.         172800  IN  NS  a.iana-servers.example.\nshelter.example. 86400   IN  NS  ns1.shelter.example.\nwww.shelter.example. 300 IN  CNAME shelter.example.\nshelter.example. 300     IN  A   203.0.113.10', k: 'cli' }] },
    { t: 'Record types', sub: 'A, AAAA, CNAME, MX, NS, TXT',
      body: `<p><b>A</b>/<b>AAAA</b>: name → IPv4/IPv6. <b>CNAME</b>: name → another name (an alias; it must be the <i>only</i> record at that name). <b>MX</b>: mail servers with priorities, pointing to <i>hostnames</i>, never IPs. <b>NS</b>: which servers are authoritative. <b>TXT</b>: free text for SPF, DKIM, DMARC and domain verification. <b>CAA</b>: which CAs may issue certificates.</p>`,
      analogy: `A phone book where entries can say <b>"call this number"</b> or <b>"see entry X"</b>.`,
      hook: `<b>MX → hostname. CNAME → alone.</b>`,
      words: ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'CAA'],
      flow: { from: 'dns', to: 'client', label: 'ANSWER', detail: ['MX 10 mail.shelter.example.'], color: 'purple' }, focus: ['dns', 'client'],
      cmds: [{ c: 'dig +short MX shelter.example; dig +short TXT _dmarc.shelter.example', o: '10 mail.shelter.example.\n"v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example"', k: 'cli' }] },
    { t: 'The apex problem', sub: 'No CNAME at shelter.example',
      body: `<p>The zone apex (<code>shelter.example</code> itself) must carry SOA and NS records, and a CNAME can't coexist with anything, so <b>a CNAME at the apex is illegal</b>. Point the apex with an A/AAAA record, or use your provider's flattening: Route 53 <b>alias records</b> can point the apex at a CloudFront distribution or load balancer. <code>www</code> can be a CNAME to the apex.</p>`,
      analogy: `The building's <b>main address</b> can't just say "see the building next door".`,
      hook: `<b>Apex: A or ALIAS. www: CNAME is fine.</b>`,
      words: ['zone apex', 'SOA', 'CNAME restriction', 'Route 53 alias', 'CNAME flattening'],
      flow: { from: 'net', to: 'dns', label: 'ZONE', detail: ['named-checkzone'], color: 'red' }, focus: ['dns', 'net'],
      cmds: [{ c: 'named-checkzone shelter.example db.shelter.example', o: 'db.shelter.example:3: shelter.example: CNAME and other data\nzone shelter.example/IN: loading from master file db.shelter.example failed: CNAME and other data', k: 'err' }] },
    { t: 'TTL and caching', sub: 'Plan your changes',
      body: `<p>Every answer carries a <b>TTL</b> in seconds; resolvers cache it that long. A 1-day TTL means a changed IP can take a day to reach everyone. Before a migration, <b>lower the TTL</b> (e.g. to 60 s) a day ahead, switch, verify, then raise it again. NXDOMAIN answers are cached too (negative caching, from the SOA).</p>`,
      analogy: `Printed flyers with your old address keep circulating <b>until they expire</b>.`,
      hook: `<b>Lower TTL before you move.</b>`,
      words: ['TTL', 'caching', 'negative caching', 'propagation', 'migration'],
      flow: { from: 'dns', to: 'router', label: 'CACHE', detail: ['TTL 300 s'], color: 'amber' }, focus: ['dns', 'router'],
      cmds: [{ c: 'dig shelter.example | grep -A1 "ANSWER SECTION"', o: ';; ANSWER SECTION:\nshelter.example.\t300\tIN\tA\t203.0.113.10', k: 'cli' }] },
    { t: 'DNS security', sub: 'Spoofing, DNSSEC, DoH/DoT',
      body: `<p>Classic DNS is unencrypted and unauthenticated: rogue DHCP or on-path attackers can forge answers, and cache poisoning targets resolvers. <b>DNSSEC</b> signs records so resolvers can verify them; <b>DNS over HTTPS/TLS</b> encrypts the query to your resolver. In AWS, <b>Route 53 Resolver DNS Firewall</b> blocks lookups of malicious domains and GuardDuty flags suspicious DNS (crypto-mining, exfiltration).</p>`,
      analogy: `A phone book anyone can <b>slip a fake page into</b>, unless the pages are sealed.`,
      hook: `<b>DNSSEC signs · DoH/DoT encrypts.</b>`,
      words: ['DNS spoofing', 'cache poisoning', 'DNSSEC', 'DoH', 'DoT', 'Route 53 Resolver DNS Firewall'],
      flow: { from: 'router', to: 'client', label: 'SIGNED', detail: ['RRSIG verified'], color: 'green' }, focus: ['router', 'client'],
      cmds: [{ c: 'aws route53 change-resource-record-sets --hosted-zone-id Z0123SHELTER --change-batch file://www.json --query ChangeInfo.Status', o: '"PENDING"', k: 'aws' }] }
  ],
  summary: { title: 'You can read and write DNS', sub: 'chain · records · apex · TTL · security', text: `<p>Resolvers walk root → TLD → authoritative and cache for the TTL. A/AAAA map to addresses, CNAMEs alias other names (never at the apex, never with other records), MX points to hostnames, TXT carries SPF/DKIM/DMARC. Lower TTLs before migrations, and protect DNS with DNSSEC, encrypted resolvers and DNS firewalls.</p>` },
  quiz: [
    { q: 'Why can\'t shelter.example (the apex) be a CNAME?', a: ['CNAMEs are deprecated', 'The apex needs SOA/NS records and a CNAME can\'t coexist with other records', 'CNAMEs only work for mail', 'Apex records must be IPv6'], c: 1, why: 'Use A/AAAA or a provider alias (Route 53 alias).', w: ['They\'re widely used.', null, 'No.', 'No.'] },
    { q: 'Which is a valid MX record value?', a: ['10 203.0.113.25', '10 mail.shelter.example.', 'mail', '203.0.113.25'], c: 1, why: 'MX takes a priority and a hostname with its own A record.', w: ['MX must not point to an IP.', null, 'Needs a priority.', 'Needs priority + hostname.'] },
    { q: 'You changed an A record with TTL 86400. Some users still reach the old server. Why?', a: ['DNS is broken', 'Resolvers cached the old answer for up to a day', 'MX priority', 'DNSSEC'], c: 1, why: 'Lower TTLs before migrations.', w: ['Normal caching.', null, 'Unrelated.', 'Unrelated.'] },
    { q: 'What does dig +trace do?', a: ['Shows the network path', 'Walks the delegation from the root servers itself', 'Tests UDP', 'Flushes the cache'], c: 1, why: 'Useful to find where a delegation is broken.', w: ['That\'s traceroute.', null, 'No.', 'No.'] }
  ],
  challenge: {
    task: 'This zone won\'t even load. Fix it: no CNAME at the apex, MX must point to the mail hostname (mail has its own A record), add www as a CNAME to the apex, and point api at the current server 203.0.113.10. Then prove it with dig: www resolves (via CNAME) to 203.0.113.10, api returns 203.0.113.10, MX returns mail.shelter.example, and curl -sI https://www.shelter.example returns 200.',
    starter: `dns:
  records: |
    @        A      203.0.113.10
    @        CNAME  web-lb.shelter.example.
    api      A      203.0.113.11
    mail     A      203.0.113.25
    @        MX     10 203.0.113.25
    @        NS     ns1
    ns1      A      203.0.113.53
run: |
  dig +short www.shelter.example
`,
    hint: `dns:
  records: |
    @        A      203.0.113.10
    www      CNAME  @
    api      A      203.0.113.10
    mail     A      203.0.113.25
    @        MX     10 mail
    @        NS     ns1
    ns1      A      203.0.113.53
run: |
  dig +short www.shelter.example
  dig +short api.shelter.example
  dig shelter.example MX
  dig +trace www.shelter.example
  curl -sI https://www.shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const d = (re) => r.results.find(x => re.test(x.cmd) && /^dig/.test(x.cmd));
      const w = d(/www\.shelter\.example(?!.*\+trace)/); if (!w || !(w.data.final || []).includes('203.0.113.10') || !w.data.answers.some(a => a.type === 'CNAME')) return 'dig www.shelter.example must answer CNAME → shelter.example → 203.0.113.10';
      const a = d(/api\.shelter\.example/); if (!a || !(a.data.final || []).includes('203.0.113.10')) return 'api.shelter.example must resolve to 203.0.113.10'; const mx = d(/MX/i); if (!mx || !(mx.data.final || []).some(v => /mail\.shelter\.example/.test(v))) return 'dig shelter.example MX must return mail.shelter.example';
      const c = N.cmd(r, /^curl .*https:\/\/www\.shelter\.example/); if (!c || c.data.status !== 200) return 'curl -sI https://www.shelter.example must return 200'; return true; } },
  next: `Your home has one public IP but many devices. How? <b>NAT and port forwarding</b>.`,
  cheat: [['dig name [TYPE] [+short] [@server]', 'query'], ['dig +trace name', 'walk the delegation'], ['A · AAAA · CNAME · MX · NS · TXT · CAA', 'record types'], ['no CNAME at apex (use alias)', 'rule'], ['MX 10 mail (hostname!)', 'mail routing'], ['lower TTL before migrating', 'change safely']]
});

/* ============ 08 NAT ============ */
LESSONS.push({
  id: 'nat', num: 8, cat: 'core', layer: 2, mins: 15, lab: 'net',
  title: 'NAT & Port Forwarding', short: 'Many private devices, one public IP',
  overview: `<p>Your router performs <b>NAT</b> (network address translation): outgoing packets from <code>192.168.1.x</code> leave with the public IP <code>198.51.100.7</code> and a translated port, and the router's table maps replies back. Unsolicited inbound traffic has no table entry and is dropped, unless you add a <b>port forward</b> (DNAT) such as "public 8443 → 192.168.1.20:8080". Forwarding the wrong ports (SMB 445, RDP 3389) is one of the most common ways home and small-office networks get breached.</p>`,
  hook: `<b>"Out: rewrite source. In: only what you forward."</b>`,
  why: `NAT is everywhere: home routers, AWS NAT gateways for private subnets, Kubernetes services. Knowing what is reachable from outside (and why a "what's my IP" site shows your router's address) is basic security awareness.`,
  scene: NAT_SCENE,
  steps: [
    { t: 'Source NAT', sub: 'Many to one',
      body: `<p>When <code>192.168.1.10:52344</code> connects to a web server, the router rewrites the source to <code>198.51.100.7:40001</code> and remembers the mapping. The server only ever sees the public IP. Replies to <code>:40001</code> are translated back. That's why <code>curl ifconfig.me</code> shows your router's public address, not your laptop's.</p>`,
      analogy: `A company <b>switchboard</b>: outside callers only see the main number.`,
      hook: `<b>ifconfig.me shows the NAT IP.</b>`,
      words: ['NAT', 'SNAT', 'PAT', 'masquerade', 'translation table', 'public IP'],
      flow: { from: 'client', to: 'router', label: 'SNAT', detail: ['192.168.1.10 → 198.51.100.7'], color: 'purple' }, focus: ['client', 'router', 'net'],
      cmds: [{ c: 'ip -4 addr show wlan0 | grep inet; curl -s https://ifconfig.me', o: '    inet 192.168.1.10/24 brd 192.168.1.255 scope global wlan0\n198.51.100.7', k: 'cli' }] },
    { t: 'Why NAT feels like a firewall', sub: 'No mapping, no entry',
      body: `<p>An inbound packet to <code>198.51.100.7:445</code> matches no translation entry, so the router drops it. This accidental protection is why home devices aren't directly reachable. It's not a security policy though: <b>UPnP</b> lets any device (or malware) open ports automatically, and IPv6 gives every device a global address, so a real firewall is still needed.</p>`,
      analogy: `The switchboard <b>can't route a call to an extension nobody asked for</b>.`,
      hook: `<b>NAT hides; it doesn't protect. Turn off UPnP.</b>`,
      words: ['inbound drop', 'UPnP', 'stateful firewall', 'IPv6 exposure'],
      flow: { from: 'visitor', to: 'router', label: 'DROP', detail: ['no mapping'], color: 'red' }, focus: ['visitor', 'net', 'router'],
      cmds: [{ c: '@internet nc -vz 198.51.100.7 445', o: 'nc: connect to 198.51.100.7 port 445 (tcp) timed out: Operation now in progress', k: 'cli' }] },
    { t: 'Port forwarding', sub: 'Destination NAT for a service',
      body: `<p>A port forward tells the router: "packets to public tcp/8443 go to 192.168.1.20:8080". Use a non-default public port if you like, forward only what you really need, and never expose SMB (445), RDP (3389), databases or admin panels: scanners find them within minutes. For private access, use a VPN (lesson 11) instead of forwards.</p>`,
      analogy: `Telling the switchboard: <b>"calls for extension 8443 go to Maria's desk"</b>.`,
      hook: `<b>Forward one service, not a whole machine.</b>`,
      words: ['port forward', 'DNAT', 'exposed service', 'Shodan', 'attack surface'],
      flow: { from: 'router', to: 'homelab', label: 'DNAT', detail: [':8443 → .20:8080'], color: 'green' }, focus: ['visitor', 'router', 'homelab'],
      cmds: [{ c: '@internet curl -s http://198.51.100.7:8443/', o: '<h1>Home lab dashboard</h1>', k: 'cli' }] },
    { t: 'NAT in AWS', sub: 'Internet gateway vs NAT gateway',
      body: `<p>Public subnets route <code>0.0.0.0/0</code> to an <b>internet gateway</b>, which does 1:1 NAT between an instance's private IP and its public/Elastic IP. Private subnets route to a <b>NAT gateway</b> (in a public subnet): outbound only, so instances can download updates but can't be reached from the internet. NAT gateways cost per hour and per GB; VPC endpoints avoid NAT for S3/DynamoDB traffic.</p>`,
      analogy: `IGW is a <b>front door</b>; NAT gateway is a <b>one-way exit</b>.`,
      hook: `<b>Private subnet → NAT GW → IGW.</b>`,
      words: ['internet gateway', 'NAT gateway', 'Elastic IP', 'private subnet', 'VPC endpoint'],
      flow: { from: 'net', to: 'visitor', label: 'IGW', detail: ['1:1 public IP'], color: 'amber' }, focus: ['net', 'router'],
      cmds: [{ c: 'aws ec2 describe-route-tables --route-table-ids rtb-0private --query "RouteTables[0].Routes[?DestinationCidrBlock==\'0.0.0.0/0\'].NatGatewayId"', o: '[\n    "nat-0a1b2c3d4e5f60718"\n]', k: 'aws' }] },
    { t: 'CGNAT and its quirks', sub: 'When even the router is NATed',
      body: `<p>Many ISPs (especially mobile and in the Philippines) use <b>carrier-grade NAT</b>: your router gets a <code>100.64.0.0/10</code> address and shares a public IP with hundreds of customers. Port forwards then don't work at all; the usual workaround is an outbound tunnel (VPN to a cloud server, Cloudflare Tunnel, Tailscale). You saw <code>100.64.0.1</code> as hop 2 in traceroute.</p>`,
      analogy: `Your company switchboard is itself behind <b>the building's switchboard</b>.`,
      hook: `<b>100.64.0.0/10 on the WAN = CGNAT.</b>`,
      words: ['CGNAT', '100.64.0.0/10', 'double NAT', 'reverse tunnel', 'Tailscale'],
      flow: { from: 'router', to: 'net', label: 'CGNAT', detail: ['100.64.x.x'], color: 'teal' }, focus: ['router', 'net'],
      cmds: [{ c: 'traceroute -n -m 2 8.8.8.8', o: ' 1  192.168.1.1  1.902 ms\n 2  100.64.0.1  8.711 ms', k: 'cli' }] }
  ],
  summary: { title: 'You know what the internet can see', sub: 'SNAT · inbound drop · forwards · AWS NAT · CGNAT', text: `<p>NAT rewrites outgoing private addresses to one public IP and drops unsolicited inbound traffic, which hides devices but isn't a policy. Forward only the single service you mean to publish, never SMB/RDP/databases, turn UPnP off, and use VPNs for private access. In AWS, IGWs and NAT gateways play the same roles.</p>` },
  quiz: [
    { q: 'curl ifconfig.me from your laptop shows 198.51.100.7, not 192.168.1.10. Why?', a: ['DNS', 'Your router source-NATs your traffic to its public IP', 'A proxy', 'IPv6'], c: 1, why: 'The server only sees the translated address.', w: ['No.', null, 'Not here.', 'No.'] },
    { q: 'Which port forward is most dangerous?', a: ['tcp 8443 → 192.168.1.20:8080 (web app)', 'tcp 445 → the NAS (SMB)', 'udp 51820 → WireGuard', 'tcp 443 → reverse proxy'], c: 1, why: 'SMB exposed to the internet is a ransomware favourite.', w: ['Reasonable if the app is secured.', null, 'VPNs are designed for this.', 'Normal for web.'] },
    { q: 'What lets private-subnet EC2 instances download updates without being reachable?', a: ['Internet gateway only', 'A NAT gateway', 'A security group', 'Route 53'], c: 1, why: 'Outbound-only translation.', w: ['That makes them public.', null, 'Filters, doesn\'t route.', 'DNS.'] },
    { q: 'Your router\'s WAN IP is 100.64.12.9 and port forwards never work. Why?', a: ['UPnP is off', 'Carrier-grade NAT: your ISP NATs you again', 'Wrong DNS', 'MTU'], c: 1, why: 'Use an outbound tunnel instead.', w: ['Unrelated.', null, 'Unrelated.', 'Unrelated.'] }
  ],
  challenge: {
    task: 'Someone forwarded SMB and RDP to the internet and left UPnP on. Remove those, turn UPnP off, and publish only the home-lab app: public tcp 8443 → 192.168.1.20:8080. Prove it: curl https://ifconfig.me shows your public IP, @internet can load http://198.51.100.7:8443/ and gets a timeout on 445. No MEDIUM+ findings.',
    starter: `router:
  upnp: true
  port_forwards:
    - tcp 445 -> 192.168.1.50:445
    - tcp 3389 -> 192.168.1.20:3389
run: |
  curl -s https://ifconfig.me
  @internet nc -vz 198.51.100.7 445
`,
    hint: `router:
  upnp: false
  port_forwards:
    - tcp 8443 -> 192.168.1.20:8080
run: |
  ip addr
  curl -s https://ifconfig.me
  @internet curl -s http://198.51.100.7:8443/
  @internet nc -vz 198.51.100.7 445
`,
    check: r => { if (N.why(r)) return N.why(r); const i = N.cmd(r, /^curl .*ifconfig\.me/); if (!i || (i.data.body || '').trim() !== '198.51.100.7') return 'curl -s https://ifconfig.me should show your public (NAT) IP 198.51.100.7';
      const w = r.results.find(x => x.from === 'internet' && /^curl .*198\.51\.100\.7:8443/.test(x.cmd)); if (!w || w.data.status !== 200) return 'from @internet, http://198.51.100.7:8443/ must load the home-lab app (port forward tcp 8443 -> 192.168.1.20:8080)';
      const s = r.results.find(x => x.from === 'internet' && /^nc .*198\.51\.100\.7 445/.test(x.cmd)); if (!s || s.data.status !== 'timeout') return 'from @internet, nc -vz 198.51.100.7 445 must time out'; const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Everything so far travels readable by anyone in the path. Next: <b>TLS</b>, the protocol that encrypts and authenticates almost everything else.`,
  cheat: [['curl ifconfig.me', 'your public IP'], ['tcp 8443 -> 192.168.1.20:8080', 'port forward'], ['never forward 445 / 3389 / DBs', 'rule'], ['upnp: false', 'no auto-open ports'], ['private subnet → NAT GW → IGW', 'AWS'], ['100.64.0.0/10', 'CGNAT']]
});
