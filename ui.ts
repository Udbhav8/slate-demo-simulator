export function renderUi(deriveUrl: string): string {
  const safeDeriveUrl = deriveUrl || "#";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Slate Ops Simulator — Vivian · Live ATS · Zoom Phone</title>
<style>
  :root {
    --bg: #0b0e14; --panel: #131823; --panel2: #192131; --border: #263148;
    --text: #e6ecf5; --muted: #8b9bb4; --accent: #3b82f6; --green: #22c55e;
    --amber: #f59e0b; --red: #ef4444; --purple: #a855f7;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif; background: var(--bg); color: var(--text); }
  header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 24px; border-bottom: 1px solid var(--border); background: var(--panel);
    position: sticky; top: 0; z-index: 10;
  }
  .brand { display: flex; align-items: center; gap: 12px; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--green); box-shadow: 0 0 10px var(--green); }
  h1 { font-size: 16px; margin: 0; font-weight: 600; }
  .sub { font-size: 12px; color: var(--muted); }
  .actions { display: flex; gap: 10px; align-items: center; }
  .btn {
    border: 1px solid var(--border); background: var(--panel2); color: var(--text);
    padding: 7px 13px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer;
    text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn:hover { border-color: var(--accent); }
  .btn.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn.green { background: #15803d; border-color: #16a34a; color: #fff; }
  .btn.amber { background: #92400e; border-color: #d97706; color: #fff; }
  .btn.purple { background: #6b21a8; border-color: #9333ea; color: #fff; }
  .btn.sm { padding: 4px 9px; font-size: 12px; }
  .tabs {
    display: flex; gap: 6px; padding: 12px 24px 0; border-bottom: 1px solid var(--border); background: var(--panel);
  }
  .tab {
    padding: 10px 18px; border: 1px solid transparent; border-bottom: none;
    border-radius: 10px 10px 0 0; cursor: pointer; font-size: 13px; font-weight: 600;
    color: var(--muted); background: transparent;
  }
  .tab.active { color: var(--text); background: var(--bg); border-color: var(--border); }
  .badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 11px; font-weight: 600; }
  .b-open { background: rgba(34,197,94,0.16); color: #4ade80; }
  .b-filled { background: rgba(239,68,68,0.16); color: #f87171; }
  .b-ai { background: rgba(168,85,247,0.2); color: #d8b4fe; }
  .b-human { background: rgba(245,158,11,0.2); color: #fcd34d; }
  .b-nurse { background: rgba(59,130,246,0.2); color: #93c5fd; }
  main { padding: 20px 24px; max-width: 1360px; margin: 0 auto; }
  .view { display: none; }
  .view.active { display: block; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-bottom: 20px; }
  .card {
    background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 16px;
    display: flex; flex-direction: column; gap: 10px;
  }
  .card h3 { margin: 0; font-size: 14px; }
  .card p { margin: 0; font-size: 12.5px; color: var(--muted); line-height: 1.45; }
  table { width: 100%; border-collapse: collapse; background: var(--panel); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; font-size: 13px; }
  th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); }
  th { background: var(--panel2); color: var(--muted); font-size: 11.5px; text-transform: uppercase; letter-spacing: .04em; }
  input, select, textarea {
    background: var(--bg); color: var(--text); border: 1px solid var(--border);
    border-radius: 8px; padding: 8px 10px; font-size: 13px; font-family: inherit;
  }
  .zoom-layout { display: grid; grid-template-columns: 300px 1fr; gap: 16px; height: calc(100vh - 200px); min-height: 500px; }
  .thread-list { background: var(--panel); border: 1px solid var(--border); border-radius: 12px; overflow-y: auto; }
  .thread-item { padding: 12px 14px; border-bottom: 1px solid var(--border); cursor: pointer; }
  .thread-item:hover, .thread-item.active { background: var(--panel2); }
  .chat-box { background: var(--panel); border: 1px solid var(--border); border-radius: 12px; display: flex; flex-direction: column; overflow: hidden; }
  .chat-header { padding: 12px 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; }
  .chat-msgs { flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
  .bubble { max-width: 78%; padding: 10px 13px; border-radius: 12px; font-size: 13px; line-height: 1.45; }
  .bubble.inbound { align-self: flex-start; background: #1e293b; border: 1px solid #334155; }
  .bubble.outbound_agent { align-self: flex-end; background: #2e1065; border: 1px solid #7e22ce; }
  .bubble.outbound_human { align-self: flex-end; background: #451a03; border: 1px solid #d97706; }
  .bubble-meta { font-size: 11px; color: var(--muted); margin-bottom: 4px; display: flex; justify-content: space-between; gap: 12px; }
  .composer { padding: 12px 16px; border-top: 1px solid var(--border); background: var(--panel2); display: flex; flex-direction: column; gap: 8px; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { font-size: 11.5px; padding: 4px 9px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--muted); cursor: pointer; }
  .chip:hover { color: var(--text); border-color: var(--accent); }
  .log-box { background: var(--panel); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
  .log-row { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--border); font-size: 12.5px; font-family: ui-monospace, SFMono-Regular, monospace; }
  .toast { position: fixed; bottom: 20px; right: 20px; background: #1e293b; border: 1px solid var(--accent); padding: 10px 16px; border-radius: 10px; font-size: 13px; display: none; z-index: 99; }
</style>
</head>
<body>
<header>
  <div class="brand">
    <div class="dot"></div>
    <div>
      <h1>Slate Healthcare — External World Simulator</h1>
      <div class="sub">Vivian Webhooks · Live ATS (MCP) · Zoom Phone SMS Mirror · GPT-6.1-Terra Gateway</div>
    </div>
  </div>
  <div class="actions">
    <a class="btn primary" href="${safeDeriveUrl}" target="_blank" rel="noreferrer">Open Derive v2 ↗</a>
    <button class="btn" onclick="resetDemo()">Reset Demo Data</button>
  </div>
</header>

<div class="tabs">
  <button class="tab active" data-tab="vivian" onclick="switchTab('vivian')">1. Vivian Lead Firehose</button>
  <button class="tab" data-tab="ats" onclick="switchTab('ats')">2. Live ATS Jobs &amp; Submissions <span id="ats-count" class="badge b-open"></span></button>
  <button class="tab" data-tab="zoom" onclick="switchTab('zoom')">3. Zoom Phone SMS (Two-Way + Takeover) <span id="zoom-count" class="badge b-nurse"></span></button>
</div>

<main>
  <!-- TAB 1: VIVIAN -->
  <section id="view-vivian" class="view active">
    <div class="grid">
      <div class="card">
        <h3>1. New ICU Nurse Applies</h3>
        <p><strong>Sarah Chen, RN</strong> (+15125550191) applies for St. David's ICU in Austin ($2,780/wk). Upserts into Derive at <strong>$0 LLM cost</strong>, assigns Pod A, triggers GPT-6.1-Terra enrichment.</p>
        <button class="btn primary" onclick="fireScenario('sarah_first')">Send Vivian Lead →</button>
      </div>
      <div class="card">
        <h3>2. Same Nurse Applies to 2nd Job</h3>
        <p><strong>Sarah Chen, RN</strong> applies to Baylor CVICU in Dallas ($2,850/wk) 2 mins later. Proves <strong>single nurse row merge</strong> — zero duplicate, sticky owner kept.</p>
        <button class="btn purple" onclick="fireScenario('sarah_second')">Send 2nd Application →</button>
      </div>
      <div class="card">
        <h3>3. Replay Duplicate Webhook</h3>
        <p>Resends Sarah's 1st webhook with the <strong>same Idempotency-Key</strong>. Proves Derive deduplicates cleanly with zero double texts.</p>
        <button class="btn amber" onclick="fireScenario('sarah_duplicate')">Replay Duplicate →</button>
      </div>
      <div class="card">
        <h3>4. Morning Rush (5 Leads Across Pods)</h3>
        <p>Drops 5 nurses (ER, L&amp;D, Telemetry, OR, Med-Surg) across Pods A/B/C so Marcus's &amp; Amit's dashboards update live.</p>
        <button class="btn green" onclick="fireScenario('morning_rush')">Fire 5 Leads →</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px;">
      <h3>Custom Vivian Lead</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        <input id="c-name" placeholder="Nurse Name" value="Jordan Taylor, RN" />
        <input id="c-phone" placeholder="Phone (+1...)" value="+14155550199" />
        <select id="c-spec"><option>ICU</option><option>ER</option><option>Med-Surg</option><option>Telemetry</option><option>L&amp;D</option><option>OR</option><option>NICU</option></select>
        <input id="c-loc" placeholder="Preferred Location" value="Austin, TX" />
        <select id="c-pod"><option>Pod A</option><option>Pod B</option><option>Pod C</option></select>
        <button class="btn primary" onclick="fireCustomLead()">Send Custom Lead</button>
      </div>
    </div>

    <div class="log-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong>Live Webhook Delivery Log → Derive v2</strong>
        <span class="sub">Auto-refreshes every 2s</span>
      </div>
      <div id="webhook-logs"><div class="sub">No webhooks sent yet — click any button above.</div></div>
    </div>
  </section>

  <!-- TAB 2: LIVE ATS -->
  <section id="view-ats" class="view">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:12px;flex-wrap:wrap;">
      <div>
        <strong style="font-size:15px;">Slate Live ATS Job Orders</strong>
        <div class="sub">Queried live by Derive agents over MCP (<code>ats.search_jobs</code> / <code>ats.get_job</code>). Toggle Open/Filled or edit pay — agents see changes immediately.</div>
      </div>
      <input id="ats-filter" placeholder="Filter specialty, city, hospital..." oninput="renderAts()" style="width:260px;" />
    </div>
    <table>
      <thead>
        <tr>
          <th>Job ID</th><th>Specialty &amp; Hospital</th><th>Shift</th><th>Weekly Gross</th><th>Bill Rate</th><th>Start</th><th>Status</th><th>Action</th>
        </tr>
      </thead>
      <tbody id="ats-tbody"></tbody>
    </table>

    <h3 style="margin:22px 0 10px;font-size:14px;">Live ATS Candidate Submissions (<code>ats.submit_candidate</code>)</h3>
    <div id="subs-box" class="log-box"><div class="sub">No agent submissions yet.</div></div>
  </section>

  <!-- TAB 3: ZOOM PHONE SMS -->
  <section id="view-zoom" class="view">
    <div class="zoom-layout">
      <div class="thread-list" id="thread-list"></div>
      <div class="chat-box">
        <div class="chat-header">
          <div>
            <strong id="chat-title">Select a nurse thread</strong>
            <div class="sub" id="chat-sub">Official Zoom Phone SMS payloads (<code>phone.sms_received</code> / <code>phone.sms_sent</code>)</div>
          </div>
          <span class="badge b-nurse">Slate Zoom # +15125550100</span>
        </div>
        <div class="chat-msgs" id="chat-msgs"></div>
        <div class="composer">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:12px;">Send as:</strong>
            <label style="font-size:12.5px;cursor:pointer;"><input type="radio" name="senderMode" value="nurse" checked /> <span class="badge b-nurse">Nurse (Inbound SMS → AI Agent)</span></label>
            <label style="font-size:12.5px;cursor:pointer;"><input type="radio" name="senderMode" value="human" /> <span class="badge b-human">Recruiter in Zoom (Human Takeover → Auto-Pause AI)</span></label>
          </div>
          <div class="chips">
            <span class="chip" onclick="useChip('nurse', 'Hey! Looking for day-shift ICU in Austin around $2,700+/wk starting Jan. Active TX compact license & CCRN.')">Nurse: Ask Austin ICU Day</span>
            <span class="chip" onclick="useChip('nurse', 'Awesome! Can you submit me to St. David\\'s Medical Center in Austin?')">Nurse: Request Submission</span>
            <span class="chip" onclick="useChip('human', 'Hey Sarah, Marcus here (Pod A Lead) jumping in directly from Zoom! Free for a 5-min call at 3pm?')">Recruiter: Zoom Takeover</span>
            <span class="chip" onclick="useChip('nurse', 'Sure thing Marcus, 3pm works great!')">Nurse: Reply After Takeover</span>
          </div>
          <div style="display:flex;gap:8px;">
            <input id="sms-input" style="flex:1;" placeholder="Type an SMS message..." onkeydown="if(event.key==='Enter')sendZoomSms()" />
            <button class="btn primary" onclick="sendZoomSms()">Send SMS</button>
          </div>
        </div>
      </div>
    </div>
  </section>
</main>

<div id="toast" class="toast"></div>

<script>
let state = { jobs: [], submissions: [], threads: [], webhookLogs: [] };
let activePhone = null;

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(window._t);
  window._t = setTimeout(() => el.style.display = 'none', 3200);
}

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
}

async function fetchState() {
  try {
    const res = await fetch('/api/state');
    state = await res.json();
    if (!activePhone && state.threads.length > 0) activePhone = state.threads[0].phone;
    renderAll();
  } catch (e) { console.error(e); }
}

function renderAll() {
  const openCount = state.jobs.filter(j => j.status === 'open').length;
  document.getElementById('ats-count').textContent = openCount + ' open';
  document.getElementById('zoom-count').textContent = state.threads.length + ' threads';
  renderLogs();
  renderAts();
  renderZoom();
}

function renderLogs() {
  const box = document.getElementById('webhook-logs');
  if (!state.webhookLogs.length) {
    box.innerHTML = '<div class="sub">No webhooks sent yet — click any scenario button above.</div>';
    return;
  }
  box.innerHTML = state.webhookLogs.slice(0, 20).map(l => {
    const ok = l.status >= 200 && l.status < 300;
    const badge = l.duplicate
      ? '<span class="badge b-human">DUPLICATE IGNORED</span>'
      : ok ? '<span class="badge b-open">HTTP ' + l.status + '</span>' : '<span class="badge b-filled">HTTP ' + l.status + '</span>';
    return '<div class="log-row"><div><strong>[' + l.source.toUpperCase() + ']</strong> ' + esc(l.summary) + ' <span class="sub">(' + esc(l.idempotency_key) + ')</span></div><div>' + badge + ' <span class="sub">' + (l.event_id || l.error || '') + ' · ' + l.latency_ms + 'ms</span></div></div>';
  }).join('');
}

function renderAts() {
  const q = (document.getElementById('ats-filter')?.value || '').toLowerCase();
  const rows = state.jobs.filter(j => !q || (j.job_id + ' ' + j.specialty + ' ' + j.hospital + ' ' + j.city + ' ' + j.state).toLowerCase().includes(q));
  document.getElementById('ats-tbody').innerHTML = rows.map(j => \`
    <tr>
      <td><code>\${esc(j.job_id)}</code></td>
      <td><strong>\${esc(j.specialty)}</strong> · \${esc(j.hospital)}<div class="sub">\${esc(j.city)}, \${esc(j.state)} · \${esc(j.certifications)}</div></td>
      <td>\${esc(j.shift)}</td>
      <td><input type="number" value="\${j.weekly_gross}" style="width:92px;padding:4px 6px;" onchange="updateJob('\${j.job_id}', { weekly_gross: Number(this.value) })" /></td>
      <td>$\${j.bill_rate}/hr</td>
      <td>\${esc(j.start_date)}</td>
      <td><span class="badge \${j.status === 'open' ? 'b-open' : 'b-filled'}">\${j.status.toUpperCase()} (\${j.open_slots})</span></td>
      <td><button class="btn sm" onclick="toggleJob('\${j.job_id}', '\${j.status}')">\${j.status === 'open' ? 'Mark Filled' : 'Reopen'}</button></td>
    </tr>
  \`).join('');

  const sbox = document.getElementById('subs-box');
  if (!state.submissions.length) {
    sbox.innerHTML = '<div class="sub">No agent submissions yet. Approve an <code>ats.submit_candidate</code> action in Derive to see it appear here.</div>';
  } else {
    sbox.innerHTML = state.submissions.map(s =>
      '<div class="log-row"><div><strong>' + esc(s.nurse_name) + '</strong> → <code>' + esc(s.job_id) + '</code> (' + esc(s.hospital) + ')<div class="sub">' + esc(s.notes) + '</div></div><div><span class="badge b-open">SUBMITTED</span></div></div>'
    ).join('');
  }
}

function renderZoom() {
  const list = document.getElementById('thread-list');
  list.innerHTML = state.threads.map(t => {
    const last = t.messages[t.messages.length - 1];
    const hasHuman = t.messages.some(m => m.direction === 'outbound_human');
    return \`<div class="thread-item \${t.phone === activePhone ? 'active' : ''}" onclick="selectThread('\${t.phone}')">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>\${esc(t.nurse_name)}</strong>
        \${hasHuman ? '<span class="badge b-human">Human Takeover</span>' : '<span class="badge b-ai">' + esc(t.pod) + '</span>'}
      </div>
      <div class="sub">\${esc(t.phone)} · \${esc(t.specialty)}</div>
      <div class="sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:4px;">\${last ? esc(last.message) : 'No messages yet'}</div>
    </div>\`;
  }).join('');

  const active = state.threads.find(t => t.phone === activePhone);
  if (!active) return;
  document.getElementById('chat-title').textContent = active.nurse_name + ' (' + active.phone + ')';
  const msgs = document.getElementById('chat-msgs');
  msgs.innerHTML = active.messages.map(m => \`
    <div class="bubble \${m.direction}">
      <div class="bubble-meta">
        <span>\${esc(m.sender_label)} · <code>\${m.zoom_event}</code></span>
        <span>\${new Date(m.date_time).toLocaleTimeString()}</span>
      </div>
      <div>\${esc(m.message)}</div>
    </div>
  \`).join('');
  msgs.scrollTop = msgs.scrollHeight;
}

function selectThread(phone) { activePhone = phone; renderZoom(); }
function useChip(mode, text) {
  document.querySelector('input[name="senderMode"][value="' + mode + '"]').checked = true;
  document.getElementById('sms-input').value = text;
}

async function fireScenario(scenario) {
  toast('Sending Vivian scenario: ' + scenario + '...');
  const res = await fetch('/api/vivian/scenario', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ scenario })
  });
  const data = await res.json();
  if (data.phone) activePhone = data.phone;
  toast(data.summary || 'Webhook delivered!');
  fetchState();
}

async function fireCustomLead() {
  const payload = {
    nurse_name: document.getElementById('c-name').value,
    phone: document.getElementById('c-phone').value,
    specialty: document.getElementById('c-spec').value,
    preferred_location: document.getElementById('c-loc').value,
    pod: document.getElementById('c-pod').value,
  };
  const res = await fetch('/api/vivian/custom', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (data.phone) activePhone = data.phone;
  toast(data.summary || 'Custom lead sent!');
  fetchState();
}

async function toggleJob(jobId, status) {
  const next = status === 'open' ? 'filled' : 'open';
  await updateJob(jobId, { status: next, open_slots: next === 'open' ? 2 : 0 });
}

async function updateJob(jobId, patch) {
  await fetch('/api/ats/jobs/' + encodeURIComponent(jobId), {
    method: 'PATCH', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch)
  });
  toast('Updated ' + jobId + ' live in ATS');
  fetchState();
}

async function sendZoomSms() {
  const input = document.getElementById('sms-input');
  const message = input.value.trim();
  if (!message || !activePhone) return;
  const mode = document.querySelector('input[name="senderMode"]:checked').value;
  input.value = '';
  const res = await fetch('/api/zoom/send', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: activePhone, mode, message })
  });
  const data = await res.json();
  toast(mode === 'human' ? 'Sent from Zoom as Recruiter → Derive AI paused!' : 'Nurse SMS sent → mirrored to Derive!');
  fetchState();
}

async function resetDemo() {
  await fetch('/api/reset', { method: 'POST' });
  toast('Simulator state reset');
  fetchState();
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

fetchState();
setInterval(fetchState, 2000);
</script>
</body>
</html>`;
}
