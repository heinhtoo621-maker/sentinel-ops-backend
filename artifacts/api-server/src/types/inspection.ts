import { z } from "zod";

export const SurfaceTypeSchema = z.enum([
  "steel_weld",
  "concrete_slab",
  "composite_panel",
  "aluminum_frame",
  "polymer_coating",
]);

export const DefectTypeSchema = z.enum([
  "crack",
  "porosity",
  "delamination",
  "corrosion",
  "inclusion",
  "none",
]);

export const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);

export const StatusSchema = z.enum(["pending_review", "resolved"]);

export const InspectionSchema = z.object({
  id: z.string().uuid(),
  deviceId: z.string().min(1, "deviceId must not be empty"),
  surfaceType: SurfaceTypeSchema,
  defectType: DefectTypeSchema,
  severity: SeveritySchema,
  status: StatusSchema,
  timestamp: z.string().datetime(),
});

export const CreateInspectionSchema = z.object({
  deviceId: z.string().min(1, "deviceId must not be empty"),
  surfaceType: SurfaceTypeSchema,
  defectType: DefectTypeSchema,
  severity: SeveritySchema,
});

export const UpdateInspectionStatusSchema = z.object({
  status: StatusSchema,
});

export const ListInspectionsQuerySchema = z.object({
  status: StatusSchema.optional(),
  severity: SeveritySchema.optional(),
  deviceId: z.string().optional(),
});

export type Inspection = z.infer<typeof InspectionSchema>;
export type CreateInspectionInput = z.infer<typeof CreateInspectionSchema>;
export type UpdateInspectionStatusInput = z.infer<typeof UpdateInspectionStatusSchema>;
export type ListInspectionsQuery = z.infer<typeof ListInspectionsQuerySchema>;
export type SurfaceType = z.infer<typeof SurfaceTypeSchema>;
export type DefectType = z.infer<typeof DefectTypeSchema>;
export type Severity = z.infer<typeof SeveritySchema>;
export type Status = z.infer<typeof StatusSchema>;
