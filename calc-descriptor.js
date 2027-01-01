'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-bto-grant",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "SG-National",
    "taxYear": 2026,
    "effectiveFrom": "2024-08-20",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Housing & Development Board (HDB) · CPF Board · MAS",
    "officialUrl": "https://www.hdb.gov.sg/residential/buying-a-flat/understanding-your-eligibility-and-housing-loan-options/flat-and-grant-eligibility/couples-and-families/enhanced-cpf-housing-grant-families",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Singapore",
    "sources": [
      "HDB Enhanced CPF Housing Grant (EHG) 16-tier schedule effective 20 Aug 2024 (up to S$120,000 family / S$60,000 single or mixed)",
      "CPF Board EHG income ceilings (S$9,000 family / S$4,500 single 35+ / half-income assessment for 1st+2nd timer)",
      "MAS MSR 30%, TDSR 55%, LTV 75% (55% if bank tenure >25y, 10% min cash), and 4.0% bank / 3.0% HDB stress-test floors"
    ],
    "exclusions": [
      "Excludes CPF Housing Grant (Resale) and Proximity Housing Grant (PHG)",
      "Does not pro-rate EHG for remaining lease short of age 95 for the youngest buyer/occupier"
    ],
    "assumptions": [
      "First-timer family/single/mixed profile with whole-SGD average gross monthly income over past 12 months",
      "HDB concessionary loan actual rate 2.6% (CPF OA 2.5% + 0.1%) and 3.0% stress assessment floor; max 25-year tenure"
    ]
  },
  "ruleSets": [
    {
      "id": "sg-ehg-2024-2026",
      "from": "2024-08-20",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2026"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "profile",
      "type": "enum",
      "options": [
        "family",
        "single",
        "mixed"
      ],
      "default": "family",
      "privacy": "public",
      "required": true
    },
    {
      "id": "loanType",
      "type": "enum",
      "options": [
        "hdb",
        "bank"
      ],
      "default": "hdb",
      "privacy": "public",
      "required": true
    },
    {
      "id": "tenureYears",
      "type": "enum",
      "options": [
        "15",
        "20",
        "25",
        "30"
      ],
      "default": "25",
      "privacy": "public",
      "required": true
    },
    {
      "id": "householdIncome",
      "type": "integer",
      "min": "0",
      "max": "20000",
      "default": "6500",
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "existingDebt",
      "type": "integer",
      "min": "0",
      "max": "15000",
      "default": "400",
      "privacy": "private",
      "required": true,
      "slider": true
    },
    {
      "id": "continuouslyEmployed12m",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": false
    }
  ],
  "presets": [
    {
      "id": "default-family-hdb-6500",
      "kind": "synthetic",
      "values": {
        "profile": "family",
        "loanType": "hdb",
        "tenureYears": "25",
        "householdIncome": "6500",
        "existingDebt": "400",
        "continuouslyEmployed12m": true
      }
    },
    {
      "id": "family-max-ehg-1500",
      "kind": "synthetic",
      "values": {
        "profile": "family",
        "loanType": "hdb",
        "tenureYears": "25",
        "householdIncome": "1500",
        "existingDebt": "0",
        "continuouslyEmployed12m": true
      }
    },
    {
      "id": "single-max-ehg-750",
      "kind": "synthetic",
      "values": {
        "profile": "single",
        "loanType": "hdb",
        "tenureYears": "25",
        "householdIncome": "750",
        "existingDebt": "0",
        "continuouslyEmployed12m": true
      }
    },
    {
      "id": "bank-30y-ltv55",
      "kind": "synthetic",
      "values": {
        "profile": "family",
        "loanType": "bank",
        "tenureYears": "30",
        "householdIncome": "8000",
        "existingDebt": "1000",
        "continuouslyEmployed12m": true
      }
    }
  ],
  "params": {
    "sg2026": {
      "ehgFamilyRows": [
        {
          "min": "1",
          "max": "1500",
          "value": "120000",
          "tierMin": "1",
          "tierMax": "1500",
          "nextHigherGrant": "0",
          "nextLowerThreshold": "0",
          "hasPrevTier": false
        },
        {
          "min": "1501",
          "max": "2000",
          "value": "110000",
          "tierMin": "1501",
          "tierMax": "2000",
          "nextHigherGrant": "120000",
          "nextLowerThreshold": "1500",
          "hasPrevTier": true
        },
        {
          "min": "2001",
          "max": "2500",
          "value": "105000",
          "tierMin": "2001",
          "tierMax": "2500",
          "nextHigherGrant": "110000",
          "nextLowerThreshold": "2000",
          "hasPrevTier": true
        },
        {
          "min": "2501",
          "max": "3000",
          "value": "95000",
          "tierMin": "2501",
          "tierMax": "3000",
          "nextHigherGrant": "105000",
          "nextLowerThreshold": "2500",
          "hasPrevTier": true
        },
        {
          "min": "3001",
          "max": "3500",
          "value": "90000",
          "tierMin": "3001",
          "tierMax": "3500",
          "nextHigherGrant": "95000",
          "nextLowerThreshold": "3000",
          "hasPrevTier": true
        },
        {
          "min": "3501",
          "max": "4000",
          "value": "80000",
          "tierMin": "3501",
          "tierMax": "4000",
          "nextHigherGrant": "90000",
          "nextLowerThreshold": "3500",
          "hasPrevTier": true
        },
        {
          "min": "4001",
          "max": "4500",
          "value": "70000",
          "tierMin": "4001",
          "tierMax": "4500",
          "nextHigherGrant": "80000",
          "nextLowerThreshold": "4000",
          "hasPrevTier": true
        },
        {
          "min": "4501",
          "max": "5000",
          "value": "65000",
          "tierMin": "4501",
          "tierMax": "5000",
          "nextHigherGrant": "70000",
          "nextLowerThreshold": "4500",
          "hasPrevTier": true
        },
        {
          "min": "5001",
          "max": "5500",
          "value": "55000",
          "tierMin": "5001",
          "tierMax": "5500",
          "nextHigherGrant": "65000",
          "nextLowerThreshold": "5000",
          "hasPrevTier": true
        },
        {
          "min": "5501",
          "max": "6000",
          "value": "50000",
          "tierMin": "5501",
          "tierMax": "6000",
          "nextHigherGrant": "55000",
          "nextLowerThreshold": "5500",
          "hasPrevTier": true
        },
        {
          "min": "6001",
          "max": "6500",
          "value": "40000",
          "tierMin": "6001",
          "tierMax": "6500",
          "nextHigherGrant": "50000",
          "nextLowerThreshold": "6000",
          "hasPrevTier": true
        },
        {
          "min": "6501",
          "max": "7000",
          "value": "30000",
          "tierMin": "6501",
          "tierMax": "7000",
          "nextHigherGrant": "40000",
          "nextLowerThreshold": "6500",
          "hasPrevTier": true
        },
        {
          "min": "7001",
          "max": "7500",
          "value": "25000",
          "tierMin": "7001",
          "tierMax": "7500",
          "nextHigherGrant": "30000",
          "nextLowerThreshold": "7000",
          "hasPrevTier": true
        },
        {
          "min": "7501",
          "max": "8000",
          "value": "20000",
          "tierMin": "7501",
          "tierMax": "8000",
          "nextHigherGrant": "25000",
          "nextLowerThreshold": "7500",
          "hasPrevTier": true
        },
        {
          "min": "8001",
          "max": "8500",
          "value": "10000",
          "tierMin": "8001",
          "tierMax": "8500",
          "nextHigherGrant": "20000",
          "nextLowerThreshold": "8000",
          "hasPrevTier": true
        },
        {
          "min": "8501",
          "max": "9000",
          "value": "5000",
          "tierMin": "8501",
          "tierMax": "9000",
          "nextHigherGrant": "10000",
          "nextLowerThreshold": "8500",
          "hasPrevTier": true
        }
      ],
      "profileMeta": {
        "family": {
          "ceiling": "9000",
          "maxGrant": "120000",
          "btoCeiling": "14000",
          "incomeScaleNum": "1",
          "grantPct": "100"
        },
        "single": {
          "ceiling": "4500",
          "maxGrant": "60000",
          "btoCeiling": "7000",
          "incomeScaleNum": "2",
          "grantPct": "50"
        },
        "mixed": {
          "ceiling": "9000",
          "maxGrant": "60000",
          "btoCeiling": "14000",
          "incomeScaleNum": "1",
          "grantPct": "50"
        }
      },
      "hdbByTenure": {
        "15": {
          "effectiveTenure": "15",
          "tenureClamped": false,
          "stressRateBps": "300",
          "actualRateBps": "260",
          "ltvPct": "75",
          "minCashPct": "0",
          "pvFactorScaled": "144805471456996049214213426",
          "actualPmtFactorScaled": "6715068441320109340791"
        },
        "20": {
          "effectiveTenure": "20",
          "tenureClamped": false,
          "stressRateBps": "300",
          "actualRateBps": "260",
          "ltvPct": "75",
          "minCashPct": "0",
          "pvFactorScaled": "180310914412473268889454610",
          "actualPmtFactorScaled": "5347880520278539871524"
        },
        "25": {
          "effectiveTenure": "25",
          "tenureClamped": false,
          "stressRateBps": "300",
          "actualRateBps": "260",
          "ltvPct": "75",
          "minCashPct": "0",
          "pvFactorScaled": "210876453339983793603864773",
          "actualPmtFactorScaled": "4536695071966342482596"
        },
        "30": {
          "effectiveTenure": "25",
          "tenureClamped": true,
          "stressRateBps": "300",
          "actualRateBps": "260",
          "ltvPct": "75",
          "minCashPct": "0",
          "pvFactorScaled": "210876453339983793603864773",
          "actualPmtFactorScaled": "4536695071966342482596"
        }
      },
      "bankByTenure": {
        "15": {
          "effectiveTenure": "15",
          "tenureClamped": false,
          "stressRateBps": "400",
          "actualRateBps": "400",
          "ltvPct": "75",
          "minCashPct": "5",
          "pvFactorScaled": "135192148658681219556074727",
          "actualPmtFactorScaled": "7396879256092702593111"
        },
        "20": {
          "effectiveTenure": "20",
          "tenureClamped": false,
          "stressRateBps": "400",
          "actualRateBps": "400",
          "ltvPct": "75",
          "minCashPct": "5",
          "pvFactorScaled": "165021858243503119924433663",
          "actualPmtFactorScaled": "6059803292994186212760"
        },
        "25": {
          "effectiveTenure": "25",
          "tenureClamped": false,
          "stressRateBps": "400",
          "actualRateBps": "400",
          "ltvPct": "75",
          "minCashPct": "5",
          "pvFactorScaled": "189452482974824888834024890",
          "actualPmtFactorScaled": "5278368402977772063932"
        },
        "30": {
          "effectiveTenure": "30",
          "tenureClamped": false,
          "stressRateBps": "400",
          "actualRateBps": "400",
          "ltvPct": "55",
          "minCashPct": "10",
          "pvFactorScaled": "209461240454192564872310632",
          "actualPmtFactorScaled": "4774152954654594923780"
        }
      },
      "msrBps": "3000",
      "tdsrBps": "5500",
      "familyCeilingRef": "9000",
      "nearCeilingBand": "500",
      "scale24": "1000000000000000000000000",
      "scale26": "100000000000000000000000000",
      "ehgLowestFamilyGrant": "5000"
    }
  },
  "nodes": [
    {
      "id": "income",
      "op": "round.clamp",
      "args": [
        "$in.householdIncome"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "20000"
      },
      "errorField": "householdIncome"
    },
    {
      "id": "debt",
      "op": "round.clamp",
      "args": [
        "$in.existingDebt"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "15000"
      },
      "errorField": "existingDebt"
    },
    {
      "id": "ceiling",
      "op": "lookup.exact",
      "args": [
        "$p.profileMeta",
        "$in.profile"
      ],
      "field": "ceiling"
    },
    {
      "id": "maxGrant",
      "op": "lookup.exact",
      "args": [
        "$p.profileMeta",
        "$in.profile"
      ],
      "field": "maxGrant"
    },
    {
      "id": "btoCeiling",
      "op": "lookup.exact",
      "args": [
        "$p.profileMeta",
        "$in.profile"
      ],
      "field": "btoCeiling"
    },
    {
      "id": "incomeScaleNum",
      "op": "lookup.exact",
      "args": [
        "$p.profileMeta",
        "$in.profile"
      ],
      "field": "incomeScaleNum"
    },
    {
      "id": "grantPct",
      "op": "lookup.exact",
      "args": [
        "$p.profileMeta",
        "$in.profile"
      ],
      "field": "grantPct"
    },
    {
      "id": "hasIncome",
      "op": "logic.gt",
      "args": [
        "$n.income",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isWithinCeiling",
      "op": "logic.lte",
      "args": [
        "$n.income",
        "$n.ceiling"
      ]
    },
    {
      "id": "ehgEmployedAndIncome",
      "op": "logic.and",
      "args": [
        "$in.continuouslyEmployed12m",
        "$n.hasIncome"
      ]
    },
    {
      "id": "ehgEligible",
      "op": "logic.and",
      "args": [
        "$n.ehgEmployedAndIncome",
        "$n.isWithinCeiling"
      ]
    },
    {
      "id": "headroomToCeiling",
      "op": "math.sub",
      "args": [
        "$n.ceiling",
        "$n.income"
      ]
    },
    {
      "id": "nearCeiling",
      "op": "logic.lte",
      "args": [
        "$n.headroomToCeiling",
        "$p.nearCeilingBand"
      ]
    },
    {
      "id": "scaledIncomeRaw",
      "op": "math.mul",
      "args": [
        "$n.income",
        "$n.incomeScaleNum"
      ]
    },
    {
      "id": "lookupIncomeMin",
      "op": "math.max",
      "args": [
        {
          "int": "1"
        },
        "$n.scaledIncomeRaw"
      ]
    },
    {
      "id": "lookupIncome",
      "op": "math.min",
      "args": [
        "$p.familyCeilingRef",
        "$n.lookupIncomeMin"
      ]
    },
    {
      "id": "rawFamilyGrant",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "value"
    },
    {
      "id": "rawTierMin",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "tierMin"
    },
    {
      "id": "rawTierMax",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "tierMax"
    },
    {
      "id": "rawNextHigher",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "nextHigherGrant"
    },
    {
      "id": "rawNextLower",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "nextLowerThreshold"
    },
    {
      "id": "rawHasPrevTier",
      "op": "lookup.range",
      "args": [
        "$p.ehgFamilyRows",
        "$n.lookupIncome"
      ],
      "field": "hasPrevTier"
    },
    {
      "id": "scaledGrant",
      "op": "math.mulDivRound",
      "args": [
        "$n.rawFamilyGrant",
        "$n.grantPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ehgAmount",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.scaledGrant",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tierMinEligible",
      "op": "math.divRound",
      "args": [
        "$n.rawTierMin",
        "$n.incomeScaleNum"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "tierMaxEligible",
      "op": "math.divRound",
      "args": [
        "$n.rawTierMax",
        "$n.incomeScaleNum"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "ceilingPlusOne",
      "op": "math.add",
      "args": [
        "$n.ceiling",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "ehgTierMin",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.tierMinEligible",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ehgTierMinFinal",
      "op": "logic.if",
      "args": [
        "$n.isWithinCeiling",
        "$n.ehgTierMin",
        "$n.ceilingPlusOne"
      ]
    },
    {
      "id": "ehgTierMax",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.tierMaxEligible",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "scaledNextHigher",
      "op": "math.mulDivRound",
      "args": [
        "$n.rawNextHigher",
        "$n.grantPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "scaledNextLower",
      "op": "math.divRound",
      "args": [
        "$n.rawNextLower",
        "$n.incomeScaleNum"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "lowestGrantScaled",
      "op": "math.mulDivRound",
      "args": [
        "$p.ehgLowestFamilyGrant",
        "$n.grantPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isOverCeiling",
      "op": "logic.not",
      "args": [
        "$n.isWithinCeiling"
      ]
    },
    {
      "id": "hasNextStep",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.rawHasPrevTier",
        false
      ]
    },
    {
      "id": "nextHigherOut",
      "op": "logic.if",
      "args": [
        "$n.hasNextStep",
        "$n.scaledNextHigher",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextHigherFinal",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.nextHigherOut",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextHigherOverCheck",
      "op": "logic.if",
      "args": [
        "$n.isOverCeiling",
        "$n.lowestGrantScaled",
        "$n.nextHigherFinal"
      ]
    },
    {
      "id": "nextHigherActive",
      "op": "logic.and",
      "args": [
        "$in.continuouslyEmployed12m",
        "$n.hasIncome"
      ]
    },
    {
      "id": "ehgNextHigherGrant",
      "op": "logic.if",
      "args": [
        "$n.nextHigherActive",
        "$n.nextHigherOverCheck",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextLowerEligibleVal",
      "op": "logic.if",
      "args": [
        "$n.rawHasPrevTier",
        "$n.scaledNextLower",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nextLowerOverCheck",
      "op": "logic.if",
      "args": [
        "$n.isOverCeiling",
        "$n.ceiling",
        "$n.nextLowerEligibleVal"
      ]
    },
    {
      "id": "ehgNextLowerThreshold",
      "op": "logic.if",
      "args": [
        "$n.nextHigherActive",
        "$n.nextLowerOverCheck",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ehgHasNextRaw",
      "op": "logic.if",
      "args": [
        "$n.isOverCeiling",
        true,
        "$n.rawHasPrevTier"
      ]
    },
    {
      "id": "ehgHasNextThreshold",
      "op": "logic.and",
      "args": [
        "$n.nextHigherActive",
        "$n.ehgHasNextRaw"
      ]
    },
    {
      "id": "reasonIfIncome",
      "op": "logic.if",
      "args": [
        "$n.isWithinCeiling",
        {
          "literal": "eligible"
        },
        {
          "literal": "over_ceiling"
        }
      ]
    },
    {
      "id": "reasonIfEmployed",
      "op": "logic.if",
      "args": [
        "$n.hasIncome",
        "$n.reasonIfIncome",
        {
          "literal": "no_income"
        }
      ]
    },
    {
      "id": "ehgReason",
      "op": "logic.if",
      "args": [
        "$in.continuouslyEmployed12m",
        "$n.reasonIfEmployed",
        {
          "literal": "not_employed_12m"
        }
      ]
    },
    {
      "id": "isHdb",
      "op": "logic.eq",
      "args": [
        "$in.loanType",
        {
          "literal": "hdb"
        }
      ]
    },
    {
      "id": "hdbEffTenure",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "effectiveTenure"
    },
    {
      "id": "bankEffTenure",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "effectiveTenure"
    },
    {
      "id": "effectiveTenure",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbEffTenure",
        "$n.bankEffTenure"
      ]
    },
    {
      "id": "hdbClamped",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "tenureClamped"
    },
    {
      "id": "bankClamped",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "tenureClamped"
    },
    {
      "id": "tenureClamped",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbClamped",
        "$n.bankClamped"
      ]
    },
    {
      "id": "hdbStressBps",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "stressRateBps"
    },
    {
      "id": "bankStressBps",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "stressRateBps"
    },
    {
      "id": "stressRateBps",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbStressBps",
        "$n.bankStressBps"
      ]
    },
    {
      "id": "hdbActualBps",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "actualRateBps"
    },
    {
      "id": "bankActualBps",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "actualRateBps"
    },
    {
      "id": "actualRateBps",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbActualBps",
        "$n.bankActualBps"
      ]
    },
    {
      "id": "hdbLtvPct",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "ltvPct"
    },
    {
      "id": "bankLtvPct",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "ltvPct"
    },
    {
      "id": "ltvPct",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbLtvPct",
        "$n.bankLtvPct"
      ]
    },
    {
      "id": "hdbMinCashPct",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "minCashPct"
    },
    {
      "id": "bankMinCashPct",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "minCashPct"
    },
    {
      "id": "minCashPct",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbMinCashPct",
        "$n.bankMinCashPct"
      ]
    },
    {
      "id": "hdbPvFactor",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "pvFactorScaled"
    },
    {
      "id": "bankPvFactor",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "pvFactorScaled"
    },
    {
      "id": "pvFactorScaled",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbPvFactor",
        "$n.bankPvFactor"
      ]
    },
    {
      "id": "hdbPmtFactor",
      "op": "lookup.exact",
      "args": [
        "$p.hdbByTenure",
        "$in.tenureYears"
      ],
      "field": "actualPmtFactorScaled"
    },
    {
      "id": "bankPmtFactor",
      "op": "lookup.exact",
      "args": [
        "$p.bankByTenure",
        "$in.tenureYears"
      ],
      "field": "actualPmtFactorScaled"
    },
    {
      "id": "actualPmtFactorScaled",
      "op": "logic.if",
      "args": [
        "$n.isHdb",
        "$n.hdbPmtFactor",
        "$n.bankPmtFactor"
      ]
    },
    {
      "id": "incomeCents",
      "op": "math.mul",
      "args": [
        "$n.income",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "debtCents",
      "op": "math.mul",
      "args": [
        "$n.debt",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "msrCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.incomeCents",
        "$p.msrBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tdsrTotalCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.incomeCents",
        "$p.tdsrBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tdsrRemRawCents",
      "op": "math.sub",
      "args": [
        "$n.tdsrTotalCapCents",
        "$n.debtCents"
      ]
    },
    {
      "id": "tdsrRemainingCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.tdsrRemRawCents"
      ]
    },
    {
      "id": "bindingMonthlyCents",
      "op": "math.min",
      "args": [
        "$n.msrCapCents",
        "$n.tdsrRemainingCents"
      ]
    },
    {
      "id": "isBindingZero",
      "op": "logic.lte",
      "args": [
        "$n.bindingMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isTdsrLess",
      "op": "logic.lt",
      "args": [
        "$n.tdsrRemainingCents",
        "$n.msrCapCents"
      ]
    },
    {
      "id": "msrMinusTdsr",
      "op": "math.sub",
      "args": [
        "$n.tdsrRemainingCents",
        "$n.msrCapCents"
      ]
    },
    {
      "id": "isEqualBound",
      "op": "logic.lt",
      "args": [
        "$n.msrMinusTdsr",
        {
          "int": "50"
        }
      ]
    },
    {
      "id": "ruleNonZero2",
      "op": "logic.if",
      "args": [
        "$n.isEqualBound",
        {
          "literal": "equal"
        },
        {
          "literal": "msr"
        }
      ]
    },
    {
      "id": "ruleNonZero1",
      "op": "logic.if",
      "args": [
        "$n.isTdsrLess",
        {
          "literal": "tdsr"
        },
        "$n.ruleNonZero2"
      ]
    },
    {
      "id": "bindingRule",
      "op": "logic.if",
      "args": [
        "$n.isBindingZero",
        {
          "literal": "zero"
        },
        "$n.ruleNonZero1"
      ]
    },
    {
      "id": "maxLoan",
      "op": "math.mulDivRound",
      "args": [
        "$n.bindingMonthlyCents",
        "$n.pvFactorScaled",
        "$p.scale26"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "actualMonthly",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxLoan",
        "$n.actualPmtFactorScaled",
        "$p.scale24"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxFlatPrice",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxLoan",
        {
          "int": "100"
        },
        "$n.ltvPct"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "totalDownRaw",
      "op": "math.sub",
      "args": [
        "$n.maxFlatPrice",
        "$n.maxLoan"
      ]
    },
    {
      "id": "totalDownpayment",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.totalDownRaw"
      ]
    },
    {
      "id": "minCashDownpayment",
      "op": "math.mulDivRound",
      "args": [
        "$n.maxFlatPrice",
        "$n.minCashPct",
        {
          "int": "100"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "cpfOrCashRaw",
      "op": "math.sub",
      "args": [
        "$n.totalDownpayment",
        "$n.minCashDownpayment"
      ]
    },
    {
      "id": "cpfOrCashPortion",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cpfOrCashRaw"
      ]
    },
    {
      "id": "ehgUsed",
      "op": "math.min",
      "args": [
        "$n.ehgAmount",
        "$n.cpfOrCashPortion"
      ]
    },
    {
      "id": "remainingCpfOrCash",
      "op": "math.sub",
      "args": [
        "$n.cpfOrCashPortion",
        "$n.ehgUsed"
      ]
    },
    {
      "id": "noIncome",
      "op": "logic.lte",
      "args": [
        "$n.income",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isBlocked",
      "op": "logic.or",
      "args": [
        "$n.noIncome",
        "$n.isBindingZero"
      ]
    },
    {
      "id": "isTdsrBound",
      "op": "logic.eq",
      "args": [
        "$n.bindingRule",
        {
          "literal": "tdsr"
        }
      ]
    },
    {
      "id": "st4",
      "op": "logic.if",
      "args": [
        "$n.nearCeiling",
        {
          "literal": "near_ceiling"
        },
        {
          "literal": "ok"
        }
      ]
    },
    {
      "id": "st3",
      "op": "logic.if",
      "args": [
        "$n.isTdsrBound",
        {
          "literal": "tdsr_bound"
        },
        "$n.st4"
      ]
    },
    {
      "id": "st2",
      "op": "logic.if",
      "args": [
        "$n.ehgEligible",
        "$n.st3",
        {
          "literal": "over_ehg"
        }
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.isBlocked",
        {
          "literal": "blocked"
        },
        "$n.st2"
      ]
    }
  ],
  "outputs": [
    {
      "id": "ehgAmount",
      "ref": "$n.ehgAmount",
      "type": "money"
    },
    {
      "id": "ehgCeiling",
      "ref": "$n.ceiling",
      "type": "money"
    },
    {
      "id": "ehgMaxGrant",
      "ref": "$n.maxGrant",
      "type": "money"
    },
    {
      "id": "btoCeiling",
      "ref": "$n.btoCeiling",
      "type": "money"
    },
    {
      "id": "ehgEligible",
      "ref": "$n.ehgEligible",
      "type": "boolean"
    },
    {
      "id": "ehgReason",
      "ref": "$n.ehgReason",
      "type": "string"
    },
    {
      "id": "ehgTierMin",
      "ref": "$n.ehgTierMinFinal",
      "type": "money"
    },
    {
      "id": "ehgTierMax",
      "ref": "$n.ehgTierMax",
      "type": "money"
    },
    {
      "id": "ehgNextHigherGrant",
      "ref": "$n.ehgNextHigherGrant",
      "type": "money"
    },
    {
      "id": "ehgNextLowerThreshold",
      "ref": "$n.ehgNextLowerThreshold",
      "type": "money"
    },
    {
      "id": "ehgHasNextThreshold",
      "ref": "$n.ehgHasNextThreshold",
      "type": "boolean"
    },
    {
      "id": "headroomToCeiling",
      "ref": "$n.headroomToCeiling",
      "type": "integer"
    },
    {
      "id": "effectiveTenure",
      "ref": "$n.effectiveTenure",
      "type": "integer"
    },
    {
      "id": "tenureClamped",
      "ref": "$n.tenureClamped",
      "type": "boolean"
    },
    {
      "id": "stressRateBps",
      "ref": "$n.stressRateBps",
      "type": "integer"
    },
    {
      "id": "actualRateBps",
      "ref": "$n.actualRateBps",
      "type": "integer"
    },
    {
      "id": "ltvPct",
      "ref": "$n.ltvPct",
      "type": "integer"
    },
    {
      "id": "minCashPct",
      "ref": "$n.minCashPct",
      "type": "integer"
    },
    {
      "id": "msrCapCents",
      "ref": "$n.msrCapCents",
      "type": "integer"
    },
    {
      "id": "tdsrTotalCapCents",
      "ref": "$n.tdsrTotalCapCents",
      "type": "integer"
    },
    {
      "id": "tdsrRemainingCents",
      "ref": "$n.tdsrRemainingCents",
      "type": "integer"
    },
    {
      "id": "bindingMonthlyCents",
      "ref": "$n.bindingMonthlyCents",
      "type": "integer"
    },
    {
      "id": "bindingRule",
      "ref": "$n.bindingRule",
      "type": "string"
    },
    {
      "id": "maxLoan",
      "ref": "$n.maxLoan",
      "type": "money"
    },
    {
      "id": "actualMonthly",
      "ref": "$n.actualMonthly",
      "type": "money"
    },
    {
      "id": "maxFlatPrice",
      "ref": "$n.maxFlatPrice",
      "type": "money"
    },
    {
      "id": "totalDownpayment",
      "ref": "$n.totalDownpayment",
      "type": "money"
    },
    {
      "id": "minCashDownpayment",
      "ref": "$n.minCashDownpayment",
      "type": "money"
    },
    {
      "id": "ehgUsed",
      "ref": "$n.ehgUsed",
      "type": "money"
    },
    {
      "id": "remainingCpfOrCash",
      "ref": "$n.remainingCpfOrCash",
      "type": "money"
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "string"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "ehgAmount",
          "maxLoan",
          "maxFlatPrice"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "profile",
      "loanType",
      "tenureYears"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SG-EHG-FAMILY-1500-MAX",
      "SG-EHG-FAMILY-9000-MIN",
      "SG-EHG-FAMILY-9500-OVER",
      "SG-EHG-SINGLE-750-MAX",
      "SG-EHG-SINGLE-4600-OVER",
      "SG-EHG-MIXED-3000",
      "SG-EHG-UNEMPLOYED-12M",
      "SG-LOAN-FAMILY-6500-MSR",
      "SG-LOAN-FAMILY-6500-TDSR",
      "SG-LOAN-BANK-30Y-LTV55"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "slider"
    ],
    "deferredUiCapabilities": {
      "slider": "Legacy sg-bto-grant UI preserves syncAmountRange slider alignment & SVG scrub curve, verified in Playwright smoke & visual checks."
    },
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
