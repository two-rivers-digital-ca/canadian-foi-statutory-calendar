# Canadian FOI Statutory Calendar

Zero-dependency JavaScript/ESM utility for calculating statutory Freedom of Information (FOI / ATIP) response deadlines and provincial statutory holidays across Canadian jurisdictions.

- **Interactive web calculator (no install required):** https://tworiversdigital.ca/tools/foi-deadline-calculator
- **Built by:** [Two Rivers Digital Inc.](https://tworiversdigital.ca/) (Winnipeg, Manitoba · Microsoft Partner ID `7138837`), makers of [CommonWatch FOI](https://commonwatch.ca/)

## Supported Canadian Jurisdictions

| Code | Jurisdiction & Statute | Base Clock | Notes |
|---|---|---|---|
| `on-post2026` | Ontario MFIPPA / FIPPA (July 2026+) | 45 business days | Excludes weekends and *Legislation Act, 2006* s. 88 holidays |
| `on-pre2026` | Ontario MFIPPA / FIPPA (Legacy) | 30 calendar days | Rolls forward when landing on weekend or holiday |
| `fed-atip` | Federal ATIP (*Access to Information Act* / *Privacy Act*) | 30 calendar days | Includes National Day for Truth and Reconciliation and *Interpretation Act* roll-forward |
| `mb-fippa` | Manitoba FIPPA (s. 11(1)) | 45 calendar days | Includes Louis Riel Day, Terry Fox Day, Orange Shirt Day |
| `sk-lafoip` | Saskatchewan FOIP / LAFOIP (s. 7) | 30 calendar days | Includes Family Day (SK) and Saskatchewan Day |
| `bc-fippa` | British Columbia FOIPPA (s. 7) | 30 business days | Excludes weekends and BC statutory holidays |
| `ab-atia` | Alberta FOIP / ATIA (s. 11) | 30 calendar days | Includes Family Day (AB) and Heritage Day |

## Usage

```js
import { calculateFoiDeadline } from "./src/index.js";

const result = calculateFoiDeadline({
  jurisdiction: "on-post2026",
  receivedDate: "2026-12-15",
  extensionDays: 0,
  feeStopDays: 0,
});

console.log(result);
// {
//   jurisdiction: 'on-post2026',
//   regime: 'Ontario MFIPPA / FIPPA (July 2026+)',
//   citation: 'MFIPPA s. 19 / FIPPA s. 26 (45 business days)',
//   receivedDate: '2026-12-15',
//   dueDate: '2027-02-22',
//   unit: 'business',
//   countedDays: 45,
//   calendarSpanDays: 69,
//   rolledFromNonBusinessDay: false,
//   holidaysSkipped: [ ... ]
// }
```

## Run Tests

```bash
npm test
```

## Related Canadian Public-Sector Resources

- [Canadian FOI Statutory Deadline Calculator (Web Tool)](https://tworiversdigital.ca/tools/foi-deadline-calculator)
- [CommonWatch FOI: Police & Government FOI Software on Power Platform](https://commonwatch.ca/)
- [Pre-RFP Guide: Body-Worn Camera FOI Redaction Requirements in Canada](https://tworiversdigital.ca/guides/body-worn-camera-foi-redaction-canada)
- [Canadian Data Residency Reference for Microsoft & AI](https://tworiversdigital.ca/guides/canadian-data-residency-microsoft-ai)

## Legal Notice

This library implements statutory calendar arithmetic for operational planning and software engineering reference. It is not legal advice; always confirm statutory dates against your institution's legal counsel and governing commissioner guidance.

## License

MIT License, Two Rivers Digital Inc.
