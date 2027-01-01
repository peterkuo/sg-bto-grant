'use strict';

const el = id => document.getElementById(id);
const storageKey = 'sg-bto-grant.language';
const stateKey = 'sg-bto-grant.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  profile: 'family',
  loanType: 'hdb',
  tenureYears: 25,
  householdIncome: 6500,
  existingDebt: 400,
  inspectIncome: 6500,
  continuouslyEmployed12m: true
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function readPublicHashOverrides() {
  try {
    const raw = location.hash ? location.hash.slice(1) : '';
    if (!raw) return null;
    const params = new URLSearchParams(raw);
    const patch = {};
    const p = params.get('profile');
    if (p && ['family', 'single', 'mixed'].includes(p)) patch.profile = p;
    const lt = params.get('loanType');
    if (lt && ['hdb', 'bank'].includes(lt)) patch.loanType = lt;
    const ty = params.get('tenureYears');
    if (ty && ['15', '20', '25', '30'].includes(ty)) patch.tenureYears = Number(ty);
    const emp = params.get('continuouslyEmployed12m');
    if (emp === 'true' || emp === 'false') patch.continuouslyEmployed12m = emp === 'true';
    return Object.keys(patch).length ? patch : null;
  } catch {
    return null;
  }
}

function loadState() {
  let base = normalizeConfig(DEFAULT_STATE);
  try {
    const raw = localStorage.getItem(stateKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        base = normalizeConfig(parsed);
      }
    }
  } catch {
    base = normalizeConfig(DEFAULT_STATE);
  }
  const hashPatch = readPublicHashOverrides();
  return hashPatch ? normalizeConfig({ ...base, ...hashPatch }) : base;
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatSGD(amount) {
  return 'S$' + Math.round(amount).toLocaleString('en-US');
}

function formatNum(amount) {
  return Math.round(amount).toLocaleString('en-US');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'sg-bto-grant', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('grantSvg');
  if (!svg) return;
  const W = 640;
  const H = 246;
  const pad = { top: 28, right: 54, bottom: 28, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minInc = 500;
  const maxInc = 14000;
  const maxEhg = 120000;
  const maxLoanAxis = 1200000;

  const xOf = inc => pad.left + ((Math.min(maxInc, Math.max(minInc, inc)) - minInc) / (maxInc - minInc)) * plotW;
  const yEhg = g => pad.top + (1 - Math.min(maxEhg, Math.max(0, g)) / maxEhg) * plotH;
  const yLoan = l => pad.top + (1 - Math.min(maxLoanAxis, Math.max(0, l)) / maxLoanAxis) * plotH;

  const nodes = [];
  const points = buildCurve(state);

  // Horizontal gridlines (left: EHG $0..$120k, right: Loan $0..$1.2M)
  for (let i = 0; i <= 4; i++) {
    const ehgVal = i * 30000;
    const loanVal = i * 300000;
    const y = yEhg(ehgVal);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#2f5746', 'font-size': 10.5
    }, '$' + (ehgVal / 1000) + 'k'));
    nodes.push(svgEl('text', {
      x: W - pad.right + 8, y: y + 4,
      'text-anchor': 'start', fill: '#8a631c', 'font-size': 10.5
    }, loanVal === 0 ? '$0' : '$' + (loanVal / 1000000).toFixed(1).replace('.0', '') + 'M'));
  }

  // X-axis labels ($1k, $3k, $6k, $9k, $12k, $14k)
  for (const val of [1000, 3000, 6000, 9000, 12000, 14000]) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5
    }, '$' + (val / 1000) + 'k'));
  }

  // EHG ceiling vertical marker
  const ceilX = xOf(result.ehg.ceiling);
  nodes.push(svgEl('line', {
    x1: ceilX, y1: pad.top, x2: ceilX, y2: H - pad.bottom,
    stroke: '#a63429', 'stroke-width': 1.3, 'stroke-dasharray': '4 3', 'stroke-opacity': 0.7
  }));
  nodes.push(svgEl('text', {
    x: ceilX, y: 16, 'text-anchor': 'middle',
    fill: '#a63429', 'font-size': 10.5, 'font-weight': 700
  }, 'EHG Max $' + (result.ehg.ceiling / 1000).toFixed(1).replace('.0', '') + 'k'));

  // Max Loan dashed curve (gold)
  const loanPts = points.map(p => `${xOf(p.income).toFixed(1)},${yLoan(p.maxLoan).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#8a631c', 'stroke-width': 2.1,
    'stroke-dasharray': '5 4', 'stroke-linejoin': 'round', points: loanPts
  }));

  // EHG step curve (green)
  const ehgPts = points.map(p => `${xOf(p.income).toFixed(1)},${yEhg(p.ehg).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#2f5746', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: ehgPts
  }));

  // Inspected income crosshair + dots
  const inspEval = evaluateScenario({ ...state, householdIncome: state.inspectIncome });
  const ix = xOf(inspEval.config.householdIncome);
  nodes.push(svgEl('line', {
    x1: ix, y1: pad.top, x2: ix, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.35
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yEhg(inspEval.ehg.amount), r: 5.5,
    fill: '#fffef9', stroke: '#2f5746', 'stroke-width': 2.4
  }));
  nodes.push(svgEl('circle', {
    cx: ix, cy: yLoan(inspEval.loan.maxLoan), r: 5,
    fill: '#fffef9', stroke: '#8a631c', 'stroke-width': 2.2
  }));

  // Current household income marker dot
  if (state.householdIncome >= minInc && state.householdIncome <= maxInc) {
    const cx = xOf(state.householdIncome);
    nodes.push(svgEl('circle', {
      cx, cy: yEhg(result.ehg.amount), r: 4.5,
      fill: result.ehg.eligible ? '#2f5746' : '#a63429',
      stroke: '#fffef9', 'stroke-width': 1.5
    }));
  }

  svg.replaceChildren(...nodes);
}

function ruleLabel(rule, t) {
  if (rule === 'tdsr') return t.ruleTdsr;
  if (rule === 'equal') return t.ruleEqual;
  if (rule === 'zero') return t.ruleZero;
  return t.ruleMsr;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const result = evaluateScenario(state);
  state = result.config;

  const pill = el('statusPill');
  const statusMap = {
    ok: t.statusOk,
    near_ceiling: t.statusNearCeiling,
    tdsr_bound: t.statusTdsrBound,
    over_ehg: t.statusOverEhg,
    blocked: t.statusBlocked
  };
  pill.dataset.status = result.status;
  pill.textContent = statusMap[result.status];

  el('ehgValue').textContent = formatSGD(result.ehg.amount);
  const nextStepEl = el('ehgNextStep');
  if (result.ehg.reason === 'not_employed_12m') {
    el('ehgSub').textContent = t.ehgNotEmployed;
    nextStepEl.hidden = true;
  } else if (result.ehg.reason === 'no_income') {
    el('ehgSub').textContent = t.ehgZeroNoIncome;
    nextStepEl.hidden = true;
  } else if (result.ehg.reason === 'over_ceiling') {
    el('ehgSub').textContent = t.ehgZeroOver.replace('{ceiling}', formatNum(result.ehg.ceiling));
    nextStepEl.hidden = true;
  } else {
    el('ehgSub').textContent = t.ehgTierTag
      .replace('{min}', formatNum(result.ehg.tierMin))
      .replace('{max}', formatNum(result.ehg.tierMax))
      .replace('{headroom}', formatNum(result.ehg.headroomToCeiling));
    if (result.ehg.nextLowerThreshold !== null && result.ehg.nextHigherGrant !== null) {
      const diff = result.ehg.nextHigherGrant - result.ehg.amount;
      nextStepEl.textContent = t.ehgNextStep
        .replace('{prevCap}', formatNum(result.ehg.nextLowerThreshold))
        .replace('{diff}', formatNum(diff));
      nextStepEl.hidden = false;
    } else {
      nextStepEl.hidden = true;
    }
  }

  el('maxLoanValue').textContent = formatSGD(result.loan.maxLoan);
  el('loanSub').textContent = t.loanStressNote
    .replace('{monthly}', formatNum(result.loan.bindingMonthly))
    .replace('{rule}', ruleLabel(result.loan.bindingRule, t))
    .replace('{rate}', (result.loan.stressRate * 100).toFixed(1))
    .replace('{tenure}', String(result.loan.effectiveTenure));

  const extraNotes = [];
  if (state.loanType === 'hdb') {
    extraNotes.push(t.loanActualNote.replace('{actual}', formatNum(result.loan.actualMonthly)));
  }
  if (result.loan.tenureClamped) extraNotes.push(t.tenureClampedNote);
  if (state.loanType === 'bank' && result.loan.ltv < 0.75) extraNotes.push(t.bankLtvReducedNote);
  el('loanActualSub').textContent = extraNotes.join(' · ');

  const ltvPct = Math.round(result.loan.ltv * 100);
  el('heroPriceLabel').textContent = t.heroPriceLabel.replace('{ltv}', String(ltvPct));
  el('maxPriceValue').textContent = formatSGD(result.loan.maxFlatPrice);

  for (const btn of document.querySelectorAll('[data-profile]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.profile === state.profile));
  }
  for (const btn of document.querySelectorAll('[data-loan-type]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.loanType === state.loanType));
  }
  for (const btn of document.querySelectorAll('[data-tenure]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.tenure) === state.tenureYears));
  }
  const empBox = el('employed12m');
  if (empBox) empBox.checked = Boolean(state.continuouslyEmployed12m);

  const incomeInput = el('income');
  if (document.activeElement !== incomeInput) incomeInput.value = String(state.householdIncome);
  syncAmountRange(el('incomeRange'), document.getElementById('income'), state.householdIncome);

  const debtInput = el('debt');
  if (document.activeElement !== debtInput) debtInput.value = String(state.existingDebt);
  el('debtRange').value = String(Math.min(6000, state.existingDebt));

  // Inspector & breakdown grid
  el('inspectIncome').value = String(state.inspectIncome);
  el('inspectVal').textContent = formatSGD(state.inspectIncome);
  const insp = evaluateScenario({ ...state, householdIncome: state.inspectIncome });

  el('bdEhgVal').textContent = formatSGD(insp.ehg.amount);
  el('bdMsrVal').textContent = formatSGD(insp.loan.msrCap);
  el('bdTdsrVal').textContent = formatSGD(insp.loan.tdsrRemaining);
  const downPct = Math.round((1 - insp.loan.ltv) * 100);
  el('bdDownpayLabel').textContent = t.bdDownpay.replace('{pct}', String(downPct));
  el('bdDownpayVal').textContent = formatSGD(insp.loan.totalDownpayment);
  el('bdDownpaySub').textContent = insp.config.loanType === 'hdb'
    ? t.downpaySubHdb.replace('{rem}', formatNum(insp.loan.remainingCpfOrCash))
    : t.downpaySubBank
        .replace('{cash}', formatNum(insp.loan.minCashDownpayment))
        .replace('{cashPct}', String(Math.round(insp.loan.minCashPct * 100)));

  renderChart(result);
}

for (const btn of document.querySelectorAll('[data-profile]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, profile: btn.dataset.profile });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-loan-type]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, loanType: btn.dataset.loanType });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tenure]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, tenureYears: Number(btn.dataset.tenure) });
    saveState();
    render();
  };
}

const employed12mBox = el('employed12m');
if (employed12mBox) {
  employed12mBox.onchange = () => {
    state = normalizeConfig({ ...state, continuouslyEmployed12m: employed12mBox.checked });
    saveState();
    render();
  };
}

const helpShareAppBtn = el('helpShareApp');
if (helpShareAppBtn) {
  helpShareAppBtn.onclick = async () => {
    const shareUrl = (location.protocol === 'http:' || location.protocol === 'https:')
      ? (location.origin + location.pathname)
      : location.href;
    const title = document.title || '';
    const t = messages[currentLang()];
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
        await copyTextWithFallback(shareUrl);
        showToast(t.shareCopied);
      } else {
        showToast(t.shareFailed);
      }
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function updateIncome(next) {
  const clean = Math.max(0, Math.min(20000, Math.round(next)));
  const snappedInspect = Math.min(14000, Math.max(500, Math.round(clean / 250) * 250));
  state = normalizeConfig({ ...state, householdIncome: clean, inspectIncome: snappedInspect });
  saveState();
  render();
}

el('incomeDown').onclick = () => updateIncome(state.householdIncome - 500);
el('incomeUp').onclick = () => updateIncome(state.householdIncome + 500);
el('income').oninput = () => {
  const v = Number(el('income').value);
  if (Number.isFinite(v) && v >= 0) updateIncome(v);
};
el('income').onblur = () => { el('income').value = String(state.householdIncome); };
el('incomeRange').oninput = () => updateIncome(Number(el('incomeRange').value));

function updateDebt(next) {
  const clean = Math.max(0, Math.min(15000, Math.round(next)));
  state = normalizeConfig({ ...state, existingDebt: clean });
  saveState();
  render();
}

el('debtDown').onclick = () => updateDebt(state.existingDebt - 200);
el('debtUp').onclick = () => updateDebt(state.existingDebt + 200);
el('debt').oninput = () => {
  const v = Number(el('debt').value);
  if (Number.isFinite(v) && v >= 0) updateDebt(v);
};
el('debt').onblur = () => { el('debt').value = String(state.existingDebt); };
el('debtRange').oninput = () => updateDebt(Number(el('debtRange').value));

el('inspectIncome').oninput = () => {
  state = normalizeConfig({ ...state, inspectIncome: Number(el('inspectIncome').value) });
  saveState();
  render();
};

function scrubSvg(clientX) {
  const svg = el('grantSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const t = Math.max(0, Math.min(1, (svgX - 52) / (640 - 52 - 54)));
  const inc = Math.round((500 + t * 13500) / 250) * 250;
  state = normalizeConfig({ ...state, inspectIncome: inc });
  saveState();
  render();
}

el('grantSvg').addEventListener('pointerdown', e => {
  scrubSvg(e.clientX);
});

el('share').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateScenario(state);
  const profileMap = {
    family: t.profileFamily,
    single: t.profileSingle,
    mixed: t.profileMixed
  };
  const loanLabel = state.loanType === 'hdb' ? t.loanHdb : t.loanBank;
  const summary = t.summaryTemplate
    .replace('{profile}', profileMap[state.profile])
    .replace('{income}', formatNum(state.householdIncome))
    .replace('{debt}', formatNum(state.existingDebt))
    .replace('{ehg}', formatNum(res.ehg.amount))
    .replace('{loanType}', loanLabel)
    .replace('{tenure}', String(res.loan.effectiveTenure))
    .replace('{rate}', (res.loan.stressRate * 100).toFixed(1))
    .replace('{loan}', formatNum(res.loan.maxLoan))
    .replace('{rule}', ruleLabel(res.loan.bindingRule, t))
    .replace('{monthly}', formatNum(res.loan.bindingMonthly))
    .replace('{ltv}', String(Math.round(res.loan.ltv * 100)))
    .replace('{price}', formatNum(res.loan.maxFlatPrice));

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: summary });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard?.writeText || typeof document.execCommand === 'function') {
      await copyTextWithFallback(summary);
      showToast(t.shareCopied);
    } else {
      showToast(t.shareFailed);
    }
  } catch {
    showToast(t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Use the existing input domain. Anchor the native step grid at the accepted
// amount so a keyboard step and its reverse preserve any fractional offset.
function syncAmountRange(range, input, value) {
  const low = Number(input.min);
  const high = Number(input.max);
  const step = Number(range.step);
  const valid = Number.isFinite(value) && value >= low && value <= high;
  range.disabled = !valid;
  if (!valid) return;
  const below = Math.floor((value - low) / step + 1e-8);
  const above = Math.floor((high - value) / step + 1e-8);
  range.min = String(Number((value - below * step).toFixed(8)));
  range.max = String(Number((value + above * step).toFixed(8)));
  range.value = String(value);
}

async function copyTextWithFallback(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch (error) {
    const focus = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    try {
      (document.querySelector('dialog:modal') || document.body).append(field);
      field.select();
      if (!document.execCommand('copy')) throw error;
    } finally {
      field.remove();
      focus?.focus({ preventScroll: true });
    }
  }
}
