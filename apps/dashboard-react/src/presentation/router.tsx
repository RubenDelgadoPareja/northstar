import { createBrowserRouter } from "react-router";

import { RootLayout } from "@/presentation/shell/RootLayout";
import { CustomerCreatePage } from "@/presentation/customers/CustomerCreatePage";
import { CustomerDetailPage } from "@/presentation/customers/CustomerDetailPage";
import { CustomerEditPage } from "@/presentation/customers/CustomerEditPage";
import { CustomersPage } from "@/presentation/customers/CustomersPage";
import { LoginPage } from "@/presentation/login/LoginPage";
import { NotFoundPage } from "@/presentation/NotFoundPage";
import { OverviewPage } from "@/presentation/overview/OverviewPage";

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
