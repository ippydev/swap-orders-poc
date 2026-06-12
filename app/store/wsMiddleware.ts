"use client";

import { Middleware } from "@reduxjs/toolkit";
import { upsertOrder, upsertOrders, setConnected } from "./ordersSlice";
import { addAlert } from "./alertsSlice";
import type { AppDispatch } from "./store";

let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8080";

function connect(dispatch: AppDispatch) {
  if (socket) return;

  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    dispatch(setConnected(true));
    console.log("[WS] connected");
  };

  socket.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      switch (msg.type) {
        case "SNAPSHOT":
          dispatch(upsertOrders(msg.payload));
          break;
        case "ORDER_UPDATE":
          dispatch(upsertOrder(msg.payload));
          break;
        case "ALERT":
          dispatch(addAlert(msg.payload));
          break;
      }
    } catch (e) {
      console.error("[WS] parse error", e);
    }
  };

  socket.onclose = () => {
    socket = null;
    dispatch(setConnected(false));
    console.log("[WS] disconnected — reconnecting in 3s");
    reconnectTimer = setTimeout(() => connect(dispatch), 3000);
  };

  socket.onerror = (err) => {
    console.error("[WS] error", err);
    socket?.close();
  };
}

export const wsMiddleware: Middleware = (store) => (next) => (action) => {
  // Trigger connection on first action (app init)
  if (!socket && typeof window !== "undefined") {
    connect(store.dispatch as AppDispatch);
  }
  return next(action);
};
