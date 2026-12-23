"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { AuthLayout, GoogleMark } from "@/components/auth-layout";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const fillDemo = (account: "designer" | "admin") => {
    setEmail(account === "admin" ? "admin@loome.design" : "demo@loome.design");
    setPassword(account === "admin" ? "loome-admin-2026" : "loome-demo-2026");
    toast.success(
      `${account === "admin" ? "Admin" : "Designer"} credentials filled`,
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/studio",
      });
      if (!result.error) {
        toast.success("Welcome back to Loome");
        router.push("/studio");
      } else {
        toast.error(result.error.message || "Could not sign in");
      }
    } catch {
      toast.error("Could not sign in. Check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/studio",
        newUserCallbackURL: "/studio",
      });
      if (result?.error) {
        toast.error(
          result.error.message || "Google sign-in is not configured yet.",
        );
      }
    } catch {
      toast.error(
        "Google sign-in is unavailable. Check the provider configuration.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={submit} className="login-form">
        <label>
          <span>Email address</span>
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <div>
          <label htmlFor="password">Password</label>
          <div className="login-password-field">
            <input
              required
              id="password"
              minLength={8}
              type={show ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShow((value) => !value)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          disabled={loading || googleLoading}
          className="loome-hero-primary-action w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="login-divider">
        <span>or</span>
      </div>

      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={loading || googleLoading}
        className="login-google-button"
      >
        <GoogleMark />{" "}
        {googleLoading ? "Connecting…" : "Sign in with Google"}
      </button>

      <div className="login-demo-actions">
        <span>Fill demo details</span>
        <button type="button" onClick={() => fillDemo("designer")}>
          Designer
        </button>
        <button type="button" onClick={() => fillDemo("admin")}>
          Admin
        </button>
      </div>

      <p className="login-register-copy">
        New to Loome? <Link href="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
