import { noiseLevels } from "../lib/model.ts";
import { zonedParts, zonedTime, type DayType, type NoiseFeedback, type NoiseLevel } from "../lib/noise.ts";

/**
 * Generated noise estimates for REAL venues (Module 8+ real-data increment).
 * The samples are not observations: they are derived from a profile (Google Popular Times busyness or a
 * team member's description), stored with is_synthetic = 1, and shown in the UI as "Generated estimate".
 */

const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
type WeekdayName = typeof weekdayNames[number];

export interface RealNoiseProfile {
  workspace_id: number;
  source_reference: string;
  /** Explicit level per Pacific hour, by day type (used for the team-described Sofia profile). */
  levels?: Partial<Record<DayType, Record<string, NoiseLevel>>>;
  /** Popular Times busyness (0-100) per Pacific hour, by weekday. */
  busyness?: Partial<Record<WeekdayName, Record<string, number>>>;
}

export interface RealNoiseProfiles {
  busynessToNoise: { quietBelow: number; livelyFrom: number };
  venues: RealNoiseProfile[];
}

export function busynessToNoise(percent: number, thresholds = { quietBelow: 40, livelyFrom: 70 }): NoiseLevel {
  return percent < thresholds.quietBelow ? "Quiet" : percent < thresholds.livelyFrom ? "Moderate" : "Lively";
}

function validHours(table: unknown, check: (value: unknown) => boolean, label: string): void {
  if (!table || typeof table !== "object" || Array.isArray(table)) throw new Error(`${label} must be an object of hours.`);
  for (const [hour, value] of Object.entries(table)) {
    if (!/^(?:[0-9]|1[0-9]|2[0-3])$/.test(hour)) throw new Error(`${label}: invalid hour "${hour}".`);
    if (!check(value)) throw new Error(`${label}: invalid value at hour ${hour}.`);
  }
}

export function validateProfiles(input: unknown): RealNoiseProfiles {
  if (!input || typeof input !== "object") throw new Error("Profiles must be an object.");
  const { busynessToNoise: thresholds, venues } = input as Partial<RealNoiseProfiles>;
  if (!thresholds || !(thresholds.quietBelow > 0 && thresholds.quietBelow < thresholds.livelyFrom && thresholds.livelyFrom <= 100)) throw new Error("Invalid busynessToNoise thresholds.");
  if (!Array.isArray(venues)) throw new Error("venues must be an array.");
  const seen = new Set<number>();
  for (const venue of venues) {
    if (!Number.isSafeInteger(venue.workspace_id) || venue.workspace_id < 1 || seen.has(venue.workspace_id)) throw new Error("Invalid or duplicate workspace_id.");
    seen.add(venue.workspace_id);
    if (typeof venue.source_reference !== "string" || !venue.source_reference.trim() || venue.source_reference.length > 4000) throw new Error(`Venue ${venue.workspace_id}: invalid source_reference.`);
    if (Boolean(venue.levels) === Boolean(venue.busyness)) throw new Error(`Venue ${venue.workspace_id}: give exactly one of levels or busyness.`);
    for (const [key, table] of Object.entries(venue.levels ?? {})) {
      if (key !== "Weekday" && key !== "Weekend") throw new Error(`Venue ${venue.workspace_id}: invalid day type "${key}".`);
      validHours(table, value => (noiseLevels as readonly unknown[]).includes(value), `Venue ${venue.workspace_id} ${key}`);
    }
    for (const [key, table] of Object.entries(venue.busyness ?? {})) {
      if (!(weekdayNames as readonly string[]).includes(key)) throw new Error(`Venue ${venue.workspace_id}: invalid weekday "${key}".`);
      validHours(table, value => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100, `Venue ${venue.workspace_id} ${key}`);
    }
  }
  return input as RealNoiseProfiles;
}

/** One sample per profiled open hour (at :30 Pacific time) for each of the 7 days before `now`. IDs start at 1. */
export function generateRealEstimates(profiles: RealNoiseProfiles, now = new Date()): NoiseFeedback[] {
  if (!Number.isFinite(now.getTime())) throw new Error("Invalid reference date.");
  const today = zonedParts(now);
  const records: NoiseFeedback[] = [];
  for (const venue of profiles.venues) {
    for (let back = 7; back >= 1; back--) {
      const day = new Date(Date.UTC(today.year, today.month - 1, today.day - back));
      const weekday = weekdayNames[day.getUTCDay()];
      const dayType: DayType = weekday === "Sat" || weekday === "Sun" ? "Weekend" : "Weekday";
      const hours: [string, NoiseLevel][] = venue.levels
        ? Object.entries(venue.levels[dayType] ?? {})
        : Object.entries(venue.busyness?.[weekday] ?? {}).filter(([, percent]) => percent > 0)
          .map(([hour, percent]) => [hour, busynessToNoise(percent, profiles.busynessToNoise)]);
      for (const [hour, level] of hours.sort((first, second) => Number(first[0]) - Number(second[0]))) {
        const observed = zonedTime(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), Number(hour), 30);
        records.push({
          id: records.length + 1, workspace_id: venue.workspace_id, noise_level: level,
          observed_at: observed.toISOString(), submitted_at: new Date(observed.getTime() + 60_000).toISOString(),
          source_type: "synthetic", is_synthetic: 1, review_status: "approved", source_reference: venue.source_reference,
        });
      }
    }
  }
  return records;
}
