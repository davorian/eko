// main.tsx.template
import { StrictMode, lazy, Suspense } from "react";
 import { createRoot } from "react-dom/client";
 import { BrowserRouter } from "react-router-dom"; 
 import { init } from "@module-federation/runtime";

init({
  name: "web-host",
  remotes: [
 {
      name: "web-design-system",
      entry: `${process.env.REMOTE_BASE_URL}:4201/remoteEntry.js?v=${+Date.now()}`,
 },
 {
      name: "web-auth",
      entry: `${process.env.REMOTE_BASE_URL}:4202/remoteEntry.js?v=${+Date.now()}`,
 }
 ]
 });

import('./bootstrap');