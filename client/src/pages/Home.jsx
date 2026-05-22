import React from "react";
import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
function Home() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState("login");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const login = trpc.auth.login.useMutation({
    onSuccess: () => navigate("/dashboard"),
    onError: e => toast.error(e.message),
  });
  const register = trpc.auth.register.useMutation({
    onSuccess: () => navigate("/dashboard"),
    onError: e => toast.error(e.message),
  });
  const handleLogin = e => {
    e.preventDefault();
    if (!loginData.email || !loginData.password)
      return toast.error("Please fill in all fields");
    login.mutate(loginData);
  };
  const handleSignup = e => {
    e.preventDefault();
    if (!signupData.name || !signupData.email || !signupData.password)
      return toast.error("Please fill in all fields");
    if (signupData.password.length < 8)
      return toast.error("Password must be at least 8 characters");
    register.mutate(signupData);
  };
  const isLoading = login.isPending || register.isPending;
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className:
        "min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 to-slate-900 p-4",
    },
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "w-full max-w-md space-y-6" },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "text-center space-y-2" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex justify-center" },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "bg-primary/10 p-3 rounded-2xl" },
            /* @__PURE__ */ React.createElement(FileText, {
              className: "w-8 h-8 text-primary",
            })
          )
        ),
        /* @__PURE__ */ React.createElement(
          "h1",
          { className: "text-3xl font-bold text-white" },
          "InvoiceFlow"
        ),
        /* @__PURE__ */ React.createElement(
          "p",
          { className: "text-slate-400" },
          "NDIS-Compliant Invoice Management"
        )
      ),
      /* @__PURE__ */ React.createElement(
        Card,
        { className: "p-6 space-y-5 bg-slate-900 border-slate-800" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex rounded-lg bg-slate-800 p-1" },
          /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => setTab("login"),
              className: `flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === "login" ? "bg-white text-slate-900" : "text-slate-400 hover:text-white"}`,
            },
            "Sign In"
          ),
          /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => setTab("signup"),
              className: `flex-1 py-2 rounded-md text-sm font-medium transition-colors ${tab === "signup" ? "bg-white text-slate-900" : "text-slate-400 hover:text-white"}`,
            },
            "Sign Up"
          )
        ),
        tab === "login" &&
          /* @__PURE__ */ React.createElement(
            "form",
            { onSubmit: handleLogin, className: "space-y-4" },
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "space-y-1.5" },
              /* @__PURE__ */ React.createElement(
                Label,
                { className: "text-slate-300" },
                "Email"
              ),
              /* @__PURE__ */ React.createElement(Input, {
                type: "email",
                placeholder: "you@example.com",
                value: loginData.email,
                onChange: e =>
                  setLoginData({ ...loginData, email: e.target.value }),
                className:
                  "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500",
                disabled: isLoading,
              })
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "space-y-1.5" },
              /* @__PURE__ */ React.createElement(
                Label,
                { className: "text-slate-300" },
                "Password"
              ),
              /* @__PURE__ */ React.createElement(Input, {
                type: "password",
                placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022",
                value: loginData.password,
                onChange: e =>
                  setLoginData({ ...loginData, password: e.target.value }),
                className:
                  "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500",
                disabled: isLoading,
              })
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              { type: "submit", className: "w-full", disabled: isLoading },
              isLoading
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : null,
              "Sign In"
            )
          ),
        tab === "signup" &&
          /* @__PURE__ */ React.createElement(
            "form",
            { onSubmit: handleSignup, className: "space-y-4" },
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "space-y-1.5" },
              /* @__PURE__ */ React.createElement(
                Label,
                { className: "text-slate-300" },
                "Full Name"
              ),
              /* @__PURE__ */ React.createElement(Input, {
                type: "text",
                placeholder: "Jane Smith",
                value: signupData.name,
                onChange: e =>
                  setSignupData({ ...signupData, name: e.target.value }),
                className:
                  "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500",
                disabled: isLoading,
              })
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "space-y-1.5" },
              /* @__PURE__ */ React.createElement(
                Label,
                { className: "text-slate-300" },
                "Email"
              ),
              /* @__PURE__ */ React.createElement(Input, {
                type: "email",
                placeholder: "you@example.com",
                value: signupData.email,
                onChange: e =>
                  setSignupData({ ...signupData, email: e.target.value }),
                className:
                  "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500",
                disabled: isLoading,
              })
            ),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "space-y-1.5" },
              /* @__PURE__ */ React.createElement(
                Label,
                { className: "text-slate-300" },
                "Password"
              ),
              /* @__PURE__ */ React.createElement(Input, {
                type: "password",
                placeholder: "Min. 8 characters",
                value: signupData.password,
                onChange: e =>
                  setSignupData({ ...signupData, password: e.target.value }),
                className:
                  "bg-slate-800 border-slate-700 text-white placeholder:text-slate-500",
                disabled: isLoading,
              })
            ),
            /* @__PURE__ */ React.createElement(
              Button,
              { type: "submit", className: "w-full", disabled: isLoading },
              isLoading
                ? /* @__PURE__ */ React.createElement(Loader2, {
                    className: "w-4 h-4 animate-spin mr-2",
                  })
                : null,
              "Create Account"
            )
          )
      ),
      /* @__PURE__ */ React.createElement(
        "p",
        { className: "text-center text-slate-500 text-sm" },
        "\u2713 NDIS-compliant \xA0\xB7\xA0 \u2713 Secure \xA0\xB7\xA0 \u2713 Australian owned \xA0\xB7\xA0 ",
        /* @__PURE__ */ React.createElement(
          "a",
          { href: "/pricing", className: "hover:underline" },
          "Pricing"
        )
      )
    )
  );
}
export { Home as default };
