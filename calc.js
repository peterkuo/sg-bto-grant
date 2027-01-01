/* Single-engine adapter for sg-bto-grant powered by calculator-kit.
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 * Preserves full public API compatibility (normalizeConfig, computeEHG, pvFromMonthly,
 * monthlyFromLoan, evaluateScenario, buildCurve, LAW_META, STORAGE_KEYS).
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.sgBtoGrantCalc = api;
    // Classic script global bindings expected by app.js and legacy callers
    for (const [k, v] of Object.entries(api)) {
      if (typeof root[k] === 'undefined') root[k] = v;
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('sg-bto-grant: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const P = DESC.params.sg2026;
  const primaryRuleSet = DESC.ruleSets[0];
  const DEFAULT_EVAL_DATE = '2026-06-01';

  const LAW_META = Object.freeze({
    ruleSetId: primaryRuleSet.id,
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    currency: DESC.format.currency,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    language: 'sg-bto-grant.language',
    stateV1: 'sg-bto-grant.state.v1'
  });

  const EHG_FAMILY_TIERS = Object.freeze(
    P.ehgFamilyRows.map(row => Object.freeze([Number(row.max), Number(row.value)]))
  );

  const MSR_RATIO = Number(P.msrBps) / 10000;
  const TDSR_RATIO = Number(P.tdsrBps) / 10000;
  const HDB_STRESS_RATE = Number(P.hdbByTenure['25'].stressRateBps) / 10000;
  const HDB_ACTUAL_RATE = Number(P.hdbByTenure['25'].actualRateBps) / 10000;
  const BANK_STRESS_RATE = Number(P.bankByTenure['25'].stressRateBps) / 10000;
  const BTO_INCOME_CEILING_FAMILY = Number(P.profileMeta.family.btoCeiling);
  const BTO_INCOME_CEILING_SINGLE = Number(P.profileMeta.single.btoCeiling);

  const SCALE_24 = BigInt(P.scale24);
  const SCALE_26 = BigInt(P.scale26);

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeConfig(raw = {}) {
    const input = raw && typeof raw === 'object' ? raw : {};
    const profile = ['family', 'single', 'mixed'].includes(input.profile) ? input.profile : 'family';
    const loanType = ['hdb', 'bank'].includes(input.loanType) ? input.loanType : 'hdb';
    const tenureYears = [15, 20, 25, 30].includes(Number(input.tenureYears)) ? Number(input.tenureYears) : 25;
    const householdIncome = Math.round(clampNumber(input.householdIncome, 0, 20000, 6500));
    const existingDebt = Math.round(clampNumber(input.existingDebt, 0, 15000, 400));
    const inspectIncome = Math.round(clampNumber(input.inspectIncome, 500, 16000, householdIncome || 6500));
    const continuouslyEmployed12m = input.continuouslyEmployed12m === false || input.continuouslyEmployed12m === 'false'
      ? false
      : true;
    return {
      schemaVersion: 1,
      profile,
      loanType,
      tenureYears,
      householdIncome,
      existingDebt,
      inspectIncome,
      continuouslyEmployed12m
    };
  }

  function toNum(v) {
    return typeof v === 'bigint' ? Number(v) : Number(v);
  }

  function lookupExactFactor(table, years, field) {
    const key = String(Math.round(clampNumber(years, 15, 30, 25)));
    const row = table[key];
    return row ? BigInt(row[field]) : null;
  }

  function pvFromMonthly(monthlyPayment, annualRate, years) {
    const m = Math.max(0, Number(monthlyPayment) || 0);
    const n = Math.max(0, Math.round((Number(years) || 0) * 12));
    if (m <= 0 || n <= 0) return 0;
    const r = Number(annualRate) || 0;
    if (r <= 0) return m * n;
    // Match descriptor annuity factor table for statutory rates/tenures to guarantee zero drift.
    const table = Math.abs(r - HDB_STRESS_RATE) < 1e-9
      ? P.hdbByTenure
      : (Math.abs(r - BANK_STRESS_RATE) < 1e-9 ? P.bankByTenure : null);
    if (table && Object.hasOwn(table, String(years))) {
      const f = lookupExactFactor(table, years, 'pvFactorScaled');
      if (f !== null) {
        const cents = BigInt(Math.round(m * 100));
        return Number((cents * f) / SCALE_26);
      }
    }
    const mr = r / 12;
    return m * ((1 - Math.pow(1 + mr, -n)) / mr);
  }

  function monthlyFromLoan(principal, annualRate, years) {
    const p = Math.max(0, Number(principal) || 0);
    const n = Math.max(0, Math.round((Number(years) || 0) * 12));
    if (p <= 0 || n <= 0) return 0;
    const r = Number(annualRate) || 0;
    if (r <= 0) return p / n;
    const table = Math.abs(r - HDB_ACTUAL_RATE) < 1e-9
      ? P.hdbByTenure
      : (Math.abs(r - BANK_STRESS_RATE) < 1e-9 ? P.bankByTenure : null);
    if (table && Object.hasOwn(table, String(years))) {
      const f = lookupExactFactor(table, years, 'actualPmtFactorScaled');
      if (f !== null) {
        const pBig = BigInt(Math.round(p));
        return Number(CK.divRoundBigInt(pBig * f, SCALE_24, 'HALF_UP'));
      }
    }
    const mr = r / 12;
    return (p * mr) / (1 - Math.pow(1 + mr, -n));
  }

  function evaluateScenario(rawConfig, options = {}) {
    const config = normalizeConfig(rawConfig);
    const evalDate = options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate({
      profile: config.profile,
      loanType: config.loanType,
      tenureYears: String(config.tenureYears),
      householdIncome: String(config.householdIncome),
      existingDebt: String(config.existingDebt),
      continuouslyEmployed12m: config.continuouslyEmployed12m
    }, { evaluationDate: evalDate });

    if (!res || !res.actionsAllowed || !res.snapshot) {
      throw new Error('sg-bto-grant evaluation failed: ' + (res?.reason || 'invalid'));
    }

    const o = res.snapshot.outputs;
    const ehgReason = o.ehgReason;
    const hasNext = Boolean(o.ehgHasNextThreshold);
    const ehgCeiling = toNum(o.ehgCeiling);

    const ehg = {
      amount: toNum(o.ehgAmount),
      ceiling: ehgCeiling,
      maxGrant: toNum(o.ehgMaxGrant),
      btoCeiling: toNum(o.btoCeiling),
      eligible: Boolean(o.ehgEligible),
      reason: ehgReason,
      tierMin: ehgReason === 'no_income' || ehgReason === 'not_employed_12m' ? 0 : toNum(o.ehgTierMin),
      tierMax: ehgReason === 'over_ceiling' ? Infinity : (ehgReason === 'eligible' ? toNum(o.ehgTierMax) : 0),
      nextHigherGrant: hasNext ? toNum(o.ehgNextHigherGrant) : null,
      nextLowerThreshold: hasNext ? toNum(o.ehgNextLowerThreshold) : null,
      headroomToCeiling: toNum(o.headroomToCeiling)
    };

    const loan = {
      loanType: config.loanType,
      stressRate: toNum(o.stressRateBps) / 10000,
      actualRate: toNum(o.actualRateBps) / 10000,
      effectiveTenure: toNum(o.effectiveTenure),
      tenureClamped: Boolean(o.tenureClamped),
      ltv: toNum(o.ltvPct) / 100,
      minCashPct: toNum(o.minCashPct) / 100,
      msrCap: toNum(o.msrCapCents) / 100,
      tdsrTotalCap: toNum(o.tdsrTotalCapCents) / 100,
      tdsrRemaining: toNum(o.tdsrRemainingCents) / 100,
      bindingMonthly: toNum(o.bindingMonthlyCents) / 100,
      bindingRule: o.bindingRule,
      maxLoan: toNum(o.maxLoan),
      actualMonthly: toNum(o.actualMonthly),
      maxFlatPrice: toNum(o.maxFlatPrice),
      totalDownpayment: toNum(o.totalDownpayment),
      minCashDownpayment: toNum(o.minCashDownpayment),
      ehgUsed: toNum(o.ehgUsed),
      remainingCpfOrCash: toNum(o.remainingCpfOrCash)
    };

    return {
      config,
      ehg,
      loan,
      status: o.status,
      ruleSetId: res.snapshot.ruleSetId,
      reviewNotice: res.snapshot.reviewNotice
    };
  }

  function computeEHG(income, profile = 'family', continuouslyEmployed12m = true) {
    const cleanIncome = Math.max(0, Number(income) || 0);
    const res = evaluateScenario({
      profile,
      householdIncome: Math.min(20000, cleanIncome),
      existingDebt: 0,
      loanType: 'hdb',
      tenureYears: 25,
      continuouslyEmployed12m
    });
    return res.ehg;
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

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_EVAL_DATE,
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
  });
});
