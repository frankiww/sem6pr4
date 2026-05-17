import {
  getProcess,
  saveProcess,
  hasProcessedEvent,
  getProcessedResult,
  saveProcessedResult
} from "./storage.js";

import {
  STATES,
  getNextState,
  getCompensationState
} from "./stateMachine.js";

import {
  logTransition,
  logDuplicate,
  logCompensation,
  logError
} from "./logger.js";

import {
  incrementSuccessfulTransitions,
  incrementFailedTransitions,
  incrementDuplicateEvents,
  incrementCompensations,
  recordStepDuration
} from "./metrics.js";

export async function processBookingEvent({
  processKey,
  idempotencyKey,
  correlationId,
  failStep
}) {

  // 1. Проверка идемпотентности

  if (hasProcessedEvent(idempotencyKey)) {
    incrementDuplicateEvents();
    logDuplicate(correlationId, idempotencyKey);
    return getProcessedResult(idempotencyKey);
  }

  // 2. Получение или создание процесса

  let process =
    getProcess(processKey) ??
    {
      processKey,
      state: STATES.NEW
    };

  try {

    // 3. Последовательно выполняем шаги

    while (process.state !== STATES.COMPLETED) {

      const currentState = process.state;
      const nextState = getNextState(currentState);

      if (!nextState) {
        break;
      }

      // Замер времени шага
      const startedAt = Date.now();

      // Симуляция сбоя
      if (nextState === failStep) {

        throw new Error(`Step failed: ${nextState}`);
      }

      // Переход состояния
      process.state = nextState;

      saveProcess(processKey, process);
      logTransition(correlationId, currentState, nextState);
      incrementSuccessfulTransitions();

      const duration = Date.now() - startedAt;
      recordStepDuration(nextState, duration);
    }

    // 4. Успешный результат

    const result = {
      success: true,
      process
    };

    saveProcessedResult(idempotencyKey, result);

    return result;

  } catch (e) {

    incrementFailedTransitions();
    logError(correlationId, e.message);

    // 5. Компенсация

    const compensationState =
      getCompensationState(process.state);

    if (compensationState === STATES.COMPENSATED) {

      process.state = STATES.COMPENSATED;
      saveProcess(processKey, process);
      incrementCompensations();
      logCompensation(correlationId, processKey);

    } else {

      process.state = STATES.FAILED;
      saveProcess(processKey, process);
    }

    const result = {
      success: false,
      process,
      error: e.message
    };

    saveProcessedResult(idempotencyKey, result);

    return result;
  }
}