import { useEffect } from "react";
import { store } from "./store/store";
import { connectWs } from "./store/wsMiddleware";
import { OrdersGrid } from "./components/OrdersGrid";
import { AlertsPanel } from "./components/AlertsPanel";

export function App() {
  useEffect(() => {
    connectWs(store.dispatch);
  }, []);

  return (
    <div className="flex flex-col h-screen font-mono bg-gray-950 text-white antialiased" style={{ fontFamily: "'Geist Mono', monospace" }}>
      <header className="bg-gray-900 border-b border-gray-700 px-6 py-3 shrink-0">
        <h1 className="text-white font-bold text-lg tracking-tight">
          📊 Swap Orders Monitor <span className="text-gray-500 font-normal text-sm ml-2">POC</span>
        </h1>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <OrdersGrid />
        </div>
        <div className="w-80 border-l border-gray-700 overflow-hidden">
          <AlertsPanel />
        </div>
      </div>
    </div>
  );
}
