import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiErrorMessage, http, isApiUnavailable } from "../api/client";
import { demoLogin, demoRegister } from "../api/demoService";
import { useAuth } from "../context/AuthContext";

const initialRegister = {
  fullName: "",
  email: "",
  password: "",
};

const initialLogin = {
  email: "",
  password: "",
};

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  function fillDemo(type) {
    if (type === "admin") {
      setLoginForm({ email: "admin@campus.edu", password: "Admin@1234" });
      setMode("login");
      return;
    }
    setLoginForm({ email: "student@campus.edu", password: "Student@1234" });
    setMode("login");
  }

  async function handleLogin(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await http.post("/auth/login", loginForm);
      login(response.data.data);
      const role = response.data.data.user.role;
      navigate(role === "ADMIN" ? "/app/admin" : "/app/student");
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        try {
          const fallback = await demoLogin(loginForm);
          login(fallback);
          setNotice("Connected in demo mode because the backend is unavailable.");
          navigate(fallback.user.role === "ADMIN" ? "/app/admin" : "/app/student");
          return;
        } catch (demoError) {
          setError(demoError.message || "Login failed");
          return;
        }
      }
      setError(getApiErrorMessage(requestError, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await http.post("/auth/register", {
        ...registerForm,
        role: "STUDENT",
      });
      login(response.data.data);
      navigate("/app/student");
    } catch (requestError) {
      if (isApiUnavailable(requestError)) {
        try {
          const fallback = await demoRegister(registerForm);
          login(fallback);
          setNotice("Student account created in demo mode.");
          navigate("/app/student");
          return;
        } catch (demoError) {
          setError(demoError.message || "Registration failed");
          return;
        }
      }
      setError(getApiErrorMessage(requestError, "Registration failed"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-paper px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-90" />
      <div className="relative w-full max-w-5xl overflow-hidden rounded-[2rem] border border-brand-ink/10 bg-white/90 shadow-soft backdrop-blur panel-animate">
        <div className="grid md:grid-cols-2">
          <section className="bg-brand-ink p-8 text-brand-paper md:p-10">
            <p className="text-xs uppercase tracking-[0.16em] text-brand-sea">FSAD-PS26</p>
            <h1 className="mt-3 font-display text-4xl leading-tight">Peer Review and Collaboration Platform</h1>
            <p className="mt-5 text-brand-paper/80">
              Run structured peer feedback, track collaboration progress, and keep project quality high.
            </p>
            <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-3 text-xs text-brand-paper/80">
              Live mode auto-switches to safe demo mode when API is unreachable.
            </div>
            <div className="mt-8 space-y-3 text-sm text-brand-paper/80">
              <p>Demo Admin: admin@campus.edu / Admin@1234</p>
              <p>Demo Student: student@campus.edu / Student@1234</p>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="rounded-full border border-brand-sea/40 px-3 py-1 text-xs text-brand-sea hover:bg-brand-sea/10"
              >
                Fill Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="rounded-full border border-brand-sea/40 px-3 py-1 text-xs text-brand-sea hover:bg-brand-sea/10"
              >
                Fill Student
              </button>
            </div>
          </section>

          <section className="p-8 md:p-10">
            <div className="mb-6 inline-flex rounded-full border border-brand-ink/15 bg-brand-paper p-1">
              <button
                onClick={() => setMode("login")}
                className={`rounded-full px-4 py-2 text-sm ${
                  mode === "login" ? "bg-brand-sea text-brand-ink" : "text-brand-ink/70"
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setMode("register")}
                className={`rounded-full px-4 py-2 text-sm ${
                  mode === "register" ? "bg-brand-sea text-brand-ink" : "text-brand-ink/70"
                }`}
              >
                Register
              </button>
            </div>

            {mode === "login" ? (
              <form className="space-y-4" onSubmit={handleLogin}>
                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={loginForm.email}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                  className="w-full rounded-xl border border-brand-ink/20 px-4 py-3 outline-none transition focus:border-brand-sea"
                />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  className="w-full rounded-xl border border-brand-ink/20 px-4 py-3 outline-none transition focus:border-brand-sea"
                />
                {notice ? <p className="text-sm text-brand-sea">{notice}</p> : null}
                {error ? <p className="text-sm text-brand-coral">{error}</p> : null}
                <button
                  disabled={submitting}
                  className="w-full rounded-xl bg-brand-ink px-4 py-3 text-white transition hover:opacity-90 disabled:opacity-70"
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleRegister}>
                <input
                  required
                  type="text"
                  placeholder="Full name"
                  value={registerForm.fullName}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, fullName: event.target.value }))
                  }
                  className="w-full rounded-xl border border-brand-ink/20 px-4 py-3 outline-none transition focus:border-brand-sea"
                />
                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={registerForm.email}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, email: event.target.value }))
                  }
                  className="w-full rounded-xl border border-brand-ink/20 px-4 py-3 outline-none transition focus:border-brand-sea"
                />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  value={registerForm.password}
                  onChange={(event) =>
                    setRegisterForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  className="w-full rounded-xl border border-brand-ink/20 px-4 py-3 outline-none transition focus:border-brand-sea"
                />
                {notice ? <p className="text-sm text-brand-sea">{notice}</p> : null}
                {error ? <p className="text-sm text-brand-coral">{error}</p> : null}
                <button
                  disabled={submitting}
                  className="w-full rounded-xl bg-brand-ink px-4 py-3 text-white transition hover:opacity-90 disabled:opacity-70"
                >
                  {submitting ? "Creating account..." : "Create Student Account"}
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
