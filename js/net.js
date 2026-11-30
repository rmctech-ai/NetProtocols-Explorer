/* Network Lab engine (simulated; nothing leaves your browser).
   A lab file is YAML: optional config sections that override a healthy default network, plus `run: |` with one
   command per line. Prefix a command with @internet, @web, @bastion, @mail, @vpn or @nas to run it on that host.
   The network: home LAN 192.168.1.0/24 (you = msi 192.168.1.10, router 192.168.1.1 → public 198.51.100.7,
   nas 192.168.1.50, homelab 192.168.1.20), the internet, and shelter.example servers in an AWS VPC
   (web 203.0.113.10, bastion .20, mail .25, vpn .30, mqtt .40; private app 10.0.1.20). */
window.NETLAB = (function () {
  const BASE_TIME = Date.UTC(2026, 10, 30, 15, 30, 0);
  const ME = '192.168.1.10', GW = '192.168.1.1', PUB = '198.51.100.7', ROGUE = '192.168.1.66', ATT = '203.0.113.99';
  const ROUTER_MAC = 'e4:8d:8c:01:01:01', ROGUE_MAC = '0a:66:66:66:66:66', MY_MAC = '3c:22:fb:10:aa:01';
  const CLIENT_SSH_PUB = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK7vQ9mXr2Lp4sWc8TzYb1nE6uFhD3jGk0aMqVx5RtyU raul@msi';
  const CLIENT_WG_PUB = 'kX3mQ9vT7bR2nW5pL8sY1zC4dF6gH0jK2mN4pQ7rS1U=', SERVER_WG_PUB = 'Vn8bT2xQ5mR9kL3pW6sZ1yC4fH7jD0gK2nM5qP8rT3E=';
  const DKIM_PUB = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAs7Rk2qLd9X4mWp8vTz1YbHc6uFeD3jGk0aMqVx5RtyUnQ2wE9rK7pL1sZ4cB8dF0gH6jM3nP5qS2tV7wX9yA1bC4eD6fG8hJ0kL2mN4pQ6rS8tU0vW2xY4zA6bC8dE0fG2hI4jK6lM8nO0pQ2rS4tU6vW8xY0zIDAQAB';
  const ENV = { MAIL_PASS: 'm4il-demo-pass', MQTT_PASS: 'mqtt-demo-pass', SMB_PASS: 'smb-demo-pass', FTP_PASS: 'hunter2-demo' };
  const DEFAULT_ZONE = `@        A      203.0.113.10
@        AAAA   2001:db8::10
www      CNAME  @
api      A      203.0.113.10
mail     A      203.0.113.25
@        MX     10 mail
bastion  A      203.0.113.20
vpn      A      203.0.113.30
mqtt     A      203.0.113.40
@        NS     ns1
ns1      A      203.0.113.53
@        TXT    v=spf1 mx -all
s1._domainkey  TXT  v=DKIM1; k=rsa; p=${DKIM_PUB}
_dmarc   TXT    v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example`;
  function DEF() {
    return {
      layers: null,
      client: { mode: 'static', ip: ME, prefix: 24, gateway: GW, dns: GW, clock_offset_s: 0 },
      lan: { arp_spoofing: false, static_arp: {} },
      dhcp: { pool: '192.168.1.100-192.168.1.199', in_use: 12, lease: 86400, gateway: GW, dns: GW, rogue_server: false, snooping: false },
      router: { port_forwards: [], upnp: false },
      egress: ['allow all'],
      dns: { zone: 'shelter.example', records: DEFAULT_ZONE },
      firewall: {
        web: ['tcp 80 from 0.0.0.0/0', 'tcp 443 from 0.0.0.0/0', 'udp 443 from 0.0.0.0/0', 'icmp from 0.0.0.0/0'],
        bastion: ['tcp 22 from 198.51.100.7/32'],
        mail: ['tcp 25 from 0.0.0.0/0', 'tcp 587 from 0.0.0.0/0', 'tcp 993 from 0.0.0.0/0'],
        vpn: ['udp 51820 from 0.0.0.0/0'],
        mqtt: ['tcp 8883 from 0.0.0.0/0']
      },
      tls: { web: { san: ['shelter.example', 'www.shelter.example', 'api.shelter.example'], not_before: '2026-09-01', not_after: '2027-03-01', protocols: ['TLSv1.2', 'TLSv1.3'], hsts: true, redirect_http: true } },
      http: { web: { alpn: ['h2', 'http/1.1'], http3: true } },
      proxy: { reverse: { upstream: '127.0.0.1:8080', app_bind: '127.0.0.1', forwarded_for: true, websocket_upgrade: true } },
      ssh: { bastion: { port: 22, password_auth: false, root_login: false, authorized_keys: { raul: [CLIENT_SSH_PUB] } }, app: { authorized_keys: { raul: [CLIENT_SSH_PUB] } } },
      wireguard: { client: { address: '10.8.0.2/32', endpoint: 'vpn.shelter.example:51820', peer_public_key: SERVER_WG_PUB, allowed_ips: ['10.0.0.0/16'], keepalive: 25 }, server: { listen_port: 51820, peers: [CLIENT_WG_PUB] } },
      ntp: { servers: ['pool.ntp.org'] },
      mail: { relay: 'authenticated-only', submission: { starttls: 'required', auth: true }, pop3: false, plain_imap: false, dkim_signing: true, dkim_selector: 's1' },
      files: { ftp: false, sftp: true, smb: { enabled: true, min_version: 'SMB3', encryption: true } },
      mqtt: { listeners: ['8883 tls'], anonymous: false, acl: { 'sensor-01': { publish: ['sensors/#'], subscribe: [] }, dashboard: { publish: [], subscribe: ['sensors/#'] } } },
      grpc: { tls: true, reflection: true }
    };
  }
  /* ---------- helpers ---------- */
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const arr = v => v == null ? [] : Array.isArray(v) ? v : [v];
  const yes = v => v === true || /^(true|yes|on|1|enabled?)$/i.test(String(v));
  const n2 = ip => { const p = String(ip).split('.').map(Number); return p.length === 4 && p.every(x => x >= 0 && x <= 255 && Number.isInteger(x)) ? ((p[0] * 256 + p[1]) * 256 + p[2]) * 256 + p[3] : null; };
  const isIP = s => n2(s) != null;
  const inCidr = (ip, cidr) => { if (cidr === 'any' || cidr === '0.0.0.0/0') return true; const [b, bits0] = String(cidr).split('/'); const bits = bits0 == null ? 32 : +bits0; const a = n2(ip), c = n2(b); if (a == null || c == null) return false; const div = Math.pow(2, 32 - bits); return Math.floor(a / div) === Math.floor(c / div); };
  function merge(base, over) { for (const [k, v] of Object.entries(over || {})) { if (isObj(v) && isObj(base[k]) && !['static_arp', 'authorized_keys', 'acl'].includes(k)) merge(base[k], v); else base[k] = v; } return base; }
  function shellSplit(s) { const out = []; let cur = '', q = null, has = false; for (let i = 0; i < s.length; i++) { const c = s[i];
    if (q) { if (c === q) q = null; else cur += c; } else if (c === '"' || c === "'") { q = c; has = true; } else if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; } else cur += c; }
    if (q) throw new Error('unterminated quote'); if (cur || has) out.push(cur); return out; }
  /* ---------- hosts ---------- */
  const HOSTS = {
    web: { ip: '203.0.113.10', name: 'web', priv: '10.0.1.10' }, bastion: { ip: '203.0.113.20', name: 'bastion', priv: '10.0.1.5' }, mail: { ip: '203.0.113.25', name: 'mail' },
    vpn: { ip: '203.0.113.30', name: 'vpn', priv: '10.0.1.30' }, mqtt: { ip: '203.0.113.40', name: 'mqtt' }, ns1: { ip: '203.0.113.53', name: 'ns1' },
    internet: { ip: ATT, name: 'kali' }, gmailmx: { ip: '198.51.100.25', name: 'mx.gmail.example' }, resolver: { ip: '8.8.8.8', name: 'dns.google' },
    ntp: { ip: '192.0.2.123', name: 'pool.ntp.org' }, timeaws: { ip: '192.0.2.124', name: 'time.aws.com' }, ifconfig: { ip: '192.0.2.80', name: 'ifconfig.me' },
    app: { ip: '10.0.1.20', name: 'app-internal' }, nas: { ip: '192.168.1.50', name: 'nas' }, homelab: { ip: '192.168.1.20', name: 'homelab' }, router: { ip: GW, name: 'router' }
  };
  const byIP = ip => Object.entries(HOSTS).find(([k, h]) => h.ip === ip || h.priv === ip);
  const STATIC_DNS = { 'pool.ntp.org': { A: ['192.0.2.123'] }, 'time.aws.com': { A: ['192.0.2.124'] }, 'ifconfig.me': { A: ['192.0.2.80'] }, 'gmail.example': { MX: ['5 mx.gmail.example.'], A: ['198.51.100.26'] }, 'mx.gmail.example': { A: ['198.51.100.25'] }, 'dns.google': { A: ['8.8.8.8'] }, 'spam.example': { A: [ATT] }, 'example.com': { A: ['93.184.215.14'] } };
  const LAN_DNS = { 'nas.lan': '192.168.1.50', 'homelab.lan': '192.168.1.20', 'router.lan': GW, 'msi.lan': ME, nas: '192.168.1.50', homelab: '192.168.1.20' };
  /* ---------- DNS zone ---------- */
  function parseZone(W) {
    const Z = W.dns.zone || 'shelter.example', recs = [], errs = [];
    const fq = n => n === '@' ? Z : /\.$/.test(n) ? n.slice(0, -1) : n + '.' + Z;
    String(W.dns.records || '').split('\n').forEach((line, i) => {
      const l = line.replace(/;.*$/, m => /TXT/i.test(line) ? m : '').trim(); if (!l || l.startsWith('#')) return;
      const t = l.split(/\s+/); let name = t[0], k = 1, ttl = +W.dns.ttl || 300; if (/^\d+$/.test(t[1])) { ttl = +t[1]; k = 2; } if (/^IN$/i.test(t[k])) k++;
      const type = (t[k] || '').toUpperCase(), val = l.split(/\s+/).slice(k + 1).join(' ');
      if (!['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'CAA', 'SRV'].includes(type)) return errs.push(`line ${i + 1}: unknown record type "${t[k]}"`);
      if (!val) return errs.push(`line ${i + 1}: ${type} record needs a value`);
      const n = fq(name);
      if (type === 'A' && !isIP(val)) return errs.push(`line ${i + 1}: A record "${val}" is not an IPv4 address`);
      if (type === 'AAAA' && !/^[0-9a-f:]+$/i.test(val)) return errs.push(`line ${i + 1}: AAAA record needs an IPv6 address`);
      let v = val;
      if (type === 'CNAME' || type === 'NS') { if (isIP(val)) return errs.push(`line ${i + 1}: ${type} must point to a hostname, not an IP address`); v = fq(val) + '.'; }
      if (type === 'MX') { const m = val.match(/^(\d+)\s+(\S+)$/); if (!m) return errs.push(`line ${i + 1}: MX needs "priority host", e.g. "10 mail"`); if (isIP(m[2])) return errs.push(`line ${i + 1}: MX must point to a hostname (with its own A record), not an IP address`); v = m[1] + ' ' + fq(m[2]) + '.'; }
      recs.push({ name: n, type, value: v, ttl, line: i + 1 });
    });
    for (const r of recs.filter(r => r.type === 'CNAME')) { if (r.name === Z) errs.push(`line ${r.line}: a CNAME is not allowed at the zone apex (${Z}): it would clash with the SOA/NS records; use an A record (or an ALIAS / Route 53 alias)`); else if (recs.some(o => o !== r && o.name === r.name)) errs.push(`line ${r.line}: ${r.name} has a CNAME and other records: a CNAME must be the only record for a name`); }
    return { Z, recs, errs };
  }
  /* ---------- run ---------- */
  function run(text, opts) {
    opts = opts || {};
    const R = { results: [], packets: [], findings: [], events: [] };
    let cfg; try { cfg = text.trim() ? YAML.parse(text) : {}; } catch (e) { R.error = e.message; return R; }
    if (cfg != null && !isObj(cfg)) { R.error = 'the lab file must be YAML sections (client:, dns:, firewall: …) plus run: |'; return R; }
    cfg = cfg || {};
    const W = merge(DEF(), Object.fromEntries(Object.entries(cfg).filter(([k]) => k !== 'run'))); R.world = W; R.layers = cfg.layers || null;
    const zone = parseZone(W); if (zone.errs.length) { R.error = 'DNS zone rejected (named-checkzone):\n' + zone.errs.join('\n'); return R; }
    // parse firewall rules
    const fwErr = []; const parseRule = (s, where) => { const t = String(s).trim().split(/\s+/); let action = 'allow'; if (/^(allow|deny)$/.test(t[0])) action = t.shift(); const proto = (t.shift() || '').toLowerCase();
      if (!['tcp', 'udp', 'icmp', 'all', 'any'].includes(proto)) { fwErr.push(`${where}: "${s}": protocol must be tcp, udp, icmp or all`); return null; }
      let port = 'any', from = '0.0.0.0/0'; if (t[0] && t[0] !== 'from') port = t.shift(); if (t[0] === 'from') { t.shift(); from = t.shift() || ''; } if (from !== 'any' && !/^\d+\.\d+\.\d+\.\d+(\/\d+)?$/.test(from)) { fwErr.push(`${where}: "${s}": source must be a CIDR like 0.0.0.0/0`); return null; }
      if (port !== 'any' && !/^\d+(-\d+)?$/.test(port)) { fwErr.push(`${where}: "${s}": port must be a number or a range like 8000-8100`); return null; }
      const [lo, hi] = port === 'any' ? [0, 65535] : port.split('-').map(Number).concat(port.includes('-') ? [] : [+port]); return { action, proto, lo, hi: hi == null ? lo : hi, from, raw: s }; };
    const FW = {}; for (const [h, rules] of Object.entries(W.firewall || {})) FW[h] = arr(rules).map(r => parseRule(r, 'firewall.' + h)).filter(Boolean);
    const EG = arr(W.egress).map(r => parseRule(r === 'allow all' ? 'allow all' : r, 'egress')).filter(Boolean);
    const PF = []; arr(W.router.port_forwards).forEach(s => { const m = String(s).match(/^(tcp|udp)\s+(\d+)\s*->\s*(\d+\.\d+\.\d+\.\d+):(\d+)$/); if (!m) fwErr.push(`router.port_forwards: "${s}": use "tcp 8443 -> 192.168.1.20:8080"`); else PF.push({ proto: m[1], port: +m[2], to: m[3], toPort: +m[4], raw: s }); });
    if (fwErr.length) { R.error = 'firewall configuration rejected:\n' + fwErr.join('\n'); return R; }
    // state
    const S = { arp: {}, lease: null, vpnUp: false, vpnHandshake: false, socks: null, known: {}, synced: false };
    let clock = 0; const P = (src, dst, proto, info, len) => { R.packets.push({ t: clock, src, dst, proto, info, len: len || 60 + Math.floor(info.length / 2) }); clock += 3 + (R.packets.length % 5); };
    const clientIP = () => W.client.mode === 'dhcp' ? (S.lease ? S.lease.ip : null) : W.client.ip;
    const clientGW = () => W.client.mode === 'dhcp' ? (S.lease ? S.lease.gateway : null) : W.client.gateway;
    const clientDNS = () => W.client.mode === 'dhcp' ? (S.lease ? S.lease.dns : null) : W.client.dns;
    const gwMac = () => { const st = (W.lan.static_arp || {})[GW]; if (st) return String(st).toLowerCase(); return yes(W.lan.arp_spoofing) ? ROGUE_MAC : ROUTER_MAC; };
    function arpFor(g) { if (S.arp[g]) return; const ip = clientIP() || ME; P(ip, 'Broadcast', 'ARP', `Who has ${g}? Tell ${ip}`, 42); if (g === GW && yes(W.lan.arp_spoofing) && !(W.lan.static_arp || {})[GW]) P(ROGUE, ip, 'ARP', `${GW} is at ${ROGUE_MAC} (spoofed reply from 192.168.1.66)`, 42); P(g, ip, 'ARP', `${g} is at ${g === ROGUE ? ROGUE_MAC : gwMac()}`, 42); S.arp[g] = g === ROGUE ? ROGUE_MAC : gwMac(); }
    function clientNet() {
      const ip = clientIP(); if (!ip) return { ok: false, why: 'connect: Network is unreachable (no IPv4 address: run dhclient)' };
      const pre = +W.client.prefix || 24; const net = ip.split('.').slice(0, 3).join('.') + '.0/' + pre; const g = clientGW();
      if (!g || !inCidr(g, net)) return { ok: false, why: `connect: Network is unreachable (gateway ${g || '(none)'} is not inside ${ip}/${pre})` };
      if (![GW, ROGUE].includes(g)) return { ok: false, why: `Destination Host Unreachable (nobody answers ARP for gateway ${g})`, arpFail: g };
      arpFor(g);
      return { ok: true, ip, mitm: g === ROGUE || gwMac() === ROGUE_MAC };
    }
    const LISTEN = h => { const L = new Set();
      if (h === 'web') { ['tcp/80', 'tcp/443', 'tcp/22', 'tcp/3306'].forEach(x => L.add(x)); if (yes(W.http.web.http3)) L.add('udp/443'); if (W.proxy.reverse.app_bind === '0.0.0.0') L.add('tcp/8080'); }
      if (h === 'bastion') L.add('tcp/' + (+W.ssh.bastion.port || 22));
      if (h === 'mail') { ['tcp/25', 'tcp/587', 'tcp/993'].forEach(x => L.add(x)); if (yes(W.mail.pop3)) L.add('tcp/110'); if (yes(W.mail.plain_imap)) L.add('tcp/143'); }
      if (h === 'vpn') L.add('udp/' + (+W.wireguard.server.listen_port || 51820));
      if (h === 'mqtt') arr(W.mqtt.listeners).forEach(l => L.add('tcp/' + String(l).split(/\s+/)[0]));
      if (h === 'nas') { if (yes(W.files.ftp)) L.add('tcp/21'); if (yes(W.files.sftp)) L.add('tcp/22'); if (yes((W.files.smb || {}).enabled)) { L.add('tcp/445'); if (yes(W.files.smb.smb1) || /SMB1|NT1/i.test(W.files.smb.min_version)) L.add('tcp/139'); } }
      if (h === 'homelab') L.add('tcp/8080'); if (h === 'app') { L.add('tcp/22'); L.add('tcp/8080'); }
      if (h === 'router') { L.add('udp/53'); L.add('udp/67'); L.add('tcp/80'); }
      if (h === 'resolver') { L.add('udp/53'); L.add('tcp/53'); } if (h === 'ns1') L.add('udp/53');
      if (h === 'ntp' || h === 'timeaws') L.add('udp/123'); if (h === 'ifconfig') { L.add('tcp/443'); L.add('tcp/80'); } if (h === 'gmailmx') L.add('tcp/25');
      return L; };
    const fwAllows = (h, proto, port, src) => { const rules = FW[h]; if (!rules) return true; return rules.some(r => r.action === 'allow' && (r.proto === proto || r.proto === 'all' || r.proto === 'any') && (proto === 'icmp' || (port >= r.lo && port <= r.hi)) && inCidr(src, r.from)); };
    const egressAllows = (proto, port) => { for (const r of EG) { if ((r.proto === proto || r.proto === 'all' || r.proto === 'any') && (proto === 'icmp' || (port >= r.lo && port <= r.hi))) return r.action === 'allow'; } return false; };
    const vpnRoute = dst => { if (!S.vpnUp) return null; const a = arr(W.wireguard.client.allowed_ips); return a.some(c => inCidr(dst, c)) ? (S.vpnHandshake ? 'up' : 'dead') : null; };
    // reach: from host key, to ip → {status, why, srcPub}
    function reach(from, dst, proto, port) {
      const L = (h, why) => { if (proto === 'icmp') return { status: 'open', why }; return LISTEN(h).has(proto + '/' + port) ? { status: 'open', why } : { status: 'refused', why: (why ? why + '; ' : '') + `nothing listens on ${proto}/${port}` }; };
      const target = byIP(dst);
      if (from === 'client') {
        if (inCidr(dst, '192.168.1.0/24')) { if (!clientIP()) return { status: 'unreach', why: 'no IPv4 address' }; if (dst === ME) return { status: 'open' }; const h = byIP(dst); if (!h && dst !== ROGUE) return { status: 'unreach', why: `no host answers ARP for ${dst}` }; if (!S.arp[dst] && dst !== GW && dst !== ROGUE) { P(clientIP(), 'Broadcast', 'ARP', `Who has ${dst}? Tell ${clientIP()}`, 42); P(dst, clientIP(), 'ARP', `${dst} is at ${h ? '52:54:00:' + dst.split('.')[3].padStart(2, '0') + ':aa:bb' : ROGUE_MAC}`, 42); S.arp[dst] = 1; } if (dst === GW) arpFor(GW); if (dst === ROGUE) return { status: 'open' }; return h ? L(h[0]) : { status: 'timeout' }; }
        const vr = vpnRoute(dst); const full = S.vpnUp && S.vpnHandshake && arr(W.wireguard.client.allowed_ips).some(c => c === '0.0.0.0/0');
        if (vr === 'dead') return { status: 'timeout', why: 'routed into wg0, but the tunnel has no handshake (packets vanish)' };
        if (vr === 'up') { if (inCidr(dst, '10.0.0.0/8')) { if (!target) return { status: 'timeout', why: 'no host' }; return Object.assign(L(target[0], 'via WireGuard tunnel'), { srcPub: '10.8.0.2', viaVpn: true }); } }
        if (inCidr(dst, '10.0.0.0/8') || inCidr(dst, '172.16.0.0/12')) return { status: 'timeout', why: `${dst} is a private address: it is not routable on the internet (use the bastion or the VPN)` };
        if (dst === '169.254.169.123') return { status: 'timeout', why: '169.254.169.123 is link-local: it only exists inside EC2 instances, not on your home network' };
        const n = clientNet(); if (!n.ok) return { status: 'unreach', why: n.why };
        if (!(vr === 'up' && full) && !egressAllows(proto, port)) return { status: 'timeout', why: `blocked by your outbound firewall (egress has no rule allowing ${proto}${proto === 'icmp' ? '' : '/' + port})` };
        const srcPub = vr === 'up' && full ? HOSTS.vpn.ip : PUB;
        return pub(target, dst, proto, port, srcPub, L);
      }
      const fromH = HOSTS[from] || HOSTS.internet; const srcPub = fromH.ip;
      if (inCidr(dst, '10.0.0.0/8')) { if (['bastion', 'web', 'vpn'].includes(from) && target) return Object.assign(L(target[0]), { srcPub: fromH.priv }); return { status: 'timeout', why: 'private address, not reachable from here' }; }
      if (inCidr(dst, '192.168.0.0/16')) return { status: 'unreach', why: 'private home address: not reachable from the internet' };
      if (dst === PUB) { const f = PF.find(p => p.proto === proto && p.port === port); if (!f) return { status: 'timeout', why: `the router has no port forward for ${proto}/${port}${yes(W.router.upnp) ? ' (UPnP is on, so a device could open one by itself)' : ''}` }; const h = byIP(f.to); return h && LISTEN(h[0]).has(proto + '/' + f.toPort) ? { status: 'open', why: `port forward ${f.raw}`, fwd: f } : { status: 'refused', why: `forwarded to ${f.to}:${f.toPort}, but nothing listens there` }; }
      return pub(target, dst, proto, port, srcPub, L);
    }
    function pub(target, dst, proto, port, srcPub, L) {
      if (!target) return { status: 'timeout', why: `no route to ${dst}`, srcPub };
      const h = target[0]; if (!fwAllows(h, proto, port, srcPub)) return { status: 'timeout', why: `dropped by the ${h} security group (no rule allows ${proto}${proto === 'icmp' ? '' : '/' + port} from ${srcPub})`, srcPub };
      return Object.assign(L(h), { srcPub });
    }
    // DNS resolution (with packets)
    function resolve(from, name, type, server) {
      type = (type || 'A').toUpperCase(); name = String(name).replace(/\.$/, '').toLowerCase();
      if (isIP(name)) return { status: 'NOERROR', answers: [{ name, type: 'A', value: name }], final: [name] };
      const srv = server || (from === 'client' ? clientDNS() : '10.0.0.2');
      const src = from === 'client' ? (clientIP() || ME) : (HOSTS[from] || HOSTS.internet).ip;
      if (!srv) return { status: 'NOSERVER', why: 'no DNS server configured' };
      if (from === 'client') { const rr = reach('client', srv, 'udp', 53); if (rr.status !== 'open') return { status: 'TIMEOUT', why: `DNS server ${srv} unreachable: ${rr.why || rr.status}`, server: srv }; }
      P(src, srv, 'DNS', `Standard query ${type} ${name}`, 74);
      const ans = []; let status = 'NOERROR', cur = name, hops = 0;
      if (srv === ROGUE) { ans.push({ name, type: 'A', ttl: 60, value: ROGUE }); P(srv, src, 'DNS', `Standard query response A ${name} A ${ROGUE} (forged by rogue DNS)`, 90); return { status, answers: ans, final: [ROGUE], server: srv, forged: true }; }
      while (hops++ < 8) {
        if (/\.lan$/.test(cur) || LAN_DNS[cur]) { if (srv === GW && LAN_DNS[cur] && type === 'A') ans.push({ name: cur, type: 'A', ttl: 0, value: LAN_DNS[cur] }); else if (!ans.length) status = 'NXDOMAIN'; break; }
        if (cur === zone.Z || cur.endsWith('.' + zone.Z)) {
          const at = zone.recs.filter(r => r.name === cur); if (!at.length) { status = ans.length ? status : 'NXDOMAIN'; break; }
          const hit = at.filter(r => r.type === type); if (hit.length) { hit.forEach(r => ans.push({ name: cur, type, ttl: r.ttl, value: r.value })); break; }
          const cn = at.find(r => r.type === 'CNAME'); if (cn) { ans.push({ name: cur, type: 'CNAME', ttl: cn.ttl, value: cn.value }); cur = cn.value.replace(/\.$/, ''); continue; }
          break;
        }
        const st = STATIC_DNS[cur]; if (!st) { status = ans.length ? status : 'NXDOMAIN'; break; } (st[type] || []).forEach(v => ans.push({ name: cur, type, ttl: 300, value: v })); break;
      }
      const final = ans.filter(a => a.type === type).map(a => a.value);
      P(srv, src, 'DNS', `Standard query response ${type} ${name}${status !== 'NOERROR' ? ' ' + status : ans.length ? ' ' + ans.map(a => a.type + ' ' + a.value).join(' ') : ' (no answer)'}`, 90 + ans.length * 16);
      return { status, answers: ans, final, server: srv };
    }
    const dnsCache = {};
    const hostIP = (from, h) => { const key = from + '|' + (from === 'client' ? clientDNS() : '') + '|' + h; const r = dnsCache[key] || resolve(from, h, 'A'); if (r.final && r.final.length) dnsCache[key] = r; return r.final && r.final.length ? { ip: r.final[0], r } : { err: r.status === 'TIMEOUT' ? r.why : `Could not resolve host: ${h}`, r }; };
    // clock & NTP
    function ntpSync() { const sv = arr(W.ntp.servers); for (const s of sv) { const ip = isIP(s) ? s : (resolve('client', s, 'A').final || [])[0]; if (!ip) continue; const rr = reach('client', ip, 'udp', 123); P(clientIP() || ME, ip, 'NTP', 'NTP Version 4, client', 90); if (rr.status === 'open') { P(ip, clientIP() || ME, 'NTP', 'NTP Version 4, server (stratum 2)', 90); return { ok: true, server: s, ip }; } } return { ok: false }; }
    const now = () => new Date(BASE_TIME + (S.synced ? 0 : (+W.client.clock_offset_s || 0) * 1000));
    // TLS
    const certFor = host => { if (/(^|\.)shelter\.example$/.test(host) && !/^(mail|mqtt)\./.test(host)) return Object.assign({ cn: 'shelter.example', issuer: "C=US, O=Let's Encrypt, CN=R11" }, W.tls.web); if (/^mail\./.test(host)) return { cn: 'mail.shelter.example', san: ['mail.shelter.example'], not_before: '2026-10-01', not_after: '2027-01-01', protocols: ['TLSv1.2', 'TLSv1.3'], issuer: "C=US, O=Let's Encrypt, CN=R10" }; if (/^mqtt\./.test(host)) return { cn: 'mqtt.shelter.example', san: ['mqtt.shelter.example'], not_before: '2026-10-01', not_after: '2027-01-01', protocols: ['TLSv1.2', 'TLSv1.3'], issuer: "C=US, O=Let's Encrypt, CN=R10" }; return { cn: host, san: [host], not_before: '2026-06-01', not_after: '2027-06-01', protocols: ['TLSv1.2', 'TLSv1.3'], issuer: 'C=US, O=Google Trust Services, CN=WR1' }; };
    const sanMatch = (san, host) => arr(san).some(s => s === host || (s.startsWith('*.') && host.endsWith(s.slice(1)) && host.split('.').length === s.split('.').length));
    function tls(src, dst, host, want, sni) {
      const c = certFor(sni || host); const nb = Date.parse(c.not_before + 'T00:00:00Z'), na = Date.parse(c.not_after + 'T23:59:59Z'), t = now().getTime();
      const prot = arr(c.protocols); const offer = want ? [want] : ['TLSv1.3', 'TLSv1.2'];
      P(src, dst, 'TLSv1.3', `Client Hello (SNI=${sni || host}${want ? ', ' + want + ' only' : ''})`, 571);
      const got = offer.find(p => prot.includes(p));
      if (!got) { P(dst, src, 'TLS', 'Alert (Level: Fatal, Description: Protocol Version)', 61); return { ok: false, code: 35, err: `error:0A00042E:SSL routines::tlsv1 alert protocol version (the server does not accept ${want || 'TLS 1.2/1.3'})`, proto: null, cert: c }; }
      P(dst, src, got, `Server Hello, Certificate (CN=${c.cn}), Finished`, 2930);
      const verify = t < nb ? { code: 9, msg: 'certificate is not yet valid' } : t > na ? { code: 10, msg: 'certificate has expired' } : !sanMatch(c.san, sni || host) && !isIP(host) ? { code: 62, msg: `no alternative certificate subject name matches target host name '${sni || host}'` } : { code: 0, msg: 'ok' };
      return { ok: verify.code === 0, proto: got, cert: c, verify, nb, na };
    }
    const fmtDate = ms => { const d = new Date(ms); return d.toUTCString().replace(/^\w+, (\d+) (\w+) (\d+) ([\d:]+) GMT$/, (m, dd, mo, y, hm) => `${mo} ${String(+dd).padStart(2, ' ')} ${hm} ${y} GMT`); };
    /* ---------- commands ---------- */
    const PROMPT = { client: 'raul@msi:~$', internet: 'kali@internet:~$', web: 'ubuntu@web:~$', bastion: 'raul@bastion:~$', mail: 'root@mail:~#', vpn: 'root@vpn:~#', nas: 'admin@nas:~$', mqtt: 'root@mqtt:~#' };
    const svcName = { 21: 'ftp', 22: 'ssh', 25: 'smtp', 53: 'domain', 80: 'http', 110: 'pop3', 123: 'ntp', 139: 'netbios-ssn', 143: 'imap', 443: 'https', 445: 'microsoft-ds', 587: 'submission', 993: 'imaps', 1883: 'mqtt', 3306: 'mysql', 8080: 'http-alt', 8443: 'https-alt', 8883: 'secure-mqtt', 51820: 'wireguard' };
    const srcIPof = from => from === 'client' ? (clientIP() || ME) : (HOSTS[from] || HOSTS.internet).ip;
    function tcpHS(src, dst, port, st, why) { P(src, dst, 'TCP', `52344 → ${port} [SYN] Seq=0`, 74); if (st === 'open') { P(dst, src, 'TCP', `${port} → 52344 [SYN, ACK] Seq=0 Ack=1`, 74); P(src, dst, 'TCP', `52344 → ${port} [ACK] Seq=1 Ack=1`, 66); } else if (st === 'refused') P(dst, src, 'TCP', `${port} → 52344 [RST, ACK] Seq=1 Ack=1 (port closed)`, 60); else { P(src, dst, 'TCP', `[TCP Retransmission] 52344 → ${port} [SYN] Seq=0`, 74); P(src, dst, 'TCP', `[TCP Retransmission] 52344 → ${port} [SYN] Seq=0 (no answer${why ? ': ' + why : ''})`, 74); } }
    const C = {};
    C.cat = (a, from) => { const f = a[0] || ''; if (/id_ed25519\.pub$/.test(f) && from === 'client') return { out: CLIENT_SSH_PUB, ok: true }; if (/wireguard\/publickey$/.test(f) && from === 'client') return { out: CLIENT_WG_PUB, ok: true }; if (/opendkim.*s1\.txt$/.test(f) && from === 'mail') return { out: `s1._domainkey  TXT  v=DKIM1; k=rsa; p=${DKIM_PUB}`, ok: true }; if (/id_ed25519$/.test(f)) return { out: 'cat: refusing to print a private key in this lab (never paste private keys anywhere)', ok: false }; return { out: `cat: ${f}: No such file or directory`, ok: false }; };
    C.hostname = (a, from) => ({ out: from === 'client' ? 'msi' : (HOSTS[from] || {}).name || from, ok: true });
    C.whoami = (a, from) => ({ out: PROMPT[from].split('@')[0], ok: true });
    C.date = () => ({ out: now().toUTCString().replace('GMT', 'UTC'), ok: true, data: { time: now().getTime() } });
    C.ip = (a, from) => { if (from !== 'client') return { out: 'this lab only shows interfaces for your laptop', ok: false }; const ip = clientIP();
      if (/^(a|addr|address)$/.test(a[0] || '')) { const L = ['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536', '    inet 127.0.0.1/8 scope host lo', '2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500', `    link/ether ${MY_MAC} brd ff:ff:ff:ff:ff:ff`]; if (ip) L.push(`    inet ${ip}/${W.client.prefix || 24} brd ${ip.split('.').slice(0, 3).join('.')}.255 scope global ${W.client.mode === 'dhcp' ? 'dynamic ' : ''}wlan0`); if (S.vpnUp) L.push('3: wg0: <POINTOPOINT,NOARP,UP,LOWER_UP> mtu 1420', `    inet ${W.wireguard.client.address} scope global wg0`); return { out: L.join('\n'), ok: true, data: { ip } }; }
      if (/^(r|route)$/.test(a[0] || '')) { const L = []; if (clientGW()) L.push(`default via ${clientGW()} dev wlan0 proto ${W.client.mode === 'dhcp' ? 'dhcp' : 'static'}`); if (ip) L.push(`${ip.split('.').slice(0, 3).join('.')}.0/${W.client.prefix || 24} dev wlan0 proto kernel scope link src ${ip}`); if (S.vpnUp) arr(W.wireguard.client.allowed_ips).forEach(c => L.push(c === '0.0.0.0/0' ? '0.0.0.0/1 dev wg0 scope link\n128.0.0.0/1 dev wg0 scope link' : `${c} dev wg0 scope link`)); return { out: L.join('\n'), ok: true }; }
      if (/^neigh/.test(a[0] || '')) return C.arp(['-a'], from);
      return { out: 'Usage: ip addr | ip route | ip neigh', ok: false }; };
    C.arp = (a, from) => { if (from !== 'client') return { out: 'arp: only on your laptop in this lab', ok: false };
      const L = []; const st = W.lan.static_arp || {};
      if (S.arp[GW] || st[GW]) L.push(`_gateway (${GW}) at ${st[GW] ? String(st[GW]).toLowerCase() : S.arp[GW]} [ether] ${st[GW] ? 'PERM ' : ''}on wlan0`);
      Object.keys(S.arp).filter(k => k !== GW).forEach(k => L.push(`${(byIP(k) || [k])[0] === k ? '?' : byIP(k)[1].name + '.lan'} (${k}) at ${k === ROGUE ? ROGUE_MAC : '52:54:00:' + k.split('.')[3].padStart(2, '0') + ':aa:bb'} [ether] on wlan0`));
      if (yes(W.lan.arp_spoofing)) L.push(`? (${ROGUE}) at ${ROGUE_MAC} [ether] on wlan0`);
      return { out: L.join('\n') || '(ARP cache is empty: talk to something on the LAN first, e.g. ping 192.168.1.1)', ok: true, data: { gatewayMac: st[GW] ? String(st[GW]).toLowerCase() : S.arp[GW] } }; };
    C.ping = (a, from) => { let c = 4, h = null; for (let i = 0; i < a.length; i++) { if (a[i] === '-c') c = +a[++i]; else if (!a[i].startsWith('-')) h = a[i]; } if (!h) return { out: 'ping: usage error: Destination address required', ok: false };
      const d = hostIP(from, h); if (d.err) return { out: `ping: ${h}: ${/resolve/.test(d.err) ? 'Temporary failure in name resolution' : d.err}`, ok: false };
      const src = srcIPof(from); const rr = reach(from, d.ip, 'icmp');
      if (rr.status === 'unreach') { if (/Network is unreachable/.test(rr.why)) return { out: `ping: ${rr.why.replace(/^connect: /, 'connect: ')}`, ok: false, data: { loss: 100, why: rr.why } }; const L = [`PING ${h} (${d.ip}) 56(84) bytes of data.`]; for (let i = 1; i <= c; i++) L.push(`From ${src} icmp_seq=${i} Destination Host Unreachable`); L.push('', `--- ${h} ping statistics ---`, `${c} packets transmitted, 0 received, +${c} errors, 100% packet loss`); return { out: L.join('\n'), ok: false, data: { loss: 100, why: rr.why } }; }
      const lan = inCidr(d.ip, '192.168.1.0/24'), ttl = lan ? 64 : d.ip === '8.8.8.8' ? 117 : rr.viaVpn ? 63 : 54, base = lan ? 2.1 : rr.viaVpn ? 41.2 : d.ip === '8.8.8.8' ? 12.4 : 38.6;
      const L = [`PING ${h} (${d.ip}) 56(84) bytes of data.`]; let got = 0;
      for (let i = 1; i <= c; i++) { P(src, d.ip, 'ICMP', `Echo (ping) request id=0x1f2e, seq=${i}/${i * 256}, ttl=64`, 98); if (rr.status === 'open') { P(d.ip, src, 'ICMP', `Echo (ping) reply id=0x1f2e, seq=${i}/${i * 256}, ttl=${ttl}`, 98); L.push(`64 bytes from ${d.ip}: icmp_seq=${i} ttl=${ttl} time=${(base + (i % 3) * 0.7).toFixed(1)} ms`); got++; } }
      L.push('', `--- ${h} ping statistics ---`, `${c} packets transmitted, ${got} received, ${Math.round((c - got) / c * 100)}% packet loss, time ${(c - 1) * 1001}ms`); if (got) L.push(`rtt min/avg/max/mdev = ${base.toFixed(3)}/${(base + 0.7).toFixed(3)}/${(base + 1.4).toFixed(3)}/0.571 ms`);
      return { out: L.join('\n'), ok: got > 0, data: { loss: Math.round((c - got) / c * 100), ip: d.ip, why: rr.why } }; };
    C.traceroute = (a, from) => { const h = a.find(x => !x.startsWith('-')); if (!h) return { out: 'Usage: traceroute host', ok: false }; const d = hostIP(from, h); if (d.err) return { out: `${h}: Name or service not known`, ok: false };
      const rr = reach(from, d.ip, 'icmp'); if (rr.status === 'unreach') return { out: `connect: Network is unreachable`, ok: false };
      const hops = from === 'client' ? [[GW, '_gateway', 1.9], ['100.64.0.1', '100.64.0.1', 8.7], ['202.90.128.33', 'core1.mnl.isp.example', 11.2], ['203.0.113.1', 'ae-1.aws-sin.example', 34.8]] : [['203.0.113.1', 'ae-1.aws-sin.example', 1.2]];
      const L = [`traceroute to ${h} (${d.ip}), 30 hops max, 60 byte packets`]; const src = srcIPof(from);
      hops.forEach(([ip, nm, ms], i) => { P(src, d.ip, 'UDP', `33434 → ${33434 + i} TTL=${i + 1}`, 74); P(ip, src, 'ICMP', `Time-to-live exceeded (TTL ${i + 1} hit ${ip})`, 70); L.push(`${String(i + 1).padStart(2)}  ${nm} (${ip})  ${ms.toFixed(3)} ms  ${(ms + 0.4).toFixed(3)} ms  ${(ms + 0.9).toFixed(3)} ms`); });
      const k = hops.length + 1; if (rr.status === 'open') { P(d.ip, src, 'ICMP', 'Destination unreachable (Port unreachable): reached the target', 70); L.push(`${String(k).padStart(2)}  ${h} (${d.ip})  38.912 ms  39.104 ms  38.877 ms`); } else for (let i = k; i < k + 3; i++) L.push(`${String(i).padStart(2)}  * * *`);
      return { out: L.join('\n'), ok: rr.status === 'open', data: { reached: rr.status === 'open', hops: k } }; };
    C.dhclient = (a, from) => { if (from !== 'client') return { out: 'dhclient: only on your laptop', ok: false }; if (W.client.mode !== 'dhcp') return { out: 'dhclient: wlan0 has a static address (set client.mode: dhcp to use DHCP)', ok: false };
      const L = [`Listening on LPF/wlan0/${MY_MAC}`, `Sending on   LPF/wlan0/${MY_MAC}`, 'DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 3']; P('0.0.0.0', '255.255.255.255', 'DHCP', `DHCP Discover - Transaction ID 0x7c1e9a2b (from ${MY_MAC})`, 342);
      const D = W.dhcp; const [lo, hi] = String(D.pool).split('-').map(n2); if (lo == null || hi == null || hi < lo) return { out: `dhcpd: invalid pool "${D.pool}"`, ok: false };
      let offer = null;
      if (yes(D.rogue_server)) { if (yes(D.snooping)) P(ROGUE, '255.255.255.255', 'DHCP', 'DHCP Offer from 192.168.1.66 (dropped by DHCP snooping: untrusted switch port)', 342); else offer = { ip: '192.168.1.200', gateway: ROGUE, dns: ROGUE, server: ROGUE, lease: 600 }; }
      if (!offer) { const size = hi - lo + 1; if ((+D.in_use || 0) >= size) { L.push('DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 7', 'DHCPDISCOVER on wlan0 to 255.255.255.255 port 67 interval 12', 'No DHCPOFFERS received.', 'No working leases in persistent database - sleeping.'); P('0.0.0.0', '255.255.255.255', 'DHCP', 'DHCP Discover - Transaction ID 0x7c1e9a2b (retry: pool exhausted, router stays silent)', 342); return { out: L.join('\n'), ok: false, data: { bound: false, why: `pool ${D.pool} has ${size} addresses and ${D.in_use} are in use` } }; }
        const ipn = lo + (+D.in_use || 0); const ip = [ipn >>> 24 & 255, ipn >>> 16 & 255, ipn >>> 8 & 255, ipn & 255].join('.'); offer = { ip, gateway: D.gateway, dns: D.dns, server: GW, lease: +D.lease || 86400 }; }
      P(offer.server, '255.255.255.255', 'DHCP', `DHCP Offer - ${offer.ip} (router ${offer.gateway}, DNS ${offer.dns}, lease ${offer.lease}s)`, 342); L.push(`DHCPOFFER of ${offer.ip} from ${offer.server}`, `DHCPREQUEST for ${offer.ip} on wlan0 to 255.255.255.255 port 67`);
      P('0.0.0.0', '255.255.255.255', 'DHCP', `DHCP Request - ${offer.ip} (server ${offer.server})`, 342); P(offer.server, '255.255.255.255', 'DHCP', `DHCP ACK - ${offer.ip}`, 342); L.push(`DHCPACK of ${offer.ip} from ${offer.server}`, `bound to ${offer.ip} -- renewal in ${Math.floor(offer.lease / 2)} seconds.`);
      S.lease = offer; return { out: L.join('\n'), ok: true, data: Object.assign({ bound: true }, offer) }; };
    C.dig = (a, from) => { let server = null, type = 'A', name = null, short = false, trace = false; a.forEach(x => { if (x.startsWith('@')) server = x.slice(1); else if (x === '+short') short = true; else if (x === '+trace') trace = true; else if (/^(A|AAAA|MX|TXT|NS|CNAME|CAA|SRV|ANY)$/i.test(x) && name) type = x.toUpperCase(); else if (!x.startsWith('+') && !x.startsWith('-')) name = name || x; });
      if (!name) return { out: 'dig: specify a name, e.g. dig shelter.example MX', ok: false };
      if (server && !isIP(server)) { const s = resolve(from, server, 'A'); server = (s.final || [])[0] || server; }
      if (trace) { const L = [`; <<>> DiG 9.18.28 <<>> ${name} +trace`, '.\t\t\t518400\tIN\tNS\ta.root-servers.net.', ';; Received 239 bytes from 192.168.1.1#53(192.168.1.1) in 4 ms', '', 'example.\t\t172800\tIN\tNS\ta.iana-servers.example.', ';; Received 412 bytes from 198.41.0.4#53(a.root-servers.net) in 31 ms', ''];
        P(srcIPof(from), '198.41.0.4', 'DNS', `Standard query ${type} ${name} (to a root server)`, 74); P('198.41.0.4', srcIPof(from), 'DNS', 'Referral: example. NS a.iana-servers.example', 412);
        const ns = zone.recs.filter(r => r.type === 'NS' && r.name === zone.Z).map(r => r.value); if (name.endsWith(zone.Z)) { L.push(...ns.map(v => `${zone.Z}.\t\t86400\tIN\tNS\t${v}`), ';; Received 98 bytes from 192.0.2.53#53(a.iana-servers.example) in 22 ms', ''); P(srcIPof(from), '192.0.2.53', 'DNS', `Standard query ${type} ${name} (to the .example TLD)`, 74); P('192.0.2.53', srcIPof(from), 'DNS', `Referral: ${zone.Z} NS ${ns.join(', ') || '(none!)'}`, 98); }
        const r = resolve(from, name, type, HOSTS.ns1.ip); L.push(...(r.answers || []).map(x => `${x.name}.\t\t${x.ttl}\tIN\t${x.type}\t${x.value}`), `;; Received 84 bytes from 203.0.113.53#53(ns1.${zone.Z}) in 35 ms`);
        return { out: L.join('\n'), ok: r.status === 'NOERROR', data: Object.assign({ trace: true }, r) }; }
      const r = resolve(from, name, type, server);
      if (r.status === 'TIMEOUT' || r.status === 'NOSERVER') return { out: `;; communications error to ${r.server || '?'}#53: timed out\n;; no servers could be reached\n# ${r.why}`, ok: false, data: r };
      if (short) return { out: r.answers.map(x => x.value).join('\n'), ok: r.status === 'NOERROR', data: r };
      const L = [`; <<>> DiG 9.18.28 <<>> ${server ? '@' + server + ' ' : ''}${name} ${type}`, ';; global options: +cmd', ';; Got answer:', `;; ->>HEADER<<- opcode: QUERY, status: ${r.status}, id: ${4000 + R.results.length}`, `;; flags: qr rd ra; QUERY: 1, ANSWER: ${r.answers.length}, AUTHORITY: 0, ADDITIONAL: 1`, '', ';; QUESTION SECTION:', `;${name}.\t\t\tIN\t${type}`];
      if (r.answers.length) L.push('', ';; ANSWER SECTION:', ...r.answers.map(x => `${x.name}.\t${x.ttl}\tIN\t${x.type}\t${x.type === 'TXT' ? '"' + x.value + '"' : x.value}`));
      L.push('', `;; Query time: ${r.forged ? 1 : 23} msec`, `;; SERVER: ${r.server}#53(${r.server}) (UDP)`, `;; WHEN: ${now().toUTCString()}`);
      return { out: L.join('\n'), ok: r.status === 'NOERROR' && r.answers.length > 0, data: r }; };
    C.nslookup = (a, from) => { const name = a.find(x => !x.startsWith('-')); const type = (a.find(x => /^-type=/.test(x)) || '-type=A').split('=')[1].toUpperCase(); const r = resolve(from, name, type);
      if (r.status === 'TIMEOUT') return { out: ';; connection timed out; no servers could be reached', ok: false, data: r };
      const L = [`Server:\t\t${r.server}`, `Address:\t${r.server}#53`, '']; if (r.status === 'NXDOMAIN') L.push(`** server can't find ${name}: NXDOMAIN`); else { L.push('Non-authoritative answer:'); r.answers.forEach(x => L.push(x.type === 'CNAME' ? `${x.name}\tcanonical name = ${x.value}` : x.type === 'A' ? `Name:\t${x.name}\nAddress: ${x.value}` : `${x.name}\t${x.type.toLowerCase()} = ${x.value}`)); }
      return { out: L.join('\n'), ok: r.status === 'NOERROR', data: r }; };
    C.nc = (a, from) => { const fl = a.filter(x => x.startsWith('-')).join(''), pos = a.filter((x, i) => !x.startsWith('-') && !/^-w$/.test(a[i - 1] || '')); const udp = /u/.test(fl), z = /z/.test(fl); const [h, port] = pos; if (!h || !port) return { out: 'usage: nc [-vzu] host port', ok: false };
      const d = hostIP(from, h); if (d.err) return { out: `nc: getaddrinfo for host "${h}" port ${port}: Name or service not known`, ok: false, data: { status: 'nxdomain' } };
      const proto = udp ? 'udp' : 'tcp', rr = reach(from, d.ip, proto, +port), src = srcIPof(from), sv = svcName[port] || '*';
      if (rr.status === 'unreach') return { out: `nc: connect to ${h} port ${port} (${proto}) failed: ${/Network is unreachable/.test(rr.why) ? 'Network is unreachable' : 'No route to host'}`, ok: false, data: { status: 'unreach', why: rr.why } };
      if (udp) { P(src, d.ip, 'UDP', `${50000 + R.results.length} → ${port} Len=1`, 43); if (rr.status === 'refused') { P(d.ip, src, 'ICMP', `Destination unreachable (Port unreachable) for udp/${port}`, 70); return { out: `nc: connect to ${h} port ${port} (udp) failed: Connection refused`, ok: false, data: { status: 'refused' } }; } return { out: `Connection to ${h} (${d.ip}) ${port} port [udp/${sv}] succeeded!${rr.status === 'timeout' ? '\n# careful: UDP has no handshake, so "succeeded" only means no ICMP error came back. The packet was actually dropped (' + rr.why + ').' : ''}`, ok: true, data: { status: rr.status === 'open' ? 'open' : 'open|filtered', why: rr.why } }; }
      tcpHS(src, d.ip, port, rr.status, rr.why); if (rr.fwd) P(PUB, rr.fwd.to, 'TCP', `(router DNAT) ${PUB}:${port} → ${rr.fwd.to}:${rr.fwd.toPort}`, 74);
      if (rr.status === 'open') { const ban = { 22: 'SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5', 25: '220 mail.shelter.example ESMTP Postfix (Ubuntu)', 21: '220 (vsFTPd 3.0.5)', 110: '+OK Dovecot (Ubuntu) ready.', 143: '* OK [CAPABILITY IMAP4rev1 SASL-IR LOGIN-REFERRALS ID ENABLE IDLE LITERAL+ STARTTLS LOGINDISABLED] Dovecot (Ubuntu) ready.', 587: '220 mail.shelter.example ESMTP Postfix (Ubuntu)' }[port]; if (ban && !z) P(d.ip, src, 'TCP', `${port} → 52344 [PSH, ACK] "${ban.slice(0, 40)}"`, 66 + ban.length);
        return { out: `Connection to ${h} (${d.ip}) ${port} port [tcp/${sv}] succeeded!${ban && !z ? '\n' + ban : ''}`, ok: true, data: { status: 'open', srcPub: rr.srcPub } }; }
      if (rr.status === 'refused') return { out: `nc: connect to ${h} (${d.ip}) port ${port} (tcp) failed: Connection refused`, ok: false, data: { status: 'refused', why: rr.why } };
      return { out: `nc: connect to ${h} (${d.ip}) port ${port} (tcp) timed out: Operation now in progress`, ok: false, data: { status: 'timeout', why: rr.why } }; };
    C.ss = (a, from) => { const h = from === 'client' ? null : from; if (!h) return { out: 'ss: run it on a server, e.g. @web ss -tlnp', ok: false }; const udp = /u/.test(a.join('')), L = LISTEN(h);
      const proc = { 'tcp/80': 'nginx', 'tcp/443': 'nginx', 'udp/443': 'nginx', 'tcp/22': 'sshd', 'tcp/3306': 'mysqld', 'tcp/8080': 'node', 'tcp/25': 'master', 'tcp/587': 'master', 'tcp/993': 'dovecot', 'tcp/110': 'dovecot', 'tcp/143': 'dovecot', 'tcp/21': 'vsftpd', 'tcp/445': 'smbd', 'tcp/139': 'smbd', 'tcp/1883': 'mosquitto', 'tcp/8883': 'mosquitto' };
      const rows = [...L].filter(x => x.startsWith(udp ? 'udp' : 'tcp')).map(x => { const p = x.split('/')[1]; const bind = x === 'tcp/3306' ? '127.0.0.1' : x === 'tcp/8080' && h === 'web' ? W.proxy.reverse.app_bind : '0.0.0.0'; return `${udp ? 'UNCONN' : 'LISTEN'} 0      ${udp ? '0  ' : '511'}  ${(bind + ':' + p).padStart(21)}      0.0.0.0:*    users:(("${proc[x] || 'wireguard'}",pid=${800 + +p % 97},fd=6))`; });
      return { out: ['State  Recv-Q Send-Q       Local Address:Port    Peer Address:Port Process'].concat(rows).join('\n'), ok: true }; };
    // HTTP(S)
    function http(from, url, o) {
      let u; try { u = new URL(url); } catch (e) { return { err: `curl: (3) URL rejected: Malformed input to a URL function`, code: 3 }; }
      const host = u.hostname, https = u.protocol === 'https:' || u.protocol === 'wss:', port = +u.port || (https ? 443 : 80); const src = srcIPof(from); const v = [];
      let ip; if (o.socks && from === 'client') { if (!S.socks) return { err: 'curl: (7) Failed to connect to localhost port 1080 after 0 ms: Couldn\'t connect to server (start it first: ssh -D 1080 -N raul@bastion.shelter.example)', code: 7 }; P('127.0.0.1', '127.0.0.1', 'SOCKS', `SOCKS5 CONNECT ${host}:${port} (remote DNS)`, 80); const r = resolve('bastion', host, 'A'); ip = (r.final || [])[0]; if (!ip) return { err: `curl: (97) SOCKS5 server could not resolve ${host}`, code: 97 }; v.push(`*   SOCKS5 connect to ${host}:${port} (remotely resolved) via 127.0.0.1:1080 → ssh tunnel → bastion`); from = 'bastion'; }
      else { const d = hostIP(from, host); if (d.err) return { err: `curl: (6) Could not resolve host: ${host}`, code: 6, v: [`* ${d.err}`] }; ip = d.ip; }
      const h3 = o.h3 || o.h3only; let proto = 'tcp', version = null;
      if (h3 && https) { const rq = reach(from, ip, 'udp', 443); P(src, ip, 'QUIC', `Initial, DCID=8a3f…, CRYPTO(ClientHello, ALPN h3, SNI=${host})`, 1252); if (rq.status === 'open' && yes(W.http.web.http3) && byIP(ip) && byIP(ip)[0] === 'web') { P(ip, src, 'QUIC', 'Initial+Handshake, CRYPTO(ServerHello, Certificate, Finished)', 1252); version = 'HTTP/3'; proto = 'udp'; v.push(`*   Trying ${ip}:443 (QUIC/UDP)...`, `* Connected to ${host} (${ip}) port 443 via QUIC`); }
        else { P(src, ip, 'QUIC', '[retransmission] Initial (no answer)', 1252); if (o.h3only) return { err: `curl: (7) Failed to connect to ${host} port 443 after 10003 ms: QUIC connect failed (${rq.status !== 'open' ? 'UDP 443 ' + (rq.why || rq.status) : 'HTTP/3 is not enabled on the server'})`, code: 7, v }; v.push('* QUIC attempt failed, falling back to TCP (HTTP/2 or HTTP/1.1)'); } }
      if (!version) { const rr = reach(from, ip, 'tcp', port); v.push(`*   Trying ${ip}:${port}...`); tcpHS(src, ip, port, rr.status, rr.why); if (rr.fwd) P(PUB, rr.fwd.to, 'TCP', `(router DNAT) → ${rr.fwd.to}:${rr.fwd.toPort}`, 74);
        if (rr.status === 'unreach') return { err: `curl: (7) Failed to connect to ${host} port ${port} after 0 ms: ${/Network is unreachable/.test(rr.why) ? 'Network is unreachable' : 'No route to host'}`, code: 7, v };
        if (rr.status === 'refused') return { err: `curl: (7) Failed to connect to ${host} port ${port} after 31 ms: Couldn't connect to server`, code: 7, v };
        if (rr.status === 'timeout') return { err: `curl: (28) Failed to connect to ${host} port ${port} after 10002 ms: Timeout was reached`, code: 28, v: v.concat(['# ' + rr.why]) };
        v.push(`* Connected to ${host} (${ip}) port ${port}`); o.srcPub = rr.srcPub; o.fwd = rr.fwd; }
      const hk = o.fwd ? (byIP(o.fwd.to) || [''])[0] : (byIP(ip) || [''])[0];
      if (https) { const t = tls(src, ip, host, null, host); const alpn = hk === 'web' ? arr(W.http.web.alpn) : ['h2', 'http/1.1'];
        if (!version) version = o.http1 ? 'HTTP/1.1' : (alpn.includes('h2') ? 'HTTP/2' : 'HTTP/1.1');
        v.push(`* ALPN: curl offers ${o.http1 ? 'http/1.1' : 'h2,http/1.1'}`, '* TLSv1.3 (OUT), TLS handshake, Client hello (1):'); if (!t.proto) return { err: `curl: (35) ${t.err}`, code: 35, v };
        v.push(`* SSL connection using ${t.proto} / ${t.proto === 'TLSv1.3' ? 'TLS_AES_256_GCM_SHA384' : 'ECDHE-RSA-AES256-GCM-SHA384'}`, `* ALPN: server accepted ${version === 'HTTP/2' ? 'h2' : version === 'HTTP/3' ? 'h3' : 'http/1.1'}`, '* Server certificate:', `*  subject: CN=${t.cert.cn}`, `*  start date: ${fmtDate(t.nb)}`, `*  expire date: ${fmtDate(t.na)}`, `*  subjectAltName: ${t.verify.code === 62 ? 'does not match ' + host : `host "${host}" matched cert's "${arr(t.cert.san).find(s => sanMatch([s], host)) || host}"`}`, `*  issuer: ${t.cert.issuer}`);
        if (!t.ok && !o.k) { const m = { 9: 'SSL certificate problem: certificate is not yet valid', 10: 'SSL certificate problem: certificate has expired', 62: `SSL: no alternative certificate subject name matches target host name '${host}'` }[t.verify.code]; return { err: `curl: (60) ${m}\nMore details here: https://curl.se/docs/sslcerts.html`, code: 60, v: v.concat([`* ${m}`]), tls: t }; }
        v.push(t.ok ? '*  SSL certificate verify ok.' : '*  SSL certificate verify result: ' + t.verify.msg + ' (ignored because of -k)'); o.tls = t; } else version = 'HTTP/1.1';
      // server responses
      const path = u.pathname + u.search; const hdr = [], H = (k, val) => hdr.push([k, val]); let status = 200, body = '';
      const reqLine = `${o.method || 'GET'} ${path} ${version === 'HTTP/1.1' ? 'HTTP/1.1' : version}`;
      P(src, ip, version === 'HTTP/3' ? 'HTTP3' : https ? 'TLS' : 'HTTP', https ? `Application Data (encrypted ${version} ${o.method || 'GET'} ${path})` : `${o.method || 'GET'} ${path} HTTP/1.1`, 140);
      if (o.ws) { status = hk !== 'web' || u.pathname !== '/ws' ? 404 : yes(W.proxy.reverse.websocket_upgrade) ? 101 : 400; }
      else if (hk === 'web' && port === 8080) { status = 200; H('Content-Type', 'application/json'); body = JSON.stringify({ service: 'shelter-app', client_ip: o.srcPub || src, note: 'reached the app directly on :8080, bypassing nginx' }); }
      else if (hk === 'web') {
        if (!https && yes(W.tls.web.redirect_http)) { status = 301; H('Location', 'https://' + host + path); }
        else if (u.pathname === '/whoami') { H('Content-Type', 'application/json'); body = JSON.stringify({ service: 'shelter-app', client_ip: yes(W.proxy.reverse.forwarded_for) ? (o.srcPub || src) : '127.0.0.1', via: 'nginx reverse proxy', x_forwarded_for: yes(W.proxy.reverse.forwarded_for) ? (o.srcPub || src) : null }); }
        else if (u.pathname === '/ws') { status = 426; H('Upgrade', 'websocket'); body = 'Upgrade Required'; }
        else { H('Content-Type', 'text/html; charset=utf-8'); body = '<!doctype html><title>Pet Shelter</title><h1>Adopt a friend</h1>'; }
        H('Server', 'nginx/1.26.2'); if (https && yes(W.tls.web.hsts)) H('Strict-Transport-Security', 'max-age=31536000; includeSubDomains'); if (https && yes(W.http.web.http3) && version !== 'HTTP/3') H('Alt-Svc', 'h3=":443"; ma=86400');
      } else if (hk === 'ifconfig') { H('Content-Type', 'text/plain'); body = o.srcPub || src; }
      else if (hk === 'homelab') { H('Content-Type', 'text/html'); body = '<h1>Home lab dashboard</h1>'; }
      else if (hk === 'app') { H('Content-Type', 'application/json'); body = JSON.stringify({ service: 'invoices-internal', status: 'ok', reached_from: from }); }
      else { status = 404; body = 'Not Found'; }
      if (status !== 101) H('Content-Length', String(body.length));
      P(ip, src, version === 'HTTP/3' ? 'HTTP3' : https ? 'TLS' : 'HTTP', https ? `Application Data (encrypted ${version} ${status})` : `HTTP/1.1 ${status}${status === 301 ? ' Moved Permanently' : ' OK'}`, 200 + body.length);
      return { status, version, headers: hdr, body, v, reqLine, host, ip, tls: o.tls };
    }
    const REASON = { 101: 'Switching Protocols', 200: 'OK', 301: 'Moved Permanently', 400: 'Bad Request', 404: 'Not Found', 426: 'Upgrade Required' };
    C.curl = (a, from) => { const o = {}; let url = null; for (let i = 0; i < a.length; i++) { const x = a[i]; if (/^-[a-zA-Z]+$/.test(x) && /^-[vsSIkLi]+$/.test(x)) { if (/v/.test(x)) o.v = true; if (/I/.test(x)) o.I = true; if (/k/.test(x)) o.k = true; if (/L/.test(x)) o.L = true; } else if (x === '--head') o.I = true; else if (x === '--insecure') o.k = true; else if (x === '--http2') o.h2 = true; else if (x === '--http3') o.h3 = true; else if (x === '--http3-only') o.h3only = true; else if (x === '--http1.1') o.http1 = true; else if (/^--socks5(-hostname)?$/.test(x)) { o.socks = a[++i]; } else if (x === '-H' || x === '-X' || x === '-o' || x === '-w' || x === '-u') i++; else if (x === '-L') o.L = true; else if (!x.startsWith('-')) url = x; }
      if (!url) return { out: 'curl: no URL specified', ok: false }; if (!/^\w+:\/\//.test(url)) url = 'http://' + url;
      if (from === 'client' && W.client.mode === 'dhcp' && !S.lease) return { out: `curl: (6) Could not resolve host: ${new URL(url).hostname}`, ok: false };
      let r = http(from, url, o); if (!r.err && o.L && r.status === 301) { const loc = r.headers.find(h => h[0] === 'Location')[1]; r = http(from, loc, o); }
      if (r.err) return { out: (o.v ? (r.v || []).join('\n') + '\n' : '') + r.err, ok: false, data: { error: r.err, code: r.code, tls: r.tls } };
      const head = [`${r.version} ${r.status}${r.version === 'HTTP/1.1' ? ' ' + (REASON[r.status] || '') : ''}`].concat(r.headers.map(([k, v]) => (r.version === 'HTTP/1.1' ? k : k.toLowerCase()) + ': ' + v));
      const out = o.v ? r.v.concat(['> ' + r.reqLine, `> Host: ${r.host}`, '> User-Agent: curl/8.11.1', '>'], head.map(l => '< ' + l), ['<', r.body]).join('\n') : o.I ? head.join('\n') : r.body;
      return { out, ok: r.status < 400, data: { status: r.status, version: r.version, headers: Object.fromEntries(r.headers.map(([k, v]) => [k.toLowerCase(), v])), body: r.body, tls: r.tls } }; };
    C.websocat = (a, from) => { const url = a.find(x => /^wss?:\/\//.test(x)); if (!url) return { out: 'websocat: give a ws:// or wss:// URL', ok: false }; const r = http(from, url, { ws: true, http1: true });
      if (r.err) return { out: 'websocat: ' + r.err.replace(/^curl: \(\d+\) /, ''), ok: false, data: { status: 0 } };
      const src = srcIPof(from); if (r.status === 101) { P(src, r.ip, 'WebSocket', 'WebSocket Text [FIN] [MASKED] "ping"', 70); P(r.ip, src, 'WebSocket', 'WebSocket Text [FIN] "pong: 3 pets available"', 80); return { out: '(connected: HTTP/1.1 101 Switching Protocols)\n> ping\npong: 3 pets available', ok: true, data: { status: 101 } }; }
      return { out: `websocat: WebSocketError: Received unexpected status code (${r.status} ${REASON[r.status] || ''})\n# the reverse proxy did not forward the Upgrade/Connection headers to the app`, ok: false, data: { status: r.status } }; };
    C.openssl = (a, from) => { if (a[0] !== 's_client') return { out: 'this lab supports: openssl s_client -connect host:port [-servername name] [-tls1|-tls1_1|-tls1_2|-tls1_3] [-starttls smtp]', ok: false };
      const conn = a[a.indexOf('-connect') + 1] || ''; const [host, port0] = conn.split(':'); const port = +port0 || 443; const sni = a.includes('-servername') ? a[a.indexOf('-servername') + 1] : host;
      const want = a.includes('-tls1') ? 'TLSv1' : a.includes('-tls1_1') ? 'TLSv1.1' : a.includes('-tls1_2') ? 'TLSv1.2' : a.includes('-tls1_3') ? 'TLSv1.3' : null;
      const d = hostIP(from, host); if (d.err) return { out: `${host}:${port}: Name or service not known\nconnect:errno=2`, ok: false };
      const rr = reach(from, d.ip, 'tcp', port), src = srcIPof(from); tcpHS(src, d.ip, port, rr.status, rr.why); if (rr.status !== 'open') return { out: `${rr.status === 'refused' ? 'connect:errno=111' : 'connect:errno=110 (timed out: ' + (rr.why || '') + ')'}`, ok: false, data: { status: rr.status } };
      const hk = (byIP(d.ip) || [''])[0]; const L = ['CONNECTED(00000003)'];
      if (a.includes('-starttls')) { if (port === 993 || port === 443) return { out: 'CONNECTED(00000003)\nDidn\'t find STARTTLS in server response, trying anyway...\n# port ' + port + ' is implicit TLS: drop -starttls', ok: false }; P(d.ip, src, 'SMTP', 'S: 220 mail.shelter.example ESMTP Postfix', 90); P(src, d.ip, 'SMTP', 'C: EHLO openssl.client.net', 80); P(d.ip, src, 'SMTP', 'S: 250-STARTTLS', 90); P(src, d.ip, 'SMTP', 'C: STARTTLS', 70); P(d.ip, src, 'SMTP', 'S: 220 2.0.0 Ready to start TLS', 80); }
      else if ([25, 587, 110, 143, 21].includes(port)) return { out: 'CONNECTED(00000003)\n40F7B1E1C27F0000:error:0A00010B:SSL routines:ssl3_get_record:wrong version number\n# this port speaks plaintext first: use -starttls smtp (or the TLS port 465/993/995)', ok: false };
      const t = tls(src, d.ip, host, want, sni); if (!t.proto) { L.push(`40F7B1E1C27F0000:error:${t.err}`, '---', 'no peer certificate available', '---', `New, (NONE), Cipher is (NONE)`); return { out: L.join('\n'), ok: false, data: { protocol: null, refused: want } }; }
      L.push('depth=2 C=US, O=Internet Security Research Group, CN=ISRG Root X1', 'verify return:1', `depth=1 ${t.cert.issuer}`, 'verify return:1', `depth=0 CN=${t.cert.cn}`);
      if (t.verify.code) L.push(`verify error:num=${t.verify.code}:${t.verify.msg}`); L.push('verify return:1', '---', 'Certificate chain', ` 0 s:CN=${t.cert.cn}`, `   i:${t.cert.issuer}`, `   v:NotBefore: ${fmtDate(t.nb)}; NotAfter: ${fmtDate(t.na)}`, ` 1 s:${t.cert.issuer}`, '   i:C=US, O=Internet Security Research Group, CN=ISRG Root X1', '---', `subject=CN=${t.cert.cn}`, `X509v3 Subject Alternative Name: ${arr(t.cert.san).map(s => 'DNS:' + s).join(', ')}`, '---', `New, ${t.proto}, Cipher is ${t.proto === 'TLSv1.3' ? 'TLS_AES_256_GCM_SHA384' : 'ECDHE-RSA-AES256-GCM-SHA384'}`, `Protocol: ${t.proto}`, `Verify return code: ${t.verify.code} (${t.verify.msg})`, '---');
      if (port === 993 && hk === 'mail') { L.push('* OK [CAPABILITY IMAP4rev1 SASL-IR LOGIN-REFERRALS ID ENABLE IDLE LITERAL+ AUTH=PLAIN] Dovecot (Ubuntu) ready.'); P(d.ip, src, 'TLS', 'Application Data (encrypted IMAP greeting)', 120); }
      if (a.includes('-starttls')) L.push('250 CHUNKING');
      return { out: L.join('\n'), ok: t.ok, data: { protocol: t.proto, verify: t.verify.code, san: t.cert.san } }; };
    // SSH
    const keyBody = k => String(k).trim().split(/\s+/)[1] || '';
    function sshAuth(conf, user, from, dstName) { const keys = arr(((conf || {}).authorized_keys || {})[user]).map(keyBody); if (user === 'root' && !yes(conf.root_login)) return { ok: false, msg: `${user}@${dstName}: Permission denied (publickey${yes(conf.password_auth) ? ',password' : ''}).`, why: 'root login is disabled' };
      if (from === 'client' && keys.includes(keyBody(CLIENT_SSH_PUB))) return { ok: true, method: 'publickey' };
      if (yes(conf.password_auth)) return { ok: false, msg: `${user}@${dstName}'s password: \nPermission denied, please try again.\n# (no password typed: this lab never sends passwords; your key isn't in authorized_keys and password login is enabled)`, why: 'key not authorised', pw: true };
      return { ok: false, msg: `${user}@${dstName}: Permission denied (publickey).`, why: `your public key is not in ~${user}/.ssh/authorized_keys` }; }
    C.ssh = (a, from) => { let jump = null, port = null, D = null, N = false, target = null; const rest = []; for (let i = 0; i < a.length; i++) { const x = a[i]; if (x === '-J') jump = a[++i]; else if (x === '-p') port = +a[++i]; else if (x === '-D') D = a[++i]; else if (x === '-N') N = true; else if (x === '-i' || x === '-o' || x === '-L' || x === '-R') i++; else if (x.startsWith('-')) { } else if (!target) target = x; else rest.push(x); }
      if (!target) return { out: 'usage: ssh [-J jump] [-p port] user@host [command]', ok: false }; const L = []; const src = srcIPof(from);
      const hop = (fromH, spec, defPort) => { const [user, host] = spec.includes('@') ? spec.split('@') : ['raul', spec]; const d = hostIP(fromH === 'client' ? 'client' : 'bastion', host); if (d.err) return { err: `ssh: Could not resolve hostname ${host}: Name or service not known` };
        const hk = (byIP(d.ip) || [''])[0]; const conf = hk === 'bastion' ? W.ssh.bastion : hk === 'app' ? W.ssh.app : hk === 'nas' ? { authorized_keys: { raul: [CLIENT_SSH_PUB] } } : null; const p = defPort || (hk === 'bastion' ? (+W.ssh.bastion.port || 22) : 22);
        const rr = reach(fromH, d.ip, 'tcp', p); tcpHS(fromH === 'client' ? src : HOSTS.bastion.priv, d.ip, p, rr.status, rr.why);
        if (rr.status === 'timeout') return { err: `ssh: connect to host ${host} port ${p}: Connection timed out${rr.why ? '\n# ' + rr.why : ''}` }; if (rr.status !== 'open') return { err: `ssh: connect to host ${host} port ${p}: ${rr.status === 'refused' ? 'Connection refused' : 'No route to host'}` };
        if (!conf) return { err: `${user}@${host}: Permission denied (publickey).` };
        P(fromH === 'client' ? src : HOSTS.bastion.priv, d.ip, 'SSHv2', 'Client: Protocol (SSH-2.0-OpenSSH_9.6), Key Exchange Init (curve25519-sha256)', 1500); P(d.ip, fromH === 'client' ? src : HOSTS.bastion.priv, 'SSHv2', 'Server: Key Exchange Init, ECDH Reply (host key ssh-ed25519), New Keys', 1100);
        if (!S.known[host]) { L.push(`The authenticity of host '${host} (${d.ip})' can't be established.`, `ED25519 key fingerprint is SHA256:${hk === 'bastion' ? 'Fq3x9Ld2kQvW8mZp0R7sT1uYb4nC6eH5gJ2aK8wL1oM' : 'Ab9c2Lx7mQ1vZ4pT8sW0yR3uN6dF5hJ2kG7eC1oP9iS'}.`, 'This key is not known by any other names.', 'Are you sure you want to continue connecting (yes/no/[fingerprint])? yes', `Warning: Permanently added '${host}' (ED25519) to the list of known hosts.`); S.known[host] = 1; }
        const au = sshAuth(conf, user, 'client', host); P(fromH === 'client' ? src : HOSTS.bastion.priv, d.ip, 'SSHv2', `Client: Encrypted packet (userauth ${au.pw ? 'password' : 'publickey'} for ${user})`, 600); P(d.ip, fromH === 'client' ? src : HOSTS.bastion.priv, 'SSHv2', `Server: Encrypted packet (${au.ok ? 'userauth success' : 'userauth failure'})`, 90);
        if (!au.ok) return { err: au.msg, why: au.why }; return { ok: true, hk, host, user, ip: d.ip }; };
      let first = null; if (jump) { first = hop(from, jump, null); if (first.err) return { out: L.concat([first.err]).join('\n'), ok: false, data: { ok: false, why: first.why } }; if (first.hk !== 'bastion') return { out: 'channel 0: open failed: administratively prohibited', ok: false }; }
      const last = hop(jump ? 'bastion' : from, target, port); if (last.err) return { out: L.concat([last.err]).join('\n'), ok: false, data: { ok: false, why: last.why, jump: !!jump } };
      if (D) { S.socks = last.hk; L.push(`(SOCKS5 proxy listening on 127.0.0.1:${D}: traffic sent to it leaves from ${last.host})`); return { out: L.join('\n'), ok: true, data: { ok: true, socks: true, host: last.hk } }; }
      const cmd = rest.join(' '); const names = { bastion: 'bastion', app: 'app-internal', nas: 'nas' };
      if (cmd) L.push(cmd === 'hostname' ? names[last.hk] : cmd === 'whoami' ? last.user : cmd === 'uptime' ? ' 15:30:01 up 41 days,  3:12,  1 user,  load average: 0.02, 0.04, 0.01' : `bash: ${cmd.split(' ')[0]}: command not found in this lab`);
      else L.push('Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-1018-aws x86_64)', `${last.user}@${names[last.hk]}:~$ (interactive shell; add a command, e.g. ... hostname)`);
      return { out: L.join('\n'), ok: true, data: { ok: true, host: last.hk, user: last.user, jump: !!jump } }; };
    // SFTP / FTP / SMB
    C.sftp = (a, from) => { const t = a.find(x => !x.startsWith('-')) || ''; const [user, host] = t.includes('@') ? t.split('@') : ['raul', t]; const d = hostIP(from, host); if (d.err) return { out: `ssh: Could not resolve hostname ${host}`, ok: false };
      const rr = reach(from, d.ip, 'tcp', 22); tcpHS(srcIPof(from), d.ip, 22, rr.status, rr.why); if (rr.status !== 'open') return { out: `ssh: connect to host ${host} port 22: Connection ${rr.status === 'refused' ? 'refused' : 'timed out'}\nConnection closed.`, ok: false, data: { ok: false } };
      P(srcIPof(from), d.ip, 'SSHv2', 'Client: Encrypted packet (len=96)', 162); P(d.ip, srcIPof(from), 'SSHv2', 'Server: Encrypted packet (len=48)', 114); return { out: `Connected to ${host}.\nsftp> ls\nfamily  invoices  photos\nsftp> (everything, including your password and file names, is inside SSH encryption)`, ok: true, data: { ok: true } }; };
    C.ftp = (a, from) => { const host = a.find(x => !x.startsWith('-')); const d = hostIP(from, host || ''); if (d.err) return { out: `ftp: ${host}: Name or service not known`, ok: false };
      const rr = reach(from, d.ip, 'tcp', 21), src = srcIPof(from); tcpHS(src, d.ip, 21, rr.status, rr.why); if (rr.status !== 'open') return { out: `ftp: Can't connect to \`${d.ip}:21': Connection ${rr.status === 'refused' ? 'refused' : 'timed out'}\nftp: Can't connect to \`${host}:ftp'`, ok: false, data: { ok: false } };
      P(d.ip, src, 'FTP', 'Response: 220 (vsFTPd 3.0.5)', 86); P(src, d.ip, 'FTP', 'Request: USER raul', 76); P(d.ip, src, 'FTP', 'Response: 331 Please specify the password.', 100); P(src, d.ip, 'FTP', `Request: PASS ${ENV.FTP_PASS}`, 84); P(d.ip, src, 'FTP', 'Response: 230 Login successful.', 89); R.events.push('ftp-cleartext');
      return { out: `Connected to ${host}.\n220 (vsFTPd 3.0.5)\nName (${host}:raul): raul\n331 Please specify the password.\nPassword:\n230 Login successful.\nRemote system type is UNIX.\nftp> # look at the packet capture: your password crossed the network in plain text`, ok: true, data: { ok: true } }; };
    C.smbclient = (a, from) => { const share = a.find(x => /^\/\//.test(x)) || ''; const host = share.split('/')[2] || ''; const m = a.includes('-m') ? a[a.indexOf('-m') + 1].toUpperCase() : 'SMB3'; const up = a.includes('-U') ? a[a.indexOf('-U') + 1] : 'raul';
      if (/%/.test(up) && !/%\$/.test(up)) R.events.push('secret-typed');
      const d = hostIP(from, host); if (d.err) return { out: `do_connect: Connection to ${host} failed (Error NT_STATUS_UNSUCCESSFUL)`, ok: false };
      const rr = reach(from, d.ip, 'tcp', 445), src = srcIPof(from); tcpHS(src, d.ip, 445, rr.status, rr.why); if (rr.status !== 'open') return { out: `do_connect: Connection to ${host} failed (Error NT_STATUS_${rr.status === 'refused' ? 'CONNECTION_REFUSED' : 'IO_TIMEOUT'})`, ok: false, data: { ok: false } };
      const sm = W.files.smb, minv = String(sm.min_version || 'SMB2').toUpperCase(), allow1 = yes(sm.smb1) || /SMB1|NT1/.test(minv); const order = ['NT1', 'SMB2', 'SMB3']; const lvl = m === 'NT1' || m === 'SMB1' ? 0 : m.startsWith('SMB2') ? 1 : 2; const minl = /SMB1|NT1/.test(minv) ? 0 : minv.startsWith('SMB2') ? 1 : 2;
      P(src, d.ip, 'SMB2', `Negotiate Protocol Request (client max ${order[lvl]})`, 270);
      if (lvl < minl || (lvl === 0 && !allow1)) { P(d.ip, src, 'TCP', '445 → 52344 [RST, ACK]', 60); return { out: 'protocol negotiation failed: NT_STATUS_CONNECTION_RESET\n# the server refuses ' + order[lvl] + ' (minimum is ' + minv + ')', ok: false, data: { ok: false, dialect: null } }; }
      const dialect = lvl === 0 ? 'SMB1 (NT LM 0.12)' : lvl === 1 ? 'SMB 2.1' : 'SMB 3.1.1'; const enc = lvl === 2 && yes(sm.encryption);
      P(d.ip, src, lvl === 0 ? 'SMB' : 'SMB2', `Negotiate Protocol Response (${dialect}${enc ? ', encryption AES-128-GCM' : ''})`, 300); P(src, d.ip, 'SMB2', 'Session Setup Request, NTLMSSP_AUTH, User: \\raul', 500);
      if (enc) { P(src, d.ip, 'SMB2', 'Encrypted SMB3 (Transform header): contents hidden', 220); P(d.ip, src, 'SMB2', 'Encrypted SMB3 (Transform header): contents hidden', 900); } else { P(src, d.ip, lvl === 0 ? 'SMB' : 'SMB2', `Tree Connect Request Tree: \\\\${host}\\photos`, 180); P(src, d.ip, lvl === 0 ? 'SMB' : 'SMB2', 'Create Request File: family\\passport-scan.jpg (file name and contents visible on the wire)', 260); R.events.push('smb-plaintext'); }
      return { out: `Try "help" to get a list of possible commands.\nsmb: \\> ls\n  family                              D        0  Sun Nov 29 10:12:01 2026\n  invoices                            D        0  Fri Nov 27 18:40:22 2026\nsmb: \\> # negotiated ${dialect}${enc ? ' with encryption' : ' WITHOUT encryption'}`, ok: true, data: { ok: true, dialect, encrypted: enc } }; };
    // WireGuard
    C['wg-quick'] = (a, from) => { if (from !== 'client') return { out: 'wg-quick: use it on your laptop', ok: false }; if (a[0] === 'down') { S.vpnUp = false; S.vpnHandshake = false; return { out: '[#] ip link delete dev wg0', ok: true }; } if (a[0] !== 'up') return { out: 'Usage: wg-quick [ up | down ] wg0', ok: false };
      const c = W.wireguard.client, sv = W.wireguard.server; const L = ['[#] ip link add wg0 type wireguard', '[#] wg setconf wg0 /dev/fd/63', `[#] ip -4 address add ${c.address} dev wg0`, '[#] ip link set mtu 1420 up dev wg0'];
      const al = arr(c.allowed_ips); if (!al.length) return { out: L.concat(['wg-quick: AllowedIPs is empty: nothing would be routed into the tunnel']).join('\n'), ok: false };
      al.forEach(x => L.push(x === '0.0.0.0/0' ? '[#] wg set wg0 fwmark 51820\n[#] ip -4 route add 0.0.0.0/0 dev wg0 table 51820' : `[#] ip -4 route add ${x} dev wg0`)); S.vpnUp = true;
      const [eh, ep] = String(c.endpoint || '').split(':'); const d = hostIP('client', eh); if (d.err) { S.vpnHandshake = false; return { out: L.concat([`Name or service not known: \`${eh}'`]).join('\n'), ok: false }; }
      const rr = reach('client', d.ip, 'udp', +ep); const src = clientIP() || ME; P(src, d.ip, 'WireGuard', `Handshake Initiation, sender=0x1a2b3c4d (UDP ${ep})`, 190);
      let why = null; if (rr.status !== 'open') why = rr.status === 'refused' ? `nothing listens on udp/${ep} (server listens on ${sv.listen_port})` : rr.why; else if (c.peer_public_key !== SERVER_WG_PUB) why = 'the client has the wrong PublicKey for the server peer (the server cannot decrypt the initiation)'; else if (!arr(sv.peers).includes(CLIENT_WG_PUB)) why = "the server doesn't know this client's public key (add it to server.peers)";
      if (why) { S.vpnHandshake = false; P(src, d.ip, 'WireGuard', 'Handshake Initiation (retransmission, no response: WireGuard stays silent to unknown peers)', 190); R.events.push('wg-fail:' + why); return { out: L.join('\n'), ok: true, data: { up: true, handshake: false, why } }; }
      P(d.ip, src, 'WireGuard', 'Handshake Response, sender=0x5e6f7a8b, receiver=0x1a2b3c4d', 134); P(src, d.ip, 'WireGuard', 'Keepalive', 74); S.vpnHandshake = true; return { out: L.join('\n'), ok: true, data: { up: true, handshake: true } }; };
    C.wg = (a, from) => { if (from === 'vpn') { const sv = W.wireguard.server; return { out: [`interface: wg0`, `  public key: ${SERVER_WG_PUB}`, '  private key: (hidden)', `  listening port: ${sv.listen_port}`].concat(...arr(sv.peers).map(p => ['', `peer: ${p}`, `  allowed ips: 10.8.0.2/32`, p === CLIENT_WG_PUB && S.vpnHandshake ? '  latest handshake: 3 seconds ago\n  transfer: 2.10 KiB received, 1.24 KiB sent' : '  (no handshake yet)'])).join('\n'), ok: true }; }
      if (from !== 'client') return { out: 'wg: no WireGuard here', ok: false }; if (!S.vpnUp) return { out: '(no interfaces: run wg-quick up wg0)', ok: true, data: { up: false } }; const c = W.wireguard.client;
      return { out: [`interface: wg0`, `  public key: ${CLIENT_WG_PUB}`, '  private key: (hidden)', '  listening port: 41194', '', `peer: ${c.peer_public_key}`, `  endpoint: ${c.endpoint}`, `  allowed ips: ${arr(c.allowed_ips).join(', ')}`].concat(S.vpnHandshake ? ['  latest handshake: 4 seconds ago', '  transfer: 1.24 KiB received, 2.10 KiB sent'] : ['  transfer: 0 B received, 592 B sent'], [`  persistent keepalive: every ${c.keepalive || 25} seconds`]).join('\n'), ok: true, data: { up: true, handshake: S.vpnHandshake } }; };
    // NTP
    C.chronyc = (a, from) => { const sub = a[0];
      if (sub === 'sources') { const L = ['MS Name/IP address         Stratum Poll Reach LastRx Last sample', '==============================================================================='];
        arr(W.ntp.servers).forEach(s => { const ip = isIP(s) ? s : (resolve('client', s, 'A').final || [])[0]; const ok = ip && reach('client', ip, 'udp', 123).status === 'open'; L.push(ok && S.ntpServer === s ? `^* ${s.padEnd(27)} 2   6   377    34   +12us[ +15us] +/-   18ms` : ok ? `^- ${s.padEnd(27)} 2   6   377    35   -84us[ -81us] +/-   25ms` : `^? ${s.padEnd(27)} 0   6     0     -     +0ns[   +0ns] +/-    0ns`); }); return { out: L.join('\n'), ok: S.synced }; }
      if (sub === 'tracking') return S.synced ? { out: `Reference ID    : C0000273 (${S.ntpServer})\nStratum         : 3\nRef time (UTC)  : ${now().toUTCString()}\nSystem time     : 0.000012813 seconds fast of NTP time\nLast offset     : +0.000003210 seconds\nLeap status     : Normal`, ok: true, data: { synced: true } } : { out: `Reference ID    : 00000000 ()\nStratum         : 0\nRef time (UTC)  : Thu Jan 01 00:00:00 1970\nSystem time     : 0.000000000 seconds fast of NTP time\nLeap status     : Not synchronised\n# no NTP server answered on udp/123`, ok: false, data: { synced: false } };
      return { out: 'chronyc: use "chronyc sources" or "chronyc tracking"', ok: false }; };
    C.ntpdate = (a, from) => { const s = a.find(x => !x.startsWith('-')); const ip = isIP(s) ? s : (resolve('client', s, 'A').final || [])[0]; if (!ip) return { out: `ntpdig: lookup of ${s} failed`, ok: false };
      const rr = reach('client', ip, 'udp', 123); P(clientIP() || ME, ip, 'NTP', 'NTP Version 4, client', 90); if (rr.status !== 'open') return { out: `ntpdig: no eligible servers (${s}: ${rr.why || 'no response'})`, ok: false, data: { ok: false } };
      P(ip, clientIP() || ME, 'NTP', 'NTP Version 4, server', 90); const off = S.synced ? 0.000013 : -(+W.client.clock_offset_s || 0); return { out: `${now().toISOString().replace('T', ' ').slice(0, 19)} (+0000) ${off >= 0 ? '+' : ''}${off.toFixed(6)} +/- 0.018 ${s} ${ip} s2`, ok: true, data: { ok: true, offset: off } }; };
    // Email
    function evalAuth(fromDomain, ip, signed) {
      const txt = n => zone.recs.filter(r => r.name === n && r.type === 'TXT').map(r => r.value);
      let spf = 'none'; const sp = txt(fromDomain).find(v => /^v=spf1/i.test(v));
      if (fromDomain === zone.Z && sp) { const mech = sp.split(/\s+/).slice(1); spf = 'fail'; let matched = false;
        for (const m of mech) { const q = /^[-~?+]/.test(m) ? m[0] : '+', b = m.replace(/^[-~?+]/, '');
          const hit = b === 'all' ? true : b.startsWith('ip4:') ? inCidr(ip, b.slice(4)) : b === 'mx' ? zone.recs.filter(r => r.type === 'MX').some(r => { const h = r.value.split(' ')[1].replace(/\.$/, ''); return zone.recs.some(x => x.name === h && x.type === 'A' && x.value === ip); }) : b === 'a' ? zone.recs.some(x => x.name === zone.Z && x.type === 'A' && x.value === ip) : b.startsWith('include:') ? false : false;
          if (hit) { spf = { '+': 'pass', '-': 'fail', '~': 'softfail', '?': 'neutral' }[q]; matched = true; break; } }
        if (!matched) spf = 'neutral'; }
      else if (fromDomain !== zone.Z) spf = 'none';
      const sel = W.mail.dkim_selector || 's1'; const dk = txt(`${sel}._domainkey.${zone.Z}`).find(v => /v=DKIM1/i.test(v)); const dkim = !signed ? 'none' : dk && dk.replace(/\s+/g, '').includes('p=' + DKIM_PUB) ? 'pass' : dk ? 'fail (body hash verified, signature did not match the published key)' : 'temperror (no key published at ' + sel + '._domainkey)';
      const dm = txt(`_dmarc.${zone.Z}`).find(v => /^v=DMARC1/i.test(v)); const pol = dm ? ((dm.match(/p=(\w+)/) || [])[1] || 'none') : null;
      const aligned = (spf === 'pass') || dkim === 'pass'; const dmarc = !dm ? 'none' : aligned ? 'pass' : 'fail';
      const folder = dmarc === 'pass' ? 'inbox' : dmarc === 'fail' && pol === 'reject' ? 'rejected' : dmarc === 'fail' && pol === 'quarantine' ? 'spam' : spf === 'fail' ? 'spam' : 'inbox';
      return { spf, dkim, dmarc, policy: pol, folder };
    }
    C.swaks = (a, from) => { const g = f => { const i = a.indexOf(f); return i >= 0 ? a[i + 1] : null; }; const to = g('--to') || g('-t'), mfrom = g('--from') || g('-f') || 'raul@shelter.example'; let server = g('--server') || g('-s'); let port = +g('--port') || 25; if (server && server.includes(':')) { port = +server.split(':')[1]; server = server.split(':')[0]; }
      const useTLS = a.includes('--tls') || a.includes('-tls'), user = g('--auth-user') || g('-au'), pass = g('--auth-password') || g('-ap'); const wantAuth = a.includes('--auth') || !!user;
      if (pass && !/^\$/.test(pass)) R.events.push('secret-typed');
      if (!to || !server) return { out: 'swaks: --to and --server are required', ok: false };
      const d = hostIP(from, server); if (d.err) return { out: `*** Error connecting to ${server}:${port}: Name or service not known`, ok: false };
      const src = srcIPof(from), rr = reach(from, d.ip, 'tcp', port); const L = [`=== Trying ${server}:${port}...`]; tcpHS(src, d.ip, port, rr.status, rr.why);
      if (rr.status !== 'open') return { out: L.concat([`*** Error connecting 0.0.0.0 to ${server}:${port}:`, `***\tIO::Socket::INET6: ${rr.status === 'refused' ? 'Connection refused' : 'connect: timeout'}`]).join('\n'), ok: false, data: { status: rr.status } };
      const hk = (byIP(d.ip) || [''])[0], S2 = (l, enc) => { L.push((enc ? '<~  ' : '<-  ') + l); P(d.ip, src, enc ? 'TLS' : 'SMTP', enc ? 'Application Data (encrypted SMTP reply)' : 'S: ' + l, 60 + l.length); }, C2 = (l, enc) => { L.push((enc ? ' ~> ' : ' -> ') + l); P(src, d.ip, enc ? 'TLS' : 'SMTP', enc ? 'Application Data (encrypted SMTP command)' : 'C: ' + l, 60 + l.length); };
      const helo = PROMPT[from].split('@')[1].split(':')[0]; L.push(`=== Connected to ${server}.`);
      const done = (data, extra) => { C2('QUIT', data.enc); S2('221 2.0.0 Bye', data.enc); L.push('=== Connection closed with remote host.'); if (extra) L.push(extra); return { out: L.join('\n'), ok: !!data.queued || !!data.delivered, data }; };
      if (hk === 'gmailmx') { S2('220 mx.gmail.example ESMTP ready'); C2('EHLO ' + helo); S2('250-mx.gmail.example at your service'); S2('250 STARTTLS'); C2(`MAIL FROM:<${mfrom}>`); S2('250 2.1.0 OK'); C2(`RCPT TO:<${to}>`); S2('250 2.1.5 OK'); C2('DATA'); S2('354 Go ahead'); C2(`From: <${mfrom}> … message …`); C2('.');
        const dom = mfrom.split('@')[1]; const signed = from === 'mail' && yes(W.mail.dkim_signing) && dom === zone.Z; const v = evalAuth(dom, src, signed);
        L.push(`=== Authentication-Results: mx.gmail.example; spf=${v.spf} smtp.mailfrom=${dom}; dkim=${v.dkim}${signed ? ' header.d=' + dom : ''}; dmarc=${v.dmarc}${v.policy ? ' (p=' + v.policy.toUpperCase() + ')' : ' (no policy published)'} header.from=${dom}`);
        if (v.folder === 'rejected') { S2(`550 5.7.26 Unauthenticated email from ${dom} is not accepted due to domain's DMARC policy.`); return done({ delivered: false, rejected: true, verdict: v }); }
        S2(`250 2.0.0 OK 1796052${R.results.length} - delivered to ${v.folder}`); return done({ delivered: true, folder: v.folder, verdict: v }, v.folder === 'inbox' && v.dmarc !== 'pass' ? `=== WARNING: this message was accepted into the inbox although nothing proves it came from ${dom}` : null); }
      if (hk !== 'mail') return { out: L.concat(['*** this lab only has mail.shelter.example and mx.gmail.example']).join('\n'), ok: false };
      const M = W.mail, sub = port === 587; S2('220 mail.shelter.example ESMTP Postfix (Ubuntu)'); C2('EHLO ' + helo); S2('250-mail.shelter.example'); S2(sub || port === 25 ? '250-STARTTLS' : '250-PIPELINING'); if (sub && !(String(M.submission.starttls) === 'required') && yes(M.submission.auth)) S2('250-AUTH PLAIN LOGIN'); S2('250 SMTPUTF8');
      let enc = false, authed = false;
      if (useTLS) { C2('STARTTLS'); S2('220 2.0.0 Ready to start TLS'); const t = tls(src, d.ip, 'mail.shelter.example'); L.push(`=== TLS started with cipher ${t.proto}:TLS_AES_256_GCM_SHA384:256`); enc = true; C2('EHLO ' + helo, true); S2('250-mail.shelter.example', true); if (sub && yes(M.submission.auth)) S2('250 AUTH PLAIN LOGIN', true); }
      if (sub && String(M.submission.starttls) === 'required' && !enc) { C2(`MAIL FROM:<${mfrom}>`); S2('530 5.7.0 Must issue a STARTTLS command first'); return done({ queued: false, code: 530 }); }
      if (wantAuth) { if (sub && yes(M.submission.auth)) { C2('AUTH PLAIN AHJhdWwA' + (enc ? '****' : 'bTRpbC1kZW1vLXBhc3M='), enc); if (!enc) R.events.push('smtp-auth-cleartext'); S2('235 2.7.0 Authentication successful', enc); authed = true; } else { C2('AUTH PLAIN …', enc); S2('503 5.5.1 Error: authentication not enabled', enc); } }
      C2(`MAIL FROM:<${mfrom}>`, enc); S2('250 2.1.0 Ok', enc); C2(`RCPT TO:<${to}>`, enc);
      const external = !/@shelter\.example$/.test(to); const relayOK = !external || M.relay === 'open' || (authed && M.relay !== 'none');
      if (sub && yes(M.submission.auth) && !authed) { S2(`554 5.7.1 <${to}>: Relay access denied (authenticate first)`, enc); return done({ queued: false, code: 554, enc }); }
      if (!relayOK) { S2(`554 5.7.1 <${to}>: Relay access denied`, enc); return done({ queued: false, code: 554, enc }); }
      S2('250 2.1.5 Ok', enc); C2('DATA', enc); S2('354 End data with <CR><LF>.<CR><LF>', enc); C2('.', enc); S2('250 2.0.0 Ok: queued as 4QzX1' + R.results.length, enc); if (external && !authed) R.events.push('open-relay-used');
      let extra = null; if (external) { const v = evalAuth(mfrom.split('@')[1], HOSTS.mail.ip, yes(M.dkim_signing) && /@shelter\.example$/.test(mfrom)); P(HOSTS.mail.ip, HOSTS.gmailmx.ip, 'SMTP', `Relay to mx.gmail.example: MAIL FROM:<${mfrom}> (DKIM ${yes(M.dkim_signing) ? 'signed' : 'unsigned'})`, 120); extra = `=== Remote delivery to mx.gmail.example: spf=${v.spf} dkim=${v.dkim} dmarc=${v.dmarc} → ${v.folder}`; }
      return done({ queued: true, enc, authed, relayedUnauth: external && !authed }, extra); };
    // MQTT
    const topicMatch = (f, t) => { const a2 = f.split('/'), b = t.split('/'); for (let i = 0; i < a2.length; i++) { if (a2[i] === '#') return true; if (a2[i] !== '+' && a2[i] !== b[i]) return false; } return a2.length === b.length; };
    function mqtt(a, from, pub) { const g = f => { const i = a.indexOf(f); return i >= 0 ? a[i + 1] : null; }; const host = g('-h') || 'localhost', port = +(g('-p') || 1883), topic = g('-t'), msg = g('-m'), user = g('-u'), pass = g('-P'), v5 = (g('-V') || '').includes('5'), tlsOn = !!(g('--cafile') || g('--capath') || a.includes('--tls-use-os-certs'));
      if (pass && !/^\$/.test(pass)) R.events.push('secret-typed'); if (!topic) return { out: 'Error: You must provide a topic (-t).', ok: false };
      const d = hostIP(from, host); if (d.err) return { out: 'Error: Name or service not known', ok: false }; const src = srcIPof(from); const rr = reach(from, d.ip, 'tcp', port); tcpHS(src, d.ip, port, rr.status, rr.why);
      if (rr.status !== 'open') return { out: rr.status === 'refused' ? 'Error: Connection refused' : 'Error: Operation timed out', ok: false, data: { ok: false } };
      const lis = arr(W.mqtt.listeners).map(String).find(l => +l.split(/\s+/)[0] === port) || ''; const lt = /tls/.test(lis);
      if (lt && !tlsOn) { return { out: 'Error: The connection was lost.\n# port ' + port + ' expects TLS: add --cafile /etc/ssl/certs/ca-certificates.crt', ok: false, data: { ok: false } }; }
      if (!lt && tlsOn) return { out: 'Error: A TLS error occurred.\n# port ' + port + ' is plaintext', ok: false, data: { ok: false } };
      if (lt) tls(src, d.ip, 'mqtt.shelter.example'); const E = lt; P(src, d.ip, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted MQTT CONNECT)' : `Connect Command (client id mosq-1, user ${user || '(none)'}${pass ? ', password ' + (ENV.MQTT_PASS) : ''})`, 90); if (!E && pass) R.events.push('mqtt-cleartext');
      if (!user && !yes(W.mqtt.anonymous)) { P(d.ip, src, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted CONNACK)' : 'Connect Ack (Not authorized)', 60); return { out: 'Connection error: Connection Refused: not authorised.', ok: false, data: { ok: false, auth: false } }; }
      if (user && !W.mqtt.acl[user]) { P(d.ip, src, E ? 'TLS' : 'MQTT', 'Connect Ack (Bad user name or password)', 60); return { out: 'Connection error: Connection Refused: bad user name or password.', ok: false, data: { ok: false } }; }
      P(d.ip, src, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted CONNACK)' : 'Connect Ack (Accepted)', 60);
      const acl = user ? W.mqtt.acl[user] : { publish: ['#'], subscribe: ['#'] }; const allowed = arr(pub ? acl.publish : acl.subscribe).some(f => topicMatch(String(f), topic));
      if (pub) { P(src, d.ip, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted PUBLISH)' : `Publish Message [${topic}] "${msg}"`, 80 + String(msg).length); if (!allowed) return { out: v5 ? `Warning: Publish 1 failed: Not authorized.` : `# (no error printed: with MQTT 3.1.1 the broker silently drops a PUBLISH the ACL forbids; add -V mqttv5 to see "Not authorized")`, ok: false, data: { ok: true, delivered: false, topic, user } }; return { out: '', ok: true, data: { ok: true, delivered: true, topic, user, tls: E } }; }
      P(src, d.ip, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted SUBSCRIBE)' : `Subscribe Request [${topic}]`, 70); if (!allowed) return { out: `# subscription to ${topic} denied by the ACL (SUBACK 0x80)`, ok: false, data: { ok: true, delivered: false } };
      P(d.ip, src, E ? 'TLS' : 'MQTT', E ? 'Application Data (encrypted PUBLISH)' : 'Publish Message [sensors/kennel-1/temp] "21.5"', 80); return { out: 'sensors/kennel-1/temp 21.5\nsensors/kennel-2/temp 22.1', ok: true, data: { ok: true, delivered: true, tls: E } }; }
    C.mosquitto_pub = (a, from) => mqtt(a, from, true); C.mosquitto_sub = (a, from) => mqtt(a, from, false);
    C.grpcurl = (a, from) => { const plain = a.includes('-plaintext'); const pos = a.filter((x, i) => !x.startsWith('-') && !['-d', '-proto', '-H'].includes(a[i - 1])); const target = pos[0] || '', method = pos[1] || ''; const [host, port0] = target.split(':'); const port = +port0 || 443;
      const d = hostIP(from, host); if (d.err) return { out: `Failed to dial target host "${target}": dial tcp: lookup ${host}: no such host`, ok: false }; const src = srcIPof(from); const rr = reach(from, d.ip, 'tcp', port); tcpHS(src, d.ip, port, rr.status, rr.why);
      if (rr.status !== 'open') return { out: `Failed to dial target host "${target}": context deadline exceeded`, ok: false, data: { ok: false } };
      const G = W.grpc; if (yes(G.tls) && plain) return { out: `Failed to dial target host "${target}": the server expects TLS (drop -plaintext)`, ok: false }; if (!yes(G.tls) && !plain) return { out: `Failed to dial target host "${target}": tls: first record does not look like a TLS handshake`, ok: false };
      if (yes(G.tls)) tls(src, d.ip, host); P(src, d.ip, yes(G.tls) ? 'TLS' : 'HTTP2', yes(G.tls) ? 'Application Data (HTTP/2 HEADERS :path=/' + (method || 'grpc.reflection.v1.ServerReflection/ServerReflectionInfo') + ')' : `HEADERS[1]: POST /${method || 'grpc.reflection…'}, content-type: application/grpc`, 180);
      const hasProto = a.includes('-proto');
      if (method === 'list' || !method) { if (!yes(G.reflection)) return { out: 'Failed to list services: server does not support the reflection API', ok: false, data: { ok: false } }; P(d.ip, src, yes(G.tls) ? 'TLS' : 'HTTP2', 'Application Data (HTTP/2 DATA: reflection response)', 160); return { out: 'grpc.reflection.v1.ServerReflection\npets.v1.PetService', ok: true, data: { ok: true, list: true } }; }
      if (!yes(G.reflection) && !hasProto) return { out: `Error invoking method "${method}": server does not support the reflection API (pass -proto pets.proto)`, ok: false };
      if (!/pets\.v1\.PetService\/(GetPet|ListPets)/.test(method)) return { out: `Error invoking method "${method}": target server does not expose service "${method.split('/')[0]}"`, ok: false };
      P(d.ip, src, yes(G.tls) ? 'TLS' : 'HTTP2', 'Application Data (HTTP/2 DATA: protobuf 18 bytes, grpc-status: 0)', 120); return { out: /GetPet/.test(method) ? '{\n  "id": 1,\n  "name": "Milo",\n  "species": "SPECIES_CAT"\n}' : '{\n  "pets": [ { "id": 1, "name": "Milo" }, { "id": 2, "name": "Bella" } ]\n}', ok: true, data: { ok: true, call: method } }; };
    /* ---------- execute ---------- */
    const lines = String(cfg.run || '').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
    if (!lines.length) { R.error = 'nothing to run: add a "run: |" block with one command per line'; return R; }
    // NTP sync happens in the background before your commands
    const ntpRelevant = cfg.ntp || (cfg.client && cfg.client.clock_offset_s) || /chronyc|ntpdate/.test(String(cfg.run));
    if (ntpRelevant) { const sync = ntpSync(); S.synced = sync.ok; S.ntpServer = sync.server; } else { S.synced = true; S.ntpServer = 'pool.ntp.org'; }
    for (const line0 of lines) {
      let from = 'client', line = line0; const m = line.match(/^@(\w+)\s+(.*)$/); if (m) { from = m[1].toLowerCase(); line = m[2]; if (!PROMPT[from]) { R.results.push({ i: R.results.length + 1, from: 'client', cmd: line0, out: `@${m[1]}: unknown host (use @internet, @web, @bastion, @mail, @vpn, @nas)`, ok: false, data: {} }); continue; } }
      let t; try { t = shellSplit(line.replace(/\$(\w+)/g, (x, v) => ENV[v] != null ? '$' + v : x)); } catch (e) { R.results.push({ i: R.results.length + 1, from, cmd: line, out: 'bash: ' + e.message, ok: false, data: {} }); continue; }
      const fn = C[t[0]]; const start = R.packets.length;
      let res; if (!fn) res = { out: `${t[0]}: command not found in this lab`, ok: false, data: {} }; else { try { res = fn(t.slice(1), from); } catch (e) { res = { out: 'lab error: ' + e.message, ok: false, data: {} }; } }
      R.results.push({ i: R.results.length + 1, from, cmd: line, prompt: PROMPT[from], out: res.out, ok: !!res.ok, data: res.data || {}, packets: [start, R.packets.length] });
    }
    R.state = S; R.zone = zone; R.mailRelevant = !!cfg.mail || /swaks/.test(String(cfg.run));
    findings(R, W, zone, FW, PF, S);
    R.ok = true; return R;
  }
  /* ---------- findings ---------- */
  function findings(R, W, zone, FW, PF, S) {
    const F = (sev, msg, fix) => { if (!R.findings.some(f => f.msg === msg)) R.findings.push({ sev, msg, fix }); };
    if (yes(W.lan.arp_spoofing) && String((W.lan.static_arp || {})[GW] || '').toLowerCase() !== ROUTER_MAC) F('HIGH', 'ARP spoofing: 192.168.1.66 answers ARP for the gateway, so your traffic flows through it', 'pin the gateway: lan.static_arp: { 192.168.1.1: e4:8d:8c:01:01:01 } (and Dynamic ARP Inspection on the switch)');
    if (yes(W.dhcp.rogue_server) && !yes(W.dhcp.snooping)) F('HIGH', 'a rogue DHCP server (192.168.1.66) can hand out a fake gateway and DNS', 'enable DHCP snooping (dhcp.snooping: true): only the router\'s port may answer');
    if (W.client.mode === 'dhcp' && S.lease && S.lease.server === ROGUE) F('CRITICAL', 'your laptop took its gateway and DNS from the rogue DHCP server (man-in-the-middle)', 'enable DHCP snooping and renew the lease');
    PF.forEach(p => { if ([445, 139, 3389, 23, 21, 3306, 5432, 6379].includes(p.toPort) || [445, 139, 3389, 23].includes(p.port)) F('CRITICAL', `router forwards ${p.proto}/${p.port} → ${p.to}:${p.toPort} to the whole internet (${{ 445: 'SMB', 139: 'SMB', 3389: 'RDP', 23: 'Telnet', 21: 'FTP', 3306: 'MySQL', 5432: 'PostgreSQL', 6379: 'Redis' }[p.toPort] || 'sensitive service'})`, 'remove that port forward; use a VPN to reach it'); });
    if (yes(W.router.upnp)) F('MEDIUM', 'UPnP is on: any device (or malware) on the LAN can open ports on your router', 'router.upnp: false');
    for (const [h, rules] of Object.entries(FW)) rules.forEach(r => { if (r.from !== '0.0.0.0/0' || r.action !== 'allow' || r.proto === 'icmp') return; const tcpish = r.proto !== 'udp'; if (tcpish && (r.lo <= 22 && r.hi >= 22) && h !== 'nas') F('MEDIUM', `${h}: SSH (tcp/22) is open to the whole internet`, 'allow 22 only from your office/VPN CIDR, or use SSM Session Manager'); [[3306, 'MySQL'], [5432, 'PostgreSQL'], [6379, 'Redis'], [27017, 'MongoDB'], [3389, 'RDP']].forEach(([p, n]) => { if (tcpish && r.lo <= p && r.hi >= p) F('HIGH', `${h}: ${n} (tcp/${p}) is open to the internet`, `remove that rule; databases stay private`); }); if (r.lo === 0 && r.hi === 65535 && r.proto !== 'icmp') F('HIGH', `${h}: all ${r.proto} ports are open to the internet`, 'allow only the ports you serve'); if (tcpish && h === 'web' && r.lo <= 8080 && r.hi >= 8080) F('HIGH', 'web: the app port tcp/8080 is open to the internet (bypasses the reverse proxy, TLS and logging)', 'remove the 8080 rule and bind the app to 127.0.0.1'); if (tcpish && h === 'mqtt' && r.lo <= 1883 && r.hi >= 1883) F('HIGH', 'mqtt: plaintext MQTT (tcp/1883) is open to the internet', 'serve MQTT only on 8883 with TLS'); if (tcpish && h === 'mail' && [110, 143].some(p => r.lo <= p && r.hi >= p)) F('MEDIUM', 'mail: plaintext POP3/IMAP port is open to the internet', 'remove 110/143; use 993 (IMAPS)'); });
    const T = W.tls.web; if (arr(T.protocols).some(p => /TLSv1(\.0|\.1)?$/.test(p) && p !== 'TLSv1.2' && p !== 'TLSv1.3')) F('MEDIUM', `web: old TLS versions enabled (${arr(T.protocols).filter(p => !/1\.[23]/.test(p)).join(', ')})`, 'protocols: [TLSv1.2, TLSv1.3]');
    if (Date.parse(T.not_after + 'T23:59:59Z') < BASE_TIME) F('HIGH', `web: the certificate expired on ${T.not_after}`, 'renew it (automate with ACM or certbot)'); if (!yes(T.hsts)) F('LOW', 'web: no HSTS header', 'hsts: true'); if (!yes(T.redirect_http)) F('LOW', 'web: plain HTTP is served instead of redirected to HTTPS', 'redirect_http: true');
    const SB = W.ssh.bastion; if (yes(SB.password_auth)) F('MEDIUM', 'bastion: SSH password authentication is enabled (brute-force target)', 'password_auth: false and use keys'); if (yes(SB.root_login)) F('HIGH', 'bastion: root can log in over SSH', 'root_login: false');
    if (W.proxy.reverse.app_bind === '0.0.0.0' && FW.web && FW.web.some(r => r.lo <= 8080 && r.hi >= 8080)) {} if (!yes(W.proxy.reverse.forwarded_for)) F('LOW', 'reverse proxy does not pass X-Forwarded-For: app logs show the proxy instead of the real client', 'forwarded_for: true');
    const M = W.mail; if (M.relay === 'open') F('CRITICAL', 'mail: open relay: anyone can send spam through your server (and get your IP blocklisted)', 'relay: authenticated-only'); if (String(M.submission.starttls) !== 'required') F('MEDIUM', 'mail: STARTTLS is optional on submission (587): passwords may travel in clear text', 'submission.starttls: required'); if (!yes(M.submission.auth)) F('HIGH', 'mail: submission (587) does not require authentication', 'submission.auth: true'); if (yes(M.pop3)) F('MEDIUM', 'mail: plaintext POP3 (110) is enabled', 'pop3: false'); if (yes(M.plain_imap)) F('MEDIUM', 'mail: plaintext IMAP (143) is enabled', 'plain_imap: false (use 993)');
    const mailRelevant = R.mailRelevant; const txt = n => zone.recs.filter(r => r.name === n && r.type === 'TXT').map(r => r.value); if (mailRelevant) { const spf = txt(zone.Z).find(v => /^v=spf1/i.test(v)); if (!spf) F('HIGH', 'email: no SPF record for shelter.example', 'add "@ TXT v=spf1 mx -all"'); else if (/[+]all|\s\?all/.test(spf)) F('HIGH', 'email: SPF ends with +all/?all: any server may send as shelter.example', 'end SPF with -all'); else if (/~all/.test(spf)) F('LOW', 'email: SPF softfail (~all)', 'use -all once you are confident');
    const dm = txt('_dmarc.' + zone.Z).find(v => /^v=DMARC1/i.test(v)); if (!dm) F('MEDIUM', 'email: no DMARC record', 'add "_dmarc TXT v=DMARC1; p=reject; rua=mailto:dmarc@shelter.example"'); else if (/p=none/.test(dm)) F('LOW', 'email: DMARC p=none only monitors, spoofed mail is still delivered', 'move to p=quarantine, then p=reject');
    if (!txt(`${M.dkim_selector || 's1'}._domainkey.${zone.Z}`).some(v => /v=DKIM1/.test(v))) F('MEDIUM', 'email: no DKIM public key published', `publish the key from "@mail cat /etc/opendkim/keys/s1.txt" at ${M.dkim_selector || 's1'}._domainkey`); }
    const Fi = W.files; if (yes(Fi.ftp)) F('HIGH', 'nas: FTP is enabled (passwords and files travel in clear text)', 'ftp: false and use SFTP'); if (yes((Fi.smb || {}).smb1) || /SMB1|NT1/i.test((Fi.smb || {}).min_version)) F('HIGH', 'nas: SMBv1 is enabled (WannaCry/EternalBlue)', 'min_version: SMB3, smb1: false'); else if (/SMB2/i.test((Fi.smb || {}).min_version)) F('LOW', 'nas: SMB2 allowed (no encryption)', 'min_version: SMB3'); if ((Fi.smb || {}).enabled !== false && !yes((Fi.smb || {}).encryption)) F('MEDIUM', 'nas: SMB encryption is off', 'smb.encryption: true');
    const Q = W.mqtt; arr(Q.listeners).forEach(l => { if (!/tls/.test(String(l))) F('HIGH', `mqtt: plaintext listener on ${String(l).split(/\s+/)[0]}`, 'listeners: ["8883 tls"]'); }); if (yes(Q.anonymous)) F('HIGH', 'mqtt: anonymous clients may connect', 'anonymous: false'); Object.entries(Q.acl || {}).forEach(([u, a]) => { if (arr(a.publish).some(t => String(t) === '#')) F('MEDIUM', `mqtt: ${u} may publish to every topic (#)`, 'limit it to its own topics, e.g. sensors/#'); });
    if (!yes(W.grpc.tls)) F('HIGH', 'grpc: the API is served without TLS', 'grpc.tls: true');
    if (!S.synced && Math.abs(+W.client.clock_offset_s || 0) > 60) F('MEDIUM', `client clock is off by ${Math.round(Math.abs(W.client.clock_offset_s) / 86400)} days and NTP is not syncing`, 'make an NTP server reachable (udp/123)');
    if (R.events.includes('ftp-cleartext')) F('HIGH', 'capture: an FTP password crossed the network in plain text', 'use SFTP');
    if (R.events.includes('smtp-auth-cleartext')) F('HIGH', 'capture: SMTP AUTH was sent before STARTTLS (password readable on the wire)', 'use --tls and make STARTTLS required');
    if (R.events.includes('mqtt-cleartext')) F('HIGH', 'capture: MQTT username/password sent without TLS', 'use port 8883 with --cafile');
    if (R.events.includes('smb-plaintext')) F('MEDIUM', 'capture: SMB file names and contents visible on the wire', 'SMB3 with encryption');
    if (R.events.includes('secret-typed')) F('MEDIUM', 'a password is typed directly in the lab file / command line', 'use an environment variable like $MAIL_PASS');
    if (R.events.includes('open-relay-used')) F('CRITICAL', 'your mail server relayed a message for an unauthenticated sender', 'relay: authenticated-only');
  }
  return { run, ENV, CLIENT_SSH_PUB, CLIENT_WG_PUB, SERVER_WG_PUB, DKIM_PUB, ROUTER_MAC, DEFAULT_ZONE };
})();
