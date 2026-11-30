window.DKIM_KEY = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAs7Rk2qLd9X4mWp8vTz1YbHc6uFeD3jGk0aMqVx5RtyUnQ2wE9rK7pL1sZ4cB8dF0gH6jM3nP5qS2tV7wX9yA1bC4eD6fG8hJ0kL2mN4pQ6rS8tU0vW2xY4zA6bC8dE0fG2hI4jK6lM8nO0pQ2rS4tU6vW8xY0zIDAQAB';
window.ZONE_BASE = `    @        A      203.0.113.10
    www      CNAME  @
    api      A      203.0.113.10
    mail     A      203.0.113.25
    @        MX     10 mail
    bastion  A      203.0.113.20
    vpn      A      203.0.113.30
    mqtt     A      203.0.113.40
    @        NS     ns1
    ns1      A      203.0.113.53`;
window.WEB_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'screen', label: 'Browser', sub: 'h2 · h3 · ws' },
  { id: 'tcp', x: 330, y: 110, icon: 'pipe', label: 'TCP + TLS', sub: 'HTTP/1.1 · HTTP/2' },
  { id: 'quic', x: 330, y: 400, icon: 'pipe', label: 'QUIC (UDP 443)', sub: 'HTTP/3' },
  { id: 'nginx', x: 580, y: 250, icon: 'gear', label: 'nginx', sub: 'ALPN · Alt-Svc · Upgrade' },
  { id: 'app', x: 810, y: 250, icon: 'server', label: 'app', sub: 'REST + /ws' }
], edges: [{ a: 'client', b: 'tcp' }, { a: 'client', b: 'quic' }, { a: 'tcp', b: 'nginx' }, { a: 'quic', b: 'nginx' }, { a: 'nginx', b: 'app' }] };
window.MAIL_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 80, y: 250, icon: 'laptop', label: 'Mail app (MUA)', sub: 'raul@shelter.example' },
  { id: 'mta', x: 320, y: 110, icon: 'server', label: 'mail.shelter.example', sub: 'Postfix 25/587 · Dovecot 993' },
  { id: 'spam', x: 320, y: 400, icon: 'bug', label: 'Spammer', sub: 'tries to relay' },
  { id: 'dns', x: 560, y: 400, icon: 'globe', label: 'DNS', sub: 'MX · SPF · DKIM · DMARC' },
  { id: 'gmail', x: 800, y: 110, icon: 'server', label: 'mx.gmail.example', sub: 'receiving MTA' },
  { id: 'inbox', x: 800, y: 400, icon: 'users', label: "Bob's inbox", sub: 'IMAP / POP3' }
], edges: [{ a: 'client', b: 'mta' }, { a: 'spam', b: 'mta' }, { a: 'mta', b: 'gmail' }, { a: 'gmail', b: 'dns' }, { a: 'gmail', b: 'inbox' }, { a: 'mta', b: 'dns' }] };
window.FILES_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'msi', sub: '192.168.1.10' },
  { id: 'sniffer', x: 330, y: 420, icon: 'eye', label: 'Anyone on the Wi-Fi', sub: 'reads plaintext' },
  { id: 'ftp', x: 560, y: 90, icon: 'folder', label: 'FTP :21', sub: 'plaintext' },
  { id: 'sftp', x: 560, y: 250, icon: 'lock', label: 'SFTP :22', sub: 'inside SSH' },
  { id: 'smb', x: 560, y: 410, icon: 'folder', label: 'SMB :445', sub: 'SMB3 + encryption' },
  { id: 'nas', x: 810, y: 250, icon: 'disk', label: 'NAS', sub: '192.168.1.50' }
], edges: [{ a: 'client', b: 'ftp' }, { a: 'client', b: 'sftp' }, { a: 'client', b: 'smb' }, { a: 'ftp', b: 'nas' }, { a: 'sftp', b: 'nas' }, { a: 'smb', b: 'nas' }, { a: 'client', b: 'sniffer' }] };
window.IOT_SCENE = { type: 'graph', nodes: [
  { id: 'sensor', x: 90, y: 110, icon: 'cpu', label: 'sensor-01', sub: 'publishes temps' },
  { id: 'dash', x: 90, y: 400, icon: 'screen', label: 'dashboard', sub: 'subscribes sensors/#' },
  { id: 'broker', x: 380, y: 250, icon: 'pipe', label: 'MQTT broker', sub: 'mqtt.shelter.example:8883' },
  { id: 'acl', x: 600, y: 110, icon: 'shield', label: 'ACL', sub: 'who may publish where' },
  { id: 'grpc', x: 820, y: 400, icon: 'api', label: 'gRPC API', sub: 'HTTP/2 + protobuf' }
], edges: [{ a: 'sensor', b: 'broker' }, { a: 'broker', b: 'dash' }, { a: 'broker', b: 'acl' }, { a: 'dash', b: 'grpc' }] };

/* ============ 13 HTTP/2, HTTP/3, WEBSOCKET ============ */
LESSONS.push({
  id: 'http-modern', num: 13, cat: 'app', layer: 6, mins: 16, lab: 'net',
  title: 'HTTP/2, HTTP/3 & WebSocket', short: 'ALPN, QUIC over UDP and long-lived connections',
  overview: `<p>HTTP's meaning hasn't changed in decades, but its transport has. <b>HTTP/2</b> (negotiated during the TLS handshake with <b>ALPN</b> "h2") multiplexes many requests over one TCP connection. <b>HTTP/3</b> runs over <b>QUIC</b> on <b>UDP 443</b>, merging transport and TLS handshakes and surviving packet loss and network changes; servers advertise it with <code>Alt-Svc: h3</code>. <b>WebSocket</b> upgrades an HTTP/1.1 connection (<code>101 Switching Protocols</code>) into a two-way channel for chat, live dashboards and AI streaming.</p>`,
  hook: `<b>"h2 over TCP, h3 over UDP, ws via Upgrade."</b>`,
  why: `CloudFront, ALBs and API Gateway support these; turning them on (and opening UDP 443) is a free performance win. WebSockets through a reverse proxy fail unless the proxy forwards the Upgrade headers, a classic support ticket.`,
  scene: WEB_SCENE,
  steps: [
    { t: 'HTTP/1.1 limits', sub: 'One request at a time per connection',
      body: `<p>HTTP/1.1 sends a request and waits for the response; browsers open ~6 connections per host to work around it, and a slow response blocks the ones behind it (<b>head-of-line blocking</b>). Headers repeat in plain text on every request.</p>`,
      analogy: `A <b>single checkout lane</b>: everyone waits for the person with the full trolley.`,
      hook: `<b>1.1 = one at a time per connection.</b>`,
      words: ['HTTP/1.1', 'keep-alive', 'head-of-line blocking', 'connection limit'],
      flow: { from: 'client', to: 'tcp', label: '1.1', detail: ['request → wait → response'], color: 'amber' }, focus: ['client', 'tcp'],
      cmds: [{ c: 'curl -sI --http1.1 https://shelter.example | head -1', o: 'HTTP/1.1 200 OK', k: 'cli' }] },
    { t: 'HTTP/2 and ALPN', sub: 'Streams over one connection',
      body: `<p>HTTP/2 is binary: requests become numbered <b>streams</b> of frames interleaved on one TLS connection, headers are compressed (HPACK) and servers can prioritise. Client and server agree on it inside the TLS handshake via <b>ALPN</b>: the client offers <code>h2,http/1.1</code>, the server picks. If the server only lists <code>http/1.1</code>, you silently get 1.1.</p>`,
      analogy: `<b>Many lanes</b> on the same highway, each car labelled with its trip.`,
      hook: `<b>ALPN picks h2 during the TLS handshake.</b>`,
      words: ['HTTP/2', 'ALPN', 'stream', 'frame', 'multiplexing', 'HPACK'],
      flow: { from: 'tcp', to: 'nginx', label: 'h2', detail: ['streams 1,3,5'], color: 'blue' }, focus: ['tcp', 'nginx'],
      cmds: [{ c: 'curl -sv --http2 https://shelter.example -o /dev/null 2>&1 | grep ALPN', o: '* ALPN: curl offers h2,http/1.1\n* ALPN: server accepted h2', k: 'cli' }] },
    { t: 'HTTP/3 and QUIC', sub: 'UDP 443, 1-RTT, connection migration',
      body: `<p>QUIC builds reliability, ordering and TLS 1.3 encryption on top of <b>UDP</b>, so a new connection needs one round trip, a lost packet only delays its own stream, and connections survive Wi-Fi → 4G switches (connection IDs, not IP:port). Browsers first connect over TCP, see <code>Alt-Svc: h3=":443"</code>, then try QUIC. Firewalls must allow <b>UDP 443</b>; if blocked, clients fall back to TCP.</p>`,
      analogy: `A courier who <b>keeps the same tracking number</b> when switching trucks.`,
      hook: `<b>Alt-Svc advertises h3; open UDP 443.</b>`,
      words: ['HTTP/3', 'QUIC', 'UDP 443', 'Alt-Svc', 'connection migration', '0-RTT'],
      flow: { from: 'quic', to: 'nginx', label: 'h3', detail: ['QUIC Initial → UDP 443'], color: 'teal' }, focus: ['client', 'quic', 'nginx'],
      cmds: [{ c: 'curl -sI --http3-only https://shelter.example | head -1', o: 'HTTP/3 200', k: 'cli' }] },
    { t: 'WebSocket', sub: 'Upgrade: websocket → 101',
      body: `<p>The client sends a normal GET with <code>Upgrade: websocket</code>, <code>Connection: Upgrade</code> and a random <code>Sec-WebSocket-Key</code>; the server replies <b>101 Switching Protocols</b> and both sides exchange framed messages in either direction until one closes. Alternatives: Server-Sent Events (one-way, used by many AI streaming APIs) and HTTP/2 streams.</p>`,
      analogy: `Turning a <b>letter exchange into a phone call</b>.`,
      hook: `<b>Upgrade + Connection headers → 101.</b>`,
      words: ['WebSocket', 'Upgrade', '101 Switching Protocols', 'Sec-WebSocket-Key', 'SSE', 'wss://'],
      flow: { from: 'client', to: 'app', label: 'WS', detail: ['101 Switching Protocols'], color: 'purple' }, focus: ['client', 'nginx', 'app'],
      cmds: [{ c: 'websocat wss://shelter.example/ws', o: '(connected: HTTP/1.1 101 Switching Protocols)\n> ping\npong: 3 pets available', k: 'cli' }] },
    { t: 'Proxies and WebSockets', sub: 'Forward the Upgrade',
      body: `<p><code>Upgrade</code> and <code>Connection</code> are hop-by-hop headers: a reverse proxy drops them unless told otherwise, so the app never sees the upgrade and answers 400. In nginx: <code>proxy_http_version 1.1; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade";</code> plus a longer <code>proxy_read_timeout</code>. ALBs support WebSockets natively; API Gateway has a WebSocket API type.</p>`,
      analogy: `The receptionist must <b>pass on</b> "please call me back on this line".`,
      hook: `<b>nginx: Upgrade + Connection "upgrade".</b>`,
      words: ['hop-by-hop headers', 'proxy_http_version 1.1', 'proxy_read_timeout', 'API Gateway WebSocket API'],
      flow: { from: 'nginx', to: 'app', label: 'UPGRADE', detail: ['headers forwarded'], color: 'green' }, focus: ['nginx', 'app'],
      cmds: [{ c: 'location /ws {\n  proxy_pass http://127.0.0.1:8080;\n  proxy_http_version 1.1;\n  proxy_set_header Upgrade $http_upgrade;\n  proxy_set_header Connection "upgrade";\n  proxy_read_timeout 3600s;\n}', o: '', k: 'conf', f: 'nginx.conf' }] }
  ],
  summary: { title: 'You speak modern HTTP', sub: '1.1 · h2 · h3 · WebSocket', text: `<p>HTTP/2 multiplexes streams over one TLS connection (negotiated by ALPN); HTTP/3 does the same over QUIC on UDP 443, advertised by Alt-Svc. WebSockets upgrade an HTTP/1.1 connection into a two-way channel, and reverse proxies must forward the Upgrade headers for it to work.</p>` },
  quiz: [
    { q: 'How do client and server agree on HTTP/2?', a: ['A DNS record', 'ALPN inside the TLS handshake', 'A 101 response', 'The URL scheme h2://'], c: 1, why: 'The client offers h2,http/1.1 and the server chooses.', w: ['No (HTTPS records can hint, but ALPN decides).', null, 'That\'s WebSocket.', 'No such scheme.'] },
    { q: 'HTTP/3 doesn\'t work but HTTP/2 does. Most likely?', a: ['DNS', 'UDP 443 blocked or HTTP/3 not enabled', 'Expired cert', 'Wrong MX'], c: 1, why: 'QUIC needs UDP 443.', w: ['Same name works for h2.', null, 'Would break h2 too.', 'Unrelated.'] },
    { q: 'Which response completes a WebSocket handshake?', a: ['200 OK', '101 Switching Protocols', '301', '426'], c: 1, why: '101 switches the connection.', w: ['No.', null, 'No.', '426 asks you to upgrade.'] },
    { q: 'WebSockets work locally but get 400 behind nginx. Fix?', a: ['Enable HTTP/3', 'Forward Upgrade and Connection headers with HTTP/1.1 to the backend', 'Increase TTL', 'Use port 8080'], c: 1, why: 'They\'re hop-by-hop and dropped by default.', w: ['Unrelated.', null, 'Unrelated.', 'Bypasses the proxy.'] }
  ],
  challenge: {
    task: 'The site only speaks HTTP/1.1, HTTP/3 is off and WebSockets fail behind nginx. Enable h2 in ALPN, enable HTTP/3 and allow UDP 443 in the web security group, and forward WebSocket upgrades. Prove: curl --http2 gets HTTP/2, curl --http3-only gets HTTP/3, and websocat wss://shelter.example/ws connects (101).',
    starter: `http:
  web:
    alpn: [http/1.1]
    http3: false
proxy:
  reverse:
    websocket_upgrade: false
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
run: |
  curl -sI --http2 https://shelter.example
  curl -sI --http3-only https://shelter.example
  websocat wss://shelter.example/ws
`,
    hint: `http:
  web:
    alpn: [h2, http/1.1]
    http3: true
proxy:
  reverse:
    websocket_upgrade: true
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - udp 443 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
run: |
  curl -sI --http2 https://shelter.example
  curl -sI --http3-only https://shelter.example
  websocat wss://shelter.example/ws
`,
    check: r => { if (N.why(r)) return N.why(r); const h2 = N.cmd(r, /--http2/); if (!h2 || h2.data.version !== 'HTTP/2') return 'curl -sI --http2 must negotiate HTTP/2 (add h2 to alpn)'; const h3 = N.cmd(r, /--http3/); if (!h3 || h3.data.version !== 'HTTP/3') return 'curl -sI --http3-only must use HTTP/3' + (h3 && h3.data.error ? ': ' + h3.data.error : '');
      const ws = N.cmd(r, /^websocat/); if (!ws || ws.data.status !== 101) return 'websocat wss://shelter.example/ws must get 101 Switching Protocols (websocket_upgrade: true)'; return true; } },
  next: `Now the oldest internet application still everywhere: <b>email</b>, with SMTP, IMAP and POP3.`,
  cheat: [['curl --http2 / --http3-only', 'force a version'], ['ALPN h2,http/1.1', 'negotiate h2'], ['Alt-Svc: h3=":443"', 'advertise h3'], ['open udp/443', 'QUIC'], ['Upgrade: websocket → 101', 'WebSocket'], ['proxy_set_header Upgrade / Connection', 'nginx']]
});

/* ============ 14 EMAIL ============ */
LESSONS.push({
  id: 'email', num: 14, cat: 'app', layer: 6, mins: 17, lab: 'net',
  title: 'Email: SMTP, IMAP & POP3', short: 'Sending, relaying and reading mail',
  overview: `<p>Email uses different protocols for different jobs. Your mail app <b>submits</b> mail to your server with <b>SMTP</b> on port <b>587</b> (STARTTLS + authentication). Servers <b>relay</b> mail to each other with SMTP on port <b>25</b>, finding the destination through <b>MX</b> records. You <b>read</b> mail with <b>IMAP</b> (synced folders, port 993 with TLS) or the older <b>POP3</b> (download and delete, 995/110). A server that relays for anyone is an <b>open relay</b>, and spammers find those within hours.</p>`,
  hook: `<b>"587 to send, 25 between servers, 993 to read."</b>`,
  why: `Automations and apps send email constantly (SES, SendGrid, GHL, n8n). Knowing submission vs relay, STARTTLS and why an open relay gets your IP blocklisted helps you debug delivery and secure mail servers.`,
  scene: MAIL_SCENE,
  steps: [
    { t: 'The journey of a message', sub: 'MUA → MSA → MTA → MDA → MUA',
      body: `<p>Your app (MUA) submits to your server's submission agent (port 587, authenticated). Your MTA looks up the recipient domain's <b>MX</b> record and connects to it on port 25. The receiving MTA checks the message and delivers it to the mailbox (MDA); the recipient's app fetches it with IMAP or POP3. Each hop adds a <code>Received:</code> header.</p>`,
      analogy: `<b>Post box → your post office → their post office → their letterbox.</b>`,
      hook: `<b>Submit 587 · relay 25 · read 993.</b>`,
      words: ['MUA', 'MSA', 'MTA', 'MDA', 'MX lookup', 'Received header'],
      flow: { from: 'client', to: 'mta', label: '587', detail: ['STARTTLS + AUTH'], color: 'purple' }, focus: ['client', 'mta', 'gmail', 'inbox'],
      cmds: [{ c: 'dig +short MX gmail.example', o: '5 mx.gmail.example.', k: 'cli' }] },
    { t: 'An SMTP conversation', sub: 'EHLO, MAIL FROM, RCPT TO, DATA',
      body: `<p>SMTP is a text protocol: the server greets (<code>220</code>), the client says <code>EHLO</code> and gets the extensions list (STARTTLS, AUTH, SIZE), then <code>MAIL FROM:&lt;sender&gt;</code> (the <b>envelope</b> sender), <code>RCPT TO:&lt;recipient&gt;</code>, <code>DATA</code>, the headers and body, and a lone <code>.</code>. 2xx = OK, 4xx = try later, 5xx = permanent failure. <code>swaks</code> is the Swiss army knife for testing it.</p>`,
      analogy: `Filling in a <b>courier form line by line</b> with a clerk who stamps each line.`,
      hook: `<b>Envelope (MAIL FROM) ≠ header (From:).</b>`,
      words: ['SMTP', 'EHLO', 'MAIL FROM', 'RCPT TO', 'DATA', 'envelope sender', 'swaks'],
      flow: { from: 'mta', to: 'gmail', label: 'SMTP 25', detail: ['EHLO · MAIL · RCPT · DATA'], color: 'blue' }, focus: ['mta', 'gmail'],
      cmds: [{ c: 'swaks --to bob@gmail.example --from raul@shelter.example --server mail.shelter.example:587 --tls --auth-user raul --auth-password "$MAIL_PASS"', o: '<-  220 mail.shelter.example ESMTP Postfix (Ubuntu)\n -> EHLO msi\n -> STARTTLS\n<-  220 2.0.0 Ready to start TLS\n ~> AUTH PLAIN AHJhdWwA****\n<~  235 2.7.0 Authentication successful\n ~> MAIL FROM:<raul@shelter.example>\n ~> RCPT TO:<bob@gmail.example>\n<~  250 2.0.0 Ok: queued as 4QzX12', k: 'cli' }] },
    { t: 'STARTTLS and submission', sub: 'Encrypt before you authenticate',
      body: `<p>Ports 25 and 587 start in plain text and upgrade with <code>STARTTLS</code>. If STARTTLS is only <i>optional</i>, a client (or a downgrade attacker) can send <code>AUTH PLAIN</code> with the password in base64, readable by anyone on the path. Require TLS before AUTH on submission (<code>smtpd_tls_auth_only = yes</code>); port 465 is "implicit TLS" submission.</p>`,
      analogy: `Never <b>say your PIN out loud</b> before closing the booth door.`,
      hook: `<b>STARTTLS required · AUTH only after TLS.</b>`,
      words: ['STARTTLS', 'port 587', 'port 465', 'AUTH PLAIN', 'smtpd_tls_auth_only', 'downgrade attack'],
      flow: { from: 'client', to: 'mta', label: 'TLS', detail: ['then AUTH'], color: 'green' }, focus: ['client', 'mta'],
      cmds: [{ c: 'swaks --to bob@gmail.example --server mail.shelter.example:587 --auth-user raul --auth-password "$MAIL_PASS"', o: ' -> MAIL FROM:<raul@shelter.example>\n<-  530 5.7.0 Must issue a STARTTLS command first', k: 'err' }] },
    { t: 'Open relays', sub: 'Never relay for strangers',
      body: `<p>Your server should accept mail <b>for</b> your domains from anyone (that's inbound), but relay mail <b>to other domains</b> only for authenticated users. An open relay lets spammers send millions of messages through you; within hours your IP lands on blocklists (Spamhaus) and even legitimate mail bounces. Test from outside: relaying to gmail.example without auth must get <code>554 Relay access denied</code>.</p>`,
      analogy: `A post office that <b>posts anyone's parcels for free</b> under its own name.`,
      hook: `<b>Relay only for authenticated users.</b>`,
      words: ['open relay', 'Relay access denied', 'blocklist', 'Spamhaus', 'smtpd_relay_restrictions'],
      flow: { from: 'spam', to: 'mta', label: 'RELAY?', detail: ['554 denied'], color: 'red' }, focus: ['spam', 'mta'],
      cmds: [{ c: '@internet swaks --to victim@gmail.example --from promo@spam.example --server mail.shelter.example', o: ' -> RCPT TO:<victim@gmail.example>\n<-  554 5.7.1 <victim@gmail.example>: Relay access denied', k: 'cli' }] },
    { t: 'Reading mail: IMAP vs POP3', sub: 'Sync vs download',
      body: `<p><b>IMAP</b> keeps mail on the server and syncs folders and read flags across devices (993 with TLS). <b>POP3</b> downloads (and often deletes) mail to one device (995 with TLS). Plaintext 143/110 should be disabled or only allow STARTTLS. Cloud equivalents: Amazon WorkMail, or SES for sending only; most automations send via an API or SMTP on 587.</p>`,
      analogy: `IMAP is <b>reading in the library</b>; POP3 is <b>taking the book home</b>.`,
      hook: `<b>IMAPS 993 · no plaintext 110/143.</b>`,
      words: ['IMAP', 'IMAPS 993', 'POP3', 'POP3S 995', 'Dovecot', 'Amazon SES'],
      flow: { from: 'gmail', to: 'inbox', label: 'IMAP', detail: ['993 TLS'], color: 'amber' }, focus: ['gmail', 'inbox'],
      cmds: [{ c: 'openssl s_client -connect mail.shelter.example:993 -quiet', o: 'depth=0 CN=mail.shelter.example\nverify return:1\n* OK [CAPABILITY IMAP4rev1 SASL-IR LOGIN-REFERRALS ID ENABLE IDLE LITERAL+ AUTH=PLAIN] Dovecot (Ubuntu) ready.', k: 'cli' }] }
  ],
  summary: { title: 'You know how mail moves', sub: 'submission · relay · STARTTLS · IMAP/POP3', text: `<p>Clients submit on 587 with STARTTLS and authentication, servers relay on 25 to the MX of the recipient's domain, and users read with IMAPS on 993. Require TLS before AUTH, never relay for unauthenticated senders, and turn off plaintext POP3/IMAP.</p>` },
  quiz: [
    { q: 'Which port should a mail app use to send through your server?', a: ['25', '587 (STARTTLS + auth)', '110', '993'], c: 1, why: 'Submission port; 25 is for server-to-server.', w: ['Often blocked by ISPs for clients.', null, 'POP3.', 'IMAPS.'] },
    { q: 'An outsider relays mail to gmail.example through your server without logging in, and it\'s accepted. Problem?', a: ['DNS TTL', 'Open relay', 'Missing IMAP', 'Wrong MX for gmail'], c: 1, why: 'Only authenticated users may relay to external domains.', w: ['No.', null, 'No.', 'No.'] },
    { q: 'Why must STARTTLS come before AUTH?', a: ['Speed', 'AUTH PLAIN sends the password in base64, readable without TLS', 'SMTP requires it', 'For IMAP'], c: 1, why: 'Base64 is encoding, not encryption.', w: ['No.', null, 'It\'s a security setting.', 'No.'] },
    { q: 'IMAP vs POP3?', a: ['IMAP is for sending', 'IMAP syncs mail on the server across devices; POP3 downloads to one device', 'POP3 is encrypted, IMAP isn\'t', 'They are identical'], c: 1, why: 'Both read mail; IMAP keeps it on the server.', w: ['SMTP sends.', null, 'Both have TLS variants.', 'No.'] }
  ],
  challenge: {
    task: 'The mail server is an open relay, allows submission without TLS or a login, and exposes plaintext POP3/IMAP. Fix it: relay only for authenticated users, STARTTLS required and auth on submission, POP3 and plain IMAP off (and their firewall rules removed: keep 25, 587, 993). Prove: @internet relaying to gmail.example is denied (554), authenticated submission on 587 with --tls succeeds (use $MAIL_PASS, never a literal password), IMAPS 993 greets you, and port 110 times out. No MEDIUM+ findings.',
    starter: `mail:
  relay: open
  submission:
    starttls: optional
    auth: false
  pop3: true
  plain_imap: true
firewall:
  mail:
    - tcp 25 from 0.0.0.0/0
    - tcp 110 from 0.0.0.0/0
    - tcp 143 from 0.0.0.0/0
    - tcp 587 from 0.0.0.0/0
    - tcp 993 from 0.0.0.0/0
run: |
  @internet swaks --to victim@gmail.example --from promo@spam.example --server mail.shelter.example
`,
    hint: `mail:
  relay: authenticated-only
  submission:
    starttls: required
    auth: true
  pop3: false
  plain_imap: false
firewall:
  mail:
    - tcp 25 from 0.0.0.0/0
    - tcp 587 from 0.0.0.0/0
    - tcp 993 from 0.0.0.0/0
run: |
  @internet swaks --to victim@gmail.example --from promo@spam.example --server mail.shelter.example
  swaks --to bob@gmail.example --from raul@shelter.example --server mail.shelter.example:587 --tls --auth-user raul --auth-password $MAIL_PASS
  openssl s_client -connect mail.shelter.example:993
  nc -vz mail.shelter.example 110
`,
    check: r => { if (N.why(r)) return N.why(r); const sp = r.results.find(x => x.from === 'internet' && /^swaks/.test(x.cmd)); if (!sp || sp.data.queued || sp.data.code !== 554) return 'from @internet, relaying to victim@gmail.example must be denied with 554';
      const sub = r.results.find(x => x.from === 'client' && /^swaks .*587/.test(x.cmd)); if (!sub || !sub.data.queued || !sub.data.enc || !sub.data.authed) return 'submit from your laptop on 587 with --tls and --auth-user raul --auth-password $MAIL_PASS: it must be queued';
      const im = N.cmd(r, /^openssl .*:993/); if (!im || !/Dovecot/.test(im.out)) return 'openssl s_client -connect mail.shelter.example:993 must show the IMAP greeting'; const p = N.cmd(r, /^nc .*mail.* 110/); if (!p || p.data.status !== 'timeout') return 'nc -vz mail.shelter.example 110 must time out (POP3 off, firewall closed)';
      const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Your server is safe, but anyone can still <i>pretend</i> to be shelter.example. Next: <b>SPF, DKIM and DMARC</b>.`,
  cheat: [['587 submit · 25 relay · 993 IMAPS · 995 POP3S', 'ports'], ['EHLO · MAIL FROM · RCPT TO · DATA · .', 'SMTP dialogue'], ['swaks --to … --server host:587 --tls --auth-user …', 'test SMTP'], ['openssl s_client -starttls smtp -connect host:587', 'inspect STARTTLS'], ['554 Relay access denied', 'not an open relay'], ['smtpd_tls_auth_only = yes', 'TLS before AUTH']]
});

/* ============ 15 EMAIL AUTH ============ */
LESSONS.push({
  id: 'email-auth', num: 15, cat: 'app', layer: 4, mins: 17, lab: 'net',
  title: 'SPF, DKIM & DMARC', short: 'Stop people sending mail as you',
  overview: `<p>SMTP lets anyone write <code>From: ceo@shelter.example</code>. Three DNS-based standards fix that. <b>SPF</b> (TXT at the domain) lists which servers may send for it. <b>DKIM</b> signs each message; receivers verify the signature with the public key published at <code>selector._domainkey</code>. <b>DMARC</b> (TXT at <code>_dmarc</code>) requires that SPF or DKIM pass <i>and align</i> with the visible From domain, tells receivers what to do when they don't (<code>none</code>, <code>quarantine</code>, <code>reject</code>), and sends you reports.</p>`,
  hook: `<b>"SPF: who may send. DKIM: was it signed. DMARC: what to do if not."</b>`,
  why: `CEO-fraud and invoice phishing rely on spoofed domains. Gmail and Yahoo require SPF, DKIM and DMARC for bulk senders, and SES, Google Workspace, GHL and HubSpot all ask you to publish these records. It's a favourite GRC and cloud-security interview topic.`,
  scene: MAIL_SCENE,
  steps: [
    { t: 'The spoofing problem', sub: 'From: is just text',
      body: `<p>The envelope sender (<code>MAIL FROM</code>) and the visible <code>From:</code> header can be anything. Without authentication records, a receiver can't tell your real mail server from an attacker's VPS sending "Please pay invoice #4471" as your CEO. Business email compromise costs companies billions every year.</p>`,
      analogy: `Anyone can write <b>your return address</b> on an envelope.`,
      hook: `<b>Without DMARC, spoofs reach the inbox.</b>`,
      words: ['spoofing', 'business email compromise', 'envelope from', 'header from', 'phishing'],
      flow: { from: 'spam', to: 'gmail', label: 'SPOOF', detail: ['From: ceo@shelter.example'], color: 'red' }, focus: ['spam', 'gmail'],
      cmds: [{ c: '@internet swaks --to bob@gmail.example --from ceo@shelter.example --server mx.gmail.example', o: '=== Authentication-Results: mx.gmail.example; spf=none; dkim=none; dmarc=none (no policy published)\n<-  250 2.0.0 OK - delivered to inbox', k: 'err' }] },
    { t: 'SPF', sub: 'Authorised sending IPs',
      body: `<p>A TXT record at the domain: <code>v=spf1 mx include:amazonses.com -all</code>. Mechanisms (<code>ip4:</code>, <code>a</code>, <code>mx</code>, <code>include:</code>) list who may send; the ending decides the rest: <code>-all</code> fail, <code>~all</code> softfail, <code>?all</code> neutral, <code>+all</code> "anyone" (never!). SPF checks the <b>envelope</b> domain and breaks on forwarding, and there's a limit of 10 DNS lookups.</p>`,
      analogy: `A <b>list of post offices</b> allowed to stamp your letters.`,
      hook: `<b>One SPF record, ending in -all.</b>`,
      words: ['SPF', 'v=spf1', 'include:', '-all', '~all', '10 lookup limit'],
      flow: { from: 'gmail', to: 'dns', label: 'TXT', detail: ['v=spf1 mx -all'], color: 'blue' }, focus: ['gmail', 'dns'],
      cmds: [{ c: 'dig +short TXT shelter.example', o: '"v=spf1 mx -all"', k: 'cli' }] },
    { t: 'DKIM', sub: 'A signature on every message',
      body: `<p>Your MTA signs selected headers and the body with a private key and adds <code>DKIM-Signature: d=shelter.example; s=s1; …</code>. The receiver fetches the public key from <code>s1._domainkey.shelter.example</code> (TXT <code>v=DKIM1; k=rsa; p=…</code>) and verifies. DKIM survives forwarding. Rotate keys by publishing a new selector, and use 2048-bit keys.</p>`,
      analogy: `A <b>wax seal</b> whose stamp design is published in the town hall.`,
      hook: `<b>selector._domainkey holds the public key.</b>`,
      words: ['DKIM', 'selector', '_domainkey', 'DKIM-Signature', 'd=', 'key rotation'],
      flow: { from: 'mta', to: 'dns', label: 'KEY', detail: ['s1._domainkey'], color: 'purple' }, focus: ['mta', 'dns', 'gmail'],
      cmds: [{ c: '@mail cat /etc/opendkim/keys/s1.txt', o: 's1._domainkey  TXT  v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAs7Rk2qLd9X4m…', k: 'cli' }] },
    { t: 'DMARC', sub: 'Alignment, policy, reports',
      body: `<p><code>_dmarc.shelter.example TXT "v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example"</code>. A message passes DMARC if SPF or DKIM passes <b>with the same domain as the From: header</b> (alignment). <code>p=none</code> only monitors, <code>quarantine</code> sends failures to spam, <code>reject</code> refuses them. Roll out: <code>none</code> with reports → fix all legitimate senders → <code>quarantine</code> → <code>reject</code>.</p>`,
      analogy: `The town hall notice: <b>"letters claiming to be from us without our seal: burn them"</b>.`,
      hook: `<b>none → quarantine → reject.</b>`,
      words: ['DMARC', 'alignment', 'p=none', 'p=quarantine', 'p=reject', 'rua reports'],
      flow: { from: 'gmail', to: 'inbox', label: 'POLICY', detail: ['dmarc=fail → reject'], color: 'green' }, focus: ['gmail', 'dns', 'inbox'],
      cmds: [{ c: 'dig +short TXT _dmarc.shelter.example', o: '"v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example"', k: 'cli' }] },
    { t: 'Reading Authentication-Results', sub: 'Debug like a mail admin',
      body: `<p>Receivers add a header like <code>Authentication-Results: mx.gmail.example; spf=pass smtp.mailfrom=shelter.example; dkim=pass header.d=shelter.example; dmarc=pass (p=REJECT)</code>. Use it to debug: SPF fail means a sender isn't in your record (add the include for SES/GHL/HubSpot); DKIM fail means a wrong or missing key; DMARC fail with both "pass" means misalignment. Also publish MTA-STS and BIMI later.</p>`,
      analogy: `The <b>inspection stamp</b> on a delivered parcel.`,
      hook: `<b>Read spf= dkim= dmarc= first.</b>`,
      words: ['Authentication-Results', 'alignment failure', 'include:amazonses.com', 'MTA-STS', 'BIMI'],
      flow: { from: 'mta', to: 'gmail', label: 'SIGNED', detail: ['dkim=pass dmarc=pass'], color: 'teal' }, focus: ['mta', 'gmail', 'inbox'],
      cmds: [{ c: '@mail swaks --to bob@gmail.example --from raul@shelter.example --server mx.gmail.example', o: '=== Authentication-Results: mx.gmail.example; spf=pass smtp.mailfrom=shelter.example; dkim=pass header.d=shelter.example; dmarc=pass (p=REJECT) header.from=shelter.example\n<-  250 2.0.0 OK - delivered to inbox', k: 'cli' }] }
  ],
  summary: { title: 'Nobody else can send as you', sub: 'SPF · DKIM · DMARC · results', text: `<p>SPF lists the servers allowed to send for your domain, DKIM signs messages with a key published in DNS, and DMARC requires an aligned pass and tells receivers to quarantine or reject the rest, with reports so you can find every legitimate sender first.</p>` },
  quiz: [
    { q: 'Which record tells receivers what to do with mail that fails authentication?', a: ['SPF', 'DKIM', 'DMARC', 'MX'], c: 2, why: 'DMARC carries the policy (none/quarantine/reject).', w: ['Lists senders.', 'Signs messages.', null, 'Routes mail.'] },
    { q: 'Where is a DKIM public key published?', a: ['At the apex TXT', 'At selector._domainkey.domain (TXT)', 'In the MX record', 'In the certificate'], c: 1, why: 'Selectors allow several keys and rotation.', w: ['That\'s SPF.', null, 'No.', 'No.'] },
    { q: 'What is wrong with "v=spf1 +all"?', a: ['Too strict', 'It authorises every server on the internet', 'Syntax error', 'Nothing'], c: 1, why: '+all = pass for anyone.', w: ['Opposite.', null, 'Valid syntax, terrible policy.', 'It defeats SPF.'] },
    { q: 'Safest DMARC rollout?', a: ['Start at p=reject', 'p=none with reports, fix senders, then quarantine, then reject', 'Skip DMARC if SPF exists', 'p=quarantine forever'], c: 1, why: 'Reports reveal legitimate senders you\'d otherwise block.', w: ['May block real mail.', null, 'SPF alone doesn\'t stop header spoofing.', 'Reject is the goal.'] }
  ],
  challenge: {
    task: 'A spoofed "CEO" email reaches Bob\'s inbox. Fix the DNS: SPF that allows only your MX and ends in -all, publish the DKIM key (copy it from @mail cat /etc/opendkim/keys/s1.txt to s1._domainkey) and DMARC with p=reject and a rua address. Prove: the spoof from @internet is rejected, and real mail sent from @mail gets dmarc=pass into the inbox. Zero findings.',
    starter: `dns:
  records: |
${ZONE_BASE}
    @        TXT    v=spf1 +all
    _dmarc   TXT    v=DMARC1; p=none
run: |
  @internet swaks --to bob@gmail.example --from ceo@shelter.example --server mx.gmail.example
`,
    hint: `dns:
  records: |
${ZONE_BASE}
    @              TXT  v=spf1 mx -all
    s1._domainkey  TXT  v=DKIM1; k=rsa; p=${DKIM_KEY}
    _dmarc         TXT  v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example
run: |
  @mail cat /etc/opendkim/keys/s1.txt
  dig +short TXT _dmarc.shelter.example
  @internet swaks --to bob@gmail.example --from ceo@shelter.example --server mx.gmail.example
  @mail swaks --to bob@gmail.example --from raul@shelter.example --server mx.gmail.example
`,
    check: r => { if (N.why(r)) return N.why(r); const sp = r.results.find(x => x.from === 'internet' && /^swaks/.test(x.cmd)); if (!sp || !sp.data.rejected) return 'the spoofed mail from @internet must be rejected (needs SPF -all + DMARC p=reject)' + (sp && sp.data.verdict ? ` (now: spf=${sp.data.verdict.spf}, dmarc=${sp.data.verdict.dmarc}, policy=${sp.data.verdict.policy})` : '');
      const ok = r.results.find(x => x.from === 'mail' && /^swaks/.test(x.cmd)); if (!ok || !ok.data.delivered || ok.data.verdict.dmarc !== 'pass' || ok.data.verdict.dkim !== 'pass') return 'real mail from @mail must get dkim=pass and dmarc=pass' + (ok && ok.data.verdict ? ` (now: dkim=${ok.data.verdict.dkim})` : '');
      if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `Files next: why <b>FTP</b> leaks your password, and how <b>SFTP</b> and <b>SMB3</b> do it properly.`,
  cheat: [['@ TXT v=spf1 mx include:amazonses.com -all', 'SPF'], ['s1._domainkey TXT v=DKIM1; k=rsa; p=…', 'DKIM'], ['_dmarc TXT v=DMARC1; p=reject; rua=mailto:…', 'DMARC'], ['dig +short TXT _dmarc.domain', 'check'], ['Authentication-Results: spf= dkim= dmarc=', 'debug'], ['none → quarantine → reject', 'rollout']]
});

/* ============ 16 FILE TRANSFER ============ */
LESSONS.push({
  id: 'files', num: 16, cat: 'app', layer: 6, mins: 15, lab: 'net',
  title: 'FTP, SFTP & SMB', short: 'Moving and sharing files safely',
  overview: `<p><b>FTP</b> (port 21) is from 1971: username, password, commands and files all cross the network in <b>plain text</b>, and it needs a second data connection. <b>SFTP</b> runs inside SSH (port 22): one encrypted connection with key or password auth. <b>SMB</b> (port 445) is Windows file sharing used by NAS boxes and file servers; <b>SMBv1</b> is the protocol EternalBlue/WannaCry exploited, and <b>SMB3</b> adds encryption. FTPS (FTP over TLS) exists but is rarely worth its firewall pain.</p>`,
  hook: `<b>"FTP shouts, SFTP whispers, SMB3 encrypts."</b>`,
  why: `Legacy integrations still drop files over FTP; AWS Transfer Family offers SFTP/FTPS into S3; FSx and Storage Gateway speak SMB. Finding SMBv1 or FTP in a network scan is an immediate high-severity finding.`,
  scene: FILES_SCENE,
  steps: [
    { t: 'FTP in plain text', sub: 'USER, PASS, and everything after',
      body: `<p>An FTP login is literally <code>USER raul</code> then <code>PASS hunter2</code> on TCP 21, readable by anyone on the Wi-Fi, the ISP, or a compromised router. Files travel on a separate data connection (active or passive mode), which is also why FTP and firewalls/NAT fight constantly. Replace it with SFTP; if a partner insists, use AWS Transfer Family with FTPS only.</p>`,
      analogy: `Reading your <b>PIN out loud</b> at the counter.`,
      hook: `<b>See PASS in the capture? Stop using FTP.</b>`,
      words: ['FTP', 'port 21', 'USER/PASS', 'active mode', 'passive mode', 'FTPS'],
      flow: { from: 'client', to: 'ftp', label: 'PASS', detail: ['hunter2 in clear text'], color: 'red' }, focus: ['client', 'ftp', 'sniffer'],
      cmds: [{ c: 'tshark -r ftp.pcap -Y ftp.request.command -T fields -e ftp.request.command -e ftp.request.arg', o: 'USER\traul\nPASS\thunter2-demo\nRETR\tinvoices/2026-11.pdf', k: 'pkt' }] },
    { t: 'SFTP', sub: 'File transfer inside SSH',
      body: `<p>SFTP is an SSH subsystem: the same encrypted connection, host-key verification and key authentication as lesson 10, on port 22. Commands (<code>ls</code>, <code>get</code>, <code>put</code>) and data are invisible to sniffers. <code>scp</code> and <code>rsync -e ssh</code> use SSH too. Restrict SFTP-only users with <code>ForceCommand internal-sftp</code> and a chroot.</p>`,
      analogy: `The same <b>armoured van</b> from lesson 10, now carrying boxes.`,
      hook: `<b>SFTP = SSH + files.</b>`,
      words: ['SFTP', 'SSH subsystem', 'scp', 'rsync', 'ForceCommand internal-sftp', 'chroot'],
      flow: { from: 'client', to: 'sftp', label: 'SSH', detail: ['encrypted'], color: 'green' }, focus: ['client', 'sftp', 'nas'],
      cmds: [{ c: 'sftp raul@nas.lan', o: 'Connected to nas.lan.\nsftp> ls\nfamily  invoices  photos', k: 'cli' }] },
    { t: 'SMB versions', sub: 'Never SMBv1',
      body: `<p>Client and server <b>negotiate</b> a dialect: SMB1 (NT1, 1980s, no modern security, exploited by EternalBlue), SMB 2.x (much better), SMB 3.x (encryption, pre-auth integrity, signing). Disable SMB1 everywhere and set the minimum to SMB2 or, better, SMB3. Never expose 445 to the internet (lesson 8).</p>`,
      analogy: `Retiring a <b>door lock that every burglar has a key for</b>.`,
      hook: `<b>min protocol = SMB3, SMB1 off.</b>`,
      words: ['SMB', 'port 445', 'SMB1', 'EternalBlue', 'WannaCry', 'dialect negotiation', 'server min protocol'],
      flow: { from: 'smb', to: 'nas', label: 'NEGOTIATE', detail: ['SMB 3.1.1'], color: 'amber' }, focus: ['client', 'smb', 'nas'],
      cmds: [{ c: 'smbclient //nas.lan/photos -U raul -m NT1', o: 'protocol negotiation failed: NT_STATUS_CONNECTION_RESET', k: 'cli' }] },
    { t: 'SMB3 encryption', sub: 'Hide file names and contents',
      body: `<p>Without encryption, SMB2/3 traffic shows share names, file names and file contents to anyone capturing on the network. With <code>smb encrypt = required</code> (Samba) or <code>Set-SmbServerConfiguration -EncryptData $true</code> (Windows), every message after the session setup is wrapped in an encrypted <b>Transform header</b> (AES-GCM).</p>`,
      analogy: `Sending the files in a <b>locked case</b> instead of an open box.`,
      hook: `<b>Encrypted SMB3 = Transform header only.</b>`,
      words: ['SMB3 encryption', 'Transform header', 'AES-128-GCM', 'smb encrypt', 'signing'],
      flow: { from: 'client', to: 'smb', label: 'ENC', detail: ['Transform header'], color: 'purple' }, focus: ['client', 'smb', 'sniffer'],
      cmds: [{ c: '[global]\n   server min protocol = SMB3\n   server smb encrypt = required\n   disable netbios = yes', o: '', k: 'conf', f: '/etc/samba/smb.conf' }] },
    { t: 'Files in the cloud', sub: 'Transfer Family, FSx, S3',
      body: `<p><b>AWS Transfer Family</b> gives partners SFTP/FTPS/AS2 endpoints that store files directly in S3 or EFS, with IAM roles and CloudWatch logging. <b>Amazon FSx for Windows</b> provides managed SMB shares joined to Active Directory; <b>Storage Gateway</b> exposes S3 over SMB/NFS on-premises. For apps, presigned S3 URLs over HTTPS usually beat any file protocol.</p>`,
      analogy: `Renting a <b>secure post office box</b> instead of running your own mail room.`,
      hook: `<b>Partners → Transfer Family SFTP → S3.</b>`,
      words: ['AWS Transfer Family', 'FSx for Windows', 'Storage Gateway', 'EFS', 'presigned URL'],
      flow: { from: 'sftp', to: 'nas', label: 'S3', detail: ['Transfer Family'], color: 'teal' }, focus: ['sftp', 'nas'],
      cmds: [{ c: 'aws transfer describe-server --server-id s-0123456789abcdef0 --query "Server.[Protocols,EndpointType,State]"', o: '[\n    [ "SFTP" ],\n    "PUBLIC",\n    "ONLINE"\n]', k: 'aws' }] }
  ],
  summary: { title: 'Files without leaks', sub: 'FTP · SFTP · SMB versions · encryption', text: `<p>FTP sends credentials and data in plain text: replace it with SFTP over SSH. SMB should negotiate SMB3 only, with encryption on, and never face the internet. In AWS, Transfer Family, FSx and Storage Gateway provide managed equivalents.</p>` },
  quiz: [
    { q: 'Why is FTP unsafe on any untrusted network?', a: ['It\'s slow', 'Username, password and files are sent in plain text', 'It needs IPv6', 'It uses UDP'], c: 1, why: 'Anyone capturing traffic reads them.', w: ['Not the issue.', null, 'No.', 'It\'s TCP.'] },
    { q: 'What is SFTP?', a: ['FTP with TLS', 'A file-transfer subsystem of SSH', 'SMB over the internet', 'Secure Telnet'], c: 1, why: 'FTPS is FTP + TLS; SFTP is SSH.', w: ['That\'s FTPS.', null, 'No.', 'No.'] },
    { q: 'Which SMB version did WannaCry exploit?', a: ['SMB1', 'SMB 2.1', 'SMB 3.1.1', 'All equally'], c: 0, why: 'EternalBlue targeted SMBv1.', w: [null, 'No.', 'No.', 'No.'] },
    { q: 'A partner must upload files that land in S3. Best AWS option?', a: ['Open FTP on an EC2', 'AWS Transfer Family SFTP endpoint', 'Expose SMB 445', 'Email attachments'], c: 1, why: 'Managed SFTP straight into S3 with IAM and logging.', w: ['Plaintext and self-managed.', null, 'Never.', 'Not a file transfer service.'] }
  ],
  challenge: {
    task: 'The NAS still runs FTP and SMB1 without encryption. Disable FTP, keep SFTP, set SMB minimum to SMB3 with encryption and SMB1 off. Prove: sftp works, ftp is refused, smbclient -m SMB3 connects (encrypted) and smbclient -m NT1 fails. No MEDIUM+ findings.',
    starter: `files:
  ftp: true
  sftp: true
  smb:
    enabled: true
    min_version: SMB1
    smb1: true
    encryption: false
run: |
  ftp nas.lan
  smbclient //nas.lan/photos -U raul -m NT1
`,
    hint: `files:
  ftp: false
  sftp: true
  smb:
    enabled: true
    min_version: SMB3
    smb1: false
    encryption: true
run: |
  sftp raul@nas.lan
  ftp nas.lan
  smbclient //nas.lan/photos -U raul -m SMB3
  smbclient //nas.lan/photos -U raul -m NT1
`,
    check: r => { if (N.why(r)) return N.why(r); if (!N.okCmd(r, /^sftp /)) return 'sftp raul@nas.lan must connect'; const f = N.cmd(r, /^ftp /); if (!f || f.ok) return 'ftp nas.lan must be refused (ftp: false)';
      const s3 = r.results.find(x => /^smbclient .*-m SMB3/.test(x.cmd)); if (!s3 || !s3.ok || !s3.data.encrypted) return 'smbclient … -m SMB3 must connect with encryption'; const s1 = r.results.find(x => /^smbclient .*-m NT1/.test(x.cmd)); if (!s1 || s1.ok) return 'smbclient … -m NT1 (SMB1) must fail';
      const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `Last application protocols: <b>MQTT</b> for IoT messaging and <b>gRPC</b> for fast service-to-service APIs.`,
  cheat: [['sftp user@host / scp / rsync -e ssh', 'secure transfer'], ['FTP 21 = plaintext', 'avoid'], ['smbclient //host/share -m SMB3', 'test SMB'], ['server min protocol = SMB3 · smb encrypt = required', 'harden Samba'], ['never expose 445', 'rule'], ['AWS Transfer Family', 'managed SFTP → S3']]
});

/* ============ 17 MQTT & gRPC ============ */
LESSONS.push({
  id: 'iot-rpc', num: 17, cat: 'app', layer: 6, mins: 17, lab: 'net',
  title: 'MQTT & gRPC', short: 'IoT pub/sub and fast service APIs',
  overview: `<p><b>MQTT</b> is a tiny publish/subscribe protocol for IoT: devices connect to a <b>broker</b>, <b>publish</b> to topics (<code>sensors/kennel-1/temp</code>) and <b>subscribe</b> with wildcards (<code>sensors/#</code>). Use port <b>8883 with TLS</b>, per-device credentials and <b>ACLs</b> limiting who may publish where. <b>gRPC</b> is a high-performance RPC framework: services defined in <code>.proto</code> files, messages encoded as Protocol Buffers, carried over <b>HTTP/2</b> (with TLS) and supporting streaming.</p>`,
  hook: `<b>"MQTT: topics through a broker. gRPC: typed calls over HTTP/2."</b>`,
  why: `AWS IoT Core speaks MQTT (with mutual TLS), and exposed 1883 brokers with anonymous access are a classic Shodan finding. gRPC powers microservices, Kubernetes components and many AI inference APIs; ALBs and API Gateway support it.`,
  scene: IOT_SCENE,
  steps: [
    { t: 'Publish/subscribe', sub: 'Decoupled through a broker',
      body: `<p>Publishers and subscribers never talk directly: the broker matches topics. <code>+</code> matches one level (<code>sensors/+/temp</code>), <code>#</code> matches everything below (<code>sensors/#</code>). <b>QoS</b> 0 (at most once), 1 (at least once) and 2 (exactly once) trade reliability for overhead; <b>retained</b> messages give new subscribers the last value; <b>Last Will</b> announces a device going offline.</p>`,
      analogy: `A <b>radio station</b>: shows are broadcast on channels, listeners tune in.`,
      hook: `<b>+ one level · # everything below.</b>`,
      words: ['MQTT', 'broker', 'topic', 'publish', 'subscribe', 'QoS', 'retained message', 'Last Will'],
      flow: { from: 'sensor', to: 'broker', label: 'PUBLISH', detail: ['sensors/kennel-1/temp 21.5'], color: 'purple' }, focus: ['sensor', 'broker', 'dash'],
      cmds: [{ c: 'mosquitto_sub -h mqtt.shelter.example -p 8883 --cafile /etc/ssl/certs/ca-certificates.crt -u dashboard -P "$MQTT_PASS" -t "sensors/#" -C 2', o: 'sensors/kennel-1/temp 21.5\nsensors/kennel-2/temp 22.1', k: 'cli' }] },
    { t: 'Securing MQTT', sub: 'TLS, auth, ACLs',
      body: `<p>Port <b>1883</b> is plaintext: credentials and data readable, and often <code>allow_anonymous true</code>, so anyone can read or inject messages (unlock doors, fake sensor values). Use <b>8883 with TLS</b>, unique credentials or client certificates per device (AWS IoT Core requires X.509 mutual TLS), and <b>ACLs</b>: a sensor may publish only to its own topics and subscribe to nothing.</p>`,
      analogy: `A radio station that <b>checks IDs</b> and gives each presenter <b>only their own channel</b>.`,
      hook: `<b>8883 + TLS · no anonymous · per-device ACL.</b>`,
      words: ['port 1883', 'port 8883', 'allow_anonymous', 'ACL', 'mutual TLS', 'AWS IoT Core'],
      flow: { from: 'broker', to: 'acl', label: 'ACL', detail: ['sensor-01 → sensors/# only'], color: 'red' }, focus: ['broker', 'acl'],
      cmds: [{ c: 'mosquitto_pub -h mqtt.shelter.example -p 8883 --cafile /etc/ssl/certs/ca-certificates.crt -u sensor-01 -P "$MQTT_PASS" -t admin/reboot -m now -V mqttv5', o: 'Warning: Publish 1 failed: Not authorized.', k: 'cli' }] },
    { t: 'Silent drops in MQTT 3.1.1', sub: 'Why v5 is easier to debug',
      body: `<p>In MQTT 3.1.1 a broker that refuses a PUBLISH because of an ACL simply drops it: the client sees no error. MQTT 5 adds reason codes ("Not authorized") and user properties. When "messages disappear", check the broker log and ACLs, or test with <code>-V mqttv5</code>.</p>`,
      analogy: `A letter <b>quietly binned</b> vs one <b>returned with a note</b>.`,
      hook: `<b>Use -V mqttv5 to see refusals.</b>`,
      words: ['MQTT 3.1.1', 'MQTT 5', 'reason code', 'silent drop', 'broker log'],
      flow: { from: 'sensor', to: 'broker', label: 'DROP', detail: ['no error in v3.1.1'], color: 'amber' }, focus: ['sensor', 'broker'],
      cmds: [{ c: 'tail -n 2 /var/log/mosquitto/mosquitto.log', o: '1796052600: Denied PUBLISH from sensor-01 (d0, q0, r0, m0, \'admin/reboot\', ... (3 bytes))\n1796052601: Received PUBLISH from sensor-01 (d0, q0, r0, m0, \'sensors/kennel-1/temp\', ... (4 bytes))', k: 'cli' }] },
    { t: 'gRPC and Protocol Buffers', sub: 'Contracts in .proto files',
      body: `<p>A <code>.proto</code> file defines messages and services; code generators produce typed clients and servers in many languages. Messages are compact binary protobuf, carried as HTTP/2 frames with <code>content-type: application/grpc</code> and a <code>grpc-status</code> trailer. gRPC supports unary calls and client, server and bidirectional <b>streaming</b>.</p>`,
      analogy: `A <b>strict order form</b> both sides printed from the same template.`,
      hook: `<b>.proto → stubs → protobuf over HTTP/2.</b>`,
      words: ['gRPC', 'Protocol Buffers', '.proto', 'unary', 'streaming', 'grpc-status', 'HTTP/2'],
      flow: { from: 'dash', to: 'grpc', label: 'RPC', detail: ['GetPet(id=1)'], color: 'blue' }, focus: ['dash', 'grpc'],
      cmds: [{ c: 'syntax = "proto3";\npackage pets.v1;\nservice PetService {\n  rpc GetPet(GetPetRequest) returns (Pet);\n  rpc ListPets(ListPetsRequest) returns (stream Pet);\n}\nmessage GetPetRequest { int64 id = 1; }', o: '', k: 'code', f: 'pets.proto' }] },
    { t: 'Calling and securing gRPC', sub: 'grpcurl, TLS, reflection',
      body: `<p><code>grpcurl</code> is curl for gRPC: <code>grpcurl api.shelter.example:443 list</code> uses <b>server reflection</b> to discover services; <code>-d '{"id":1}' … pets.v1.PetService/GetPet</code> calls a method. Production gRPC must use TLS (<code>-plaintext</code> only on localhost), authenticate with tokens in metadata (<code>authorization: Bearer …</code>), and you may disable reflection publicly. On AWS, ALBs route gRPC (HTTP/2 target groups).</p>`,
      analogy: `A <b>menu you can ask the waiter for</b> (reflection), then order by exact dish code.`,
      hook: `<b>grpcurl host:443 list · TLS always.</b>`,
      words: ['grpcurl', 'server reflection', '-plaintext', 'metadata', 'ALB gRPC', 'mTLS'],
      flow: { from: 'grpc', to: 'dash', label: 'PROTO', detail: ['{"id":1,"name":"Milo"}'], color: 'green' }, focus: ['grpc', 'dash'],
      cmds: [{ c: 'grpcurl -d \'{"id": 1}\' api.shelter.example:443 pets.v1.PetService/GetPet', o: '{\n  "id": 1,\n  "name": "Milo",\n  "species": "SPECIES_CAT"\n}', k: 'cli' }] }
  ],
  summary: { title: 'Modern messaging, secured', sub: 'MQTT topics · ACLs · TLS · gRPC', text: `<p>MQTT decouples devices through a broker with topics and wildcards; secure it with 8883 TLS, no anonymous access and per-device ACLs (and use MQTT 5 to see refusals). gRPC calls typed methods defined in .proto files over HTTP/2; always use TLS and authenticate calls.</p>` },
  quiz: [
    { q: 'Which MQTT topic filter matches sensors/kennel-1/temp and sensors/kennel-2/humidity?', a: ['sensors/+', 'sensors/#', 'sensors/+/temp', '#/temp'], c: 1, why: '# matches every level below sensors/.', w: ['Only one level.', null, 'Only temp.', 'Invalid placement.'] },
    { q: 'What\'s wrong with an MQTT broker on 1883 with allow_anonymous true?', a: ['Nothing', 'Anyone can read and inject messages, in plain text', 'It\'s too slow', 'It breaks QoS'], c: 1, why: 'Classic IoT exposure.', w: ['It\'s a top finding.', null, 'No.', 'No.'] },
    { q: 'What transport does gRPC use?', a: ['UDP', 'HTTP/2 (usually with TLS)', 'SMTP', 'WebSocket only'], c: 1, why: 'Protobuf messages in HTTP/2 frames.', w: ['No (gRPC over HTTP/3 is emerging).', null, 'No.', 'No.'] },
    { q: 'A sensor\'s messages "disappear" with no error. With MQTT 3.1.1, likely cause?', a: ['DNS', 'The broker ACL silently dropped the PUBLISH', 'TLS 1.3', 'QoS 2'], c: 1, why: 'v3.1.1 has no publish error codes; check logs or use v5.', w: ['It connected fine.', null, 'No.', 'No.'] }
  ],
  challenge: {
    task: 'The broker is open on 1883 with anonymous access, sensor-01 may publish anywhere, and gRPC runs without TLS. Serve MQTT only on "8883 tls" (firewall: tcp 8883 only), disable anonymous, limit sensor-01 to sensors/#, and turn on gRPC TLS. Prove: sensor-01 publishes to sensors/kennel-1/temp over 8883 with --cafile and $MQTT_PASS, its publish to admin/reboot is refused (-V mqttv5), dashboard receives sensors/#, port 1883 is unreachable, and grpcurl lists services and calls GetPet over TLS. Zero findings.',
    starter: `mqtt:
  listeners: ["1883 plain", "8883 tls"]
  anonymous: true
  acl:
    sensor-01:
      publish: ["#"]
      subscribe: []
    dashboard:
      publish: []
      subscribe: ["sensors/#"]
firewall:
  mqtt:
    - tcp 1883 from 0.0.0.0/0
    - tcp 8883 from 0.0.0.0/0
grpc:
  tls: false
run: |
  mosquitto_pub -h mqtt.shelter.example -p 1883 -t sensors/kennel-1/temp -m 21.5
`,
    hint: `mqtt:
  listeners: ["8883 tls"]
  anonymous: false
  acl:
    sensor-01:
      publish: ["sensors/#"]
      subscribe: []
    dashboard:
      publish: []
      subscribe: ["sensors/#"]
firewall:
  mqtt:
    - tcp 8883 from 0.0.0.0/0
grpc:
  tls: true
  reflection: true
run: |
  mosquitto_pub -h mqtt.shelter.example -p 8883 --cafile /etc/ssl/certs/ca-certificates.crt -u sensor-01 -P $MQTT_PASS -t sensors/kennel-1/temp -m 21.5
  mosquitto_pub -h mqtt.shelter.example -p 8883 --cafile /etc/ssl/certs/ca-certificates.crt -u sensor-01 -P $MQTT_PASS -t admin/reboot -m now -V mqttv5
  mosquitto_sub -h mqtt.shelter.example -p 8883 --cafile /etc/ssl/certs/ca-certificates.crt -u dashboard -P $MQTT_PASS -t 'sensors/#' -C 2
  nc -vz mqtt.shelter.example 1883
  grpcurl api.shelter.example:443 list
  grpcurl -d '{"id": 1}' api.shelter.example:443 pets.v1.PetService/GetPet
`,
    check: r => { if (N.why(r)) return N.why(r); const p = r.results.find(x => /^mosquitto_pub .*sensors\//.test(x.cmd)); if (!p || !p.data.delivered || !p.data.tls) return 'sensor-01 must publish to sensors/kennel-1/temp over 8883 with TLS (--cafile) and credentials';
      const a = r.results.find(x => /^mosquitto_pub .*admin\//.test(x.cmd)); if (!a || a.data.delivered !== false) return 'show that sensor-01 publishing to admin/reboot is refused by the ACL (add -V mqttv5)'; const s = N.cmd(r, /^mosquitto_sub/); if (!s || !s.ok) return 'dashboard must subscribe to sensors/# and receive messages';
      const n = N.cmd(r, /^nc .*mqtt.* 1883/); if (!n || n.data.status === 'open') return 'nc -vz mqtt.shelter.example 1883 must fail'; if (!N.okCmd(r, /^grpcurl .* list/)) return 'grpcurl api.shelter.example:443 list must work over TLS'; if (!N.okCmd(r, /^grpcurl .*GetPet/)) return 'grpcurl … pets.v1.PetService/GetPet must return Milo';
      if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `You've met every protocol. Final lesson: a real <b>incident</b>, debugged layer by layer.`,
  cheat: [['mosquitto_pub/sub -h … -p 8883 --cafile … -u … -P "$MQTT_PASS" -t …', 'MQTT test'], ['+ one level · # all below', 'wildcards'], ['8883 TLS · no anonymous · ACL', 'secure MQTT'], ['-V mqttv5', 'see refusals'], ['grpcurl host:443 list', 'discover services'], ['grpcurl -d \'{…}\' host:443 pkg.Service/Method', 'call gRPC']]
});
