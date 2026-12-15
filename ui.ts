/*
 * The browser script below is written without backticks, template
 * placeholders or backslashes, so this outer template literal passes it
 * through to the page byte for byte.
 */
export function renderUi(deriveUrl: string): string {
  const safeDeriveUrl = (deriveUrl || "#").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const deriveClass = deriveUrl ? "btn primary" : "btn primary is-unset";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Slate Healthcare · Ops Simulator</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
  :root {
    --bg: #f5f6f8; --surface: #ffffff; --surface-2: #f9fafb; --surface-3: #f2f4f7;
    --border: #e4e7ec; --border-strong: #d0d5dd;
    --text: #101828; --text-2: #344054; --muted: #667085; --faint: #98a2b3;
    --ink: #0f172a;
    --teal: #0d9488; --teal-ink: #0f766e; --teal-bg: #f0fdfa; --teal-border: #99f6e4;
    --zoom: #0b5cff; --zoom-ink: #0040c1; --zoom-bg: #eef4ff; --zoom-border: #c7d7fe;
    --amber: #dc6803; --amber-ink: #b54708; --amber-bg: #fffaeb; --amber-border: #fedf89;
    --green: #079455; --green-ink: #067647; --green-bg: #ecfdf3; --green-border: #abefc6;
    --red: #d92d20; --red-ink: #b42318; --red-bg: #fef3f2; --red-border: #fecdca;
    --violet-ink: #5925dc; --violet-bg: #f4f3ff; --violet-border: #d9d6fe;
    --indigo-ink: #3538cd; --indigo-bg: #eef4ff;
    --shadow-xs: 0 1px 2px rgba(16, 24, 40, 0.05);
    --shadow-sm: 0 1px 3px rgba(16, 24, 40, 0.08), 0 1px 2px rgba(16, 24, 40, 0.04);
    --shadow-md: 0 6px 16px -4px rgba(16, 24, 40, 0.10), 0 2px 6px -2px rgba(16, 24, 40, 0.05);
    --radius: 12px; --radius-sm: 8px;
    --sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    --mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    font-family: var(--sans); font-size: 14px; line-height: 1.45; color: var(--text);
    background: var(--bg); -webkit-font-smoothing: antialiased; font-feature-settings: "cv11", "ss01";
  }
  button, input, select, textarea { font: inherit; color: inherit; }
  button { cursor: pointer; }
  a { color: inherit; }
  code, .mono { font-family: var(--mono); font-size: 0.86em; letter-spacing: -0.01em; }
  .muted { color: var(--muted); }
  .hidden { display: none !important; }

  /* Top bar */
  .topbar {
    position: sticky; top: 0; z-index: 30; background: rgba(255, 255, 255, 0.92);
    backdrop-filter: saturate(180%) blur(10px); border-bottom: 1px solid var(--border);
  }
  .topbar-row {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    max-width: 1440px; margin: 0 auto; padding: 12px 28px;
  }
  .brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .logo {
    width: 34px; height: 34px; border-radius: 9px; background: var(--ink); color: #fff;
    display: grid; place-items: center; font-weight: 700; font-size: 15px; letter-spacing: -0.02em; flex: none;
  }
  .brand-title { font-weight: 650; font-size: 15px; letter-spacing: -0.015em; white-space: nowrap; }
  .brand-title .sep { color: var(--faint); font-weight: 400; margin: 0 4px; }
  .brand-sub { font-size: 12px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .top-actions { display: flex; align-items: center; gap: 8px; flex: none; }
  .conn {
    display: inline-flex; align-items: center; gap: 7px; padding: 5px 10px; border-radius: 999px;
    border: 1px solid var(--border); background: var(--surface-2); font-size: 12px; font-weight: 500; color: var(--text-2);
  }
  .conn-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--faint); position: relative; }
  .conn.live .conn-dot { background: var(--green); }
  .conn.live .conn-dot::after {
    content: ""; position: absolute; inset: -3px; border-radius: 50%; border: 2px solid var(--green);
    opacity: 0; animation: ping 2s ease-out infinite;
  }
  .conn.down { border-color: var(--red-border); background: var(--red-bg); color: var(--red-ink); }
  .conn.down .conn-dot { background: var(--red); }
  .conn-time { color: var(--faint); font-size: 11px; }
  @keyframes ping { 0% { transform: scale(0.6); opacity: 0.7; } 100% { transform: scale(1.6); opacity: 0; } }

  /* Buttons */
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 13px;
    border-radius: var(--radius-sm); border: 1px solid var(--border-strong); background: var(--surface);
    color: var(--text-2); font-size: 13px; font-weight: 550; text-decoration: none; white-space: nowrap;
    box-shadow: var(--shadow-xs); transition: background 0.12s, border-color 0.12s, color 0.12s, box-shadow 0.12s;
  }
  .btn:hover { background: var(--surface-2); color: var(--text); }
  .btn:focus-visible, .seg button:focus-visible, .chip:focus-visible, .thread:focus-visible, .beat-btn:focus-visible {
    outline: 2px solid var(--zoom); outline-offset: 2px;
  }
  .btn.primary { background: var(--ink); border-color: var(--ink); color: #fff; }
  .btn.primary:hover { background: #1e293b; }
  .btn.primary.is-unset { opacity: 0.55; }
  .btn.teal { background: var(--teal-ink); border-color: var(--teal-ink); color: #fff; }
  .btn.teal:hover { background: #115e59; }
  .btn.zoom { background: var(--zoom); border-color: var(--zoom); color: #fff; }
  .btn.zoom:hover { background: var(--zoom-ink); }
  .btn.amber { background: var(--amber); border-color: var(--amber); color: #fff; }
  .btn.amber:hover { background: var(--amber-ink); }
  .btn.ghost { box-shadow: none; background: transparent; border-color: transparent; }
  .btn.ghost:hover { background: var(--surface-3); }
  .btn.ghost.on { background: var(--surface-3); color: var(--text); }
  .btn.danger-armed { background: var(--red-bg); border-color: var(--red-border); color: var(--red-ink); }
  .btn.full { width: 100%; }
  .btn[disabled] { opacity: 0.6; cursor: progress; }
  .btn .spin {
    width: 12px; height: 12px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .kbd-count {
    display: inline-grid; place-items: center; min-width: 20px; height: 18px; padding: 0 6px; border-radius: 999px;
    background: var(--surface-3); color: var(--text-2); font-size: 11px; font-weight: 600;
  }

  /* Demo script strip */
  .script { border-top: 1px solid var(--border); background: linear-gradient(180deg, #fbfcfd, #f7f8fa); }
  .script-row { max-width: 1440px; margin: 0 auto; padding: 10px 28px; display: flex; align-items: center; gap: 14px; }
  .script-label {
    font-size: 11px; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted);
    white-space: nowrap; display: flex; flex-direction: column; gap: 2px;
  }
  .script-label .mono { font-size: 11px; letter-spacing: 0; text-transform: none; color: var(--faint); font-weight: 400; }
  .beats { display: flex; align-items: stretch; gap: 6px; list-style: none; margin: 0; padding: 0; flex: 1; min-width: 0; overflow-x: auto; }
  .beats li { display: flex; align-items: center; gap: 6px; flex: 1; min-width: 190px; }
  .beats li .arrow { color: var(--faint); font-size: 13px; flex: none; }
  .beat-btn {
    flex: 1; display: flex; align-items: center; gap: 10px; padding: 7px 10px; border-radius: 10px; text-align: left;
    border: 1px solid var(--border); background: var(--surface); box-shadow: var(--shadow-xs); min-width: 0;
    transition: border-color 0.12s, box-shadow 0.12s;
  }
  .beat-btn:hover { border-color: var(--border-strong); box-shadow: var(--shadow-sm); }
  .beat-n {
    width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; flex: none;
    font-size: 11.5px; font-weight: 650; background: var(--surface-3); color: var(--text-2);
  }
  .beat-copy { display: flex; flex-direction: column; min-width: 0; }
  .beat-copy b { font-size: 12.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .beat-copy small { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .beat.next .beat-btn { border-color: var(--ink); box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.07); }
  .beat.next .beat-n { background: var(--ink); color: #fff; }
  .beat.done .beat-n { background: var(--green-bg); color: var(--green-ink); }
  .beat.done .beat-copy b { color: var(--text-2); }

  /* Tabs */
  .tabs-wrap { background: var(--surface); border-bottom: 1px solid var(--border); }
  .tabs { max-width: 1440px; margin: 0 auto; padding: 0 28px; display: flex; gap: 4px; overflow-x: auto; }
  .tab {
    display: inline-flex; align-items: center; gap: 8px; padding: 12px 12px 11px; border: 0; background: none;
    border-bottom: 2px solid transparent; color: var(--muted); font-size: 13.5px; font-weight: 550; white-space: nowrap;
  }
  .tab:hover { color: var(--text); }
  .tab .tab-n { font-family: var(--mono); font-size: 11px; color: var(--faint); }
  .tab.active { color: var(--text); border-bottom-color: var(--ink); }
  .tab[data-tab="vivian"].active { border-bottom-color: var(--teal); }
  .tab[data-tab="zoom"].active { border-bottom-color: var(--zoom); }

  main { max-width: 1440px; margin: 0 auto; padding: 24px 28px 64px; }
  .view { display: none; }
  .view.active { display: block; animation: fade 0.18s ease-out; }
  @keyframes fade { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }

  .page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
  .eyebrow { font-size: 11.5px; font-weight: 650; letter-spacing: 0.06em; text-transform: uppercase; display: flex; align-items: center; gap: 6px; }
  .eyebrow.teal { color: var(--teal-ink); }
  .eyebrow.slate { color: var(--text-2); }
  .eyebrow.zoom { color: var(--zoom); }
  .page-title { font-size: 22px; font-weight: 650; letter-spacing: -0.025em; margin: 4px 0 4px; }
  .page-desc { color: var(--muted); font-size: 13.5px; max-width: 760px; margin: 0; }

  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-xs); }
  .panel-head {
    display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 18px;
    border-bottom: 1px solid var(--border); flex-wrap: wrap;
  }
  .panel-title { font-size: 14px; font-weight: 620; letter-spacing: -0.01em; margin: 0; }
  .panel-sub { font-size: 12.5px; color: var(--muted); margin: 2px 0 0; }
  .panel-body { padding: 16px 18px; }

  /* Pills */
  .pill {
    display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border-radius: 999px;
    font-size: 11.5px; font-weight: 550; border: 1px solid var(--border); background: var(--surface-2); color: var(--text-2);
    white-space: nowrap;
  }
  .pill.mono { font-family: var(--mono); font-size: 11px; font-weight: 500; }
  .pill.teal { background: var(--teal-bg); border-color: var(--teal-border); color: var(--teal-ink); }
  .pill.green { background: var(--green-bg); border-color: var(--green-border); color: var(--green-ink); }
  .pill.red { background: var(--red-bg); border-color: var(--red-border); color: var(--red-ink); }
  .pill.amber { background: var(--amber-bg); border-color: var(--amber-border); color: var(--amber-ink); }
  .pill.violet { background: var(--violet-bg); border-color: var(--violet-border); color: var(--violet-ink); }
  .pill.zoom { background: var(--zoom-bg); border-color: var(--zoom-border); color: var(--zoom-ink); }
  .pill.gray { background: var(--surface-3); border-color: var(--border); color: var(--muted); }
  .pill .d { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
  .pod-a { background: var(--teal-bg); border-color: var(--teal-border); color: var(--teal-ink); }
  .pod-b { background: var(--indigo-bg); border-color: var(--zoom-border); color: var(--indigo-ink); }
  .pod-c { background: var(--violet-bg); border-color: var(--violet-border); color: var(--violet-ink); }

  /* Vivian */
  .scenario-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
  .scenario {
    position: relative; display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: var(--radius);
    background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-xs);
    transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  }
  .scenario:hover { border-color: var(--teal-border); box-shadow: var(--shadow-md); transform: translateY(-1px); }
  .scenario::before {
    content: ""; position: absolute; left: 16px; right: 16px; top: 0; height: 2px; border-radius: 0 0 2px 2px;
    background: var(--teal); opacity: 0; transition: opacity 0.15s;
  }
  .scenario:hover::before { opacity: 1; }
  .scenario-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .step {
    font-family: var(--mono); font-size: 11px; color: var(--teal-ink); background: var(--teal-bg);
    border: 1px solid var(--teal-border); border-radius: 6px; padding: 1px 7px;
  }
  .scenario h3 { margin: 0; font-size: 14.5px; font-weight: 620; letter-spacing: -0.01em; }
  .scenario p { margin: 0; font-size: 12.75px; color: var(--muted); line-height: 1.5; flex: 1; }
  .scenario p b { color: var(--text-2); font-weight: 600; }
  .pills { display: flex; flex-wrap: wrap; gap: 5px; }
  .vivian-lower { display: grid; grid-template-columns: minmax(300px, 380px) minmax(0, 1fr); gap: 16px; align-items: start; }
  .form { display: grid; gap: 12px; }
  .field { display: grid; gap: 5px; }
  .field label { font-size: 12px; font-weight: 550; color: var(--text-2); }
  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .input, .select {
    height: 36px; width: 100%; padding: 0 11px; border-radius: var(--radius-sm); border: 1px solid var(--border-strong);
    background: var(--surface); font-size: 13.5px; box-shadow: var(--shadow-xs); transition: border-color 0.12s, box-shadow 0.12s;
  }
  .input:focus, .select:focus { outline: none; border-color: var(--zoom); box-shadow: 0 0 0 3px rgba(11, 92, 255, 0.14); }
  .input.mono { font-family: var(--mono); font-size: 12.5px; }
  .vivian-lower .input:focus, .vivian-lower .select:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15); }

  .log-stats { display: flex; gap: 6px; flex-wrap: wrap; }
  .log-table { width: 100%; }
  .log-head, .log-row {
    display: grid; grid-template-columns: 82px 70px minmax(0, 1fr) 150px 170px 70px; gap: 12px; align-items: center; padding: 10px 18px;
  }
  .log-head {
    font-size: 11px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted);
    background: var(--surface-2); border-bottom: 1px solid var(--border);
  }
  .log-row { border-bottom: 1px solid var(--border); font-size: 13px; }
  .log-row:last-child { border-bottom: 0; }
  .log-row.fresh { animation: fresh 1.6s ease-out; }
  @keyframes fresh { from { background: #f0fdfa; } to { background: transparent; } }
  .log-time { font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
  .log-main { display: flex; flex-direction: column; min-width: 0; }
  .log-sum { font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .log-key { font-family: var(--mono); font-size: 11px; color: var(--faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .log-status { display: flex; flex-wrap: wrap; gap: 4px; }
  .log-evt { font-family: var(--mono); font-size: 11.5px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .log-evt.err { color: var(--red-ink); }
  .log-lat { font-family: var(--mono); font-size: 11.5px; color: var(--muted); text-align: right; }
  .empty { padding: 36px 18px; text-align: center; color: var(--muted); font-size: 13px; }
  .empty b { display: block; color: var(--text-2); font-weight: 600; margin-bottom: 4px; font-size: 13.5px; }

  /* ATS */
  .kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 18px; }
  .kpi { padding: 16px 18px; }
  .kpi-label { font-size: 12.5px; color: var(--muted); font-weight: 550; display: flex; align-items: center; justify-content: space-between; }
  .kpi-value { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; margin: 6px 0 2px; font-variant-numeric: tabular-nums; }
  .kpi-value.mono { font-family: var(--mono); font-size: 25px; letter-spacing: -0.04em; }
  .kpi-foot { font-size: 12px; color: var(--muted); }
  .kpi-live { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--green-ink); font-weight: 600; }
  .kpi-live .d { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }
  .toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip {
    display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border-radius: 999px;
    border: 1px solid var(--border-strong); background: var(--surface); font-size: 12.5px; font-weight: 550; color: var(--text-2);
    transition: background 0.12s, border-color 0.12s;
  }
  .chip:hover { background: var(--surface-2); }
  .chip .c { font-family: var(--mono); font-size: 10.5px; color: var(--faint); }
  .chip.active { background: var(--ink); border-color: var(--ink); color: #fff; }
  .chip.active .c { color: #cbd5e1; }
  .search { position: relative; width: 280px; max-width: 100%; }
  .search .input { padding-left: 32px; }
  .search svg { position: absolute; left: 10px; top: 50%; transform: translateY(-50%); color: var(--faint); }
  .table-scroll { overflow-x: auto; }
  table.ats { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 980px; }
  table.ats th {
    text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted);
    background: var(--surface-2); padding: 10px 14px; border-bottom: 1px solid var(--border); white-space: nowrap;
  }
  table.ats td { padding: 12px 14px; border-bottom: 1px solid var(--border); vertical-align: middle; }
  table.ats tr:last-child td { border-bottom: 0; }
  table.ats tbody tr { transition: background 0.12s; }
  table.ats tbody tr:hover { background: #fcfcfd; }
  table.ats tr.is-filled td { background: #fcfcfd; }
  table.ats tr.is-filled .job-title, table.ats tr.is-filled .fac { color: var(--muted); }
  table.ats tr.flash td { animation: rowflash 1.6s ease-out; }
  @keyframes rowflash { from { background: var(--green-bg); } to { background: transparent; } }
  .job-title { font-weight: 600; letter-spacing: -0.005em; }
  .job-meta { display: flex; align-items: center; gap: 6px; margin-top: 3px; }
  .job-id { font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
  .fac { font-weight: 550; }
  .sub2 { font-size: 12px; color: var(--muted); }
  .sub2.mono { font-size: 11px; white-space: nowrap; }
  .num { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .pay-edit {
    display: inline-flex; align-items: center; height: 32px; border: 1px solid var(--border-strong); border-radius: var(--radius-sm);
    background: var(--surface); box-shadow: var(--shadow-xs); overflow: hidden; transition: border-color 0.12s, box-shadow 0.12s;
  }
  .pay-edit:focus-within { border-color: var(--zoom); box-shadow: 0 0 0 3px rgba(11, 92, 255, 0.14); }
  .pay-edit.dirty { border-color: var(--amber); background: var(--amber-bg); }
  .pay-edit span { padding: 0 2px 0 9px; color: var(--muted); font-family: var(--mono); font-size: 12.5px; }
  .pay-edit input {
    width: 76px; border: 0; outline: 0; background: transparent; height: 100%; padding: 0 8px 0 2px;
    font-family: var(--mono); font-size: 13px; font-weight: 500;
  }
  .pay-edit input::-webkit-outer-spin-button, .pay-edit input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .pay-edit input[type=number] { -moz-appearance: textfield; }
  .switch { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }
  .switch input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .track {
    width: 34px; height: 20px; border-radius: 999px; background: var(--border-strong); position: relative; transition: background 0.15s; flex: none;
  }
  .thumb {
    position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #fff;
    box-shadow: 0 1px 3px rgba(16, 24, 40, 0.2); transition: transform 0.15s;
  }
  .switch input:checked + .track { background: var(--green); }
  .switch input:checked + .track .thumb { transform: translateX(14px); }
  .switch input:focus-visible + .track { outline: 2px solid var(--zoom); outline-offset: 2px; }
  .switch-label { font-size: 12.5px; font-weight: 600; min-width: 42px; }
  .switch-label.open { color: var(--green-ink); }
  .switch-label.filled { color: var(--muted); }
  .slots { display: inline-grid; place-items: center; min-width: 26px; height: 22px; padding: 0 7px; border-radius: 6px; font-family: var(--mono); font-size: 12px; font-weight: 600; background: var(--surface-3); color: var(--text-2); }
  .slots.has { background: var(--green-bg); color: var(--green-ink); }
  .subs-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; padding: 16px 18px; }
  .sub-card { display: flex; gap: 12px; padding: 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); }
  .sub-card.fresh { animation: fresh 1.6s ease-out; }
  .sub-main { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 4px; }
  .sub-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .sub-name { font-weight: 600; }
  .sub-job { font-size: 12.5px; color: var(--text-2); }
  .sub-notes { font-size: 12.5px; color: var(--muted); line-height: 1.45; }

  /* Avatars */
  .avatar {
    width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; flex: none;
    font-size: 12.5px; font-weight: 650; letter-spacing: 0.01em; border: 1px solid transparent;
  }
  .avatar.sm { width: 26px; height: 26px; font-size: 10.5px; }
  .avatar.lg { width: 40px; height: 40px; font-size: 13.5px; }

  /* Zoom Phone */
  .zoom-shell {
    display: grid; grid-template-columns: 320px minmax(0, 1fr); height: calc(100vh - 250px); min-height: 600px;
    background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-sm); overflow: hidden;
  }
  .zoom-rail { display: flex; flex-direction: column; border-right: 1px solid var(--border); background: #fbfcfe; min-height: 0; }
  .rail-head { padding: 14px 16px 12px; border-bottom: 1px solid var(--border); }
  .rail-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .zoom-mark { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 14px; letter-spacing: -0.01em; }
  .zoom-mark .zm { width: 24px; height: 24px; border-radius: 7px; background: var(--zoom); display: grid; place-items: center; }
  .rail-tabs { display: flex; gap: 16px; margin-top: 12px; font-size: 12.5px; font-weight: 550; color: var(--muted); }
  .rail-tabs span { padding-bottom: 6px; }
  .rail-tabs span.on { color: var(--zoom); border-bottom: 2px solid var(--zoom); }
  .thread-list { flex: 1; overflow-y: auto; min-height: 0; padding: 6px; }
  .thread {
    width: 100%; display: flex; gap: 10px; padding: 10px; border-radius: 10px; border: 1px solid transparent;
    background: none; text-align: left; transition: background 0.12s;
  }
  .thread:hover { background: var(--surface-3); }
  .thread.active { background: var(--zoom-bg); border-color: var(--zoom-border); }
  .thread-body { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
  .thread-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
  .thread-name { font-weight: 600; font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .thread-time { font-family: var(--mono); font-size: 10.5px; color: var(--faint); flex: none; }
  .thread-badges { display: flex; gap: 4px; flex-wrap: wrap; }
  .thread-badges .pill { height: 19px; font-size: 10.5px; padding: 0 6px; }
  .thread-preview { font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .thread-preview b { font-weight: 550; color: var(--text-2); }
  .rail-foot { padding: 10px 16px; border-top: 1px solid var(--border); font-size: 11.5px; color: var(--muted); display: flex; justify-content: space-between; gap: 8px; }

  .chat { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: var(--surface); }
  .chat-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-bottom: 1px solid var(--border); }
  .chat-who { display: flex; align-items: center; gap: 11px; min-width: 0; }
  .chat-name { font-weight: 650; font-size: 15px; letter-spacing: -0.01em; }
  .chat-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 2px; }
  .chat-meta .mono { color: var(--muted); font-size: 11.5px; }
  .takeover-banner {
    display: flex; align-items: center; gap: 10px; padding: 9px 18px; background: var(--amber-bg);
    border-bottom: 1px solid var(--amber-border); color: var(--amber-ink); font-size: 12.75px;
  }
  .takeover-banner b { font-weight: 650; }
  .takeover-banner .ic { width: 22px; height: 22px; border-radius: 50%; background: #fef0c7; display: grid; place-items: center; flex: none; }
  .ai-banner {
    display: flex; align-items: center; gap: 10px; padding: 8px 18px; background: var(--violet-bg);
    border-bottom: 1px solid var(--violet-border); color: var(--violet-ink); font-size: 12.5px;
  }
  .chat-msgs { flex: 1; min-height: 240px; overflow-y: auto; padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; background: linear-gradient(180deg, #fbfcfe 0%, #ffffff 120px); }
  .msg { display: flex; flex-direction: column; gap: 4px; max-width: 72%; cursor: pointer; }
  .msg.in { align-self: flex-start; }
  .msg.out { align-self: flex-end; align-items: flex-end; }
  .msg-who { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--muted); }
  .msg-who b { color: var(--text-2); font-weight: 600; }
  .bubble { padding: 10px 13px; border-radius: 14px; font-size: 13.5px; line-height: 1.5; white-space: pre-wrap; word-wrap: break-word; border: 1px solid transparent; }
  .msg.in .bubble { background: var(--surface-3); border-color: var(--border); border-top-left-radius: 4px; color: var(--text); }
  .msg.agent .bubble { background: var(--zoom); color: #fff; border-top-right-radius: 4px; }
  .msg.human .bubble { background: var(--amber-bg); border-color: var(--amber-border); color: #4e1d09; border-top-right-radius: 4px; }
  .msg.picked .bubble { box-shadow: 0 0 0 2px #fff, 0 0 0 4px var(--zoom-border); }
  .msg-meta { display: flex; align-items: center; gap: 6px; font-family: var(--mono); font-size: 10.5px; color: var(--faint); }
  .sync { display: inline-flex; align-items: center; gap: 4px; }
  .sync.ok { color: var(--green-ink); }
  .sync.dup { color: var(--amber-ink); }
  .sync.err { color: var(--red-ink); }

  .payload { border-top: 1px solid var(--border); background: var(--surface-2); }
  .payload summary {
    list-style: none; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 8px 18px; font-size: 12px; font-weight: 600; color: var(--text-2);
  }
  .payload summary::-webkit-details-marker { display: none; }
  .payload summary .chev { transition: transform 0.15s; color: var(--muted); }
  .payload[open] summary .chev { transform: rotate(90deg); }
  .payload summary .l { display: flex; align-items: center; gap: 8px; }
  .payload pre {
    margin: 0; max-height: 170px; overflow: auto; padding: 12px 18px 14px; font-family: var(--mono); font-size: 11.5px; line-height: 1.55;
    color: #1d2939; background: #f8fafc; border-top: 1px solid var(--border);
  }
  .composer { border-top: 1px solid var(--border); padding: 12px 18px 14px; display: grid; gap: 10px; background: var(--surface); }
  .composer-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .seg { display: inline-flex; padding: 3px; border-radius: 10px; background: var(--surface-3); border: 1px solid var(--border); }
  .seg button {
    display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 12px; border: 0; border-radius: 7px;
    background: transparent; font-size: 12.5px; font-weight: 600; color: var(--muted);
  }
  .seg button.on { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
  .seg button.on[data-mode="nurse"] { color: var(--zoom-ink); }
  .seg button.on[data-mode="human"] { color: var(--amber-ink); }
  .seg .d { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .mode-hint { font-size: 12px; color: var(--muted); }
  .quick { display: flex; gap: 6px; flex-wrap: wrap; }
  .quick .chip { height: 28px; font-size: 12px; }
  .quick .chip.nurse:hover { border-color: var(--zoom-border); background: var(--zoom-bg); color: var(--zoom-ink); }
  .quick .chip.human:hover { border-color: var(--amber-border); background: var(--amber-bg); color: var(--amber-ink); }
  .quick .chip .who { font-size: 10px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; }
  .quick .chip.nurse .who { color: var(--zoom); }
  .quick .chip.human .who { color: var(--amber); }
  .send-row { display: flex; gap: 8px; }
  .send-row .input { height: 40px; }
  .send-row .btn { height: 40px; padding: 0 16px; }
  .composer.human .send-row .input:focus { border-color: var(--amber); box-shadow: 0 0 0 3px rgba(220, 104, 3, 0.15); }

  /* Toasts */
  .toasts { position: fixed; left: 20px; bottom: 20px; display: flex; flex-direction: column; gap: 8px; z-index: 99; }
  .toast {
    display: flex; align-items: flex-start; gap: 10px; min-width: 260px; max-width: 420px; padding: 11px 14px;
    background: var(--ink); color: #f8fafc; border-radius: 10px; box-shadow: var(--shadow-md); font-size: 13px;
    animation: toastin 0.2s ease-out;
  }
  .toast .d { width: 8px; height: 8px; border-radius: 50%; margin-top: 6px; flex: none; background: #94a3b8; }
  .toast.ok .d { background: #32d583; }
  .toast.warn .d { background: #fdb022; }
  .toast.err .d { background: #f97066; }
  .toast.out { opacity: 0; transform: translateY(6px); transition: opacity 0.2s, transform 0.2s; }
  @keyframes toastin { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

  @media (max-width: 1180px) {
    .scenario-grid, .kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .vivian-lower { grid-template-columns: 1fr; }
    .brand-sub { display: none; }
  }
  @media (max-width: 860px) {
    .topbar-row, .script-row, .tabs, main { padding-left: 16px; padding-right: 16px; }
    .conn-time, .script-label { display: none; }
    .zoom-shell { grid-template-columns: minmax(0, 1fr); height: auto; }
    .zoom-rail { border-right: 0; border-bottom: 1px solid var(--border); max-height: 260px; }
    .chat-msgs { min-height: 360px; }
    .msg { max-width: 88%; }
    .log-head { display: none; }
    .log-row { grid-template-columns: 1fr auto; }
    .log-time, .log-evt { display: none; }
  }
  @media (max-width: 620px) {
    .scenario-grid, .kpis { grid-template-columns: 1fr; }
    .top-actions .btn.ghost, .brand-title { display: none; }
    .topbar-row { gap: 8px; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-row">
    <div class="brand">
      <div class="logo">S</div>
      <div style="min-width:0">
        <div class="brand-title">Slate Healthcare<span class="sep">/</span><span class="sim">Ops Simulator</span></div>
        <div class="brand-sub">Vivian webhooks · Live ATS over MCP · Zoom Phone SMS mirror · Derive v2</div>
      </div>
    </div>
    <div class="top-actions">
      <div class="conn" id="conn" title="Polling /api/state every 2s">
        <span class="conn-dot"></span><span id="conn-label">Connecting</span><span class="conn-time" id="conn-time"></span>
      </div>
      <button class="btn ghost" id="script-toggle" type="button" onclick="toggleScript()">
        Demo script <span class="kbd-count" id="script-progress">0/4</span>
      </button>
      <button class="btn" id="reset-btn" type="button" onclick="resetDemo(this)">Reset demo</button>
      <a class="${deriveClass}" href="${safeDeriveUrl}" target="_blank" rel="noreferrer">Open Derive v2 ↗</a>
    </div>
  </div>
  <div class="script" id="script">
    <div class="script-row">
      <div class="script-label">Friday demo script<span class="mono">click a beat to run it</span></div>
      <ol class="beats">
        <li class="beat" id="beat-1"><button class="beat-btn" type="button" onclick="runBeat(1, this)"><span class="beat-n">1</span><span class="beat-copy"><b>Fire Sarah Chen</b><small>Vivian lead → Derive upsert</small></span></button><span class="arrow">→</span></li>
        <li class="beat" id="beat-2"><button class="beat-btn" type="button" onclick="runBeat(2, this)"><span class="beat-n">2</span><span class="beat-copy"><b>Merge 2nd job</b><small>Same nurse, one row, no dupes</small></span></button><span class="arrow">→</span></li>
        <li class="beat" id="beat-3"><button class="beat-btn" type="button" onclick="runBeat(3, this)"><span class="beat-n">3</span><span class="beat-copy"><b>Nurse SMS + live ATS lookup</b><small>Agent queries ats.search_jobs</small></span></button><span class="arrow">→</span></li>
        <li class="beat" id="beat-4"><button class="beat-btn" type="button" onclick="runBeat(4, this)"><span class="beat-n">4</span><span class="beat-copy"><b>Marcus Zoom takeover</b><small>Human in Zoom pauses the AI</small></span></button></li>
      </ol>
    </div>
  </div>
  <div class="tabs-wrap">
    <nav class="tabs" role="tablist">
      <button class="tab active" type="button" data-tab="vivian" onclick="switchTab('vivian')"><span class="tab-n">01</span>Vivian lead firehose <span class="kbd-count" id="count-logs">0</span></button>
      <button class="tab" type="button" data-tab="ats" onclick="switchTab('ats')"><span class="tab-n">02</span>Live ATS <span class="kbd-count" id="count-ats">0</span></button>
      <button class="tab" type="button" data-tab="zoom" onclick="switchTab('zoom')"><span class="tab-n">03</span>Zoom Phone SMS <span class="kbd-count" id="count-zoom">0</span></button>
    </nav>
  </div>
</header>

<main>
  <!-- TAB 1: VIVIAN -->
  <section id="view-vivian" class="view active">
    <div class="page-head">
      <div>
        <div class="eyebrow teal">Vivian Health · Inbound applications</div>
        <h1 class="page-title">Lead firehose</h1>
        <p class="page-desc">Each card posts a real Vivian application webhook to Derive v2 with an Idempotency-Key. Watch the delivery log below, then flip to Derive to see the nurse row, Pod assignment and enrichment.</p>
      </div>
    </div>

    <div class="scenario-grid">
      <article class="scenario">
        <div class="scenario-top"><span class="step">01</span><span class="pill teal"><span class="d"></span>New lead</span></div>
        <h3>Sarah Chen applies for ICU</h3>
        <p><b>Sarah Chen, RN</b> applies to St. David's ICU in Austin. Derive upserts her row at $0 LLM cost, assigns Pod A and starts enrichment.</p>
        <div class="pills"><span class="pill">TX Compact RN</span><span class="pill">CCRN</span><span class="pill mono">$2,780/wk</span><span class="pill pod-a">Pod A</span></div>
        <button class="btn teal full" type="button" onclick="fireScenario('sarah_first', this)">Send Vivian lead →</button>
      </article>
      <article class="scenario">
        <div class="scenario-top"><span class="step">02</span><span class="pill violet"><span class="d"></span>Merge</span></div>
        <h3>Same nurse, second job</h3>
        <p><b>Sarah</b> applies to Baylor CVICU in Dallas two minutes later. Derive merges onto her existing row and keeps the sticky owner.</p>
        <div class="pills"><span class="pill">CVICU · Dallas</span><span class="pill mono">$2,850/wk</span><span class="pill pod-a">Pod A</span></div>
        <button class="btn teal full" type="button" onclick="fireScenario('sarah_second', this)">Send 2nd application →</button>
      </article>
      <article class="scenario">
        <div class="scenario-top"><span class="step">03</span><span class="pill amber"><span class="d"></span>Idempotency</span></div>
        <h3>Replay duplicate webhook</h3>
        <p>Resends Sarah's first webhook with the <b>same Idempotency-Key</b>. Derive ignores it, so the nurse never gets a double text.</p>
        <div class="pills"><span class="pill mono">viv_sarah_icu_austin_001</span><span class="pill pod-a">Pod A</span></div>
        <button class="btn full" type="button" onclick="fireScenario('sarah_duplicate', this)">Replay duplicate →</button>
      </article>
      <article class="scenario">
        <div class="scenario-top"><span class="step">04</span><span class="pill green"><span class="d"></span>Volume</span></div>
        <h3>Morning rush · 5 leads</h3>
        <p>Five nurses across ER, L&amp;D, Telemetry, OR and Med-Surg land in Pods A, B and C so every recruiter's queue updates live.</p>
        <div class="pills"><span class="pill">FL · NY · GA · TN · IL</span><span class="pill mono">$2.5k–3.3k/wk</span><span class="pill pod-a">A</span><span class="pill pod-b">B</span><span class="pill pod-c">C</span></div>
        <button class="btn teal full" type="button" onclick="fireScenario('morning_rush', this)">Fire 5 leads →</button>
      </article>
    </div>

    <div class="vivian-lower">
      <div class="panel">
        <div class="panel-head">
          <div><h2 class="panel-title">Custom lead</h2><p class="panel-sub">Send any nurse through the same Vivian webhook.</p></div>
        </div>
        <form class="panel-body form" id="custom-form" onsubmit="fireCustomLead(event)" autocomplete="off">
          <div class="field"><label for="c-name">Nurse name</label><input class="input" id="c-name" value="Jordan Taylor, RN" /></div>
          <div class="field-row">
            <div class="field"><label for="c-phone">Mobile</label><input class="input mono" id="c-phone" value="+14155550199" /></div>
            <div class="field"><label for="c-spec">Specialty</label>
              <select class="select" id="c-spec"><option>ICU</option><option>ER</option><option>Med-Surg</option><option>Telemetry</option><option>L&amp;D</option><option>OR</option><option>NICU</option></select>
            </div>
          </div>
          <div class="field-row">
            <div class="field"><label for="c-loc">Preferred location</label><input class="input" id="c-loc" value="Austin, TX" /></div>
            <div class="field"><label for="c-pod">Pod</label>
              <select class="select" id="c-pod"><option>Pod A</option><option>Pod B</option><option>Pod C</option></select>
            </div>
          </div>
          <button class="btn teal full" type="submit" id="custom-btn">Send custom lead →</button>
        </form>
      </div>

      <div class="panel">
        <div class="panel-head">
          <div><h2 class="panel-title">Live webhook delivery log</h2><p class="panel-sub">Every POST to Derive v2 hooks, newest first.</p></div>
          <div class="log-stats" id="log-stats"></div>
        </div>
        <div class="log-table">
          <div class="log-head"><span>Time</span><span>Source</span><span>Event · Idempotency-Key</span><span>Result</span><span>Derive eventId</span><span style="text-align:right">Latency</span></div>
          <div id="webhook-logs"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- TAB 2: LIVE ATS -->
  <section id="view-ats" class="view">
    <div class="page-head">
      <div>
        <div class="eyebrow slate">Slate ATS · Read live over MCP</div>
        <h1 class="page-title">Job orders</h1>
        <p class="page-desc">Derive agents read this through <code>ats.search_jobs</code> and <code>ats.get_job</code>. Change pay or mark a job filled and the next agent reply reflects it.</p>
      </div>
    </div>

    <div class="kpis" id="kpis"></div>

    <div class="panel" style="margin-bottom:18px">
      <div class="toolbar">
        <div class="chips" id="spec-chips"></div>
        <label class="search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
          <input class="input" id="ats-search" type="search" placeholder="Search job, hospital, city, cert" oninput="renderAts()" />
        </label>
      </div>
      <div class="table-scroll">
        <table class="ats">
          <thead><tr><th>Job order</th><th>Facility</th><th>Shift · Start</th><th>Weekly gross</th><th>Bill rate</th><th>Slots</th><th>Status</th></tr></thead>
          <tbody id="ats-tbody"></tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <div><h2 class="panel-title">Candidate submissions</h2><p class="panel-sub">Written by Derive agents through <code>ats.submit_candidate</code> after approval.</p></div>
        <span class="pill mono" id="subs-count">0 submitted</span>
      </div>
      <div id="subs-box"></div>
    </div>
  </section>

  <!-- TAB 3: ZOOM PHONE SMS -->
  <section id="view-zoom" class="view">
    <div class="zoom-shell">
      <aside class="zoom-rail">
        <div class="rail-head">
          <div class="rail-title">
            <div class="zoom-mark"><span class="zm"><svg width="13" height="13" viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></span>Phone</div>
            <span class="pill mono">+1 (512) 555-0100</span>
          </div>
          <div class="rail-tabs"><span>Calls</span><span class="on">SMS</span><span>Voicemail</span><span>Lines</span></div>
        </div>
        <div class="thread-list" id="thread-list"></div>
        <div class="rail-foot"><span>Slate Recruiting · Zoom Phone</span><span id="rail-count"></span></div>
      </aside>

      <section class="chat">
        <div class="chat-head" id="chat-head"></div>
        <div id="chat-banner"></div>
        <div class="chat-msgs" id="chat-msgs"></div>
        <details class="payload" id="payload">
          <summary><span class="l"><svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 6l6 6-6 6"></path></svg>Official Zoom webhook payload <span class="pill mono zoom" id="payload-event">phone.sms_received</span></span><span class="muted" style="font-weight:500">Click any message to inspect it</span></summary>
          <pre id="payload-pre"></pre>
        </details>
        <div class="composer" id="composer">
          <div class="composer-top">
            <div class="seg" role="radiogroup" aria-label="Send as">
              <button type="button" data-mode="nurse" class="on" onclick="setMode('nurse')"><span class="d"></span>Nurse · inbound SMS</button>
              <button type="button" data-mode="human" onclick="setMode('human')"><span class="d"></span>Recruiter in Zoom</button>
            </div>
            <span class="mode-hint" id="mode-hint">Arrives as <code>phone.sms_received</code> and wakes the Derive agent.</span>
          </div>
          <div class="quick" id="quick"></div>
          <div class="send-row">
            <input class="input" id="sms-input" placeholder="Text Sarah as the nurse…" onkeydown="if (event.key === 'Enter') sendZoomSms()" autocomplete="off" />
            <button class="btn zoom" type="button" id="send-btn" onclick="sendZoomSms()">Send SMS</button>
          </div>
        </div>
      </section>
    </div>
  </section>
</main>

<div class="toasts" id="toasts"></div>

<script>
var SARAH_PHONE = '+15125550191';
var SLATE_ZOOM_NUMBER = '+15125550100';
var SPECIALTIES = ['All', 'ICU', 'ER', 'Med-Surg', 'Telemetry', 'L&D', 'OR', 'NICU'];
var QUICK_REPLIES = [
  { mode: 'nurse', label: 'Austin ICU days, $2,700+', text: 'Hey! Looking for day-shift ICU in Austin around $2,700+/wk starting Jan. Active TX compact license & CCRN.' },
  { mode: 'nurse', label: 'Submit me to St. David' + "'" + 's', text: 'Awesome! Can you submit me to St. David' + "'" + 's Medical Center in Austin?' },
  { mode: 'human', label: 'Marcus jumps in', text: 'Hey Sarah, Marcus here (Pod A Lead) jumping in directly from Zoom! Free for a 5-min call at 3pm?' },
  { mode: 'nurse', label: 'Reply to Marcus', text: 'Sure thing Marcus, 3pm works great!' }
];

var state = { jobs: [], submissions: [], threads: [], webhookLogs: [] };
var activePhone = null;
var pickedMsgId = null;
var specFilter = 'All';
var sendMode = 'nurse';
var payDrafts = {};
var flashed = {};
var seenLogIds = null;
var seenSubIds = null;
var lastSyncAt = 0;
var polling = false;
var connected = null;
var lastChat = { phone: null, count: 0 };

function byId(id) { return document.getElementById(id); }

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function money(n) { return '$' + Math.round(Number(n) || 0).toLocaleString('en-US'); }

function clock(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function shortTime(iso) {
  var d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  var mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return mins + 'm';
  if (mins < 1440) return Math.round(mins / 60) + 'h';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function prettyPhone(p) {
  var digits = String(p || '').replace(/[^0-9]/g, '');
  if (digits.length === 11 && digits.charAt(0) === '1') {
    return '+1 (' + digits.slice(1, 4) + ') ' + digits.slice(4, 7) + '-' + digits.slice(7);
  }
  return p || '';
}

function displayName(name) { return String(name || '').replace(/, *RN$/i, ''); }

function initials(name) {
  var clean = displayName(name).trim();
  if (!clean || clean.charAt(0) === '+') return '#';
  var parts = clean.split(/ +/).filter(Boolean);
  var a = parts[0] ? parts[0].charAt(0) : '';
  var b = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return (a + b).toUpperCase();
}

var AVATAR_TONES = [
  ['#e0f2fe', '#075985'], ['#f0fdfa', '#0f766e'], ['#f4f3ff', '#5925dc'], ['#fff1f3', '#c01048'],
  ['#ecfdf3', '#067647'], ['#fffaeb', '#b54708'], ['#eef4ff', '#3538cd'], ['#fdf2fa', '#c11574']
];
function avatar(name, size) {
  var key = String(name || '');
  var h = 0;
  for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 997;
  var tone = AVATAR_TONES[h % AVATAR_TONES.length];
  return '<span class="avatar ' + (size || '') + '" style="background:' + tone[0] + ';color:' + tone[1] + '">' + esc(initials(name)) + '</span>';
}

function podClass(pod) {
  var p = String(pod || '').slice(-1).toLowerCase();
  return p === 'b' ? 'pod-b' : p === 'c' ? 'pod-c' : 'pod-a';
}

/* Write HTML only when it changed, and never while the user is typing inside. */
function setHtml(el, html) {
  if (!el || el._html === html) return false;
  var a = document.activeElement;
  if (a && a !== document.body && el.contains(a)) {
    var typing = a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' ||
      (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'radio');
    if (typing) return false;
  }
  el._html = html;
  el.innerHTML = html;
  return true;
}

function toast(message, tone) {
  var box = byId('toasts');
  var el = document.createElement('div');
  el.className = 'toast ' + (tone || 'info');
  el.innerHTML = '<span class="d"></span><span>' + esc(message) + '</span>';
  box.appendChild(el);
  while (box.children.length > 3) box.removeChild(box.firstChild);
  setTimeout(function () { el.classList.add('out'); }, 3000);
  setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3300);
}

function setBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) {
    btn._label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin"></span>' + esc(label || 'Sending');
  } else {
    btn.disabled = false;
    if (btn._label != null) btn.innerHTML = btn._label;
  }
}

async function api(method, url, body) {
  var opts = { method: method, headers: {} };
  if (body !== undefined) {
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  var res = await fetch(url, opts);
  var data = await res.json().catch(function () { return {}; });
  if (!res.ok) throw new Error(data.error || data.message || ('HTTP ' + res.status));
  return data;
}

/* ---------- Polling ---------- */

async function fetchState() {
  if (polling) return;
  polling = true;
  try {
    var res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    state = await res.json();
    lastSyncAt = Date.now();
    setConnection(true);
    if (!activePhone || !state.threads.some(function (t) { return t.phone === activePhone; })) {
      activePhone = state.threads.length ? state.threads[0].phone : null;
    }
    renderAll();
  } catch (e) {
    setConnection(false);
  } finally {
    polling = false;
  }
}

function setConnection(ok) {
  if (connected === ok) return;
  connected = ok;
  var el = byId('conn');
  el.classList.toggle('live', ok);
  el.classList.toggle('down', !ok);
  byId('conn-label').textContent = ok ? 'Live' : 'Offline · retrying';
}

function tickClock() {
  if (!lastSyncAt) return;
  var s = Math.max(0, Math.round((Date.now() - lastSyncAt) / 1000));
  byId('conn-time').textContent = 'synced ' + s + 's ago';
}

function renderAll() {
  byId('count-logs').textContent = state.webhookLogs.length;
  byId('count-ats').textContent = state.jobs.filter(function (j) { return j.status === 'open'; }).length + ' open';
  byId('count-zoom').textContent = state.threads.length;
  renderBeats();
  renderLogs();
  renderKpis();
  renderChips();
  renderAts();
  renderSubs();
  renderThreads();
  renderChat();
}

/* ---------- Demo script ---------- */

function sarahThread() {
  return state.threads.find(function (t) { return t.phone === SARAH_PHONE; });
}

function beatStatus() {
  var keys = state.webhookLogs.map(function (l) { return l.idempotency_key; });
  var sarah = sarahThread();
  var msgs = sarah ? sarah.messages : [];
  return [
    keys.indexOf('viv_sarah_icu_austin_001') !== -1,
    keys.indexOf('viv_sarah_icu_dallas_002') !== -1,
    msgs.some(function (m) { return m.direction === 'inbound'; }),
    msgs.some(function (m) { return m.direction === 'outbound_human'; })
  ];
}

function renderBeats() {
  var done = beatStatus();
  var next = done.indexOf(false);
  var count = done.filter(Boolean).length;
  for (var i = 0; i < 4; i++) {
    var li = byId('beat-' + (i + 1));
    li.classList.toggle('done', done[i]);
    li.classList.toggle('next', i === next);
    li.querySelector('.beat-n').textContent = done[i] ? '✓' : String(i + 1);
  }
  byId('script-progress').textContent = count + '/4';
}

async function runBeat(n, btn) {
  if (n === 1) return fireScenario('sarah_first', btn);
  if (n === 2) return fireScenario('sarah_second', btn);
  switchTab('zoom');
  var sarah = sarahThread();
  if (!sarah) {
    toast('Run beat 1 first: Sarah' + "'" + 's Zoom thread opens when her Vivian lead lands.', 'warn');
    return;
  }
  selectThread(SARAH_PHONE);
  var reply = n === 3 ? QUICK_REPLIES[0] : QUICK_REPLIES[2];
  useQuick(reply);
}

function applyScriptCollapsed(collapsed) {
  byId('script').classList.toggle('hidden', collapsed);
  byId('script-toggle').classList.toggle('on', !collapsed);
}

function toggleScript() {
  var collapsed = !byId('script').classList.contains('hidden');
  applyScriptCollapsed(collapsed);
  try { localStorage.setItem('slate.script.collapsed', collapsed ? '1' : '0'); } catch (e) {}
}

/* ---------- Tabs ---------- */

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
  document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + name); });
  try { localStorage.setItem('slate.tab', name); } catch (e) {}
  if (name === 'zoom') {
    var msgs = byId('chat-msgs');
    msgs.scrollTop = msgs.scrollHeight;
  }
}

/* ---------- Vivian ---------- */

async function fireScenario(scenario, btn) {
  setBusy(btn, true, scenario === 'morning_rush' ? 'Firing 5 leads' : 'Sending');
  try {
    var data = await api('POST', '/api/vivian/scenario', { scenario: scenario });
    if (data.phone) activePhone = data.phone;
    var tone = data.res && data.res.duplicate ? 'warn' : (data.res && data.res.status === 0 ? 'warn' : 'ok');
    toast(data.summary || 'Webhook delivered', tone);
  } catch (e) {
    toast('Scenario failed: ' + e.message, 'err');
  } finally {
    setBusy(btn, false);
    fetchState();
  }
}

async function fireCustomLead(event) {
  if (event) event.preventDefault();
  var btn = byId('custom-btn');
  var payload = {
    nurse_name: byId('c-name').value.trim(),
    phone: byId('c-phone').value.trim(),
    specialty: byId('c-spec').value,
    preferred_location: byId('c-loc').value.trim(),
    pod: byId('c-pod').value
  };
  setBusy(btn, true, 'Sending');
  try {
    var data = await api('POST', '/api/vivian/custom', payload);
    if (data.phone) activePhone = data.phone;
    toast(data.summary || 'Custom lead sent', data.res && data.res.status === 0 ? 'warn' : 'ok');
  } catch (e) {
    toast('Custom lead failed: ' + e.message, 'err');
  } finally {
    setBusy(btn, false);
    fetchState();
  }
}

function statusPills(l) {
  var ok = l.status >= 200 && l.status < 300;
  var out = '';
  if (l.status === 0) out += '<span class="pill gray">Not sent</span>';
  else out += '<span class="pill mono ' + (ok ? 'green' : 'red') + '">HTTP ' + esc(l.status) + '</span>';
  if (l.duplicate) out += '<span class="pill amber">Duplicate ignored</span>';
  return out;
}

function renderLogs() {
  var logs = state.webhookLogs || [];
  var delivered = logs.filter(function (l) { return l.status >= 200 && l.status < 300 && !l.duplicate; }).length;
  var dupes = logs.filter(function (l) { return l.duplicate; }).length;
  var failed = logs.filter(function (l) { return !(l.status >= 200 && l.status < 300); }).length;
  var timed = logs.filter(function (l) { return l.status > 0; });
  var avg = timed.length ? Math.round(timed.reduce(function (s, l) { return s + (l.latency_ms || 0); }, 0) / timed.length) : 0;
  setHtml(byId('log-stats'),
    '<span class="pill green">' + delivered + ' delivered</span>' +
    '<span class="pill amber">' + dupes + ' deduped</span>' +
    (failed ? '<span class="pill red">' + failed + ' failed</span>' : '') +
    '<span class="pill mono">avg ' + avg + ' ms</span>');

  if (!logs.length) {
    setHtml(byId('webhook-logs'), '<div class="empty"><b>No deliveries yet</b>Fire a scenario above and the Derive response lands here.</div>');
    seenLogIds = {};
    return;
  }
  var firstPaint = seenLogIds === null;
  var seen = seenLogIds || {};
  var next = {};
  var html = logs.slice(0, 40).map(function (l) {
    next[l.id] = true;
    var fresh = !firstPaint && !seen[l.id];
    var evt = l.event_id
      ? '<span class="log-evt" title="' + esc(l.event_id) + '">' + esc(l.event_id) + '</span>'
      : (l.error ? '<span class="log-evt err" title="' + esc(l.error) + '">' + esc(l.error) + '</span>' : '<span class="log-evt">—</span>');
    return '<div class="log-row' + (fresh ? ' fresh' : '') + '">' +
      '<span class="log-time">' + esc(clock(l.at)) + '</span>' +
      '<span><span class="pill ' + (l.source === 'zoom' ? 'zoom' : 'teal') + '">' + (l.source === 'zoom' ? 'Zoom' : 'Vivian') + '</span></span>' +
      '<span class="log-main"><span class="log-sum" title="' + esc(l.summary) + '">' + esc(l.summary) + '</span><span class="log-key">' + esc(l.idempotency_key) + '</span></span>' +
      '<span class="log-status">' + statusPills(l) + '</span>' +
      evt +
      '<span class="log-lat">' + esc(l.latency_ms) + ' ms</span>' +
      '</div>';
  }).join('');
  /* Fresh-row highlight classes only on the first render that sees a row. */
  var plain = html.replace(/ fresh"/g, '"');
  var el = byId('webhook-logs');
  if (el._plain !== plain) {
    el._plain = plain;
    setHtml(el, html);
  }
  seenLogIds = next;
}

/* ---------- ATS ---------- */

function renderKpis() {
  var jobs = state.jobs || [];
  var open = jobs.filter(function (j) { return j.status === 'open'; });
  var slots = open.reduce(function (s, j) { return s + (Number(j.open_slots) || 0); }, 0);
  var pays = open.map(function (j) { return Number(j.weekly_gross) || 0; });
  var avg = pays.length ? pays.reduce(function (a, b) { return a + b; }, 0) / pays.length : 0;
  var lo = pays.length ? Math.min.apply(null, pays) : 0;
  var hi = pays.length ? Math.max.apply(null, pays) : 0;
  var subs = state.submissions || [];
  var live = '<span class="kpi-live"><span class="d"></span>Live</span>';
  setHtml(byId('kpis'),
    '<div class="panel kpi"><div class="kpi-label">Open orders' + live + '</div><div class="kpi-value">' + open.length + '</div><div class="kpi-foot">of ' + jobs.length + ' total · ' + (jobs.length - open.length) + ' filled</div></div>' +
    '<div class="panel kpi"><div class="kpi-label">Total open slots</div><div class="kpi-value">' + slots + '</div><div class="kpi-foot">across ' + open.length + ' open orders</div></div>' +
    '<div class="panel kpi"><div class="kpi-label">Avg weekly gross</div><div class="kpi-value mono">' + money(avg) + '</div><div class="kpi-foot mono">' + money(lo) + ' – ' + money(hi) + ' range</div></div>' +
    '<div class="panel kpi"><div class="kpi-label">Live submissions' + live + '</div><div class="kpi-value">' + subs.length + '</div><div class="kpi-foot">' + (subs.length ? 'latest ' + esc(clock(subs[0].created_at)) : 'via ats.submit_candidate') + '</div></div>');
}

function renderChips() {
  var jobs = state.jobs || [];
  var html = SPECIALTIES.map(function (s) {
    var n = s === 'All' ? jobs.length : jobs.filter(function (j) { return j.specialty === s; }).length;
    return '<button type="button" class="chip' + (s === specFilter ? ' active' : '') + '" data-spec="' + esc(s) + '" onclick="setSpec(this.dataset.spec)">' + esc(s) + ' <span class="c">' + n + '</span></button>';
  }).join('');
  setHtml(byId('spec-chips'), html);
}

function setSpec(s) {
  specFilter = s;
  renderChips();
  renderAts();
}

function renderAts() {
  var q = (byId('ats-search').value || '').trim().toLowerCase();
  var now = Date.now();
  var rows = (state.jobs || []).filter(function (j) {
    if (specFilter !== 'All' && j.specialty !== specFilter) return false;
    if (!q) return true;
    var hay = [j.job_id, j.title, j.specialty, j.hospital, j.city, j.state, j.shift, j.certifications].join(' ').toLowerCase();
    return q.split(/ +/).every(function (t) { return hay.indexOf(t) !== -1; });
  });
  var html;
  if (!rows.length) {
    html = '<tr><td colspan="7"><div class="empty"><b>No job orders match</b>Try another specialty or clear the search.</div></td></tr>';
  } else {
    html = rows.map(function (j) {
      var open = j.status === 'open';
      var draft = Object.prototype.hasOwnProperty.call(payDrafts, j.job_id);
      var val = draft ? payDrafts[j.job_id] : j.weekly_gross;
      var flash = flashed[j.job_id] && now - flashed[j.job_id] < 1600;
      return '<tr class="' + (open ? '' : 'is-filled') + (flash ? ' flash' : '') + '">' +
        '<td><div class="job-title">' + esc(j.title) + '</div><div class="job-meta"><span class="job-id">' + esc(j.job_id) + '</span><span class="pill">' + esc(j.specialty) + '</span></div></td>' +
        '<td><div class="fac">' + esc(j.hospital) + '</div><div class="sub2">' + esc(j.city) + ', ' + esc(j.state) + ' · ' + esc(j.certifications) + '</div></td>' +
        '<td><div>' + esc(j.shift) + '</div><div class="sub2 mono">Starts ' + esc(j.start_date) + ' · ' + esc(j.duration_weeks) + ' wks</div></td>' +
        '<td><label class="pay-edit' + (draft ? ' dirty' : '') + '" title="Edit and press Enter to push to the ATS"><span>$</span>' +
          '<input type="number" min="0" step="10" inputmode="numeric" data-job="' + esc(j.job_id) + '" value="' + esc(val) + '" oninput="draftPay(this)" onchange="commitPay(this)" onkeydown="payKey(event, this)" /></label>' +
          '<div class="sub2 mono" style="margin-top:4px">$' + esc(j.hourly_taxable) + '/hr + ' + money(j.weekly_stipend) + ' stipend</div></td>' +
        '<td><div class="num">$' + esc(j.bill_rate) + '/hr</div><div class="sub2">bill rate</div></td>' +
        '<td><span class="slots' + (open && j.open_slots > 0 ? ' has' : '') + '">' + esc(j.open_slots) + '</span></td>' +
        '<td><label class="switch"><input type="checkbox" ' + (open ? 'checked' : '') + ' data-job="' + esc(j.job_id) + '" data-status="' + esc(j.status) + '" onchange="toggleJob(this)" />' +
          '<span class="track"><span class="thumb"></span></span><span class="switch-label ' + (open ? 'open' : 'filled') + '">' + (open ? 'Open' : 'Filled') + '</span></label></td>' +
        '</tr>';
    }).join('');
  }
  setHtml(byId('ats-tbody'), html);
}

function draftPay(input) {
  payDrafts[input.dataset.job] = input.value;
  input.parentNode.classList.add('dirty');
}

function payKey(event, input) {
  if (event.key === 'Enter') { event.preventDefault(); input.blur(); }
  if (event.key === 'Escape') {
    var job = state.jobs.find(function (j) { return j.job_id === input.dataset.job; });
    delete payDrafts[input.dataset.job];
    if (job) input.value = job.weekly_gross;
    input.parentNode.classList.remove('dirty');
    input.blur();
  }
}

async function commitPay(input) {
  var jobId = input.dataset.job;
  var job = state.jobs.find(function (j) { return j.job_id === jobId; });
  var value = Math.round(Number(input.value));
  if (input.value === '' || !isFinite(value) || value < 0 || (job && job.weekly_gross === value)) {
    delete payDrafts[jobId];
    if (job) input.value = job.weekly_gross;
    input.parentNode.classList.remove('dirty');
    return;
  }
  try {
    await api('PATCH', '/api/ats/jobs/' + encodeURIComponent(jobId), { weekly_gross: value });
    flashed[jobId] = Date.now();
    toast(jobId + ' now pays ' + money(value) + '/wk. Agents see it on their next lookup.', 'ok');
  } catch (e) {
    toast('Pay update failed: ' + e.message, 'err');
  } finally {
    delete payDrafts[jobId];
    await fetchState();
  }
}

async function toggleJob(input) {
  var jobId = input.dataset.job;
  var next = input.dataset.status === 'open' ? 'filled' : 'open';
  try {
    await api('PATCH', '/api/ats/jobs/' + encodeURIComponent(jobId), { status: next, open_slots: next === 'open' ? 2 : 0 });
    flashed[jobId] = Date.now();
    toast(next === 'open' ? jobId + ' reopened with 2 slots' : jobId + ' marked filled. Agents stop pitching it.', next === 'open' ? 'ok' : 'warn');
  } catch (e) {
    input.checked = !input.checked;
    toast('Status update failed: ' + e.message, 'err');
  } finally {
    input.blur();
    fetchState();
  }
}

function renderSubs() {
  var subs = state.submissions || [];
  byId('subs-count').textContent = subs.length + ' submitted';
  if (!subs.length) {
    setHtml(byId('subs-box'), '<div class="empty"><b>No submissions yet</b>Approve an <code>ats.submit_candidate</code> action in Derive and it appears here instantly.</div>');
    seenSubIds = {};
    return;
  }
  var firstPaint = seenSubIds === null;
  var seen = seenSubIds || {};
  var next = {};
  var html = '<div class="subs-list">' + subs.map(function (s) {
    next[s.submission_id] = true;
    var fresh = !firstPaint && !seen[s.submission_id];
    return '<div class="sub-card' + (fresh ? ' fresh' : '') + '">' + avatar(s.nurse_name) +
      '<div class="sub-main"><div class="sub-top"><span class="sub-name">' + esc(s.nurse_name) + '</span><span class="pill green"><span class="d"></span>Submitted</span></div>' +
      '<div class="sub-job"><span class="job-id">' + esc(s.job_id) + '</span> · ' + esc(s.hospital) + '</div>' +
      (s.notes ? '<div class="sub-notes">' + esc(s.notes) + '</div>' : '') +
      '<div class="sub2 mono">' + esc(clock(s.created_at)) + ' · ' + esc(s.submission_id) + ' · ' + esc(prettyPhone(s.nurse_phone)) + '</div></div></div>';
  }).join('') + '</div>';
  var plain = html.replace(/ fresh"/g, '"');
  var el = byId('subs-box');
  if (el._plain !== plain) {
    el._plain = plain;
    setHtml(el, html);
  }
  seenSubIds = next;
}

/* ---------- Zoom Phone ---------- */

function hasTakeover(t) { return t.messages.some(function (m) { return m.direction === 'outbound_human'; }); }

function renderThreads() {
  var threads = state.threads || [];
  byId('rail-count').textContent = threads.length + ' conversations';
  if (!threads.length) {
    setHtml(byId('thread-list'), '<div class="empty"><b>No conversations</b>Fire a Vivian lead to open a thread.</div>');
    return;
  }
  var html = threads.map(function (t) {
    var last = t.messages[t.messages.length - 1];
    var prefix = '';
    if (last && last.direction === 'outbound_agent') prefix = '<b>AI:</b> ';
    if (last && last.direction === 'outbound_human') prefix = '<b>Marcus:</b> ';
    return '<button type="button" class="thread' + (t.phone === activePhone ? ' active' : '') + '" data-phone="' + esc(t.phone) + '" onclick="selectThread(this.dataset.phone)">' +
      avatar(t.nurse_name) +
      '<span class="thread-body">' +
        '<span class="thread-top"><span class="thread-name">' + esc(displayName(t.nurse_name)) + '</span><span class="thread-time">' + (last ? esc(shortTime(last.date_time)) : '') + '</span></span>' +
        '<span class="thread-badges"><span class="pill ' + podClass(t.pod) + '">' + esc(t.pod) + '</span><span class="pill">' + esc(t.specialty) + '</span>' +
          (hasTakeover(t) ? '<span class="pill amber">Human takeover</span>' : '') + '</span>' +
        '<span class="thread-preview">' + (last ? prefix + esc(last.message) : 'No messages yet') + '</span>' +
      '</span></button>';
  }).join('');
  setHtml(byId('thread-list'), html);
}

function selectThread(phone) {
  if (activePhone !== phone) pickedMsgId = null;
  activePhone = phone;
  renderThreads();
  renderChat();
  renderQuick();
}

function pickMsg(id) {
  pickedMsgId = id;
  renderChat();
  byId('payload').open = true;
}

function zoomPayload(m, t) {
  return {
    event: m.zoom_event,
    event_ts: Date.parse(m.date_time) || 0,
    payload: {
      account_id: 'slate_zoom_prod',
      object: {
        id: m.id,
        message: m.message,
        date_time: m.date_time,
        sender: { phone_number: m.sender_phone, display_name: m.sender_label },
        recipient: { phone_number: m.recipient_phone },
        attachments: []
      }
    },
    nurse_phone: t.phone,
    nurse_name: t.nurse_name,
    direction: m.direction,
    sender_label: m.sender_label,
    message: m.message,
    is_human_takeover: m.direction === 'outbound_human'
  };
}

function syncBadge(m) {
  var s = m.derive_sync;
  if (!s) return '';
  if (s.duplicate) return '<span class="sync dup">· Derive dedup</span>';
  if (s.status >= 200 && s.status < 300) return '<span class="sync ok">· Derive ✓ ' + esc(s.eventId || '') + '</span>';
  return '<span class="sync err">· Derive ' + esc(s.error || ('HTTP ' + s.status)) + '</span>';
}

function messageHtml(m, t) {
  var picked = m.id === pickedMsgId ? ' picked' : '';
  var who;
  var cls;
  if (m.direction === 'inbound') {
    cls = 'in';
    who = avatar(t.nurse_name, 'sm') + '<b>' + esc(displayName(m.sender_label)) + '</b><span class="pill zoom">Nurse · inbound</span>';
  } else if (m.direction === 'outbound_human') {
    cls = 'out human';
    who = '<span class="pill amber"><span class="d"></span>Recruiter in Zoom · Human takeover</span><b>' + esc(m.sender_label) + '</b>';
  } else {
    cls = 'out agent';
    who = '<span class="pill violet"><span class="d"></span>AI agent · via Derive MCP</span><b>' + esc(m.sender_label) + '</b>';
  }
  return '<div class="msg ' + cls + picked + '" data-id="' + esc(m.id) + '" onclick="pickMsg(this.dataset.id)">' +
    '<div class="msg-who">' + who + '</div>' +
    '<div class="bubble">' + esc(m.message) + '</div>' +
    '<div class="msg-meta">' + esc(clock(m.date_time)) + ' · ' + esc(m.zoom_event) + ' ' + syncBadge(m) + '</div>' +
    '</div>';
}

function renderChat() {
  var t = (state.threads || []).find(function (x) { return x.phone === activePhone; });
  var msgs = byId('chat-msgs');
  if (!t) {
    setHtml(byId('chat-head'), '<div class="chat-who"><div><div class="chat-name">No conversation selected</div><div class="chat-meta"><span class="mono">Slate Zoom ' + prettyPhone(SLATE_ZOOM_NUMBER) + '</span></div></div></div>');
    setHtml(byId('chat-banner'), '');
    setHtml(msgs, '<div class="empty"><b>Inbox is empty</b>Fire a Vivian lead to start a conversation.</div>');
    byId('payload-pre').textContent = '';
    lastChat = { phone: null, count: 0 };
    return;
  }
  var takeover = hasTakeover(t);
  setHtml(byId('chat-head'),
    '<div class="chat-who">' + avatar(t.nurse_name, 'lg') + '<div>' +
      '<div class="chat-name">' + esc(displayName(t.nurse_name)) + '</div>' +
      '<div class="chat-meta"><span class="mono">' + esc(prettyPhone(t.phone)) + '</span><span class="pill ' + podClass(t.pod) + '">' + esc(t.pod) + '</span><span class="pill">' + esc(t.specialty) + '</span>' +
      (takeover ? '<span class="pill amber"><span class="d"></span>Human takeover</span>' : '<span class="pill violet"><span class="d"></span>AI agent active</span>') + '</div>' +
    '</div></div>' +
    '<span class="pill mono zoom">to/from ' + esc(prettyPhone(SLATE_ZOOM_NUMBER)) + '</span>');

  setHtml(byId('chat-banner'), takeover
    ? '<div class="takeover-banner"><span class="ic">✋</span><span><b>Human takeover active.</b> Marcus replied from Zoom, so Derive paused the AI agent on this thread. New nurse texts route to him.</span></div>'
    : '<div class="ai-banner"><span>✦</span><span>The Derive AI agent answers this thread and checks live ATS openings over MCP before it replies.</span></div>');

  var nearBottom = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 90;
  var prevTop = msgs.scrollTop;
  var html = t.messages.length
    ? t.messages.map(function (m) { return messageHtml(m, t); }).join('')
    : '<div class="empty"><b>No messages yet</b>Send the first SMS below.</div>';
  var wrote = setHtml(msgs, html);
  var switched = lastChat.phone !== t.phone;
  var grew = t.messages.length > lastChat.count;
  if (switched || (grew && nearBottom)) msgs.scrollTop = msgs.scrollHeight;
  else if (wrote) msgs.scrollTop = prevTop;
  lastChat = { phone: t.phone, count: t.messages.length };

  var picked = t.messages.find(function (m) { return m.id === pickedMsgId; }) || t.messages[t.messages.length - 1];
  var pre = byId('payload-pre');
  var json = picked ? JSON.stringify(zoomPayload(picked, t), null, 2) : '// No messages on this thread yet';
  if (pre.textContent !== json) pre.textContent = json;
  var evt = byId('payload-event');
  var evtName = picked ? picked.zoom_event : 'phone.sms_received';
  if (evt.textContent !== evtName) evt.textContent = evtName;
}

function firstName() {
  var t = (state.threads || []).find(function (x) { return x.phone === activePhone; });
  var n = t ? displayName(t.nurse_name).split(/ +/)[0] : '';
  return n && n.charAt(0) !== '+' ? n : 'the nurse';
}

function setMode(mode) {
  sendMode = mode;
  document.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === mode); });
  var human = mode === 'human';
  byId('composer').classList.toggle('human', human);
  var btn = byId('send-btn');
  btn.className = 'btn ' + (human ? 'amber' : 'zoom');
  btn.textContent = human ? 'Send from Zoom' : 'Send SMS';
  byId('mode-hint').innerHTML = human
    ? 'Sent as Marcus via <code>phone.sms_sent</code>. Derive pauses the AI.'
    : 'Arrives as <code>phone.sms_received</code> and wakes the Derive agent.';
  byId('sms-input').placeholder = human ? 'Reply to ' + firstName() + ' as Marcus in Zoom…' : 'Text as ' + firstName() + '…';
}

function renderQuick() {
  var html = QUICK_REPLIES.map(function (q, i) {
    return '<button type="button" class="chip ' + q.mode + '" data-i="' + i + '" onclick="useQuick(QUICK_REPLIES[this.dataset.i])"><span class="who">' + (q.mode === 'human' ? 'Recruiter' : 'Nurse') + '</span>' + esc(q.label) + '</button>';
  }).join('');
  setHtml(byId('quick'), html);
  setMode(sendMode);
}

function useQuick(q) {
  setMode(q.mode);
  var input = byId('sms-input');
  input.value = q.text;
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
}

async function sendZoomSms() {
  var input = byId('sms-input');
  var message = input.value.trim();
  if (!message) { input.focus(); return; }
  if (!activePhone) { toast('Pick a conversation first.', 'warn'); return; }
  var btn = byId('send-btn');
  var mode = sendMode;
  setBusy(btn, true, 'Sending');
  try {
    await api('POST', '/api/zoom/send', { phone: activePhone, mode: mode, message: message });
    input.value = '';
    pickedMsgId = null;
    toast(mode === 'human' ? 'Sent from Zoom as Marcus. Derive paused the AI on this thread.' : 'Nurse SMS delivered and mirrored to Derive.', mode === 'human' ? 'warn' : 'ok');
  } catch (e) {
    toast('SMS failed: ' + e.message, 'err');
  } finally {
    setBusy(btn, false);
    await fetchState();
    var msgs = byId('chat-msgs');
    msgs.scrollTop = msgs.scrollHeight;
  }
}

/* ---------- Reset ---------- */

var resetTimer = null;
async function resetDemo(btn) {
  if (!btn.classList.contains('danger-armed')) {
    btn.classList.add('danger-armed');
    btn.textContent = 'Click to confirm';
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function () { btn.classList.remove('danger-armed'); btn.textContent = 'Reset demo'; }, 3000);
    return;
  }
  clearTimeout(resetTimer);
  btn.classList.remove('danger-armed');
  btn.textContent = 'Reset demo';
  try {
    await api('POST', '/api/reset');
    activePhone = null;
    pickedMsgId = null;
    payDrafts = {};
    toast('Demo reset. Jobs, threads and logs are back to the starting state.', 'ok');
  } catch (e) {
    toast('Reset failed: ' + e.message, 'err');
  }
  fetchState();
}

/* ---------- Boot ---------- */

(function boot() {
  var tab = 'vivian';
  var collapsed = false;
  try {
    tab = localStorage.getItem('slate.tab') || 'vivian';
    collapsed = localStorage.getItem('slate.script.collapsed') === '1';
  } catch (e) {}
  if (['vivian', 'ats', 'zoom'].indexOf(tab) === -1) tab = 'vivian';
  switchTab(tab);
  applyScriptCollapsed(collapsed);
  renderQuick();
  fetchState();
  setInterval(fetchState, 2000);
  setInterval(tickClock, 1000);
})();
</script>
</body>
</html>`;
}
