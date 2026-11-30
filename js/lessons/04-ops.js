window.INCIDENT_SCENE = { type: 'graph', nodes: [
  { id: 'user', x: 80, y: 250, icon: 'users', label: 'Users', sub: '"the site is down"' },
  { id: 'dns', x: 280, y: 100, icon: 'globe', label: '1 · DNS', sub: 'dig +short' },
  { id: 'net', x: 280, y: 400, icon: 'firewall', label: '2 · Network / SG', sub: 'nc -vz :443' },
  { id: 'tls', x: 520, y: 100, icon: 'lock', label: '3 · TLS', sub: 'openssl s_client' },
  { id: 'http', x: 520, y: 400, icon: 'screen', label: '4 · HTTP', sub: 'curl -v' },
  { id: 'web', x: 790, y: 250, icon: 'server', label: 'web 203.0.113.10', sub: 'nginx' }
], edges: [{ a: 'user', b: 'dns' }, { a: 'dns', b: 'net' }, { a: 'net', b: 'tls' }, { a: 'tls', b: 'http' }, { a: 'http', b: 'web' }] };

/* ============ 18 CAPSTONE ============ */
LESSONS.push({
  id: 'capstone', num: 18, cat: 'ops', layer: 6, mins: 25, lab: 'net',
  title: 'Capstone: Troubleshoot Like an Engineer', short: 'An outage with three causes, solved layer by layer',
  overview: `<p>Monday, 09:02: "https://shelter.example is down". Overnight someone migrated the DNS, tightened the security group and a certificate renewal failed, so three problems now stack on top of each other. You'll work through it the way senior engineers do: <b>reproduce</b>, then test <b>one layer at a time</b> (DNS → TCP reachability → TLS → HTTP), fix the first broken layer, re-test, and repeat until the user's request works, then confirm nothing insecure was left behind.</p>`,
  hook: `<b>"dig → nc → openssl → curl. Fix the lowest broken layer first."</b>`,
  why: `This is the daily reality of cloud support, SRE and security on-call, and a favourite interview exercise ("walk me through debugging a site that's down"). Methodical, layer-by-layer evidence beats guessing every time.`,
  scene: INCIDENT_SCENE,
  steps: [
    { t: 'Reproduce and scope', sub: 'Who, what, since when',
      body: `<p>Confirm the symptom yourself (<code>curl -sI https://shelter.example</code>) and capture the exact error. Is it everyone or one network? Every URL or one? What changed recently (deploys, DNS, security groups, certificates)? Check the AWS Health Dashboard and your change log. Write down what you observe; the timeline matters for the post-mortem.</p>`,
      analogy: `A doctor <b>asks when the pain started</b> before ordering tests.`,
      hook: `<b>Reproduce · scope · "what changed?"</b>`,
      words: ['reproduce', 'blast radius', 'change log', 'AWS Health Dashboard', 'timeline'],
      flow: { from: 'user', to: 'dns', label: 'REPORT', detail: ['curl fails'], color: 'red' }, focus: ['user'],
      cmds: [{ c: 'curl -sI https://shelter.example', o: 'curl: (28) Failed to connect to shelter.example port 443 after 10002 ms: Timeout was reached', k: 'err' }] },
    { t: 'Layer 1: name resolution', sub: 'Does the name point to the right place?',
      body: `<p><code>dig +short shelter.example</code> and compare with what it should be (the load balancer, Elastic IP or CloudFront). A wrong or stale record sends everyone to a dead address; check the TTL to estimate how long the fix takes to spread, and query the authoritative server directly (<code>dig @ns1…</code>) to rule out caches.</p>`,
      analogy: `Check the <b>address on the envelope</b> before blaming the post office.`,
      hook: `<b>Right IP? Then move up.</b>`,
      words: ['dig +short', 'authoritative check', 'stale record', 'TTL'],
      flow: { from: 'dns', to: 'net', label: 'A?', detail: ['203.0.113.11 ✕'], color: 'amber' }, focus: ['dns'],
      cmds: [{ c: 'dig +short shelter.example', o: '203.0.113.11', k: 'err' }] },
    { t: 'Layer 2: reachability', sub: 'Is the port open from where the user is?',
      body: `<p><code>nc -vz shelter.example 443</code>: "timed out" means something drops the packets (security group, NACL, route, wrong IP); "refused" means the host answers but nothing listens (service down, wrong port). Test from inside too (<code>@web ss -tlnp</code>) to separate network from service problems, and test from the internet (<code>@internet</code>), not only from your office.</p>`,
      analogy: `Is the <b>shop door locked</b>, or is the shop <b>open with nobody inside</b>?`,
      hook: `<b>Timeout → filter. Refused → service.</b>`,
      words: ['nc -vz', 'timeout vs refused', 'security group', 'ss -tlnp', 'inside-out testing'],
      flow: { from: 'net', to: 'tls', label: '443?', detail: ['dropped by SG'], color: 'red' }, focus: ['net'],
      cmds: [{ c: 'nc -vz shelter.example 443', o: 'nc: connect to shelter.example (203.0.113.10) port 443 (tcp) timed out: Operation now in progress', k: 'err' }] },
    { t: 'Layer 3: TLS', sub: 'Does the handshake verify?',
      body: `<p><code>openssl s_client -connect shelter.example:443 -servername shelter.example</code>: look at the chain, the dates and <code>Verify return code</code>. Expired certificate, wrong SAN, missing intermediate or old protocol all show here. Fix the cause (renewal automation, ACM) rather than the symptom.</p>`,
      analogy: `The door opens, but the <b>ID card at reception has expired</b>.`,
      hook: `<b>Verify return code: 0 (ok) or bust.</b>`,
      words: ['openssl s_client', 'Verify return code', 'certificate expired', 'renewal automation'],
      flow: { from: 'tls', to: 'http', label: 'CERT', detail: ['expired ✕'], color: 'purple' }, focus: ['tls'],
      cmds: [{ c: 'openssl s_client -connect shelter.example:443 | grep -E "verify error|Verify return"', o: 'verify error:num=10:certificate has expired\nVerify return code: 10 (certificate has expired)', k: 'err' }] },
    { t: 'Layer 4: HTTP, then close out', sub: 'Confirm, harden, document',
      body: `<p>When <code>curl -sI https://shelter.example</code> returns 200, confirm from the user's perspective, check that your fixes didn't open anything new (security findings), and add monitoring so you hear about it first next time: a synthetic check (Route 53 health check, CloudWatch Synthetics), certificate-expiry alarms, AWS Config rules for security groups. Then write a blameless post-mortem.</p>`,
      analogy: `After the repair, <b>test-drive the car</b> and book the next service.`,
      hook: `<b>Fix · verify · monitor · post-mortem.</b>`,
      words: ['curl -sI', 'synthetic monitoring', 'Route 53 health check', 'certificate expiry alarm', 'post-mortem'],
      flow: { from: 'http', to: 'web', label: '200', detail: ['HTTP/2 200 ✓'], color: 'green' }, focus: ['http', 'web'],
      cmds: [{ c: 'aws route53 create-health-check --caller-reference shelter-$(date +%s) --health-check-config Type=HTTPS,FullyQualifiedDomainName=shelter.example,Port=443,ResourcePath=/ --query HealthCheck.Id', o: '"9f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8"', k: 'aws' }] }
  ],
  summary: { title: 'You debug with evidence', sub: 'reproduce · DNS · reachability · TLS · HTTP · prevent', text: `<p>Reproduce and scope the problem, then test one layer at a time: dig for names, nc for reachability (timeout vs refused), openssl for TLS, curl for HTTP. Fix the lowest broken layer, re-test, confirm no new exposure, and add monitoring and a post-mortem so it doesn't happen silently again.</p>` },
  quiz: [
    { q: 'dig returns the right IP but nc -vz host 443 times out. Next suspect?', a: ['The certificate', 'A security group/NACL/route dropping traffic', 'The DNS TTL', 'HTTP headers'], c: 1, why: 'Timeouts point to filtering or routing.', w: ['TLS comes after TCP connects.', null, 'DNS is fine.', 'HTTP comes later.'] },
    { q: 'nc says "Connection refused" on 443. Most likely?', a: ['SG blocks it', 'The host is reachable but nothing listens on 443 (service down/wrong port)', 'DNS wrong', 'Expired cert'], c: 1, why: 'A refusal is an answer from the host.', w: ['That would time out.', null, 'It reached a host.', 'Too early for TLS.'] },
    { q: 'Why fix the lowest broken layer first?', a: ['It\'s cheaper', 'Higher layers can\'t be tested until lower ones work', 'AWS requires it', 'It isn\'t important'], c: 1, why: 'You can\'t test TLS until TCP connects, or TCP until DNS points right.', w: ['Not the reason.', null, 'No.', 'It is.'] },
    { q: 'Best way to hear about the next expired certificate before users do?', a: ['Wait for tickets', 'A certificate-expiry alarm and a synthetic HTTPS check', 'Lower the TTL', 'Disable HSTS'], c: 1, why: 'Proactive monitoring.', w: ['Too late.', null, 'Unrelated.', 'Weakens security.'] }
  ],
  challenge: {
    task: 'Incident: https://shelter.example is down. Debug layer by layer (your run must include dig, nc -vz on 443, openssl s_client and a final curl -sI https://shelter.example), then fix all three causes in the config: the apex A record must point to 203.0.113.10, the web security group must allow tcp 443 and udp 443 from anywhere again, and the certificate must be renewed (valid today, same SANs, TLS 1.2/1.3). The final curl must return 200 and there must be zero findings.',
    starter: `dns:
  records: |
${ZONE_BASE.replace('@        A      203.0.113.10', '@        A      203.0.113.11')}
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
tls:
  web:
    san: [shelter.example, www.shelter.example, api.shelter.example]
    not_before: 2026-08-01
    not_after: 2026-11-29
    protocols: [TLSv1.2, TLSv1.3]
    hsts: true
    redirect_http: true
run: |
  curl -sI https://shelter.example
`,
    hint: `dns:
  records: |
${ZONE_BASE}
firewall:
  web:
    - tcp 80 from 0.0.0.0/0
    - tcp 443 from 0.0.0.0/0
    - udp 443 from 0.0.0.0/0
    - icmp from 0.0.0.0/0
${TLS_GOOD}
run: |
  dig +short shelter.example
  nc -vz shelter.example 443
  openssl s_client -connect shelter.example:443 -servername shelter.example
  curl -sI https://shelter.example
`,
    check: r => { if (N.why(r)) return N.why(r); const d = N.cmd(r, /^dig /); if (!d) return 'start the investigation with dig +short shelter.example'; if (!(d.data.final || []).includes('203.0.113.10')) return `DNS points to ${(d.data.final || []).join(', ') || 'nothing'}: the apex A record must be 203.0.113.10`;
      const n = N.cmd(r, /^nc .*shelter\.example 443/); if (!n) return 'test reachability: nc -vz shelter.example 443'; if (n.data.status !== 'open') return 'port 443 is ' + n.data.status + ': fix the web security group (tcp 443 and udp 443 from 0.0.0.0/0)';
      const o = N.cmd(r, /^openssl s_client/); if (!o) return 'check TLS: openssl s_client -connect shelter.example:443 -servername shelter.example'; if (o.data.verify !== 0) return 'the certificate does not verify (renew it: not_after in the future)';
      const last = r.results[r.results.length - 1]; if (!/^curl .*https:\/\/shelter\.example/.test(last.cmd) || last.data.status !== 200) return 'finish with curl -sI https://shelter.example returning 200'; if (r.findings.length) return `${r.findings.length} finding(s) left: ${r.findings[0].msg}`; return true; } },
  next: `🎉 You finished <b>NetProtocols Explorer</b>: 18 protocols, from ARP to gRPC, each one captured, broken and fixed. Next step: capture your own traffic with Wireshark on your laptop, and pair this course with the VPC, HTTP & API and Cloud Security Explorers.`,
  cheat: [['curl -sI https://host', 'reproduce'], ['dig +short host', 'L: names'], ['nc -vz host 443', 'L: reachability'], ['openssl s_client -connect host:443 -servername host', 'L: TLS'], ['curl -v https://host', 'L: HTTP'], ['health check + cert alarm + post-mortem', 'prevent']]
});
