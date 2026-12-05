import type { Workspace } from "./model.ts";

export const dayTypes = ["Weekday", "Weekend"] as const;
export const timePeriods = ["Morning", "Afternoon", "Evening"] as const;
export const sourceTypes = ["synthetic", "field_observation", "user_feedback"] as const;
export const reviewStatuses = ["pending", "approved", "rejected"] as const;
export type DayType = typeof dayTypes[number];
export type TimePeriod = typeof timePeriods[number];
export type NoiseLevel = NonNullable<Workspace["noise_level"]>;
export interface NoiseFeedback {
  id: number;
  workspace_id: number;
  noise_level: NoiseLevel;
  observed_at: string;
  submitted_at: string;
  source_type: typeof sourceTypes[number];
  is_synthetic: 0 | 1;
  review_status: typeof reviewStatuses[number];
  source_reference: string | null;
}
export type ConfidenceLabel = "Insufficient Data" | "Low Confidence" | "Medium Confidence" | "Higher Sample Confidence";
export interface NoiseEstimate {
  workspaceId: number;
  estimatedNoiseLevel: NoiseLevel | null;
  sampleCount: number;
  confidenceLabel: ConfidenceLabel;
  timePeriod: TimePeriod;
  dayType: DayType;
  calculatedAt: string;
  lastUpdated: string | null;
  dataSource: "synthetic" | "real" | "mixed" | "none";
  isSynthetic: boolean;
  historyDays: number;
  average: number | null;
}
export const historicalNotice = "Estimated from historical feedback — not a real-time measurement.";
export const syntheticNotice = "Based on synthetic demonstration data.";
export const estimatedNotice = "Based on generated estimates (see the source note), not individual on-site observations.";

/** All catalog venues are in Palo Alto, so day types and periods follow local Pacific time (PST/PDT). */
export const appTimeZone = "America/Los_Angeles";
export const timeZoneLabel = "Pacific Time";

const zonedFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: appTimeZone, hourCycle: "h23", weekday: "short",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
});

export interface ZonedParts { year: number; month: number; day: number; hour: number; minute: number; second: number; weekday: string }

/** Wall-clock parts of an instant in Pacific time. Throws RangeError for an invalid date. */
export function zonedParts(date: Date): ZonedParts {
  const parts = Object.fromEntries(zonedFormatter.formatToParts(date).map(part => [part.type, part.value]));
  return {
    year: Number(parts.year), month: Number(parts.month), day: Number(parts.day),
    hour: Number(parts.hour) % 24, minute: Number(parts.minute), second: Number(parts.second), weekday: parts.weekday,
  };
}

/** The UTC instant for a Pacific wall-clock time (month is 1-12). Handles PST/PDT. */
export function zonedTime(year: number, month: number, day: number, hour: number, minute = 0): Date {
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let instant = target;
  for (let pass = 0; pass < 2; pass++) {
    const wall = zonedParts(new Date(instant));
    instant += target - Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second);
  }
  return new Date(instant);
}

/** "2026-12-05 09:30 PT" for display. */
export function formatPacific(iso: string): string {
  const parts = zonedParts(new Date(iso));
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)} ${pad(parts.hour)}:${pad(parts.minute)} PT`;
}

export function classifyDay(date: Date): DayType {
  return ["Sat", "Sun"].includes(zonedParts(date).weekday) ? "Weekend" : "Weekday";
}

export function classifyPeriod(date: Date): TimePeriod | null {
  const hour = zonedParts(date).hour;
  return hour < 6 ? null : hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";
}