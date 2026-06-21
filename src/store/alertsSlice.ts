import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type AlertSeverity = "INFO" | "WARN" | "ERROR";

export interface ValidationAlert {
  alertId: string;
  orderId: string;
  message: string;
  severity: AlertSeverity;
  timestamp: string;
  acknowledged: boolean;
}

interface AlertsState {
  alerts: ValidationAlert[];
}

const initialState: AlertsState = {
  alerts: [],
};

const alertsSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    addAlert(state, action: PayloadAction<ValidationAlert>) {
      // Keep latest 100 alerts
      state.alerts = [action.payload, ...state.alerts].slice(0, 100);
    },
    acknowledgeAlert(state, action: PayloadAction<string>) {
      const alert = state.alerts.find((a) => a.alertId === action.payload);
      if (alert) alert.acknowledged = true;
    },
    clearAll(state) {
      state.alerts = [];
    },
  },
});

export const { addAlert, acknowledgeAlert, clearAll } = alertsSlice.actions;
export default alertsSlice.reducer;
