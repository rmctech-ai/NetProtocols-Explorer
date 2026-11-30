window.TLS_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'Browser / curl', sub: 'trusts root CAs' },
  { id: 'hello', x: 320, y: 110, icon: 'key', label: 'ClientHello', sub: 'SNI · versions · key share' },
  { id: 'server', x: 560, y: 250, icon: 'server', label: 'web 203.0.113.10', sub: 'nginx :443' },
  { id: 'cert', x: 320, y: 400, icon: 'file', label: 'Certificate', sub: 'CN · SAN · dates' },
  { id: 'ca', x: 800, y: 110, icon: 'shield', label: 'CA chain', sub: "R11 → ISRG Root X1" },
  { id: 'data', x: 800, y: 400, icon: 'lock', label: 'Encrypted HTTP', sub: 'AES-GCM' }
], edges: [{ a: 'client', b: 'hello' }, { a: 'hello', b: 'server' }, { a: 'server', b: 'cert' }, { a: 'cert', b: 'client' }, { a: 'server', b: 'ca' }, { a: 'server', b: 'data' }] };
window.SSH_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'msi', sub: '~/.ssh/id_ed25519' },
  { id: 'sg', x: 300, y: 110, icon: 'firewall', label: 'SG: 22 from office', sub: '198.51.100.7/32' },
  { id: 'bastion', x: 520, y: 250, icon: 'terminal', label: 'bastion', sub: '203.0.113.20 · 10.0.1.5' },
  { id: 'keys', x: 300, y: 400, icon: 'key', label: 'authorized_keys', sub: 'public keys only' },
  { id: 'app', x: 790, y: 250, icon: 'server', label: 'app-internal', sub: '10.0.1.20 (private)' }
], edges: [{ a: 'client', b: 'sg' }, { a: 'sg', b: 'bastion' }, { a: 'client', b: 'keys' }, { a: 'keys', b: 'bastion' }, { a: 'bastion', b: 'app' }] };
window.VPN_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 250, icon: 'laptop', label: 'msi wg0', sub: '10.8.0.2' },
  { id: 'net', x: 320, y: 250, icon: 'cloud', label: 'Internet', sub: 'sees only UDP 51820' },
  { id: 'vpn', x: 550, y: 250, icon: 'lock', label: 'vpn.shelter.example', sub: 'WireGuard :51820' },
  { id: 'vpc', x: 790, y: 110, icon: 'server', label: 'VPC 10.0.0.0/16', sub: 'app 10.0.1.20' },
  { id: 'web', x: 790, y: 400, icon: 'globe', label: 'Rest of internet', sub: 'split tunnel: direct' }
], edges: [{ a: 'client', b: 'net' }, { a: 'net', b: 'vpn' }, { a: 'vpn', b: 'vpc' }, { a: 'client', b: 'web' }] };
window.PROXY_SCENE = { type: 'graph', nodes: [
  { id: 'client', x: 90, y: 110, icon: 'laptop', label: 'Visitor', sub: '198.51.100.7' },
  { id: 'attacker', x: 90, y: 400, icon: 'bug', label: 'Scanner', sub: 'tries :8080' },
  { id: 'nginx', x: 360, y: 250, icon: 'gear', label: 'nginx reverse proxy', sub: ':443 TLS · X-Forwarded-For' },
  { id: 'app', x: 620, y: 250, icon: 'server', label: 'app', sub: '127.0.0.1:8080' },
  { id: 'socks', x: 620, y: 420, icon: 'pipe', label: 'SOCKS5 via ssh -D', sub: 'localhost:1080 → bastion' },
  { id: 'internal', x: 840, y: 420, icon: 'disk', label: 'internal app', sub: '10.0.1.20:8080' }
], edges: [{ a: 'client', b: 'nginx' }, { a: 'attacker', b: 'nginx' }, { a: 'nginx', b: 'app' }, { a: 'client', b: 'socks' }, { a: 'socks', b: 'internal' }] };
window.TLS_GOOD = `tls:
  web:
    san: [shelter.example, www.shelter.example, api.shelter.example]
    not_before: 2026-11-30
    not_after: 2027-02-28
    protocols: [TLSv1.2, TLSv1.3]
    hsts: true
    redirect_http: true`;

/* ============ 09 TLS ============ */
LESSONS.push({
  id: 'tls', num: 9, cat: 'secure', layer: 5, mins: 18, lab: 'net',
  title: 'TLS & HTTPS', short: 'Handshakes, certificates, versions, HSTS',
  overview: `<p><b>TLS</b> wraps a TCP connection in encryption and proves the server's identity. In the <b>TLS 1.3</b> handshake the client says hello (with <b>SNI</b>, the hostname it wants, and a key share), the server answers with its own key share and a <b>certificate</b> signed by a <b>certificate authority</b>; both derive keys and everything after is encrypted, all in one round trip. Browsers check that the certificate chains to a trusted root, covers the hostname (<b>SAN</b>) and is within its dates. <b>HTTPS</b> is simply HTTP inside TLS.</p>`,
  hook: `<b>"Hello, here's who I am (signed), now we share a secret."</b>`,
  why: `TLS protects nearly every protocol in this course (HTTPS, IMAPS, SMTP STARTTLS, MQTTS, gRPC). Expired certificates and old TLS versions are among the most common outages and audit findings; ACM, ALB/CloudFront security policies and Let's Encrypt are daily tools.`,
  scene: TLS_SCENE,
  steps: [
    { t: 'The TLS 1.3 handshake', sub: 'One round trip',
      body: `<p><b>ClientHello</b>: supported versions and ciphers, SNI, and an ECDHE key share. <b>ServerHello</b>: chosen cipher and the server's key share; from here both sides have the session keys, so the server's <b>Certificate</b>, <b>CertificateVerify</b> and <b>Finished</b> are already encrypted. The client sends Finished and HTTP data immediately. TLS 1.2 needed two round trips.</p>`,
      analogy: `Two people agree on a <b>secret language</b> in one exchange, and one shows a <b>notarised ID card</b>.`,
      hook: `<b>TLS 1.3 = 1 RTT (0-RTT on resumption).</b>`,
      words: ['ClientHello', 'ServerHello', 'ECDHE', 'key share', 'Finished', 'forward secrecy'],
      flow: { from: 'client', to: 'hello', label: 'HELLO', detail: ['SNI=shelter.example'], color: 'purple' }, focus: ['client', 'hello', 'server'],
      cmds: [{ c: 'openssl s_client -connect shelter.example:443 -brief </dev/null', o: 'CONNECTION ESTABLISHED\nProtocol version: TLSv1.3\nCiphersuite: TLS_AES_256_GCM_SHA384\nPeer certificate: CN = shelter.example\nVerification: OK', k: 'cli' }] },
    { t: 'Certificates and chains', sub: 'Who vouches for whom',
      body: `<p>A certificate binds a public key to names (<b>Subject Alternative Names</b>: <code>shelter.example</code>, <code>www.shelter.example</code>) for a validity period, signed by an intermediate CA (Let's Encrypt R11), which is signed by a root in your OS trust store (ISRG Root X1). The server must send the intermediate; the client checks signatures, dates, names and revocation. Wildcards (<code>*.shelter.example</code>) cover one label only.</p>`,
      analogy: `A <b>passport</b> issued by an office the government vouches for.`,
      hook: `<b>Name must be in the SAN; dates must be valid.</b>`,
      words: ['certificate', 'SAN', 'intermediate CA', 'root CA', 'trust store', 'wildcard', 'chain'],
      flow: { from: 'server', to: 'ca', label: 'CHAIN', detail: ['leaf → R11 → ISRG Root X1'], color: 'blue' }, focus: ['server', 'cert', 'ca'],
      cmds: [{ c: 'openssl s_client -connect shelter.example:443 </dev/null 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName -dates', o: 'subject=CN=shelter.example\nX509v3 Subject Alternative Name:\n    DNS:shelter.example, DNS:www.shelter.example, DNS:api.shelter.example\nnotBefore=Nov 30 00:00:00 2026 GMT\nnotAfter=Feb 28 23:59:59 2027 GMT', k: 'cli' }] },
    { t: 'When validation fails', sub: 'Name, date, chain',
      body: `<p><b>Name mismatch</b>: the hostname isn't in the SAN (forgot <code>www</code>). <b>Expired</b> / <b>not yet valid</b>: dates (or your clock, lesson 6). <b>Unknown issuer</b>: self-signed or missing intermediate. Never "fix" these with <code>curl -k</code> or <code>verify=False</code> in production: that disables the protection against man-in-the-middle attacks. Automate renewal (ACM, certbot) so certificates never expire.</p>`,
      analogy: `An ID with <b>someone else's name</b>, or <b>expired last month</b>.`,
      hook: `<b>-k is for debugging, never for production.</b>`,
      words: ['name mismatch', 'certificate has expired', 'self-signed', 'missing intermediate', 'curl -k', 'certbot', 'ACM'],
      flow: { from: 'cert', to: 'client', label: '✕', detail: ['expired / wrong name'], color: 'red' }, focus: ['cert', 'client'],
      cmds: [{ c: 'curl -sI https://www.shelter.example', o: "curl: (60) SSL: no alternative certificate subject name matches target host name 'www.shelter.example'\nMore details here: https://curl.se/docs/sslcerts.html", k: 'err' }] },
    { t: 'Versions and ciphers', sub: 'Turn off the old stuff',
      body: `<p>TLS 1.0 and 1.1 are deprecated (RFC 8996) and fail PCI DSS; allow only <b>TLS 1.2 and 1.3</b> with AEAD ciphers (AES-GCM, ChaCha20-Poly1305) and ECDHE key exchange. Test from the outside: <code>openssl s_client -tls1</code> must fail. On AWS pick a modern security policy on the ALB/CloudFront (e.g. <code>ELBSecurityPolicy-TLS13-1-2-2021-06</code>).</p>`,
      analogy: `Retiring <b>old locks</b> that every burglar knows how to pick.`,
      hook: `<b>TLS 1.2 + 1.3 only.</b>`,
      words: ['TLS 1.0', 'TLS 1.1', 'TLS 1.2', 'TLS 1.3', 'AEAD', 'security policy', 'RFC 8996'],
      flow: { from: 'client', to: 'server', label: 'TLS1.0?', detail: ['alert: protocol version'], color: 'amber' }, focus: ['client', 'server'],
      cmds: [{ c: 'openssl s_client -connect shelter.example:443 -tls1', o: 'CONNECTED(00000003)\n40F7B1E1C27F0000:error:0A00042E:SSL routines::tlsv1 alert protocol version\nno peer certificate available', k: 'cli' }] },
    { t: 'HTTPS everywhere', sub: 'Redirects and HSTS',
      body: `<p>Answer plain HTTP with a <b>301 redirect</b> to HTTPS, and send <code>Strict-Transport-Security: max-age=31536000; includeSubDomains</code> so browsers never try HTTP again (preventing SSL-stripping on hostile Wi-Fi). Terminate TLS at the edge (ALB, CloudFront, nginx) and re-encrypt to the backend when traffic crosses untrusted networks.</p>`,
      analogy: `A sign on the side door: <b>"use the main entrance"</b>, plus a note <b>"always use it from now on"</b>.`,
      hook: `<b>301 to https + HSTS.</b>`,
      words: ['HTTPS', '301 redirect', 'HSTS', 'SSL stripping', 'TLS termination'],
      flow: { from: 'server', to: 'data', label: 'HSTS', detail: ['max-age=31536000'], color: 'green' }, focus: ['server', 'data'],
      cmds: [{ c: 'curl -sI http://shelter.example | head -2; curl -sI https://shelter.example | grep -i strict', o: 'HTTP/1.1 301 Moved Permanently\nLocation: https://shelter.example/\nstrict-transport-security: max-age=31536000; includeSubDomains', k: 'cli' }] }
  ],
  summary: { title: 'You can read and fix TLS', sub: 'handshake · certs · validation · versions · HSTS', text: `<p>TLS 1.3 sets up encryption in one round trip and authenticates the server with a CA-signed certificate. Clients check the chain, the SAN names and the dates; failures mean wrong names, expired certs, missing intermediates or a wrong clock. Allow only TLS 1.2/1.3, redirect HTTP and send HSTS, and automate renewals.</p>` },
  quiz: [
    { q: 'curl says "no alternative certificate subject name matches www.shelter.example". Fix?', a: ['Use -k', 'Reissue the certificate with www.shelter.example in the SAN (or a wildcard)', 'Enable TLS 1.0', 'Change DNS TTL'], c: 1, why: 'The certificate must list every hostname it serves.', w: ['Disables security.', null, 'Unrelated and insecure.', 'Unrelated.'] },
    { q: 'What does SNI do?', a: ['Encrypts the hostname', 'Tells the server which hostname the client wants so it can pick the right certificate', 'Signs the certificate', 'Compresses data'], c: 1, why: 'One IP can host many TLS sites.', w: ['Classic SNI is plaintext (ECH encrypts it).', null, 'CAs sign.', 'No.'] },
    { q: 'Which TLS versions should a public site allow in 2026?', a: ['SSLv3 and up', 'TLS 1.0 and up', 'TLS 1.2 and 1.3', 'Only TLS 1.1'], c: 2, why: '1.0/1.1 are deprecated.', w: ['Broken.', 'Deprecated.', null, 'Deprecated.'] },
    { q: 'What does HSTS protect against?', a: ['Expired certificates', 'Downgrade to plain HTTP (SSL stripping) on later visits', 'DNS spoofing', 'DDoS'], c: 1, why: 'Browsers refuse HTTP for that site for max-age.', w: ['No.', null, 'Not directly.', 'No.'] }
  ],
  challenge: {
    task: 'Users get certificate errors on www and an auditor flagged TLS 1.0. Renew the certificate (valid today: not_before 2026-11-30 or earlier, not_after in the future) with shelter.example, www.shelter.example and api.shelter.example in the SAN, allow only TLSv1.2 and TLSv1.3, enable HSTS and the HTTP→HTTPS redirect. Prove it: curl https://www returns 200 with an HSTS header, openssl -tls1 fails, -tls1_3 succeeds, and http:// gets a 301. Zero findings.',
    starter: `tls:
  web:
    san: [shelter.example]
    not_before: 2026-08-01
    not_after: 2026-11-01
    protocols: [TLSv1, TLSv1.1, TLSv1.2]
    hsts: false
    redirect_http: false
run: |
  curl -sI https://www.shelter.example
`,
    hint: `${TLS_GOOD}
run: |
  curl -sI https://www.shelter.example
  openssl s_client -connect shelter.example:443 -tls1
  openssl s_client -connect shelter.example:443 -tls1_3
  curl -sI http://shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const w = N.cmd(r, /^curl .*https:\/\/www\.shelter\.example/); if (!w || w.data.status !== 200) return 'curl -sI https://www.shelter.example must return 200' + (w && w.data.error ? ': ' + w.data.error.split('\n')[0] : '');
      if (!(w.data.headers || {})['strict-transport-security']) return 'the HTTPS response needs a Strict-Transport-Security header (hsts: true)'; const t1 = r.results.find(x => /^openssl .*-tls1(\s|$)/.test(x.cmd)); if (!t1 || t1.data.protocol) return 'openssl s_client … -tls1 must fail (protocols: [TLSv1.2, TLSv1.3])';
      const t3 = r.results.find(x => /^openssl .*-tls1_3/.test(x.cmd)); if (!t3 || t3.data.protocol !== 'TLSv1.3' || t3.data.verify !== 0) return 'openssl s_client … -tls1_3 must connect with "Verify return code: 0 (ok)"'; const h = N.cmd(r, /^curl .*http:\/\/shelter/); if (!h || h.data.status !== 301) return 'curl -sI http://shelter.example must return 301 to HTTPS';
      if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `TLS secures web traffic. For logging into servers we use its cousin: <b>SSH</b>.`,
  cheat: [['openssl s_client -connect host:443 [-servername h] [-tls1_2]', 'inspect TLS'], ['openssl x509 -noout -dates -ext subjectAltName', 'cert details'], ['curl -v https://…', 'handshake + cert'], ['TLSv1.2 + TLSv1.3 only', 'versions'], ['301 → https + HSTS', 'HTTPS everywhere'], ['ACM / certbot renew', 'never expire']]
});

/* ============ 10 SSH ============ */
LESSONS.push({
  id: 'ssh', num: 10, cat: 'secure', layer: 5, mins: 17, lab: 'net',
  title: 'SSH', short: 'Keys, host verification, bastions and ProxyJump',
  overview: `<p><b>SSH</b> (TCP 22) gives you an encrypted shell, file transfer (SFTP/SCP) and tunnels. After a key exchange, the client verifies the server's <b>host key</b> (to detect impostors) and the server authenticates you, ideally with a <b>key pair</b>: your private key never leaves your laptop, your public key goes in the server's <code>authorized_keys</code>. Private servers are reached through a hardened <b>bastion</b> with <code>ssh -J</code> (ProxyJump).</p>`,
  hook: `<b>"Private key stays home; public key goes to the server."</b>`,
  why: `SSH is how you administer Linux, EC2 and network gear. Password logins, root logins and port 22 open to the world are top findings in every cloud security review; AWS's own alternatives (EC2 Instance Connect, SSM Session Manager) build on the same ideas.`,
  scene: SSH_SCENE,
  steps: [
    { t: 'The SSH connection', sub: 'Key exchange, host key, user auth',
      body: `<p>Client and server exchange version strings, agree on algorithms and run an ECDH key exchange (curve25519). The server signs the exchange with its <b>host key</b>; the client compares that key's fingerprint with <code>~/.ssh/known_hosts</code>. Then the <b>user</b> authenticates (publickey, or password), and channels open for a shell, a command, SFTP or port forwards.</p>`,
      analogy: `Checking the <b>bank's official seal</b> before handing over your ID.`,
      hook: `<b>Host key proves the server; user key proves you.</b>`,
      words: ['SSH', 'key exchange', 'host key', 'known_hosts', 'fingerprint', 'channel'],
      flow: { from: 'client', to: 'bastion', label: 'KEX', detail: ['curve25519-sha256'], color: 'purple' }, focus: ['client', 'sg', 'bastion'],
      cmds: [{ c: 'ssh raul@bastion.shelter.example hostname', o: "The authenticity of host 'bastion.shelter.example (203.0.113.20)' can't be established.\nED25519 key fingerprint is SHA256:Fq3x9Ld2kQvW8mZp0R7sT1uYb4nC6eH5gJ2aK8wL1oM.\nAre you sure you want to continue connecting (yes/no/[fingerprint])? yes\nbastion", k: 'cli' }] },
    { t: 'Key pairs', sub: 'ssh-keygen and authorized_keys',
      body: `<p><code>ssh-keygen -t ed25519</code> creates <code>id_ed25519</code> (private: protect it with a passphrase, never share it) and <code>id_ed25519.pub</code> (public: safe to share). Put the <b>public</b> line into <code>~raul/.ssh/authorized_keys</code> on the server (<code>ssh-copy-id</code>, cloud-init, or the EC2 key pair). Login proves you hold the private key without sending it.</p>`,
      analogy: `You give the server a <b>padlock</b> (public key) that only <b>your key</b> (private) opens.`,
      hook: `<b>.pub goes to the server; the other file never leaves.</b>`,
      words: ['ssh-keygen', 'ed25519', 'private key', 'public key', 'authorized_keys', 'passphrase', 'ssh-agent'],
      flow: { from: 'keys', to: 'bastion', label: 'PUBKEY', detail: ['authorized_keys'], color: 'green' }, focus: ['client', 'keys', 'bastion'],
      cmds: [{ c: 'cat ~/.ssh/id_ed25519.pub', o: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK7vQ9mXr2Lp4sWc8TzYb1nE6uFhD3jGk0aMqVx5RtyU raul@msi', k: 'cli' }] },
    { t: 'Hardening sshd', sub: 'Keys only, no root, small exposure',
      body: `<p>In <code>/etc/ssh/sshd_config</code>: <code>PasswordAuthentication no</code> (bots brute-force passwords all day), <code>PermitRootLogin no</code> (log in as yourself, then sudo), <code>AllowUsers raul</code>. In the security group, allow 22 only from your office or VPN CIDR. Add fail2ban, MFA or short-lived certificates for bigger fleets.</p>`,
      analogy: `<b>No master key, no combination lock</b>, and the door only faces the staff car park.`,
      hook: `<b>PasswordAuthentication no · PermitRootLogin no.</b>`,
      words: ['sshd_config', 'PasswordAuthentication', 'PermitRootLogin', 'AllowUsers', 'fail2ban', 'brute force'],
      flow: { from: 'sg', to: 'bastion', label: '22', detail: ['only 198.51.100.7/32'], color: 'amber' }, focus: ['sg', 'bastion'],
      cmds: [{ c: 'sudo sshd -T | grep -E "^(passwordauthentication|permitrootlogin|allowusers)"', o: 'permitrootlogin no\npasswordauthentication no\nallowusers raul', k: 'conf' }] },
    { t: 'Bastions and ProxyJump', sub: 'Reach private hosts safely',
      body: `<p>Private instances (<code>10.0.1.20</code>) have no public IP. You hop through the bastion: <code>ssh -J raul@bastion.shelter.example raul@10.0.1.20</code>. The connection to the private host is end-to-end encrypted <i>through</i> the bastion, so your key is never copied there (don't use agent forwarding on shared bastions). In <code>~/.ssh/config</code>, <code>ProxyJump bastion</code> makes it automatic.</p>`,
      analogy: `Going through <b>the guarded lobby</b> to reach the office in the back.`,
      hook: `<b>ssh -J bastion target.</b>`,
      words: ['bastion host', 'jump host', 'ProxyJump', 'ssh -J', 'agent forwarding', '~/.ssh/config'],
      flow: { from: 'bastion', to: 'app', label: 'JUMP', detail: ['→ 10.0.1.20:22'], color: 'blue' }, focus: ['client', 'bastion', 'app'],
      cmds: [{ c: 'ssh -J raul@bastion.shelter.example raul@10.0.1.20 hostname', o: 'app-internal', k: 'cli' }] },
    { t: 'Beyond port 22', sub: 'Tunnels, SFTP, Session Manager',
      body: `<p>SSH can forward ports (<code>-L 5432:db.internal:5432</code> to reach a private database), act as a SOCKS proxy (<code>-D 1080</code>, lesson 12) and carry files (SFTP, lesson 16). On AWS, <b>SSM Session Manager</b> gives shell access with no inbound port at all, IAM-controlled and logged to CloudTrail/S3, and <b>EC2 Instance Connect</b> pushes a one-time key.</p>`,
      analogy: `The same <b>armoured van</b> can carry people, parcels or a private phone line.`,
      hook: `<b>-L local forward · -D SOCKS · SSM = no port 22.</b>`,
      words: ['local port forward', 'ssh -L', 'ssh -D', 'SSM Session Manager', 'EC2 Instance Connect'],
      flow: { from: 'client', to: 'app', label: 'TUNNEL', detail: ['-L 5432:db:5432'], color: 'teal' }, focus: ['client', 'bastion', 'app'],
      cmds: [{ c: 'aws ssm start-session --target i-0a1b2c3d4e5f60718', o: 'Starting session with SessionId: raul-0f1e2d3c4b5a69788\nsh-5.2$ hostname\napp-internal', k: 'aws' }] }
  ],
  summary: { title: 'You log in like a professional', sub: 'host keys · key pairs · hardening · ProxyJump', text: `<p>SSH encrypts, verifies the server by host key and authenticates you by key pair. Keep the private key private, put the public key in authorized_keys, disable passwords and root logins, expose 22 only to known networks, and reach private hosts with ssh -J through a bastion (or skip port 22 entirely with SSM).</p>` },
  quiz: [
    { q: 'Which file do you put on the server?', a: ['id_ed25519', 'id_ed25519.pub', 'known_hosts', 'sshd_config from your laptop'], c: 1, why: 'Only the public key goes into authorized_keys.', w: ['Never share the private key.', null, 'That\'s the client\'s record of servers.', 'No.'] },
    { q: 'SSH warns "REMOTE HOST IDENTIFICATION HAS CHANGED!". What could it mean?', a: ['Your password expired', 'The server was rebuilt, or someone is impersonating it (MITM)', 'DNS TTL', 'Normal on every login'], c: 1, why: 'Verify the new fingerprint out of band before accepting.', w: ['No.', null, 'No.', 'It shouldn\'t happen normally.'] },
    { q: 'How do you reach 10.0.1.20 (no public IP) from home through the bastion?', a: ['ssh root@10.0.1.20', 'ssh -J raul@bastion.shelter.example raul@10.0.1.20', 'ping 10.0.1.20', 'Open 22 on the private host to 0.0.0.0/0'], c: 1, why: 'ProxyJump tunnels through the bastion.', w: ['Not routable, and not as root.', null, 'Doesn\'t log in.', 'It has no public IP.'] },
    { q: 'Which sshd setting stops password brute-force attacks?', a: ['Port 2222', 'PasswordAuthentication no', 'PermitRootLogin yes', 'UseDNS no'], c: 1, why: 'Key-only auth makes guessing useless (changing the port only reduces noise).', w: ['Obscurity.', null, 'Makes it worse.', 'Unrelated.'] }
  ],
  challenge: {
    task: 'The bastion allows passwords and root, has no keys, and SSH is open to the internet. Add your public key (from cat ~/.ssh/id_ed25519.pub) for raul, disable passwords and root, and allow 22 only from 198.51.100.7/32. Prove: ssh to the bastion works, ssh -J through it to 10.0.1.20 works, root is denied, and @internet can\'t reach port 22. No MEDIUM+ findings.',
    starter: `ssh:
  bastion:
    password_auth: yes
    root_login: yes
    authorized_keys:
      raul: []
firewall:
  bastion:
    - tcp 22 from 0.0.0.0/0
run: |
  ssh raul@bastion.shelter.example hostname
`,
    hint: `ssh:
  bastion:
    password_auth: no
    root_login: no
    authorized_keys:
      raul:
        - ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK7vQ9mXr2Lp4sWc8TzYb1nE6uFhD3jGk0aMqVx5RtyU raul@msi
firewall:
  bastion:
    - tcp 22 from 198.51.100.7/32
run: |
  cat ~/.ssh/id_ed25519.pub
  ssh raul@bastion.shelter.example hostname
  ssh -J raul@bastion.shelter.example raul@10.0.1.20 hostname
  ssh root@bastion.shelter.example hostname
  @internet nc -vz bastion.shelter.example 22
`,
    check: r => { if (N.why(r)) return N.why(r); const s = r.results.find(x => /^ssh raul@bastion/.test(x.cmd)); if (!s || !s.ok) return 'ssh raul@bastion.shelter.example hostname must log in with your key' + (s ? ': ' + s.out.split('\n').pop() : '');
      const j = r.results.find(x => /^ssh -J .*10\.0\.1\.20/.test(x.cmd)); if (!j || !j.ok || !/app-internal/.test(j.out)) return 'ssh -J raul@bastion.shelter.example raul@10.0.1.20 hostname must print app-internal'; const root = r.results.find(x => /^ssh root@bastion/.test(x.cmd)); if (!root || root.ok) return 'show that ssh root@bastion.shelter.example is denied';
      const i = r.results.find(x => x.from === 'internet' && /^nc .*bastion.* 22/.test(x.cmd)); if (!i || i.data.status !== 'timeout') return 'from @internet, nc -vz bastion.shelter.example 22 must time out'; const m = N.sev(r, ['MEDIUM', 'HIGH', 'CRITICAL']); if (m.length) return m[0].msg; return true; } },
  next: `A bastion gives you shells. A <b>VPN</b> puts your laptop inside the private network itself.`,
  cheat: [['ssh-keygen -t ed25519', 'create a key'], ['ssh-copy-id raul@host', 'install the public key'], ['ssh -J bastion user@10.0.1.20', 'ProxyJump'], ['PasswordAuthentication no · PermitRootLogin no', 'harden sshd'], ['SG: 22 from office /32 only', 'exposure'], ['aws ssm start-session', 'no port 22 at all']]
});

/* ============ 11 VPN ============ */
LESSONS.push({
  id: 'vpn', num: 11, cat: 'secure', layer: 5, mins: 18, lab: 'net',
  title: 'VPNs: WireGuard & IPsec', short: 'Encrypted tunnels into private networks',
  overview: `<p>A <b>VPN</b> wraps IP packets inside encrypted packets so a remote device or office behaves as if it were on the private network. <b>WireGuard</b> is the modern, minimal option: each peer has a key pair, the client knows the server's <b>public key</b> and <b>endpoint</b> (UDP 51820), the server knows the client's public key, and <b>AllowedIPs</b> decide which destinations go through the tunnel. <b>IPsec</b> (IKEv2 + ESP) is the long-standing standard used by AWS Site-to-Site VPN and corporate firewalls.</p>`,
  hook: `<b>"Swap public keys, aim at the endpoint, route AllowedIPs."</b>`,
  why: `VPNs connect offices to VPCs (AWS Site-to-Site VPN, Transit Gateway), give engineers access to private subnets (AWS Client VPN, Tailscale) and replace dangerous port forwards. Getting a tunnel up is a common cloud-networking task.`,
  scene: VPN_SCENE,
  steps: [
    { t: 'What a tunnel does', sub: 'Packets inside packets',
      body: `<p>Your laptop's packet to <code>10.0.1.20</code> is encrypted and placed inside a UDP packet to <code>vpn.shelter.example:51820</code>. The internet only sees UDP between two public IPs. The VPN server decrypts it and forwards the inner packet into the VPC; replies come back the same way. The tunnel interface (<code>wg0</code>) gets its own address, e.g. <code>10.8.0.2</code>.</p>`,
      analogy: `A <b>sealed diplomatic pouch</b> inside an ordinary parcel.`,
      hook: `<b>Inner IP packet, outer UDP packet.</b>`,
      words: ['VPN', 'tunnel', 'encapsulation', 'wg0', 'overlay network'],
      flow: { from: 'client', to: 'vpn', label: 'UDP 51820', detail: ['encrypted inner packet'], color: 'purple' }, focus: ['client', 'net', 'vpn'],
      cmds: [{ c: 'sudo tcpdump -ni wlan0 udp port 51820 -c 2', o: '15:30:00.010 IP 192.168.1.10.41194 > 203.0.113.30.51820: UDP, length 148\n15:30:00.051 IP 203.0.113.30.51820 > 192.168.1.10.41194: UDP, length 92', k: 'pkt' }] },
    { t: 'WireGuard keys and peers', sub: 'Like SSH keys, both ways',
      body: `<p>Each side runs <code>wg genkey | tee private | wg pubkey > public</code>. The client config lists the server as a <b>[Peer]</b> with its <b>PublicKey</b> and <b>Endpoint</b>; the server lists the client's PublicKey with the tunnel IP it may use. If either side has the wrong key, WireGuard stays <b>silent</b> (it never answers unknown peers), so the symptom is "no handshake".</p>`,
      analogy: `Both people <b>pre-register each other's signatures</b> at the bank.`,
      hook: `<b>Wrong key = silence, no error.</b>`,
      words: ['WireGuard', 'wg genkey', 'wg pubkey', '[Interface]', '[Peer]', 'PublicKey', 'Endpoint'],
      flow: { from: 'vpn', to: 'client', label: 'HANDSHAKE', detail: ['response = keys match'], color: 'green' }, focus: ['client', 'vpn'],
      cmds: [{ c: '[Interface]\nPrivateKey = (hidden)\nAddress = 10.8.0.2/32\n\n[Peer]\nPublicKey = Vn8bT2xQ5mR9kL3pW6sZ1yC4fH7jD0gK2nM5qP8rT3E=\nEndpoint = vpn.shelter.example:51820\nAllowedIPs = 10.0.0.0/16\nPersistentKeepalive = 25', o: '', k: 'conf', f: '/etc/wireguard/wg0.conf' }] },
    { t: 'AllowedIPs: split vs full tunnel', sub: 'What goes through the tunnel',
      body: `<p>On the client, <b>AllowedIPs</b> is a routing table: <code>10.0.0.0/16</code> sends only VPC traffic through the tunnel (<b>split tunnel</b>), while <code>0.0.0.0/0</code> sends everything (<b>full tunnel</b>, e.g. on hostile Wi-Fi, so <code>curl ifconfig.me</code> shows the VPN's IP). On the server it's an allow-list of source IPs per peer. Too narrow (only <code>10.8.0.0/24</code>) and your VPC traffic never enters the tunnel.</p>`,
      analogy: `Choosing which parcels go by <b>armoured courier</b> and which by normal post.`,
      hook: `<b>Split = only private ranges · full = 0.0.0.0/0.</b>`,
      words: ['AllowedIPs', 'split tunnel', 'full tunnel', 'routing', 'DNS leak'],
      flow: { from: 'vpn', to: 'vpc', label: 'ROUTE', detail: ['10.0.0.0/16 via wg0'], color: 'blue' }, focus: ['vpn', 'vpc', 'web'],
      cmds: [{ c: 'ip route | grep wg0; curl -s https://ifconfig.me', o: '10.0.0.0/16 dev wg0 scope link\n198.51.100.7', k: 'cli' }] },
    { t: 'Debugging a tunnel', sub: 'wg show, endpoints, firewalls',
      body: `<p><code>wg show</code>: no "latest handshake" means the peers never talked. Check, in order: the endpoint name and port, the server's security group (udp/51820 open), the server's listen port, and both public keys. Once the handshake works but traffic doesn't, check AllowedIPs, routes in the VPC (return path to <code>10.8.0.0/24</code>) and IP forwarding on the server. NAT on the client side is why <code>PersistentKeepalive</code> exists.</p>`,
      analogy: `First check the <b>phone number</b>, then whether <b>anyone picks up</b>, then <b>what you say</b>.`,
      hook: `<b>No handshake → endpoint/port/SG/keys.</b>`,
      words: ['wg show', 'latest handshake', 'listen port', 'PersistentKeepalive', 'IP forwarding', 'return route'],
      flow: { from: 'client', to: 'net', label: '?', detail: ['retransmitting initiation'], color: 'red' }, focus: ['client', 'net', 'vpn'],
      cmds: [{ c: 'wg show', o: 'interface: wg0\n  public key: kX3mQ9vT7bR2nW5pL8sY1zC4dF6gH0jK2mN4pQ7rS1U=\n\npeer: Vn8bT2xQ5mR9kL3pW6sZ1yC4fH7jD0gK2nM5qP8rT3E=\n  endpoint: vpn.shelter.example:51821\n  allowed ips: 10.8.0.0/24\n  transfer: 0 B received, 592 B sent', k: 'err' }] },
    { t: 'IPsec and AWS VPNs', sub: 'IKEv2, ESP, Site-to-Site',
      body: `<p><b>IPsec</b> uses <b>IKE</b> (UDP 500/4500) to authenticate peers (pre-shared keys or certificates) and negotiate keys, then <b>ESP</b> to encrypt packets. <b>AWS Site-to-Site VPN</b> gives two IPsec tunnels (for redundancy) from a virtual private gateway or Transit Gateway to your office router, often with BGP. <b>AWS Client VPN</b> is a managed OpenVPN-based service for laptops.</p>`,
      analogy: `IPsec is the <b>corporate courier contract</b>; WireGuard is a <b>bike messenger</b> with a great lock.`,
      hook: `<b>IKE 500/4500 + ESP · AWS gives 2 tunnels.</b>`,
      words: ['IPsec', 'IKEv2', 'ESP', 'pre-shared key', 'Site-to-Site VPN', 'Transit Gateway', 'Client VPN', 'BGP'],
      flow: { from: 'net', to: 'vpc', label: 'ESP', detail: ['tunnel 1 + tunnel 2'], color: 'teal' }, focus: ['net', 'vpc'],
      cmds: [{ c: 'aws ec2 describe-vpn-connections --query "VpnConnections[0].VgwTelemetry[].[OutsideIpAddress,Status]" --output text', o: '35.180.12.4\tUP\n52.47.110.9\tUP', k: 'aws' }] }
  ],
  summary: { title: 'You can bring up a tunnel', sub: 'encapsulation · keys · AllowedIPs · debugging · IPsec', text: `<p>VPNs carry private packets inside encrypted UDP. WireGuard peers exchange public keys, the client targets the endpoint and routes its AllowedIPs into the tunnel. No handshake means endpoint, port, security group or keys; no traffic after a handshake means routes. IPsec (IKE + ESP) powers AWS Site-to-Site VPN.</p>` },
  quiz: [
    { q: 'wg show has no "latest handshake". Which is NOT a likely cause?', a: ['Wrong endpoint port', 'UDP 51820 blocked by the security group', 'Server doesn\'t know the client\'s public key', 'AllowedIPs on the client is 10.0.0.0/16'], c: 3, why: 'AllowedIPs affects routing after the handshake, not the handshake itself.', w: ['Common cause.', 'Common cause.', 'Common cause (WireGuard stays silent).', null] },
    { q: 'AllowedIPs = 0.0.0.0/0 on the client means…', a: ['Split tunnel', 'All traffic goes through the VPN (full tunnel)', 'Only DNS goes through', 'The VPN is disabled'], c: 1, why: 'Every destination matches 0.0.0.0/0.', w: ['That\'s private ranges only.', null, 'No.', 'No.'] },
    { q: 'Which transport does WireGuard use?', a: ['TCP 443', 'UDP (51820 by default)', 'ICMP', 'GRE'], c: 1, why: 'UDP only.', w: ['That\'s some SSL VPNs.', null, 'No.', 'No.'] },
    { q: 'AWS Site-to-Site VPN connections use…', a: ['WireGuard', 'IPsec with two tunnels', 'SSH tunnels', 'TLS 1.0'], c: 1, why: 'Two IPsec tunnels for redundancy, optionally with BGP.', w: ['No.', null, 'No.', 'No.'] }
  ],
  challenge: {
    task: 'The WireGuard tunnel never handshakes. Use cat /etc/wireguard/publickey (your key) and @vpn wg show (the server\'s key and port) to fix: the endpoint port, the server PublicKey in the client config, AllowedIPs so the VPC 10.0.0.0/16 goes through the tunnel (split tunnel), and add your key to server.peers. Prove: wg show has a handshake, ping 10.0.1.20 works, curl http://10.0.1.20:8080/ answers, and curl https://ifconfig.me still shows 198.51.100.7.',
    starter: `wireguard:
  client:
    address: 10.8.0.2/32
    endpoint: vpn.shelter.example:51821
    peer_public_key: AAAAexampleWrongKeyAAAAAAAAAAAAAAAAAAAAAAA=
    allowed_ips: [10.8.0.0/24]
  server:
    listen_port: 51820
    peers: []
run: |
  wg-quick up wg0
  wg show
  ping -c 2 10.0.1.20
`,
    hint: `wireguard:
  client:
    address: 10.8.0.2/32
    endpoint: vpn.shelter.example:51820
    peer_public_key: Vn8bT2xQ5mR9kL3pW6sZ1yC4fH7jD0gK2nM5qP8rT3E=
    allowed_ips: [10.0.0.0/16]
  server:
    listen_port: 51820
    peers:
      - kX3mQ9vT7bR2nW5pL8sY1zC4dF6gH0jK2mN4pQ7rS1U=
run: |
  cat /etc/wireguard/publickey
  @vpn wg show
  wg-quick up wg0
  wg show
  ping -c 2 10.0.1.20
  curl -s http://10.0.1.20:8080/
  curl -s https://ifconfig.me
`,
    check: r => { if (N.why(r)) return N.why(r); const up = N.cmd(r, /^wg-quick up/); if (!up) return 'run wg-quick up wg0'; if (!up.data.handshake) return 'no WireGuard handshake: ' + (up.data.why || 'check endpoint, keys and server peers');
      if (!N.okCmd(r, /^ping .*10\.0\.1\.20/)) return 'ping -c 2 10.0.1.20 must work through the tunnel (AllowedIPs must include 10.0.0.0/16)'; const c = N.cmd(r, /^curl .*10\.0\.1\.20:8080/); if (!c || c.data.status !== 200) return 'curl -s http://10.0.1.20:8080/ must answer through the tunnel';
      const i = N.cmd(r, /^curl .*ifconfig\.me/); if (!i || (i.data.body || '').trim() !== '198.51.100.7') return 'keep it a split tunnel: curl -s https://ifconfig.me must still show 198.51.100.7'; return true; } },
  next: `Tunnels move whole networks. <b>Proxies</b> move individual connections, and sit in front of almost every web app.`,
  cheat: [['wg genkey | wg pubkey', 'key pair'], ['wg-quick up wg0 / wg show', 'bring up / inspect'], ['AllowedIPs 10.0.0.0/16 vs 0.0.0.0/0', 'split vs full'], ['no handshake → endpoint/port/SG/keys', 'debug order'], ['IKE udp/500+4500 · ESP', 'IPsec'], ['AWS Site-to-Site = 2 IPsec tunnels', 'AWS']]
});

/* ============ 12 PROXIES ============ */
LESSONS.push({
  id: 'proxies', num: 12, cat: 'secure', layer: 6, mins: 16, lab: 'net',
  title: 'Proxies: Forward, Reverse & SOCKS5', short: 'Who connects on whose behalf',
  overview: `<p>A <b>proxy</b> makes connections on someone else's behalf. A <b>forward proxy</b> sits near clients (corporate web filters, <code>HTTPS_PROXY</code>), tunnelling HTTPS with the <code>CONNECT</code> method. A <b>reverse proxy</b> sits in front of servers (nginx, an AWS ALB, CloudFront): it terminates TLS, routes and passes the real client IP in <code>X-Forwarded-For</code>. <b>SOCKS5</b> is a generic proxy for any TCP connection, and <code>ssh -D</code> turns any SSH server into one.</p>`,
  hook: `<b>"Forward: protects clients. Reverse: protects servers."</b>`,
  why: `Every production web app sits behind a reverse proxy or load balancer. Exposing the app port directly (bypassing TLS, WAF and logs) and losing the client IP are common mistakes; SOCKS via SSH is a handy way to reach private dashboards.`,
  scene: PROXY_SCENE,
  steps: [
    { t: 'Forward proxies', sub: 'Clients go out through one door',
      body: `<p>Companies force traffic through a proxy (Squid, Zscaler) to filter, log and cache. Tools honour <code>HTTP_PROXY</code>/<code>HTTPS_PROXY</code>/<code>NO_PROXY</code>. For HTTPS the client sends <code>CONNECT shelter.example:443</code> and the proxy just pipes the encrypted bytes, unless it does TLS inspection with a company root CA installed on your laptop.</p>`,
      analogy: `A <b>company mail room</b> that sends everyone's letters for them.`,
      hook: `<b>HTTPS through a proxy = CONNECT tunnel.</b>`,
      words: ['forward proxy', 'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY', 'CONNECT', 'TLS inspection'],
      flow: { from: 'client', to: 'nginx', label: 'CONNECT', detail: ['host:443'], color: 'purple' }, focus: ['client'],
      cmds: [{ c: 'HTTPS_PROXY=http://proxy.corp.example:3128 curl -sv https://shelter.example -o /dev/null 2>&1 | grep -E "CONNECT|established"', o: '> CONNECT shelter.example:443 HTTP/1.1\n< HTTP/1.1 200 Connection established', k: 'cli' }] },
    { t: 'Reverse proxies', sub: 'One front door for many apps',
      body: `<p>nginx listens on 443, terminates TLS, adds security headers and rate limits, then forwards to the app on <code>127.0.0.1:8080</code> (or many backends, load-balanced). The app should listen <b>only</b> on localhost or a private network so it can't be reached around the proxy. ALBs, API Gateway and CloudFront are managed reverse proxies.</p>`,
      analogy: `A <b>receptionist</b> who takes every visitor to the right office; the offices have no street doors.`,
      hook: `<b>App binds 127.0.0.1; only the proxy is public.</b>`,
      words: ['reverse proxy', 'TLS termination', 'upstream', 'load balancing', 'proxy_pass', 'ALB'],
      flow: { from: 'nginx', to: 'app', label: 'PROXY', detail: ['→ 127.0.0.1:8080'], color: 'green' }, focus: ['client', 'nginx', 'app'],
      cmds: [{ c: 'location / {\n  proxy_pass http://127.0.0.1:8080;\n  proxy_set_header Host $host;\n  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n  proxy_set_header X-Forwarded-Proto $scheme;\n}', o: '', k: 'conf', f: '/etc/nginx/sites-enabled/shelter' }] },
    { t: 'The real client IP', sub: 'X-Forwarded-For',
      body: `<p>Behind a proxy the app sees every request coming from the proxy's address. The proxy adds <code>X-Forwarded-For: &lt;client&gt;</code> (and <code>X-Forwarded-Proto</code>), and the app must trust that header <b>only from its own proxy</b>; otherwise a client can forge it to bypass IP rate limits or allow-lists. The PROXY protocol does the same at L4 (NLB).</p>`,
      analogy: `The receptionist writes <b>"visitor: Ana"</b> on the slip; the office trusts slips only from its own receptionist.`,
      hook: `<b>Pass XFF; trust it only from your proxy.</b>`,
      words: ['X-Forwarded-For', 'X-Forwarded-Proto', 'trusted proxies', 'PROXY protocol', 'header spoofing'],
      flow: { from: 'nginx', to: 'app', label: 'XFF', detail: ['client 198.51.100.7'], color: 'amber' }, focus: ['nginx', 'app'],
      cmds: [{ c: 'curl -s https://shelter.example/whoami', o: '{"service":"shelter-app","client_ip":"198.51.100.7","via":"nginx reverse proxy","x_forwarded_for":"198.51.100.7"}', k: 'cli' }] },
    { t: 'Bypassing the proxy', sub: 'The exposed app port',
      body: `<p>If the app binds <code>0.0.0.0:8080</code> and the security group allows 8080, anyone can talk to it directly: no TLS, no WAF, no rate limits, no access logs at the proxy, and often debug endpoints. Scanners look for 8080/3000/5000/8000 all day. Bind to localhost and keep only 80/443 in the security group.</p>`,
      analogy: `A <b>back door left open</b> next to the front desk.`,
      hook: `<b>If :8080 answers from the internet, you're bypassed.</b>`,
      words: ['bypass', 'exposed app port', 'bind address', 'attack surface'],
      flow: { from: 'attacker', to: 'app', label: ':8080', detail: ['should time out'], color: 'red' }, focus: ['attacker', 'nginx', 'app'],
      cmds: [{ c: '@internet curl -s http://shelter.example:8080/', o: 'curl: (28) Failed to connect to shelter.example port 8080 after 10002 ms: Timeout was reached', k: 'cli' }] },
    { t: 'SOCKS5 and ssh -D', sub: 'A proxy for any TCP connection',
      body: `<p>SOCKS5 relays arbitrary TCP (and UDP) connections. <code>ssh -D 1080 -N raul@bastion</code> starts a local SOCKS server whose connections leave <i>from the bastion</i>, so your browser or <code>curl --socks5-hostname localhost:1080</code> can reach private dashboards like <code>http://10.0.1.20:8080</code>. Use <code>-hostname</code> so DNS is resolved on the far side too.</p>`,
      analogy: `Borrowing a <b>colleague's office phone</b> to call internal extensions.`,
      hook: `<b>ssh -D 1080 + --socks5-hostname.</b>`,
      words: ['SOCKS5', 'ssh -D', 'dynamic port forwarding', 'remote DNS', 'socks5h'],
      flow: { from: 'socks', to: 'internal', label: 'SOCKS', detail: ['exits at bastion'], color: 'teal' }, focus: ['client', 'socks', 'internal'],
      cmds: [{ c: 'ssh -D 1080 -N raul@bastion.shelter.example &\ncurl -s --socks5-hostname localhost:1080 http://10.0.1.20:8080/', o: '{"service":"invoices-internal","status":"ok","reached_from":"bastion"}', k: 'cli' }] }
  ],
  summary: { title: 'You place proxies correctly', sub: 'forward · reverse · XFF · bypass · SOCKS', text: `<p>Forward proxies speak for clients (CONNECT for HTTPS); reverse proxies stand in front of servers, terminate TLS and pass the real client in X-Forwarded-For. Keep apps bound to localhost so nobody can bypass the proxy, trust forwarded headers only from your proxy, and use ssh -D for ad-hoc SOCKS access to private services.</p>` },
  quiz: [
    { q: 'Which is a reverse proxy?', a: ['A corporate web filter', 'An AWS ALB in front of your app', 'HTTPS_PROXY on your laptop', 'A VPN client'], c: 1, why: 'It represents the servers.', w: ['Forward proxy.', null, 'Forward proxy setting.', 'Different thing.'] },
    { q: 'Your app logs every visitor as 127.0.0.1. Fix?', a: ['Disable the proxy', 'Have the proxy send X-Forwarded-For and make the app trust it from the proxy', 'Use HTTP/3', 'Open 8080'], c: 1, why: 'The app sees the proxy as the peer.', w: ['No.', null, 'Unrelated.', 'Makes it worse.'] },
    { q: 'Why bind the app to 127.0.0.1:8080?', a: ['Speed', 'So only the local reverse proxy can reach it (no bypass)', 'Required by TLS', 'IPv6'], c: 1, why: 'The proxy is then the only way in.', w: ['No.', null, 'No.', 'No.'] },
    { q: 'What does ssh -D 1080 create?', a: ['A VPN', 'A local SOCKS5 proxy whose connections leave from the SSH server', 'A reverse proxy', 'A port forward to 1080 on the server'], c: 1, why: 'Dynamic port forwarding.', w: ['Close, but per-connection.', null, 'No.', 'That\'s -L/-R.'] }
  ],
  challenge: {
    task: 'The app is reachable directly on :8080 from the internet and logs every visitor as 127.0.0.1. Bind it to 127.0.0.1, remove the 8080 rule (keep 80, 443, udp 443, icmp) and pass X-Forwarded-For. Prove: /whoami shows your public IP, @internet can\'t reach :8080, and reach the internal app at http://10.0.1.20:8080/ through an ssh -D 1080 SOCKS proxy on the bastion. No MEDIUM+ findings, and no LOW about the proxy.',
    starter: `proxy:
  reverse:
    upstream: 127.0.0.1:8080
    app_bind: 0.0.0.0
    forwarded_for: false
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - tcp 8080 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
run: |
  curl -s https://shelter.example/whoami
  @internet curl -s http://shelter.example:8080/
`,
    hint: `proxy:
  reverse:
    upstream: 127.0.0.1:8080
    app_bind: 127.0.0.1
    forwarded_for: true
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - udp 443 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
run: |
  curl -s https://shelter.example/whoami
  @internet curl -s http://shelter.example:8080/
  ssh -D 1080 -N raul@bastion.shelter.example
  curl -s --socks5-hostname localhost:1080 http://10.0.1.20:8080/
`,
    check: r => { if (N.why(r)) return N.why(r); const w = N.cmd(r, /^curl .*\/whoami/, 'client'); let j = {}; try { j = JSON.parse((w && w.data.body) || '{}'); } catch (e) { } if (j.client_ip !== '198.51.100.7') return '/whoami must show your real public IP 198.51.100.7 (forwarded_for: true)';
      const d = r.results.find(x => x.from === 'internet' && /:8080/.test(x.cmd)); if (!d || d.ok) return 'from @internet, http://shelter.example:8080/ must not be reachable'; const s = r.results.find(x => /^ssh -D/.test(x.cmd)); if (!s || !s.ok) return 'start a SOCKS proxy: ssh -D 1080 -N raul@bastion.shelter.example';
      const c = r.results.find(x => /--socks5/.test(x.cmd)); if (!c || c.data.status !== 200) return 'curl -s --socks5-hostname localhost:1080 http://10.0.1.20:8080/ must reach the internal app'; if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `Behind the proxy, how does HTTP itself travel faster today? <b>HTTP/2, HTTP/3 (QUIC) and WebSockets</b>.`,
  cheat: [['HTTPS_PROXY=http://proxy:3128', 'forward proxy'], ['proxy_pass http://127.0.0.1:8080', 'reverse proxy'], ['X-Forwarded-For / -Proto', 'real client'], ['app bind 127.0.0.1, SG 80/443 only', 'no bypass'], ['ssh -D 1080 -N user@bastion', 'SOCKS5'], ['curl --socks5-hostname localhost:1080', 'use it']]
});
