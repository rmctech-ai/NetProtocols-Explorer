/* Network Lab UI: one YAML lab file (config overrides + run: | commands) → terminal transcript + packet capture + findings. */
window.LAB = (function () {
  const DEFAULTS = {
    net: `# Lab file: change config sections, then list commands under run.
# Prefix a command with @internet, @web, @bastion, @mail, @vpn or @nas to run it there.
run: |
  ip addr
  ping -c 2 8.8.8.8
  dig shelter.example
  curl -sI https://shelter.example
`
  };
  const SEVORD = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  const SEVCLS = { CRITICAL: 'bad', HIGH: 'bad', MEDIUM: 'skip', LOW: 'skip' };
  const PCOL = { ARP: '#a16207', DNS: '#2563eb', TCP: '#16a34a', UDP: '#0891b2', ICMP: '#db2777', DHCP: '#7c3aed', TLS: '#9333ea', TLSv1: '#9333ea', 'TLSv1.2': '#9333ea', 'TLSv1.3': '#9333ea', HTTP: '#d97706', HTTP3: '#d97706', HTTP2: '#d97706', QUIC: '#0e7490', SSHv2: '#0f766e', WireGuard: '#be123c', NTP: '#4d7c0f', SMTP: '#c2410c', FTP: '#dc2626', SMB: '#b91c1c', SMB2: '#b45309', MQTT: '#0369a1', SOCKS: '#475569', WebSocket: '#6d28d9' };
  const modeOf = () => 'net';
  function run(mode, text, ch) { return NETLAB.run(text, ch || {}); }
  function findingsHTML(esc, fs) {
    if (!fs || !fs.length) return `<div class="lh" style="margin:10px 0 2px">SECURITY FINDINGS</div><div class="tr ok">✓ none: clean</div>`;
    const s = fs.slice().sort((a, b) => SEVORD[a.sev] - SEVORD[b.sev]); const cnt = {}; s.forEach(f => cnt[f.sev] = (cnt[f.sev] || 0) + 1);
    return `<div class="lh" style="margin:10px 0 2px">SECURITY FINDINGS <span>${Object.entries(cnt).map(([k, v]) => v + ' ' + k).join(' · ')}</span></div>` + s.map(f => `<div class="tr ${SEVCLS[f.sev]}"><b>${f.sev}</b> ${esc(f.msg)}<br><i>Fix: ${esc(f.fix)}</i></div>`).join('');
  }
  function renderResult(esc, r) {
    if (r.error) return `<div class="dec err">✕ CONFIGURATION REJECTED</div><pre class="slog">${esc(r.error)}</pre><div class="why">Fix the lab file: nothing was run.</div>`;
    const okc = r.results.filter(x => x.ok).length;
    let h = `<div class="dec ${okc === r.results.length ? 'allow' : 'deny'}">${okc === r.results.length ? '✓ ALL COMMANDS SUCCEEDED' : `${okc}/${r.results.length} COMMANDS SUCCEEDED`}</div><div class="why">${r.packets.length} packets captured · ${r.findings.length} finding${r.findings.length === 1 ? '' : 's'}</div>`;
    h += `<div class="lh" style="margin:10px 0 2px">TERMINAL</div><pre class="slog" style="max-height:none">` + r.results.map(x => `<span style="color:${x.from === 'client' ? '#22c55e' : x.from === 'internet' ? '#f43f5e' : '#38bdf8'};font-weight:700">${esc(x.prompt || '$')}</span> <b>${esc(x.cmd)}</b>\n${esc(x.out)}${x.ok ? '' : '\n<span style="color:#f87171">[exit 1]</span>'}`).join('\n\n') + '</pre>';
    if (r.packets.length) h += `<details class="stp" open><summary class="tr">PACKET FLOW (${r.packets.length})</summary><div style="max-height:360px;overflow:auto"><table style="width:100%;border-collapse:collapse;font:11px/1.4 var(--mono,monospace);table-layout:fixed;white-space:normal"><colgroup><col style="width:30px"><col style="width:76px"><col></colgroup>` +
      r.packets.map((p, i) => `<tr style="border-top:1px solid var(--line);vertical-align:top"><td style="opacity:.6">${i + 1}</td><td><b style="color:${PCOL[p.proto] || '#64748b'}">${esc(p.proto)}</b><br><span style="opacity:.6">${(p.t / 1000).toFixed(3)}s</span></td><td style="word-break:break-word;overflow-wrap:anywhere;white-space:normal"><span style="opacity:.75">${esc(p.src)} → ${esc(p.dst)} · ${p.len} B</span><br>${esc(p.info)}</td></tr>`).join('') + '</table></div></details>';
    return h + findingsHTML(esc, r.findings);
  }
  function render(body, l, api) {
    const ch = l.challenge || {}; const esc = api.esc;
    const saved = api.drafts[l.id]; const text = saved != null ? saved : (ch.starter != null ? ch.starter : DEFAULTS.net);
    body.innerHTML = `<div class="lab dk"><div class="col"><div class="lh">lab.yaml <span>config + run: | · Ctrl+Enter runs</span></div><textarea id="labText" spellcheck="false">${esc(text)}</textarea></div>
      <div class="col"><div class="lh">NETWORK LAB <span>you: raul@msi 192.168.1.10</span></div>
        <div class="btnrow"><button class="btn" id="runBtn">▶ run + capture</button><button class="btn ghost" id="resetBtn">RESET</button></div>
        <div id="labOut" class="labout"><span class="cm">Runs every command in run: | against a simulated network (home LAN 192.168.1.0/24 behind a NAT router, the internet, and shelter.example servers in an AWS VPC) and captures every packet like Wireshark. Edit the config sections above run: to fix things. Prefix a command with @internet, @web, @bastion, @mail, @vpn or @nas to run it on that machine.</span></div></div></div>` + api.taskBar(l);
    const ta = body.querySelector('#labText');
    ta.oninput = () => api.drafts[l.id] = ta.value;
    ta.onkeydown = e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); body.querySelector('#runBtn').click(); }
      else if (e.key === 'Tab') { e.preventDefault(); const p = ta.selectionStart; ta.value = ta.value.slice(0, p) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = p + 2; api.drafts[l.id] = ta.value; }
      else if (e.key === 'Enter') { const p = ta.selectionStart; const line = ta.value.slice(0, p).split('\n').pop(); let ind = (line.match(/^\s*/) || [''])[0]; if (/:\s*(\|)?\s*$/.test(line)) ind += '  '; e.preventDefault(); ta.value = ta.value.slice(0, p) + '\n' + ind + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = p + 1 + ind.length; api.drafts[l.id] = ta.value; }
      e.stopPropagation();
    };
    const out = body.querySelector('#labOut');
    body.querySelector('#runBtn').onclick = () => {
      const r = run('net', ta.value, ch);
      let h = renderResult(esc, r);
      if (ch.check) { let res; try { res = ch.check(r); } catch (e) { res = 'check error: ' + e.message; }
        if (res === true) { api.solve(l.id); h = `<div class="dec allow" style="margin-bottom:8px">✓ Challenge requirements met</div>` + h; }
        else h = `<div class="dec imp" style="margin-bottom:8px;font-size:12px">Challenge: ${esc(typeof res === 'string' ? res : 'not met yet')}</div>` + h; }
      out.innerHTML = h; out.scrollTop = 0;
    };
    body.querySelector('#resetBtn').onclick = () => { api.drafts[l.id] = null; render(body, l, api); };
  }
  return { render, run, DEFAULTS, modeOf };
})();
