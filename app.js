/* Normiv · Invoice Chaser — static, no server. Data stays in localStorage.
   Bilingual UI: English (default, global) / 한국어 — toggle in the header. */
(function () {
  'use strict';
  var KEY = 'invoice-chaser:v1';
  var PREF = 'invoice-chaser:prefs';
  var LANG_KEY = 'invoice-chaser:lang';
  // Gumroad product URL for the Invoice Chaser Pro Pack ($9). Leave empty to show "Coming soon".
  var PRO_URL = 'https://kshlsylove.gumroad.com/l/invoice-chaser-pro';

  /* ---------- i18n ---------- */
  var I18N = {
    en: {
      'doc.title': 'Normiv · Invoice Chaser — track unpaid invoices & write payment reminders',
      'doc.desc': 'Free, private invoice reminder tool by Normiv: track unpaid invoices, see what is overdue, and generate polite-to-firm payment reminder emails in one click. No signup, data stays in your browser. English · 한국어.',
      'a11y.skip': 'Skip to content',
      'header.sub': 'Track unpaid invoices. Get paid faster. No signup — your data never leaves this browser.',
      'form.title': 'Add invoice',
      'form.client': 'Client name',
      'form.no': 'Invoice #',
      'form.amount': 'Amount',
      'form.cur': 'Currency',
      'form.issue': 'Issue date',
      'form.due': 'Due date',
      'form.add': 'Add',
      'form.dueBeforeIssue': 'Due date is before the issue date.',
      'list.title': 'Invoices',
      'list.export': 'Export CSV',
      'list.import': 'Import CSV',
      'th.client': 'Client',
      'th.invoice': 'Invoice',
      'th.amount': 'Amount',
      'th.due': 'Due',
      'th.status': 'Status',
      'th.actions': 'Actions',
      'list.empty': 'No invoices yet. Add your first one above.',
      'stats.open': 'Open invoices',
      'stats.overdue': 'Overdue',
      'stats.unpaid': 'Unpaid ({cur})',
      'stats.overdueAmt': 'Overdue ({cur})',
      'status.paid': 'Paid',
      'status.dueToday': 'Due today',
      'status.dueIn': 'Due in {n}d',
      'status.overdue': '{n}d overdue',
      'row.remind': 'Remind',
      'row.markPaid': 'Mark paid',
      'row.undoPaid': 'Undo paid',
      'row.delete': 'Delete',
      'row.sent': '{n} sent',
      'confirm.delete': 'Delete invoice {no}?',
      'rem.title': 'Payment reminder',
      'rem.me': 'Your name',
      'rem.pay': 'Payment details (shown in email)',
      'rem.payPh': 'e.g. PayPal / Wise / bank transfer link',
      'rem.tone': 'Tone',
      'tone.auto': 'Auto (by days overdue)',
      'tone.friendly': 'Friendly',
      'tone.firm': 'Firm',
      'tone.final': 'Final notice',
      'rem.subject': 'Subject',
      'rem.body': 'Email',
      'rem.copy': 'Copy email',
      'rem.copyDone': 'Copied. Paste it into your email app.',
      'rem.copyFail': 'Select the text and copy it manually.',
      'rem.sent': 'Mark reminder sent',
      'rem.recorded': 'Reminder #{n} recorded.',
      'pro.title': 'Invoice Chaser Pro pack',
      'pro.desc': '12 ready-to-send reminder emails in 4 sequences (pre-due nudge → final notice), 6 late-fee contract clauses, a timing cheat sheet, and a printable invoice template.',
      'pro.meta': 'Instant download · $9 one-time · ZIP (Markdown + HTML)',
      'pro.cta': 'Get the Pro pack — $9',
      'footer.home': 'Normiv official website ↗',
      'footer.disclaimer': 'Not legal or financial advice. Data is stored only in this browser (localStorage); clearing browser data deletes it.',
      'import.done': '{n} invoice(s) imported.',
      'email.mePlaceholder': '[Your name]',
      'email.hi': 'Hi {client},\n\n',
      'email.payLine': '\n\nYou can pay here: {pay}',
      'email.friendly.subjectSoon': 'Upcoming: invoice {no} ({amt})',
      'email.friendly.subject': 'Friendly reminder: invoice {no} ({amt})',
      'email.friendly.bodySoon': 'Just a quick heads-up that invoice {no} for {amt} is due on {due}.',
      'email.friendly.body': 'I hope all is well. This is a friendly reminder that invoice {no} for {amt} was due on {due}. It may have slipped through the cracks, so I wanted to check in.',
      'email.friendly.closing': '\n\nIf it has already been sent, please ignore this message — and thank you!\n\nBest regards,\n{me}',
      'email.firm.subject': 'Overdue: invoice {no} — {d} days past due',
      'email.firm.body': 'Invoice {no} for {amt} was due on {due} and is now {d} days overdue. I have not yet received payment or an update.\n\nCould you please confirm when payment will be made? If there is an issue with the invoice, let me know and I will sort it out right away.',
      'email.firm.closing': '\n\nThank you,\n{me}',
      'email.final.subject': 'Final notice: invoice {no} ({amt}) — {d} days overdue',
      'email.final.prefixReminded': 'Despite previous reminders, invoice ',
      'email.final.prefix': 'Invoice ',
      'email.final.body': '{prefix}{no} for {amt} (due {due}) remains unpaid, now {d} days overdue.\n\nPlease arrange payment within 7 days of this email. If payment is not received by then, I will need to pause any ongoing work and consider further steps to recover the amount owed, including any late fees agreed in our contract.',
      'email.final.closing': '\n\nIf you have already paid, please send me the payment confirmation.\n\nRegards,\n{me}'
    },
    ko: {
      'doc.title': '노르미브(Normiv) · Invoice Chaser — 미수금 관리·지급 독촉 메일 도구',
      'doc.desc': '노르미브(Normiv)의 무료 미수금 관리 도구: 미결제 인보이스를 추적하고 연체 현황을 확인하며, 부드러운 안내부터 최종 독촉까지 지급 독촉 메일을 한 번에 작성합니다. 회원가입 없음, 데이터는 브라우저에만 저장됩니다.',
      'a11y.skip': '본문으로 건너뛰기',
      'header.sub': '미수금을 추적하고 더 빠르게 받으세요. 회원가입 없음 — 데이터는 이 브라우저를 떠나지 않습니다.',
      'form.title': '인보이스 추가',
      'form.client': '거래처명',
      'form.no': '인보이스 번호',
      'form.amount': '금액',
      'form.cur': '통화',
      'form.issue': '발행일',
      'form.due': '지급 기한',
      'form.add': '추가',
      'form.dueBeforeIssue': '지급 기한이 발행일보다 앞설 수 없습니다.',
      'list.title': '인보이스 목록',
      'list.export': 'CSV 내보내기',
      'list.import': 'CSV 가져오기',
      'th.client': '거래처',
      'th.invoice': '인보이스',
      'th.amount': '금액',
      'th.due': '지급 기한',
      'th.status': '상태',
      'th.actions': '작업',
      'list.empty': '아직 인보이스가 없습니다. 위에서 첫 인보이스를 추가해 보세요.',
      'stats.open': '미결제 인보이스',
      'stats.overdue': '연체',
      'stats.unpaid': '미수금 ({cur})',
      'stats.overdueAmt': '연체액 ({cur})',
      'status.paid': '입금 완료',
      'status.dueToday': '오늘 지급 기한',
      'status.dueIn': '{n}일 남음',
      'status.overdue': '{n}일 연체',
      'row.remind': '독촉 메일',
      'row.markPaid': '입금 처리',
      'row.undoPaid': '입금 취소',
      'row.delete': '삭제',
      'row.sent': '{n}회 발송',
      'confirm.delete': "인보이스 '{no}'를 삭제할까요?",
      'rem.title': '지급 독촉 메일',
      'rem.me': '보내는 사람 이름',
      'rem.pay': '입금 정보 (메일에 표시)',
      'rem.payPh': '예: PayPal / Wise / 계좌번호·입금 링크',
      'rem.tone': '말투',
      'tone.auto': '자동 (연체 일수 기준)',
      'tone.friendly': '부드럽게',
      'tone.firm': '단호하게',
      'tone.final': '최종 안내',
      'rem.subject': '제목',
      'rem.body': '메일 본문',
      'rem.copy': '메일 복사',
      'rem.copyDone': '복사했습니다. 메일 앱에 붙여넣으세요.',
      'rem.copyFail': '텍스트를 선택해 직접 복사해 주세요.',
      'rem.sent': '발송 완료로 기록',
      'rem.recorded': '독촉 {n}회차를 기록했습니다.',
      'pro.title': 'Invoice Chaser Pro 팩',
      'pro.desc': '미리 작성된 독촉 메일 12종(4단계: 지급 전 안내 → 최종 안내), 연체료 계약 조항 6종, 발송 시점 치트시트, 인쇄용 인보이스 양식을 담았습니다.',
      'pro.meta': '즉시 다운로드 · $9 1회 결제 · ZIP (Markdown + HTML)',
      'pro.cta': 'Pro 팩 구매 — $9',
      'footer.home': '노르미브(Normiv) 공식 홈페이지 ↗',
      'footer.disclaimer': '법률·재무 자문이 아닙니다. 데이터는 이 브라우저(localStorage)에만 저장되며, 브라우저 데이터를 지우면 함께 삭제됩니다.',
      'import.done': '{n}건의 인보이스를 가져왔습니다.',
      'email.mePlaceholder': '[이름]',
      'email.hi': '{client}님, 안녕하세요.\n\n',
      'email.payLine': '\n\n입금처: {pay}',
      'email.friendly.subjectSoon': '안내: 인보이스 {no} ({amt}) 지급 기한 안내',
      'email.friendly.subject': '부드러운 독촉: 인보이스 {no} ({amt})',
      'email.friendly.bodySoon': '인보이스 {no} ({amt})의 지급 기한이 {due}로 다가와 간단히 안내드립니다.',
      'email.friendly.body': '잘 지내고 계시길 바랍니다. 인보이스 {no} ({amt})의 지급 기한({due})이 지나 확인차 연락드립니다. 혹시 누락되신 것은 아닌지 여쭙습니다.',
      'email.friendly.closing': '\n\n이미 입금하셨다면 이 메일은 무시해 주세요. 감사합니다.\n\n{me} 드림',
      'email.firm.subject': '지급 기한 경과: 인보이스 {no} — {d}일 연체',
      'email.firm.body': '인보이스 {no} ({amt})의 지급 기한은 {due}이었으며, 현재 {d}일 연체된 상태입니다. 아직 입금 확인이나 회신을 받지 못했습니다.\n\n지급 예정일을 알려 주시기 바랍니다. 인보이스 내용에 문제가 있다면 말씀해 주시면 바로 정리하겠습니다.',
      'email.firm.closing': '\n\n감사합니다.\n{me} 드림',
      'email.final.subject': '최종 안내: 인보이스 {no} ({amt}) — {d}일 연체',
      'email.final.prefixReminded': '이전의 독촉에도 불구하고 ',
      'email.final.prefix': '',
      'email.final.body': '{prefix}인보이스 {no} ({amt}, 지급 기한 {due})가 현재 {d}일 연체되어 미지급 상태입니다.\n\n이 메일 수신 후 7일 이내에 입금해 주시기 바랍니다. 기한 내 입금이 확인되지 않으면 진행 중인 업무를 중단하고, 계약에서 약정한 연체료를 포함해 미지급 금액을 회수하기 위한 후속 조치를 취해야 함을 알려드립니다.',
      'email.final.closing': '\n\n이미 입금하셨다면 입금 확인 자료를 보내 주시기 바랍니다.\n\n{me} 드림'
    }
  };

  var $ = function (id) { return document.getElementById(id); };
  var state = load(KEY, []);
  var prefs = load(PREF, { me: '', pay: '' });
  var lang = load(LANG_KEY, 'en');
  if (!I18N[lang]) lang = 'en';
  var selected = null;

  function t(key, vars) {
    var d = I18N[lang] || I18N.en;
    var s = d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  }
  function localeTag() { return lang === 'ko' ? 'ko-KR' : 'en-US'; }

  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function savePrefs() { localStorage.setItem(PREF, JSON.stringify(prefs)); }

  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysOverdue(inv) { return Math.round((today() - parseDate(inv.due)) / 86400000); }
  function fmt(n, cur) {
    try { return new Intl.NumberFormat(localeTag(), { style: 'currency', currency: cur }).format(n); }
    catch (e) { return cur + ' ' + n.toFixed(2); }
  }
  function niceDate(s) { return parseDate(s).toLocaleDateString(localeTag(), { year: 'numeric', month: 'short', day: 'numeric' }); }

  function status(inv) {
    if (inv.paid) return { cls: 'paid', label: t('status.paid') };
    var d = daysOverdue(inv);
    if (d <= 0) return { cls: 'due', label: d === 0 ? t('status.dueToday') : t('status.dueIn', { n: -d }) };
    return { cls: d <= 30 ? 'late' : 'very', label: t('status.overdue', { n: d }) };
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
    var items = [[t('stats.open'), String(open.length)], [t('stats.overdue'), String(open.filter(function (i) { return daysOverdue(i) > 0; }).length)]];
    curs.forEach(function (c) {
      items.push([t('stats.unpaid', { cur: c }), fmt(byCur[c].total, c)]);
      items.push([t('stats.overdueAmt', { cur: c }), fmt(byCur[c].late, c)]);
    });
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
      if (inv.reminders) td.appendChild(el('span', ' · ' + t('row.sent', { n: inv.reminders }), 'muted small'));
      tr.appendChild(td);
      var act = el('td'); act.className = 'actions';
      if (!inv.paid) { var r = el('button', t('row.remind')); r.type = 'button'; r.onclick = function () { openReminder(inv.id); }; act.appendChild(r); }
      var p = el('button', inv.paid ? t('row.undoPaid') : t('row.markPaid')); p.type = 'button';
      p.onclick = function () { inv.paid = !inv.paid; save(); if (selected === inv.id) closeReminder(); render(); };
      act.appendChild(p);
      var x = el('button', t('row.delete')); x.type = 'button';
      x.onclick = function () { if (confirm(t('confirm.delete', { no: inv.no }))) { state = state.filter(function (i) { return i.id !== inv.id; }); save(); if (selected === inv.id) closeReminder(); render(); } };
      act.appendChild(x);
      tr.appendChild(act);
      tb.appendChild(tr);
    });
    $('empty').hidden = state.length > 0;
    renderStats();
    if (selected) buildEmail();
  }

  function toneFor(inv) {
    var tn = $('r-tone').value;
    if (tn !== 'auto') return tn;
    var d = daysOverdue(inv);
    if (d <= 7) return 'friendly';
    if (d <= 30) return 'firm';
    return 'final';
  }

  function buildEmail() {
    var inv = state.filter(function (i) { return i.id === selected; })[0];
    if (!inv) return closeReminder();
    var me = $('r-me').value.trim() || t('email.mePlaceholder');
    var pay = $('r-pay').value.trim();
    var d = daysOverdue(inv), amt = fmt(inv.amount, inv.cur), due = niceDate(inv.due);
    var tn = toneFor(inv), subj, body;
    var v = { client: inv.client, no: inv.no, amt: amt, due: due, d: d, me: me };
    var payLine = pay ? t('email.payLine', { pay: pay }) : '';
    var hi = t('email.hi', v);
    if (tn === 'friendly') {
      subj = d <= 0 ? t('email.friendly.subjectSoon', v) : t('email.friendly.subject', v);
      body = hi + (d <= 0 ? t('email.friendly.bodySoon', v) : t('email.friendly.body', v)) + payLine + t('email.friendly.closing', v);
    } else if (tn === 'firm') {
      subj = t('email.firm.subject', v);
      body = hi + t('email.firm.body', v) + payLine + t('email.firm.closing', v);
    } else {
      subj = t('email.final.subject', v);
      v.prefix = inv.reminders ? t('email.final.prefixReminded') : t('email.final.prefix');
      body = hi + t('email.final.body', v) + payLine + t('email.final.closing', v);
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
      save(); render(); alert(t('import.done', { n: added }));
    };
    fr.readAsText(file);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* ---------- language switch ---------- */
  function applyLang() {
    document.documentElement.setAttribute('lang', lang);
    document.title = t('doc.title');
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', t('doc.desc'));
    document.querySelectorAll('[data-i18n]').forEach(function (e) { e.textContent = t(e.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (e) { e.setAttribute('placeholder', t(e.getAttribute('data-i18n-placeholder'))); });
    document.querySelectorAll('.lang-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
  }
  function setLang(l) {
    if (!I18N[l]) l = 'en';
    lang = l;
    try { localStorage.setItem(LANG_KEY, JSON.stringify(l)); } catch (e) { /* ignore */ }
    applyLang();
    $('copy-msg').textContent = '';
    render();
  }

  $('inv-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var amt = parseFloat($('f-amount').value.replace(',', '.'));
    if (!isFinite(amt) || amt <= 0) { $('f-amount').focus(); return; }
    if ($('f-due').value < $('f-issue').value) { alert(t('form.dueBeforeIssue')); return; }
    state.push({ id: uid(), client: $('f-client').value.trim(), no: $('f-no').value.trim(), amount: amt, cur: $('f-cur').value, issue: $('f-issue').value, due: $('f-due').value, paid: false, reminders: 0 });
    save(); e.target.reset(); setDefaults(); render();
  });
  $('btn-csv').onclick = exportCsv;
  $('file-csv').onchange = function (e) { if (e.target.files[0]) importCsv(e.target.files[0]); e.target.value = ''; };
  ['r-tone'].forEach(function (id) { $(id).onchange = buildEmail; });
  ['r-me', 'r-pay'].forEach(function (id) { $(id).oninput = function () { prefs.me = $('r-me').value; prefs.pay = $('r-pay').value; savePrefs(); buildEmail(); }; });
  $('btn-copy').onclick = function () {
    var text = 'Subject: ' + $('r-subject').value + '\n\n' + $('r-body').value;
    var done = function () { $('copy-msg').textContent = t('rem.copyDone'); };
    var fail = function () { $('copy-msg').textContent = t('rem.copyFail'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { $('r-body').select(); try { document.execCommand('copy'); done(); } catch (e) { fail(); } }
  };
  $('btn-sent').onclick = function () {
    var inv = state.filter(function (i) { return i.id === selected; })[0];
    if (inv) { inv.reminders = (inv.reminders || 0) + 1; save(); render(); $('copy-msg').textContent = t('rem.recorded', { n: inv.reminders }); }
  };
  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.onclick = function () { setLang(b.getAttribute('data-lang')); };
  });

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function setDefaults() { var t0 = today(); $('f-issue').value = iso(t0); var d = new Date(t0); d.setDate(d.getDate() + 14); $('f-due').value = iso(d); }

  applyLang();
  $('r-me').value = prefs.me || ''; $('r-pay').value = prefs.pay || '';
  if (PRO_URL) { var a = $('pro-link'); a.href = PRO_URL; a.target = '_blank'; a.removeAttribute('aria-disabled'); a.rel = 'noopener noreferrer'; }
  setDefaults();
  render();
})();
