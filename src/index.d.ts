export type JurisdictionCode =
  | "on-post2026"
  | "on-pre2026"
  | "fed-atip"
  | "mb-fippa"
  | "sk-lafoip"
  | "bc-fippa"
  | "ab-atia";

export interface RegimeDefinition {
  name: string;
  citation: string;
  baseDays: number;
  unit: "business" | "calendar";
  cutoff: string;
  defaultExtensionDays: number;
}

export interface HolidayHit {
  date: string;
  name: string;
}

export interface DeadlineInput {
  jurisdiction: JurisdictionCode;
  receivedDate: string;
  extensionDays?: number;
  feeStopDays?: number;
}

export interface DeadlineResult {
  jurisdiction: JurisdictionCode;
  regime: string;
  citation: string;
  receivedDate: string;
  dueDate: string;
  unit: "business" | "calendar";
  countedDays: number;
  calendarSpanDays: number;
  rolledFromNonBusinessDay: boolean;
  holidaysSkipped: HolidayHit[];
}

export declare const REGIMES: Record<JurisdictionCode, RegimeDefinition>;
export declare function addCalendarDays(dayIso: string, n: number): string;
export declare function diffCalendarDays(aIso: string, bIso: string): number;
export declare function easterSunday(year: number): string;
export declare function victoriaDay(year: number): string;
export declare function getHolidaysForYear(year: number, jurisdiction: JurisdictionCode): Map<string, string>;
export declare function buildHolidayLookup(startIso: string, jurisdiction: JurisdictionCode): Map<string, string>;
export declare function isBusinessDay(dayIso: string, holidays: Map<string, string>): boolean;
export declare function calculateFoiDeadline(input: DeadlineInput): DeadlineResult;
