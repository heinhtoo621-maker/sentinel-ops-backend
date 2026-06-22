import {
  pgTable,
  pgEnum,
  text,
  uuid,
  timestamp,
} from "drizzle-orm/pg-core";

export const surfaceTypeEnum = pgEnum("surface_type", [
  "steel_weld",
  "concrete_slab",
  "composite_panel",
  "aluminum_frame",
  "polymer_coating",
]);

export const defectTypeEnum = pgEnum("defect_type", [
  "crack",
  "porosity",
  "delamination",
  "corrosion",
  "inclusion",
  "none",
]);

export const severityEnum = pgEnum("severity", [
  "low",
  "medium",
  "high",
  "critical",
]);

export const inspectionStatusEnum = pgEnum("inspection_status", [
  "pending_review",
  "resolved",
]);

export const inspectionsTable = pgTable("inspections", {
  id: uuid("id").primaryKey().defaultRandom(),
  deviceId: text("device_id").notNull(),
  surfaceType: surfaceTypeEnum("surface_type").notNull(),
  defectType: defectTypeEnum("defect_type").notNull(),
  severity: severityEnum("severity").notNull(),
  status: inspectionStatusEnum("status").notNull().default("pending_review"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type InspectionRow = typeof inspectionsTable.$inferSelect;
export type InsertInspectionRow = typeof inspectionsTable.$inferInsert;
