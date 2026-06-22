import { db, inspectionsTable, type InspectionRow } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { logger } from "../lib/logger";
import { NotFoundError } from "../middlewares/errorHandler";
import { dispatchInspectionAlert } from "../queues/inspectionQueue";
import {
  type Inspection,
  type CreateInspectionInput,
  type UpdateInspectionStatusInput,
  type ListInspectionsQuery,
  type Severity,
  type DefectType,
} from "../types/inspection";

const URGENT_SEVERITIES: ReadonlySet<Severity> = new Set(["high", "critical"]);
const NON_DEFECT: DefectType = "none";

function isUrgentDefect(
  data: Pick<Inspection, "defectType" | "severity">,
): boolean {
  return (
    data.defectType !== NON_DEFECT && URGENT_SEVERITIES.has(data.severity)
  );
}

function rowToInspection(row: InspectionRow): Inspection {
  return {
    id: row.id,
    deviceId: row.deviceId,
    surfaceType: row.surfaceType,
    defectType: row.defectType,
    severity: row.severity,
    status: row.status,
    timestamp: row.timestamp.toISOString(),
  };
}

export async function createInspection(
  input: CreateInspectionInput,
): Promise<Inspection> {
  const [row] = await db
    .insert(inspectionsTable)
    .values({
      deviceId: input.deviceId,
      surfaceType: input.surfaceType,
      defectType: input.defectType,
      severity: input.severity,
    })
    .returning();

  if (!row) throw new Error("Failed to insert inspection record");

  const inspection = rowToInspection(row);

  if (isUrgentDefect(inspection)) {
    const dispatched = await dispatchInspectionAlert({
      inspectionId: inspection.id,
      deviceId: inspection.deviceId,
      surfaceType: inspection.surfaceType,
      defectType: inspection.defectType,
      severity: inspection.severity,
      timestamp: inspection.timestamp,
    });

    if (!dispatched) {
      logger.warn(
        {
          alert: "URGENT_DEFECT_DETECTED",
          inspectionId: inspection.id,
          deviceId: inspection.deviceId,
          surfaceType: inspection.surfaceType,
          defectType: inspection.defectType,
          severity: inspection.severity,
        },
        `URGENT ALERT: ${inspection.severity.toUpperCase()} severity "${inspection.defectType}" on device ${inspection.deviceId} — immediate review required`,
      );
    }
  }

  return inspection;
}

export async function getInspection(id: string): Promise<Inspection> {
  const [row] = await db
    .select()
    .from(inspectionsTable)
    .where(eq(inspectionsTable.id, id))
    .limit(1);

  if (!row) throw new NotFoundError(`Inspection '${id}'`);
  return rowToInspection(row);
}

export async function listInspections(
  filters: ListInspectionsQuery = {},
): Promise<Inspection[]> {
  const conditions = [];

  if (filters.status !== undefined) {
    conditions.push(eq(inspectionsTable.status, filters.status));
  }
  if (filters.severity !== undefined) {
    conditions.push(eq(inspectionsTable.severity, filters.severity));
  }
  if (filters.deviceId !== undefined) {
    conditions.push(eq(inspectionsTable.deviceId, filters.deviceId));
  }

  const rows = await db
    .select()
    .from(inspectionsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(inspectionsTable.timestamp));

  return rows.map(rowToInspection);
}

export async function updateInspectionStatus(
  id: string,
  input: UpdateInspectionStatusInput,
): Promise<Inspection> {
  const existing = await getInspection(id);

  const [updated] = await db
    .update(inspectionsTable)
    .set({ status: input.status })
    .where(eq(inspectionsTable.id, id))
    .returning();

  if (!updated) throw new Error("Failed to update inspection status");

  logger.info(
    {
      inspectionId: id,
      previousStatus: existing.status,
      newStatus: input.status,
    },
    "Inspection status updated",
  );

  return rowToInspection(updated);
}

export async function getInspectionStats(): Promise<{
  total: number;
  byStatus: Record<string, number>;
  bySeverity: Record<string, number>;
  urgentPending: number;
}> {
  const rows = await db.select().from(inspectionsTable);

  const byStatus: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  let urgentPending = 0;

  for (const row of rows) {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
    bySeverity[row.severity] = (bySeverity[row.severity] ?? 0) + 1;

    if (
      row.status === "pending_review" &&
      isUrgentDefect({ defectType: row.defectType, severity: row.severity })
    ) {
      urgentPending++;
    }
  }

  return { total: rows.length, byStatus, bySeverity, urgentPending };
}
