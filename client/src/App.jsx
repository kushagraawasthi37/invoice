import React from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import Home from "./pages/Home.jsx";
import Terms from "./pages/Terms.jsx";
import Privacy from "./pages/Privacy.jsx";
import Refund from "./pages/Refund.jsx";
import Pricing from "./pages/Pricing.jsx";
import DashboardLayout from "./components/DashboardLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import InvoiceForm from "./pages/InvoiceForm.jsx";
import InvoiceDetail from "./pages/InvoiceDetail.jsx";
import Settings from "./pages/Settings.jsx";
import PaymentRequest from "./pages/PaymentRequest.jsx";
import Templates from "./pages/Templates.jsx";
function Router() {
  return /* @__PURE__ */ React.createElement(
    Switch,
    null,
    /* @__PURE__ */ React.createElement(Route, { path: "/", component: Home }),
    /* @__PURE__ */ React.createElement(Route, {
      path: "/terms",
      component: Terms,
    }),
    /* @__PURE__ */ React.createElement(Route, {
      path: "/privacy",
      component: Privacy,
    }),
    /* @__PURE__ */ React.createElement(Route, {
      path: "/refund",
      component: Refund,
    }),
    /* @__PURE__ */ React.createElement(Route, {
      path: "/pricing",
      component: Pricing,
    }),
    /* @__PURE__ */ React.createElement(Route, { path: "/dashboard" }, () =>
      /* @__PURE__ */ React.createElement(
        DashboardLayout,
        null,
        /* @__PURE__ */ React.createElement(Dashboard, null)
      )
    ),
    /* @__PURE__ */ React.createElement(Route, { path: "/invoice/new" }, () =>
      /* @__PURE__ */ React.createElement(
        DashboardLayout,
        null,
        /* @__PURE__ */ React.createElement(InvoiceForm, null)
      )
    ),
    /* @__PURE__ */ React.createElement(Route, { path: "/invoice/:id" }, () =>
      /* @__PURE__ */ React.createElement(
        DashboardLayout,
        null,
        /* @__PURE__ */ React.createElement(InvoiceDetail, null)
      )
    ),
    /* @__PURE__ */ React.createElement(
      Route,
      { path: "/invoice/:id/payment-request" },
      () =>
        /* @__PURE__ */ React.createElement(
          DashboardLayout,
          null,
          /* @__PURE__ */ React.createElement(PaymentRequest, null)
        )
    ),
    /* @__PURE__ */ React.createElement(Route, { path: "/settings" }, () =>
      /* @__PURE__ */ React.createElement(
        DashboardLayout,
        null,
        /* @__PURE__ */ React.createElement(Settings, null)
      )
    ),
    /* @__PURE__ */ React.createElement(Route, { path: "/templates" }, () =>
      /* @__PURE__ */ React.createElement(
        DashboardLayout,
        null,
        /* @__PURE__ */ React.createElement(Templates, null)
      )
    ),
    /* @__PURE__ */ React.createElement(Route, {
      path: "/404",
      component: NotFound,
    }),
    /* @__PURE__ */ React.createElement(Route, { component: NotFound })
  );
}
function App() {
  return /* @__PURE__ */ React.createElement(
    ErrorBoundary,
    null,
    /* @__PURE__ */ React.createElement(
      ThemeProvider,
      { defaultTheme: "light" },
      /* @__PURE__ */ React.createElement(
        TooltipProvider,
        null,
        /* @__PURE__ */ React.createElement(Toaster, null),
        /* @__PURE__ */ React.createElement(Router, null)
      )
    )
  );
}
var stdin_default = App;
export { stdin_default as default };
