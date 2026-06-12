"use client";

import { OrdersGrid } from "./components/OrdersGrid";
import { AlertsPanel } from "./components/AlertsPanel";

export default function Home() {
  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-700 px-6 py-3 shrink-0">
        <h1 className="text-white font-bold text-lg tracking-tight">
          📊 Swap Orders Monitor <span className="text-gray-500 font-normal text-sm ml-2">POC</span>
        </h1>
      </header>

      {/* Main layout: grid left, alerts right */}
      <div className="flex flex-1 overflow-hidden">
        {/* Orders grid — takes remaining space */}
        <div className="flex-1 overflow-hidden">
          <OrdersGrid />
        </div>

        {/* Alerts panel — fixed width sidebar */}
        <div className="w-80 border-l border-gray-700 overflow-hidden">
          <AlertsPanel />
        </div>
      </div>
    </div>
  );
}
