import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import RetroApp from "./designs/retro/RetroApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RetroApp />
  </StrictMode>
);
