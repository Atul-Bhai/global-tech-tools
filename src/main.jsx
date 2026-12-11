import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

if (typeof window !== "undefined") {
  window.addEventListener("error", (event) => {
    if (event?.message) {
      console.error("[Global Tech Tools Runtime Error]:", event.message);
    }
  });

  window.addEventListener("unhandledrejection", (event) => {
    console.error("[Global Tech Tools Unhandled Promise]:", event?.reason);
  });
}

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
} else {
  console.error("[Global Tech Tools]: Target container '#root' was not found in index.html.");
}