import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/okas.css";
import "./styles/okas-admin.css";
import "./styles/student-app.css";
import "./styles/student-rail.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
