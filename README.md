# Swap Orders Monitor — POC

Real-time swap order visualisation with validation alerts.

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Redux Toolkit** — order + alert state
- **AG-Grid Community** — high-performance ticking grid with `applyTransaction`-style updates via `getRowId`
- **Tailwind CSS** — dark UI
- **Mock WebSocket server** — simulates a Vert.x Event Bus bridge at volume

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the mock WebSocket server

```bash
node mock-ws-server/server.mjs
```

This streams 500 swap orders with 5–15 updates every 100ms (~50–150 updates/sec) plus periodic validation alerts.

### 3. Start Next.js dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

```
Browser
  └── Next.js App (App Router)
        ├── Redux Store
        │     ├── ordersSlice  — keyed map of SwapOrder by orderId
        │     ├── alertsSlice  — list of ValidationAlert (latest 100)
        │     └── wsMiddleware — WebSocket lifecycle, reconnect, message dispatch
        ├── OrdersGrid (AG-Grid)
        │     └── rowData from Redux, getRowId for O(1) updates, cell flash
        └── AlertsPanel
              └── severity-coded list, acknowledge/clear actions
```

## WebSocket Message Protocol

```ts
// Full snapshot on connect
{ type: "SNAPSHOT", payload: SwapOrder[] }

// Incremental update
{ type: "ORDER_UPDATE", payload: SwapOrder }

// Validation alert
{ type: "ALERT", payload: ValidationAlert }
```

## Upgrading to Production

- Replace mock WS server with Vert.x Event Bus WebSocket bridge
- Upgrade AG-Grid to Enterprise + Server-Side Row Model for virtualised server-driven pagination
- Add auth (JWT, handled by BFF)
- Configure `NEXT_PUBLIC_WS_URL` in Vercel environment variables
