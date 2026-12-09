import { createBrowserRouter } from "react-router";

import { RootLayout } from "@/layouts/RootLayout";
import { CustomerCreatePage } from "@/pages/CustomerCreatePage";
import { CustomerDetailPage } from "@/pages/CustomerDetailPage";
import { CustomerEditPage } from "@/pages/CustomerEditPage";
import { CustomersPage } from "@/pages/CustomersPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OverviewPage } from "@/pages/OverviewPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: "customers", element: <CustomersPage /> },
      { path: "customers/new", element: <CustomerCreatePage /> },
      { path: "customers/:id", element: <CustomerDetailPage /> },
      { path: "customers/:id/edit", element: <CustomerEditPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
