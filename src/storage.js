// текущее состояние брони
const processes = new Map();
// уже обработанные события
const processedEvents = new Map();

export function getProcess(processKey) {
  return processes.get(processKey) ?? null;
}

export function saveProcess(processKey, processData) {
  processes.set(processKey, processData);
}

export function hasProcessedEvent(idempotencyKey) {
  return processedEvents.has(idempotencyKey);
}

export function getProcessedResult(idempotencyKey) {
  return processedEvents.get(idempotencyKey) ?? null;
}

export function saveProcessedResult(idempotencyKey, result) {
  processedEvents.set(idempotencyKey, result);
}