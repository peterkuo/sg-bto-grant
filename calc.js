'use strict';

// Singapore HDB Enhanced CPF Housing Grant (EHG, Aug 2024 - 2026) & MAS MSR/TDSR Engine.
// Pure math module: zero DOM dependencies, usable in browser and Node tests.

const EHG_FAMILY_TIERS = Object.freeze([
  [1500, 120000],
  [2000, 110000],
  [2500, 105000],
  [3000, 95000],
  [3500, 90000],
  [4000, 80000],
  [4500, 70000],
  [5000, 65000],
  [5500, 55000],
  [6000, 50000],
  [6500, 40000],
  [7000, 30000],
  [7500, 25000],
  [8000, 20000],
  [8500, 10000],
  [9000, 5000]
]);

const MSR_RATIO = 0.30;
const TDSR_RATIO = 0.55;
const HDB_STRESS_RATE = 0.03;
const HDB_ACTUAL_RATE = 0.026;
const BANK_STRESS_RATE = 0.04;
const BTO_INCOME_CEILING_FAMILY = 14000;
const BTO_INCOME_CEILING_SINGLE = 7000;

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(raw = {}) {
  const profile = ['family', 'single', 'mixed'].includes(raw.profile) ? raw.profile : 'family';
  const loanType = ['hdb', 'bank'].includes(raw.loanType) ? raw.loanType : 'hdb';
  const tenureYears = [15, 20, 25, 30].includes(Number(raw.tenureYears)) ? Number(raw.tenureYears) : 25;
  const householdIncome = Math.round(clampNumber(raw.householdIncome, 0, 20000, 6500));
  const existingDebt = Math.round(clampNumber(raw.existingDebt, 0, 15000, 400));
  const inspectIncome = Math.round(clampNumber(raw.inspectIncome, 500, 16000, householdIncome || 6500));
  return {
    schemaVersion: 1,
    profile,
    loanType,
    tenureYears,
    householdIncome,
    existingDebt,
    inspectIncome
  };
}

function computeEHG(income, profile = 'family') {
  const cleanIncome = Math.max(0, Number(income) || 0);
  const isSingle = profile === 'single';
  const isMixed = profile === 'mixed';
  const ceiling = isSingle ? 4500 : 9000;
  const maxGrant = isSingle || isMixed ? 60000 : 120000;
  const btoCeiling = isSingle ? BTO_INCOME_CEILING_SINGLE : BTO_INCOME_CEILING_FAMILY;

  if (cleanIncome <= 0) {
    return {
      amount: 0,
      ceiling,
      maxGrant,
      btoCeiling,
      eligible: false,
      reason: 'no_income',
      tierMin: 0,
      tierMax: 0,
      nextHigherGrant: null,
      nextLowerThreshold: null,
      headroomToCeiling: ceiling
    };
  }

  // Singles use half the income brackets and half the grant amounts.
  // First-Timer + Second-Timer couples assess half of combined income on the Singles scale
  // (equivalent to full combined income on family brackets with half grant amount).
  const scaleFactor = isSingle ? 0.5 : 1;
  const grantFactor = isSingle || isMixed ? 0.5 : 1;

  for (let i = 0; i < EHG_FAMILY_TIERS.length; i++) {
    const [rawCap, rawGrant] = EHG_FAMILY_TIERS[i];
    const cap = rawCap * scaleFactor;
    const prevCap = i === 0 ? 0 : EHG_FAMILY_TIERS[i - 1][0] * scaleFactor;
    const grant = Math.round(rawGrant * grantFactor);
    if (cleanIncome <= cap) {
      const prevGrant = i > 0 ? Math.round(EHG_FAMILY_TIERS[i - 1][1] * grantFactor) : null;
      return {
        amount: grant,
        ceiling,
        maxGrant,
        btoCeiling,
        eligible: true,
        reason: 'eligible',
        tierMin: i === 0 ? 1 : prevCap + 1,
        tierMax: cap,
        nextHigherGrant: prevGrant,
        nextLowerThreshold: i > 0 ? prevCap : null,
        headroomToCeiling: ceiling - cleanIncome
      };
    }
  }

  return {
    amount: 0,
    ceiling,
    maxGrant,
    btoCeiling,
    eligible: false,
    reason: 'over_ceiling',
    tierMin: ceiling + 1,
    tierMax: Infinity,
    nextHigherGrant: Math.round(EHG_FAMILY_TIERS[EHG_FAMILY_TIERS.length - 1][1] * grantFactor),
    nextLowerThreshold: ceiling,
    headroomToCeiling: ceiling - cleanIncome
  };
}

function pvFromMonthly(monthlyPayment, annualRate, years) {
  const m = Math.max(0, Number(monthlyPayment) || 0);
  const n = Math.max(0, Math.round((Number(years) || 0) * 12));
  if (m <= 0 || n <= 0) return 0;
  const r = (Number(annualRate) || 0) / 12;
  if (r <= 0) return m * n;
  return m * ((1 - Math.pow(1 + r, -n)) / r);
}

function monthlyFromLoan(principal, annualRate, years) {
  const p = Math.max(0, Number(principal) || 0);
  const n = Math.max(0, Math.round((Number(years) || 0) * 12));
  if (p <= 0 || n <= 0) return 0;
  const r = (Number(annualRate) || 0) / 12;
  if (r <= 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

function evaluateScenario(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const ehg = computeEHG(config.householdIncome, config.profile);

  const isHdb = config.loanType === 'hdb';
  const stressRate = isHdb ? HDB_STRESS_RATE : BANK_STRESS_RATE;
  const actualRate = isHdb ? HDB_ACTUAL_RATE : BANK_STRESS_RATE;
  const effectiveTenure = isHdb ? Math.min(25, config.tenureYears) : config.tenureYears;
  const tenureClamped = isHdb && config.tenureYears > 25;

  // MAS LTV limit: 75% up to 25y; Bank loans >25y drop to 55% LTV (10% min cash).
  const ltv = !isHdb && effectiveTenure > 25 ? 0.55 : 0.75;
  const minCashPct = isHdb ? 0 : (ltv < 0.75 ? 0.10 : 0.05);

  const roundCents = x => Math.round(x * 100) / 100;
  const msrCap = roundCents(config.householdIncome * MSR_RATIO);
  const tdsrTotalCap = roundCents(config.householdIncome * TDSR_RATIO);
  const tdsrRemaining = roundCents(Math.max(0, tdsrTotalCap - config.existingDebt));
  const bindingMonthly = roundCents(Math.max(0, Math.min(msrCap, tdsrRemaining)));

  let bindingRule = 'msr';
  if (bindingMonthly <= 0) bindingRule = 'zero';
  else if (tdsrRemaining < msrCap) bindingRule = 'tdsr';
  else if (Math.abs(tdsrRemaining - msrCap) < 0.5) bindingRule = 'equal';

  const maxLoan = Math.floor(pvFromMonthly(bindingMonthly, stressRate, effectiveTenure));
  const actualMonthly = Math.round(monthlyFromLoan(maxLoan, actualRate, effectiveTenure));
  const maxFlatPrice = ltv > 0 ? Math.floor(maxLoan / ltv) : 0;
  const totalDownpayment = Math.max(0, maxFlatPrice - maxLoan);
  const minCashDownpayment = Math.ceil(maxFlatPrice * minCashPct);
  const cpfOrCashPortion = Math.max(0, totalDownpayment - minCashDownpayment);
  const ehgUsed = Math.min(ehg.amount, cpfOrCashPortion);
  const remainingCpfOrCash = Math.max(0, cpfOrCashPortion - ehgUsed);

  let status = 'ok';
  if (config.householdIncome <= 0 || bindingMonthly <= 0) status = 'blocked';
  else if (!ehg.eligible) status = 'over_ehg';
  else if (bindingRule === 'tdsr') status = 'tdsr_bound';
  else if (ehg.headroomToCeiling <= 500) status = 'near_ceiling';

  return {
    config,
    ehg,
    loan: {
      loanType: config.loanType,
      stressRate,
      actualRate,
      effectiveTenure,
      tenureClamped,
      ltv,
      minCashPct,
      msrCap,
      tdsrTotalCap,
      tdsrRemaining,
      bindingMonthly,
      bindingRule,
      maxLoan,
      actualMonthly,
      maxFlatPrice,
      totalDownpayment,
      minCashDownpayment,
      ehgUsed,
      remainingCpfOrCash
    },
    status
  };
}

function buildCurve(rawConfig) {
  const config = normalizeConfig(rawConfig);
  const points = [];
  for (let inc = 500; inc <= 14000; inc += 250) {
    const res = evaluateScenario({ ...config, householdIncome: inc });
    points.push({
      income: inc,
      ehg: res.ehg.amount,
      maxLoan: res.loan.maxLoan,
      maxPrice: res.loan.maxFlatPrice,
      bindingMonthly: res.loan.bindingMonthly,
      bindingRule: res.loan.bindingRule
    });
  }
  return points;
}

if (typeof module !== 'undefined') {
  module.exports = {
    EHG_FAMILY_TIERS,
    MSR_RATIO,
    TDSR_RATIO,
    HDB_STRESS_RATE,
    HDB_ACTUAL_RATE,
    BANK_STRESS_RATE,
    BTO_INCOME_CEILING_FAMILY,
    BTO_INCOME_CEILING_SINGLE,
    normalizeConfig,
    computeEHG,
    pvFromMonthly,
    monthlyFromLoan,
    evaluateScenario,
    buildCurve
  };
}
