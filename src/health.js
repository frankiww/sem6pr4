import { getMetrics } from "./metrics.js";

export function getLivenessStatus() {
  return {
    status: "ok"
  };
}

export function getReadinessStatus() {

  const metrics = getMetrics();

  const isReady =
    metrics.failedTransitions < 3;

  return {
    status: isReady ? "ready" : "not_ready",
    failedTransitions: metrics.failedTransitions
  };
}