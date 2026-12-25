import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// Drawn at once, before the page has finished loading: the browser can then open it at
// `/#contact`, or put the visitor back where they were after a reload.
flushSync(() =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
