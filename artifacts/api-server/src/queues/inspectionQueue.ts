import { Queue, type ConnectionOptions } from "bullmq";
import { logger } from "../lib/logger";

export interface InspectionAlertJobData {
  inspectionId: string;
  deviceId: string;
  surfaceType: string;
  defectType: string;
  severity: string;
  timestamp: string;
}

export const INSPECTION_ALERT_QUEUE = "inspection:alerts";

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
    logger.warn("Invalid REDIS_URL format — Redis features disabled");
    return null;
  }
}

type AlertQueue = Queue<InspectionAlertJobData>;
let _alertQueue: AlertQueue | null = null;

export function getInspectionAlertQueue(): AlertQueue | null {
  if (_alertQueue) return _alertQueue;

  const connection = getBullMQConnection();
  if (!connection) {
    logger.warn(
      "REDIS_URL not configured — inspection alert queue disabled",
    );
    return null;
  }

  const queue = new Queue<InspectionAlertJobData>(INSPECTION_ALERT_QUEUE, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 2_000 },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 500 },
    },
  });

  queue.on("error", (err) =>
    logger.error({ err }, "Inspection alert queue error"),
  );

  _alertQueue = queue;
  logger.info("Inspection alert queue initialised");
  return _alertQueue;
}

export async function dispatchInspectionAlert(
  data: InspectionAlertJobData,
): Promise<boolean> {
  const queue = getInspectionAlertQueue();
  if (!queue) return false;

  try {
    const job = await queue.add("urgent-alert", data, {
      priority: data.severity === "critical" ? 1 : 2,
    });
    logger.info(
      {
        jobId: job.id,
        inspectionId: data.inspectionId,
        severity: data.severity,
      },
      "Inspection alert dispatched to queue",
    );
    return true;
  } catch (err) {
    logger.error(
      { err, inspectionId: data.inspectionId },
      "Failed to enqueue inspection alert",
    );
    return false;
  }
}
