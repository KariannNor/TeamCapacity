import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nProvider } from "@/i18n";
import { CapacityProvider } from "@/context/CapacityContext";
import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nProvider>
      <CapacityProvider>
        <App />
      </CapacityProvider>
    </I18nProvider>
  </StrictMode>,
);
