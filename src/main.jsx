import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./styles/theme.css";
import { applyTheme, savedTheme } from "./utils/themes";

// the last used theme shows at once, before the settings come from the server
applyTheme(savedTheme());

// the desktop app opens the page from a file, where only HashRouter works
const Router = window.location.protocol === "file:" ? HashRouter : BrowserRouter;

// lets the browser offer "Install app" (only on the deployed website)
if ("serviceWorker" in navigator && window.location.protocol.startsWith("http") && import.meta.env.PROD) {
  navigator.serviceWorker.register("/sw.js");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </StrictMode>
);
