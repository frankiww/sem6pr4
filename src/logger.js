function now() {
  return new Date().toISOString();
}

export function logTransition(correlationId, fromState, toState) {
  console.log(
    `[${now()}] [${correlationId}] transition ${fromState} -> ${toState}`
  );
}

export function logDuplicate(correlationId, idempotencyKey) {
  console.log(
    `[${now()}] [${correlationId}] duplicate event ignored (${idempotencyKey})`
  );
}

export function logCompensation(correlationId, processKey) {
  console.log(
    `[${now()}] [${correlationId}] compensation executed for process ${processKey}`
  );
}

export function logError(correlationId, message) {
  console.log(
    `[${now()}] [${correlationId}] error ${message}`
  );
}