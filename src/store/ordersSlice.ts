import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type OrderStatus = "PENDING" | "ACTIVE" | "FILLED" | "CANCELLED" | "REJECTED";

export interface SwapOrder {
  orderId: string;
  symbol: string;       // e.g. "EUR/USD"
  notional: number;     // trade size
  rate: number;         // current rate
  status: OrderStatus;
  side: "BUY" | "SELL";
  trader: string;
  createdAt: string;    // ISO timestamp
  updatedAt: string;
}

interface OrdersState {
  orders: Record<string, SwapOrder>;
  connected: boolean;
}

const initialState: OrdersState = {
  orders: {},
  connected: false,
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    upsertOrder(state, action: PayloadAction<SwapOrder>) {
      state.orders[action.payload.orderId] = action.payload;
    },
    upsertOrders(state, action: PayloadAction<SwapOrder[]>) {
      for (const order of action.payload) {
        state.orders[order.orderId] = order;
      }
    },
    setConnected(state, action: PayloadAction<boolean>) {
      state.connected = action.payload;
    },
  },
});

export const { upsertOrder, upsertOrders, setConnected } = ordersSlice.actions;
export default ordersSlice.reducer;
