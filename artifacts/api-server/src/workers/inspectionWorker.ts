import { Worker, type Job, type ConnectionOptions } from "bullmq";
import { logger } from "../lib/logger";
import {
  INSPECTION_ALERT_QUEUE,
  type InspectionAlertJobData,
} from "../queues/inspectionQueue";

function getBullMQConnection(): ConnectionOptions | null {
  const url = process.env["REDIS_URL"];
  if (!url) return null;

  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || "6379", 10),
      password: parsed.password || undefined,
      username: parsed.username || undefined,
      tls: parsed.protocol === "rediss:" ? {} : undefined,
    };
  } catch {
    return null;
  }
}

async function processInspectionAlert(
  job: Job<InspectionAlertJobData>,
): Promise<void> {
  const {
    inspectionId,
    deviceId,
    defectType,
    severity,
    surfaceType,
    timestamp,
  } = job.data;

  logger.warn(
    {
      jobId: job.id,
      attempt: job.attemptsMade + 1,
      inspectionId,
      deviceId,
      defectType,
      severity,
      surfaceType,
      timestamp,
    },
    `[Worker] Processing urgent inspection alert — ${severity.toUpperCase()} ${defectType} on ${surfaceType} (device: ${deviceId})`,
  );

  // ── Extension points ──────────────────────────────────────────────────────
  // 1. Push notification to PagerDuty / OpsGenie / Slack
  // 2. Update device maintenance schedule in CMMS
  // 3. Trigger automated re-inspection protocol
  // 4. Write structured entry to compliance audit log
  // 5. Notify assigned maintenance engineer via email / SMS
  // ──────────────────────────────────────────────────────────────────────────
}

type AlertWorker = Worker<InspectionAlertJobData>;
let _worker: AlertWorker | null = null;

export function startInspectionWorker(): AlertWorker | null {
  const connection = getBullMQConnection();
  if (!connection) {
    logger.warn(
      "Redis unavailable — inspection alert background worker not started",
    );
    return null;
  }

  const worker = new Worker<InspectionAlertJobData>(
    INSPECTION_ALERT_QUEUE,
    processInspectionAlert,
    { connection, concurrency: 5 },
  );

  worker.on("completed", (job) =>
    logger.info({ jobId: job.id }, "Inspection alert job completed"),
  );
  worker.on("failed", (job, err) =>
    logger.error({ jobId: job?.id, err }, "Inspection alert job failed"),
  );
  worker.on("error", (err) =>
    logger.error({ err }, "Inspection alert worker error"),
  );

  _worker = worker;
  logger.info("Inspection alert worker started");
  return _worker;
}

export async function stopInspectionWorker(): Promise<void> {
  if (_worker) {
    await _worker.close();
    _worker = null;
    logger.info("Inspection alert worker stopped");
  }
}
