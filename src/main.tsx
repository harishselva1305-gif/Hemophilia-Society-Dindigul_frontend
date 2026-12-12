import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import AdminApp from "./admin/AdminApp";
import "./styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("The frontend root element was not found.");
}

const path = window.location.pathname;
const isPortalRoute = path === "/login" || ["/admin", "/recruiter", "/employee"].some((prefix) => path === prefix || path.startsWith(`${prefix}/`));

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    {isPortalRoute ? <AdminApp /> : <App />}
  </React.StrictMode>,
);
