import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient, setUnauthorizedHandler } from "@/api/query-client";
import { clearToken } from "@/auth/auth-store";
import { router } from "@/router";

import "./styles/global.css";

// A 401 anywhere (expired token, API restart) logs the user out cleanly.
setUnauthorizedHandler(() => {
  clearToken();
  queryClient.clear();
  void router.navigate("/login");
});

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root container missing in index.html");
}

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
