import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Win95App from "./designs/win95/Win95App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Win95App />
  </StrictMode>
);
