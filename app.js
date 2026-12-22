/* Invoice Chaser — static, no server. Data stays in localStorage. */
(function () {
  'use strict';
  var KEY = 'invoice-chaser:v1';
  var PREF = 'invoice-chaser:prefs';
  // Gumroad product URL for the Invoice Chaser Pro Pack ($9). Leave empty to show "Coming soon".
  var PRO_URL = 'https://kshlsylove.gumroad.com/l/invoice-chaser-pro';

  var $ = function (id) { return document.getElementById(id); };
  var state = load(KEY, []);
  var prefs = load(PREF, { me: '', pay: '' });
  var selected = null;

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function savePrefs() { localStorage.setItem(PREF, JSON.stringify(prefs)); }

  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysOverdue(inv) { return Math.round((today() - parseDate(inv.due)) / 86400000); }
  function fmt(n, cur) {
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur }).format(n); }
    catch (e) { return cur + ' ' + n.toFixed(2); }
  }
  function niceDate(s) { return parseDate(s).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); }

  function status(inv) {
    if (inv.paid) return { cls: 'paid', label: 'Paid' };
    var d = daysOverdue(inv);
    if (d <= 0) return { cls: 'due', label: d === 0 ? 'Due today' : 'Due in ' + (-d) + 'd' };
    if (d <= 30) return { cls: 'late', label: d + 'd overdue' };
    return { cls: 'very', label: d + 'd overdue' };
  }

  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

  function renderStats() {
    var box = $('stats'); box.textContent = '';
    var open = state.filter(function (i) { return !i.paid; });
    var byCur = {};
    open.forEach(function (i) {
      var c = byCur[i.cur] || (byCur[i.cur] = { total: 0, late: 0 });
      c.total += i.amount; if (daysOverdue(i) > 0) c.late += i.amount;
    });
    var curs = Object.keys(byCur);
    var items = [['Open invoices', String(open.length)], ['Overdue', String(open.filter(function (i) { return daysOverdue(i) > 0; }).length)]];
    curs.forEach(function (c) { items.push(['Unpaid (' + c + ')', fmt(byCur[c].total, c)]); items.push(['Overdue (' + c + ')', fmt(byCur[c].late, c)]); });
    items.forEach(function (it) { var s = el('div', null, 'stat'); s.appendChild(el('b', it[1])); s.appendChild(el('span', it[0])); box.appendChild(s); });
  }

  function render() {
    var tb = $('rows'); tb.textContent = '';
    var list = state.slice().sort(function (a, b) { return (a.paid - b.paid) || (a.due < b.due ? -1 : 1); });
    list.forEach(function (inv) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', inv.client));
      tr.appendChild(el('td', inv.no));
      tr.appendChild(el('td', fmt(inv.amount, inv.cur), 'num'));
      tr.appendChild(el('td', niceDate(inv.due)));
      var st = status(inv); var td = el('td'); td.appendChild(el('span', st.label, 'tag ' + st.cls));
      if (inv.reminders) td.appendChild(el('span', ' · ' + inv.reminders + ' sent', 'muted small'));
      tr.appendChild(td);
      var act = el('td'); act.className = 'actions';
      if (!inv.paid) { var r = el('button', 'Remind'); r.type = 'button'; r.onclick = function () { openReminder(inv.id); }; act.appendChild(r); }
      var p = el('button', inv.paid ? 'Undo paid' : 'Mark paid'); p.type = 'button';
      p.onclick = function () { inv.paid = !inv.paid; save(); if (selected === inv.id) closeReminder(); render(); };
      act.appendChild(p);
      var x = el('button', 'Delete'); x.type = 'button';
      x.onclick = function () { if (confirm('Delete invoice ' + inv.no + '?')) { state = state.filter(function (i) { return i.id !== inv.id; }); save(); if (selected === inv.id) closeReminder(); render(); } };
      act.appendChild(x);
      tr.appendChild(act);
      tb.appendChild(tr);
    });
    $('empty').hidden = state.length > 0;
    renderStats();
    if (selected) buildEmail();
  }

  function toneFor(inv) {
    var t = $('r-tone').value;
    if (t !== 'auto') return t;
    var d = daysOverdue(inv);
    if (d <= 7) return 'friendly';
    if (d <= 30) return 'firm';
    return 'final';
  }

  function buildEmail() {
    var inv = state.filter(function (i) { return i.id === selected; })[0];
    if (!inv) return closeReminder();
    var me = $('r-me').value.trim() || '[Your name]';
    var pay = $('r-pay').value.trim();
    var d = daysOverdue(inv), amt = fmt(inv.amount, inv.cur), due = niceDate(inv.due);
    var tone = toneFor(inv), subj, body;
    var payLine = pay ? '\n\nYou can pay here: ' + pay : '';
    var hi = 'Hi ' + inv.client + ',\n\n';
    if (tone === 'friendly') {
      subj = (d <= 0 ? 'Upcoming: ' : 'Friendly reminder: ') + 'invoice ' + inv.no + ' (' + amt + ')';
      body = hi + (d <= 0
        ? 'Just a quick heads-up that invoice ' + inv.no + ' for ' + amt + ' is due on ' + due + '.'
        : 'I hope all is well. This is a friendly reminder that invoice ' + inv.no + ' for ' + amt + ' was due on ' + due + '. It may have slipped through the cracks, so I wanted to check in.') +
        payLine + '\n\nIf it has already been sent, please ignore this message — and thank you!\n\nBest regards,\n' + me;
    } else if (tone === 'firm') {
      subj = 'Overdue: invoice ' + inv.no + ' — ' + d + ' days past due';
      body = hi + 'Invoice ' + inv.no + ' for ' + amt + ' was due on ' + due + ' and is now ' + d + ' days overdue. I have not yet received payment or an update.' +
        '\n\nCould you please confirm when payment will be made? If there is an issue with the invoice, let me know and I will sort it out right away.' +
        payLine + '\n\nThank you,\n' + me;
    } else {
      subj = 'Final notice: invoice ' + inv.no + ' (' + amt + ') — ' + d + ' days overdue';
      body = hi + (inv.reminders ? 'Despite previous reminders, invoice ' : 'Invoice ') + inv.no + ' for ' + amt + ' (due ' + due + ') remains unpaid, now ' + d + ' days overdue.' +
        '\n\nPlease arrange payment within 7 days of this email. If payment is not received by then, I will need to pause any ongoing work and consider further steps to recover the amount owed, including any late fees agreed in our contract.' +
        payLine + '\n\nIf you have already paid, please send me the payment confirmation.\n\nRegards,\n' + me;
    }
    $('r-subject').value = subj;
    $('r-body').value = body;
  }

  function openReminder(id) { selected = id; $('reminder-card').hidden = false; $('copy-msg').textContent = ''; buildEmail(); $('reminder-card').scrollIntoView({ behavior: 'smooth' }); }
  function closeReminder() { selected = null; $('reminder-card').hidden = true; }

  function csvCell(v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportCsv() {
    var head = ['client', 'invoice_no', 'amount', 'currency', 'issue_date', 'due_date', 'paid', 'reminders'];
    var lines = [head.join(',')].concat(state.map(function (i) { return [i.client, i.no, i.amount, i.cur, i.issue, i.due, i.paid ? 1 : 0, i.reminders || 0].map(csvCell).join(','); }));
    var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'invoices.csv'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function parseCsv(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  function importCsv(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var rows = parseCsv(String(fr.result)).filter(function (r) { return r.length >= 6; });
      if (rows.length && rows[0][0] === 'client') rows.shift();
      var added = 0;
      rows.forEach(function (r) {
        var amt = parseFloat(String(r[2]).replace(',', '.'));
        if (!r[0] || !r[1] || !isFinite(amt) || !DATE.test(r[4]) || !DATE.test(r[5])) return;
        state.push({ id: uid(), client: r[0].slice(0, 80), no: r[1].slice(0, 30), amount: amt, cur: (r[3] || 'USD').toUpperCase().slice(0, 3), issue: r[4], due: r[5], paid: r[6] === '1', reminders: parseInt(r[7], 10) || 0 });
        added++;
      });
      save(); render(); alert(added + ' invoice(s) imported.');
    };
    fr.readAsText(file);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  $('inv-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var amt = parseFloat($('f-amount').value.replace(',', '.'));
    if (!isFinite(amt) || amt <= 0) { $('f-amount').focus(); return; }
    if ($('f-due').value < $('f-issue').value) { alert('Due date is before the issue date.'); return; }
    state.push({ id: uid(), client: $('f-client').value.trim(), no: $('f-no').value.trim(), amount: amt, cur: $('f-cur').value, issue: $('f-issue').value, due: $('f-due').value, paid: false, reminders: 0 });
    save(); e.target.reset(); setDefaults(); render();
  });
  $('btn-csv').onclick = exportCsv;
  $('file-csv').onchange = function (e) { if (e.target.files[0]) importCsv(e.target.files[0]); e.target.value = ''; };
  ['r-tone'].forEach(function (id) { $(id).onchange = buildEmail; });
  ['r-me', 'r-pay'].forEach(function (id) { $(id).oninput = function () { prefs.me = $('r-me').value; prefs.pay = $('r-pay').value; savePrefs(); buildEmail(); }; });
  $('btn-copy').onclick = function () {
    var text = 'Subject: ' + $('r-subject').value + '\n\n' + $('r-body').value;
    var done = function () { $('copy-msg').textContent = 'Copied. Paste it into your email app.'; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { $('r-body').select(); try { document.execCommand('copy'); done(); } catch (e) { $('copy-msg').textContent = 'Select the text and copy it manually.'; } }
  };
  $('btn-sent').onclick = function () {
    var inv = state.filter(function (i) { return i.id === selected; })[0];
    if (inv) { inv.reminders = (inv.reminders || 0) + 1; save(); render(); $('copy-msg').textContent = 'Reminder #' + inv.reminders + ' recorded.'; }
  };

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function setDefaults() { var t = today(); $('f-issue').value = iso(t); var d = new Date(t); d.setDate(d.getDate() + 14); $('f-due').value = iso(d); }

  $('r-me').value = prefs.me || ''; $('r-pay').value = prefs.pay || '';
  if (PRO_URL) { var a = $('pro-link'); a.href = PRO_URL; a.textContent = 'Get the Pro pack — $9'; a.target = '_blank'; a.removeAttribute('aria-disabled'); a.rel = 'noopener noreferrer'; }
  setDefaults();
  render();
})();
