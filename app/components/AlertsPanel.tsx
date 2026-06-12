"use client";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { acknowledgeAlert, clearAll, ValidationAlert } from "../store/alertsSlice";

const SEVERITY_STYLES: Record<string, string> = {
  ERROR: "border-red-500 bg-red-950 text-red-300",
  WARN: "border-yellow-500 bg-yellow-950 text-yellow-300",
  INFO: "border-blue-500 bg-blue-950 text-blue-300",
};

const SEVERITY_BADGE: Record<string, string> = {
  ERROR: "bg-red-600 text-white",
  WARN: "bg-yellow-500 text-black",
  INFO: "bg-blue-600 text-white",
};

function AlertRow({ alert }: { alert: ValidationAlert }) {
  const dispatch = useAppDispatch();
  const styles = SEVERITY_STYLES[alert.severity] ?? "border-gray-500 bg-gray-900 text-gray-300";
  const badge = SEVERITY_BADGE[alert.severity] ?? "bg-gray-600 text-white";

  return (
    <div
      className={`border-l-4 rounded p-3 mb-2 ${styles} ${alert.acknowledged ? "opacity-40" : ""}`}
    >
      <div className="flex items-start gap-2">
        <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${badge} shrink-0 mt-0.5`}>
          {alert.severity}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium break-words">{alert.message}</p>
          <p className="text-xs opacity-60 mt-1">
            Order: {alert.orderId} · {new Date(alert.timestamp).toLocaleTimeString()}
          </p>
        </div>
        {!alert.acknowledged && (
          <button
            onClick={() => dispatch(acknowledgeAlert(alert.alertId))}
            className="text-xs opacity-60 hover:opacity-100 shrink-0 mt-0.5 underline"
          >
            ack
          </button>
        )}
      </div>
    </div>
  );
}

export function AlertsPanel() {
  const dispatch = useAppDispatch();
  const alerts = useAppSelector((s) => s.alerts.alerts);
  const unacknowledged = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 border-b border-gray-700 shrink-0">
        <h2 className="text-white font-semibold text-sm uppercase tracking-wide">
          Validation Alerts
        </h2>
        {unacknowledged > 0 && (
          <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {unacknowledged}
          </span>
        )}
        <button
          onClick={() => dispatch(clearAll())}
          className="ml-auto text-xs text-gray-400 hover:text-white"
        >
          Clear all
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {alerts.length === 0 ? (
          <p className="text-gray-500 text-sm text-center mt-8">No alerts</p>
        ) : (
          alerts.map((alert) => <AlertRow key={alert.alertId} alert={alert} />)
        )}
      </div>
    </div>
  );
}
