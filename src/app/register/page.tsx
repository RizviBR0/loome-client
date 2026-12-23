"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { AuthLayout, GoogleMark } from "@/components/auth-layout";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/studio",
      });
      if (!result.error) {
        toast.success("Your Loome account is ready");
        router.push("/studio");
      } else {
        toast.error(result.error.message || "Could not create account");
      }
    } catch {
      toast.error("Could not create account. Check the details and try again.");
    } finally {
      setLoading(false);
    }
  };

  const continueWithGoogle = async () => {
    setGoogleLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/studio",
        newUserCallbackURL: "/studio",
      });
      if (result?.error)
        toast.error(
          result.error.message || "Google registration is not configured.",
        );
    } catch {
      toast.error(
        "Google registration is unavailable. Check the provider configuration.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout register>
      <form onSubmit={submit} className="login-form">
        <label>
          <span>Your name</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            autoComplete="name"
          />
        </label>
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
              placeholder="At least 8 characters"
              autoComplete="new-password"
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
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="login-divider">
        <span>or</span>
      </div>
      <button
        type="button"
        onClick={continueWithGoogle}
        disabled={loading || googleLoading}
        className="login-google-button"
      >
        <GoogleMark />{" "}
        {googleLoading ? "Connecting…" : "Continue with Google"}
      </button>

      <p className="login-register-copy">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
