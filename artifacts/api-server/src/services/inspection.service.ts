import { randomUUID } from "crypto";
import { logger } from "../lib/logger";
import { NotFoundError } from "../middlewares/errorHandler";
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

const store = new Map<string, Inspection>();

function isUrgentDefect(inspection: Pick<Inspection, "defectType" | "severity">): boolean {
  return (
    inspection.defectType !== NON_DEFECT &&
    URGENT_SEVERITIES.has(inspection.severity)
  );
}

function emitUrgentAlert(inspection: Inspection): void {
  logger.warn(
    {
      alert: "URGENT_DEFECT_DETECTED",
      inspectionId: inspection.id,
      deviceId: inspection.deviceId,
      surfaceType: inspection.surfaceType,
      defectType: inspection.defectType,
      severity: inspection.severity,
    },
    `URGENT ALERT: ${inspection.severity.toUpperCase()} severity "${inspection.defectType}" detected on device ${inspection.deviceId} — immediate review required`,
  );
}

export function createInspection(input: CreateInspectionInput): Inspection {
  const now = new Date().toISOString();

  const inspection: Inspection = {
    id: randomUUID(),
    deviceId: input.deviceId,
    surfaceType: input.surfaceType,
    defectType: input.defectType,
    severity: input.severity,
    status: "pending_review",
    timestamp: now,
  };

  store.set(inspection.id, inspection);

  if (isUrgentDefect(inspection)) {
    emitUrgentAlert(inspection);
  }

  return inspection;
}

export function getInspection(id: string): Inspection {
  const inspection = store.get(id);
  if (!inspection) {
    throw new NotFoundError(`Inspection '${id}'`);
  }
  return inspection;
}

export function listInspections(filters: ListInspectionsQuery = {}): Inspection[] {
  let results = Array.from(store.values());

  if (filters.status !== undefined) {
    results = results.filter((i) => i.status === filters.status);
  }
  if (filters.severity !== undefined) {
    results = results.filter((i) => i.severity === filters.severity);
  }
  if (filters.deviceId !== undefined) {
    results = results.filter((i) => i.deviceId === filters.deviceId);
  }

  return results.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );
}

export function updateInspectionStatus(
  id: string,
  input: UpdateInspectionStatusInput,
): Inspection {
  const existing = getInspection(id);

  const updated: Inspection = { ...existing, status: input.status };
  store.set(id, updated);

  logger.info(
    { inspectionId: id, previousStatus: existing.status, newStatus: input.status },
    "Inspection status updated",
  );

  return updated;
}

export function getInspectionStats(): {
  total: number;
  byStatus: Record<string, number>;
  bySeverity: Record<string, number>;
  urgentPending: number;
} {
  const all = Array.from(store.values());

  const byStatus: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  let urgentPending = 0;

  for (const inspection of all) {
    byStatus[inspection.status] = (byStatus[inspection.status] ?? 0) + 1;
    bySeverity[inspection.severity] = (bySeverity[inspection.severity] ?? 0) + 1;

    if (
      inspection.status === "pending_review" &&
      isUrgentDefect(inspection)
    ) {
      urgentPending++;
    }
  }

  return { total: all.length, byStatus, bySeverity, urgentPending };
}
