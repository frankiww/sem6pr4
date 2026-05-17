const metrics = {
  successfulTransitions: 0,
  failedTransitions: 0,
  duplicateEvents: 0,
  compensations: 0,
  stepDurations: {}
};

export function incrementSuccessfulTransitions() {
  metrics.successfulTransitions += 1;
}

export function incrementFailedTransitions() {
  metrics.failedTransitions += 1;
}

export function incrementDuplicateEvents() {
  metrics.duplicateEvents += 1;
}

export function incrementCompensations() {
  metrics.compensations += 1;
}

export function recordStepDuration(stepName, durationMs) {
  if (!metrics.stepDurations[stepName]) {
    metrics.stepDurations[stepName] = [];
  }

  metrics.stepDurations[stepName].push(durationMs);
}

export function getMetrics() {
  return structuredClone(metrics);
}