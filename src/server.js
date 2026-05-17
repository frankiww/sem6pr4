import http from "node:http";

import { processBookingEvent } from "./bookingService.js";
import { getLivenessStatus, getReadinessStatus } from "./health.js";
import { getMetrics } from "./metrics.js";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  // HEALTH: живость
  if (req.method === "GET" && url.pathname === "/health/live") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(getLivenessStatus()));
    return;
  }

  // HEALTH: готовность
  if (req.method === "GET" && url.pathname === "/health/ready") {
    const status = getReadinessStatus();
    res.statusCode = status.status === "ready" ? 200 : 503;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(status));
    return;
  }

  // METRICS
  if (req.method === "GET" && url.pathname === "/metrics") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(getMetrics()));
    return;
  }

  // PROCESS BOOKING
  if (req.method === "POST" && url.pathname === "/api/bookings/process") {
    try {
      const body = await readJson(req);

      const {
        processKey,
        idempotencyKey,
        correlationId,
        failStep
      } = body;

      const result = await processBookingEvent({
        processKey,
        idempotencyKey,
        correlationId,
        failStep
      });

      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(result));
      return;

    } catch (e) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: e.message }));
      return;
    }
  }

  res.statusCode = 404;
  res.end("Not found");
});

server.listen(3000, () => {
  console.log("Server started on port 3000");
});

// helper
function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";

    req.on("data", chunk => (data += chunk));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}