# LAW-SPEC: Singapore HDB Enhanced CPF Housing Grant (EHG) (`sg-bto-grant`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-bto-grant`
- **Jurisdiction**: Singapore (SG — Housing & Development Board / HDB)
- **Statute / Scheme**: HDB Enhanced CPF Housing Grant (EHG) — Enhanced August 2024 Schedule in Force 2026 (Up to S$120,000 Family / S$60,000 Single; S$9,000 / S$4,500 Income Ceilings)
- **Active Law Window**: `2024-08-20` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SGD (S$); exact statutory grant tier amounts in whole SGD.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Housing & Development Board (HDB) | Enhanced CPF Housing Grant (EHG) for First-Timer Families and Singles (Up to S$120,000 / S$60,000) | https://www.hdb.gov.sg/residential/buying-a-flat/understanding-your-eligibility-and-housing-loan-options/flat-and-grant-eligibility/couples-and-families/enhanced-cpf-housing-grant-families |
| S2 | Central Provident Fund Board (CPF) | CPF Housing Grants for HDB Flats — EHG Income Tiers & Lease Coverage Rules | https://www.cpf.gov.sg/member/home-ownership/using-your-cpf-to-buy-a-home/cpf-housing-grants-for-hdb-flats |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `applicantType` | enum | `family` \| `single` | `family` | First-timer family (`<= S$9,000` ceiling, max `S$120,000`) or first-timer single aged 35+ (`<= S$4,500` ceiling, max `S$60,000`). |
| `monthlyHouseholdIncomeSgd` | number | `>= 0` | `5000` | Average gross monthly household income over the past 12 months of continuous employment. |
| `continuouslyEmployed12m` | boolean | `true` \| `false` | `true` | At least one applicant must be continuously employed for 12 months prior to HFE/flat application. |

### 3.2 Core Statutory Constants (Enhanced EHG 2024–2026, S1, S2)
1. **Family EHG Ceiling & Range**: Gross monthly household income `<= S$9,000`; grant ranges from **`S$120,000`** (`<= S$1,500`) down to **`S$5,000`** (`S$8,501–S$9,000`); `> S$9,000` -> `S$0`.
2. **Single (Age 35+) EHG Ceiling & Range**: Gross monthly income `<= S$4,500`; grant ranges from **`S$60,000`** (`<= S$750`) down to **`S$2,500`** (`S$4,251–S$4,500`); `> S$4,500` -> `S$0`.
3. **Remaining Lease Rule**: Full grant requires remaining lease to cover youngest buyer/occupier to age 95; otherwise pro-rated.

### 3.3 Exact Calculation Algorithm
```text
if not continuouslyEmployed12m:
  ehgSgd = 0
elif applicantType == 'family':
  ehgSgd = (monthlyHouseholdIncomeSgd > 9000) ? 0 : lookupFamilyEhgTier(monthlyHouseholdIncomeSgd) # max 120000, min 5000
else:
  ehgSgd = (monthlyHouseholdIncomeSgd > 4500) ? 0 : lookupSingleEhgTier(monthlyHouseholdIncomeSgd) # max 60000, min 2500
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Family income S$1,500 -> max EHG = S$120,000)**: `applicantType=family, monthlyHouseholdIncomeSgd=1500, continuouslyEmployed12m=true, ehgSgd=120000` (S1).
2. **Case 2 (Family income S$9,000 exact ceiling -> min EHG = S$5,000)**: `applicantType=family, monthlyHouseholdIncomeSgd=9000, continuouslyEmployed12m=true, ehgSgd=5000` (S1).
3. **Case 3 (Family income S$9,500 exceeds S$9,000 ceiling -> S$0)**: `applicantType=family, monthlyHouseholdIncomeSgd=9500, continuouslyEmployed12m=true, ehgSgd=0` (S1).
4. **Case 4 (Single age 35+ income S$750 -> max single EHG = S$60,000)**: `applicantType=single, monthlyHouseholdIncomeSgd=750, continuouslyEmployed12m=true, ehgSgd=60000` (S1).
5. **Case 5 (Single age 35+ income S$4,600 exceeds S$4,500 ceiling -> S$0)**: `applicantType=single, monthlyHouseholdIncomeSgd=4600, continuouslyEmployed12m=true, ehgSgd=0` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore HDB Enhanced CPF Housing Grant (EHG) 2026 ceilings (S$9,000 family / S$4,500 single) and max grants (S$120,000 / S$60,000) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 2024-2026 EHG ceilings (S$9k/S$4.5k), max grants (S$120k/S$60k), and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
