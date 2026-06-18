"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { connectWs } from "./store/wsMiddleware";

function WsInitializer() {
  useEffect(() => {
    connectWs(store.dispatch);
  }, []);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <WsInitializer />
      {children}
    </Provider>
  );
}
