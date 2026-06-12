/**
 * Mock WebSocket server — simulates Vert.x Event Bus bridge
 * Streams swap order updates and validation alerts to connected clients
 */
import { WebSocketServer } from "ws";

const PORT = 8080;
const SYMBOLS = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CHF", "EUR/GBP", "USD/CAD"];
const TRADERS = ["alice", "bob", "carol", "dave", "eve", "frank", "grace"];
const STATUSES = ["PENDING", "ACTIVE", "FILLED", "CANCELLED", "REJECTED"];
const STATUS_WEIGHTS = [0.1, 0.6, 0.15, 0.1, 0.05]; // weighted distribution

const ALERT_MESSAGES = [
  "Rate deviation exceeds threshold",
  "Notional limit breached",
  "Duplicate order detected",
  "Counterparty credit limit reached",
  "Settlement date mismatch",
  "Invalid trade date",
  "Position limit warning",
];

function weightedStatus() {
  const r = Math.random();
  let cum = 0;
  for (let i = 0; i < STATUSES.length; i++) {
    cum += STATUS_WEIGHTS[i];
    if (r < cum) return STATUSES[i];
  }
  return "ACTIVE";
}

function randomOrder(id) {
  const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  const baseRate = { "EUR/USD": 1.085, "GBP/USD": 1.27, "USD/JPY": 149.5, "AUD/USD": 0.652, "USD/CHF": 0.897, "EUR/GBP": 0.853, "USD/CAD": 1.362 }[symbol] ?? 1.0;
  return {
    orderId: `ORD-${String(id).padStart(6, "0")}`,
    symbol,
    notional: Math.round((Math.random() * 9_900_000 + 100_000) / 1000) * 1000,
    rate: parseFloat((baseRate + (Math.random() - 0.5) * 0.01).toFixed(5)),
    status: weightedStatus(),
    side: Math.random() > 0.5 ? "BUY" : "SELL",
    trader: TRADERS[Math.floor(Math.random() * TRADERS.length)],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// Initialise pool of orders
const ORDER_COUNT = 500;
const orders = new Map();
for (let i = 1; i <= ORDER_COUNT; i++) {
  const o = randomOrder(i);
  orders.set(o.orderId, o);
}

let alertSeq = 0;

const wss = new WebSocketServer({ port: PORT });
console.log(`[mock-ws] listening on ws://localhost:${PORT}`);

wss.on("connection", (ws) => {
  console.log("[mock-ws] client connected");

  // Send full snapshot
  ws.send(JSON.stringify({ type: "SNAPSHOT", payload: Array.from(orders.values()) }));

  // Tick: update random orders every 100ms
  const tickInterval = setInterval(() => {
    if (ws.readyState !== ws.OPEN) return;

    // Update 5-15 orders per tick
    const count = 5 + Math.floor(Math.random() * 10);
    const keys = Array.from(orders.keys());
    for (let i = 0; i < count; i++) {
      const key = keys[Math.floor(Math.random() * keys.length)];
      const order = orders.get(key);
      const symbol = order.symbol;
      const baseRate = { "EUR/USD": 1.085, "GBP/USD": 1.27, "USD/JPY": 149.5, "AUD/USD": 0.652, "USD/CHF": 0.897, "EUR/GBP": 0.853, "USD/CAD": 1.362 }[symbol] ?? 1.0;
      order.rate = parseFloat((baseRate + (Math.random() - 0.5) * 0.01).toFixed(5));
      order.updatedAt = new Date().toISOString();
      // Occasionally change status
      if (Math.random() < 0.05) order.status = weightedStatus();
      orders.set(key, order);
      ws.send(JSON.stringify({ type: "ORDER_UPDATE", payload: { ...order } }));
    }
  }, 100);

  // Alerts: emit a validation alert every 2-5 seconds
  const alertInterval = setInterval(() => {
    if (ws.readyState !== ws.OPEN) return;
    const keys = Array.from(orders.keys());
    const orderId = keys[Math.floor(Math.random() * keys.length)];
    const severities = ["INFO", "WARN", "ERROR"];
    const severityWeights = [0.5, 0.35, 0.15];
    let sev = "INFO";
    const r = Math.random();
    let cum = 0;
    for (let i = 0; i < severities.length; i++) {
      cum += severityWeights[i];
      if (r < cum) { sev = severities[i]; break; }
    }
    const alert = {
      alertId: `ALT-${++alertSeq}`,
      orderId,
      message: ALERT_MESSAGES[Math.floor(Math.random() * ALERT_MESSAGES.length)],
      severity: sev,
      timestamp: new Date().toISOString(),
      acknowledged: false,
    };
    ws.send(JSON.stringify({ type: "ALERT", payload: alert }));
  }, 2000 + Math.random() * 3000);

  ws.on("close", () => {
    clearInterval(tickInterval);
    clearInterval(alertInterval);
    console.log("[mock-ws] client disconnected");
  });
});
