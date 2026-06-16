"use client";

import { useCallback, useMemo, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  ColDef,
  GetRowIdParams,
  GridReadyEvent,
  ModuleRegistry,
  colorSchemeDarkBlue,
  themeQuartz,
} from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

const darkTheme = themeQuartz.withPart(colorSchemeDarkBlue);
import { useAppSelector } from "../store/hooks";
import { SwapOrder } from "../store/ordersSlice";

// Flash cells on value change (AG-Grid community feature)
const FLASH_DURATION = 500;

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "text-green-400",
  PENDING: "text-yellow-400",
  FILLED: "text-blue-400",
  CANCELLED: "text-gray-400",
  REJECTED: "text-red-400",
};

function StatusCellRenderer({ value }: { value: string }) {
  const cls = STATUS_COLORS[value] ?? "";
  return <span className={`font-semibold ${cls}`}>{value}</span>;
}

function RateCellRenderer({ value }: { value: number }) {
  return <span className="font-mono">{value.toFixed(5)}</span>;
}

function NotionalCellRenderer({ value }: { value: number }) {
  return (
    <span className="font-mono">
      {value.toLocaleString("en-US", { maximumFractionDigits: 0 })}
    </span>
  );
}

const columnDefs: ColDef<SwapOrder>[] = [
  { field: "orderId", headerName: "Order ID", width: 130, pinned: "left" },
  { field: "symbol", headerName: "Symbol", width: 110 },
  {
    field: "side",
    headerName: "Side",
    width: 90,
    cellStyle: (p) => ({
      color: p.value === "BUY" ? "#4ade80" : "#f87171",
      fontWeight: "bold",
    }),
  },
  {
    field: "notional",
    headerName: "Notional",
    width: 140,
    cellRenderer: NotionalCellRenderer,
    enableCellChangeFlash: true,
  },
  {
    field: "rate",
    headerName: "Rate",
    width: 120,
    cellRenderer: RateCellRenderer,
    enableCellChangeFlash: true,
  },
  {
    field: "status",
    headerName: "Status",
    width: 120,
    cellRenderer: StatusCellRenderer,
  },
  { field: "trader", headerName: "Trader", width: 130 },
  {
    field: "createdAt",
    headerName: "Created",
    width: 180,
    valueFormatter: (p) => new Date(p.value).toLocaleTimeString(),
  },
  {
    field: "updatedAt",
    headerName: "Updated",
    width: 180,
    valueFormatter: (p) => new Date(p.value).toLocaleTimeString(),
    enableCellChangeFlash: true,
  },
];

export function OrdersGrid() {
  const orders = useAppSelector((s) => Object.values(s.orders.orders));
  const connected = useAppSelector((s) => s.orders.connected);
  const gridRef = useRef<AgGridReact<SwapOrder>>(null);

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,
      filter: true,
      resizable: true,
      cellFlashDuration: FLASH_DURATION,
    }),
    []
  );

  const getRowId = useCallback(
    (params: GetRowIdParams<SwapOrder>) => params.data.orderId,
    []
  );

  const onGridReady = useCallback((event: GridReadyEvent) => {
    event.api.sizeColumnsToFit();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-2 bg-gray-800 border-b border-gray-700">
        <h2 className="text-white font-semibold text-sm uppercase tracking-wide">
          Swap Orders
        </h2>
        <span className="text-gray-400 text-xs">{orders.length} orders</span>
        <div className="ml-auto flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${connected ? "bg-green-400 animate-pulse" : "bg-red-500"}`}
          />
          <span className="text-xs text-gray-400">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>
      <div className="flex-1">
        <AgGridReact<SwapOrder>
          ref={gridRef}
          theme={darkTheme}
          rowData={orders}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          getRowId={getRowId}
          onGridReady={onGridReady}
          animateRows={false}
          suppressRowVirtualisation={false}
          rowBuffer={20}
        />
      </div>
    </div>
  );
}
