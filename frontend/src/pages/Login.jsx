import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { GoogleIcon } from "../components/GoogleIcon.jsx";
import { BrandMark } from "../components/BrandMark.jsx";
import { Oracle } from "../components/Oracle.jsx";
import { signIn, signUp } from "../lib/authClient.js";
import { pickLine } from "../lib/toastCopy.js";

// Login / Register, lifted to the same premium standard as the landing page
// (EDITS.md batch 2). Split layout on wide screens: an atmospheric brand
// panel (nebula, the Oracle, a rotating line of what's waiting inside) next
// to the form. One column on phones. Sign in / Create account is a single
// segmented control with a sliding indicator instead of a text link at the
// bottom, inputs use floating labels, the password can be revealed, and the
// submit button shows a real spinner while it works.

const COPY = {
  en: {
    signinTitle: "Welcome back",
    signinSub: "Pick up right where you left off.",
    signupTitle: "Begin your practice",
    signupSub: "A few seconds, then a short onboarding and your first question.",
    name: "What should we call you?",
    or: "or continue with email",
    show: "Show",
    hide: "Hide",
    hint: "At least 8 characters.",
    back: "Back to home",
    terms: "Private by design. What you write here is yours.",
    panelEyebrow: "A question waiting for you",
    panelLines: [
      "What are you still carrying from today?",
      "What felt lighter than you expected?",
      "Where did your energy go?",
      "What would you tell this morning's version of you?",
    ],
    panelFoot: "Honest, never harsh.",
  },
  pt: {
    signinTitle: "Bem-vindo de volta",
    signinSub: "Continue exatamente de onde parou.",
    signupTitle: "Comece sua prática",
    signupSub: "Alguns segundos, depois um onboarding curto e sua primeira pergunta.",
    name: "Como podemos te chamar?",
    or: "ou continue com email",
    show: "Mostrar",
    hide: "Ocultar",
    hint: "Pelo menos 8 caracteres.",
    back: "Voltar ao início",
    terms: "Privado por padrão. O que você escreve aqui é seu.",
    panelEyebrow: "Uma pergunta te esperando",
    panelLines: [
      "O que você ainda está carregando de hoje?",
      "O que pesou menos do que você esperava?",
      "Pra onde foi sua energia?",
      "O que você diria pra sua versão de hoje de manhã?",
    ],
    panelFoot: "Honesto, nunca duro.",
  },
};

function Field({ id, label, type = "text", value, onChange, autoComplete, required, minLength, trailing, hint }) {
  return (
    <div className="auth-field">
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        placeholder=" "
        className="auth-input"
      />
      <label htmlFor={id}>{label}</label>
      {trailing}
      {hint && <p className="auth-field-hint">{hint}</p>}
    </div>
  );
}

function RotatingLine({ lines }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % lines.length), 5200);
    return () => clearInterval(timer);
  }, [lines.length]);
  return (
    <p key={index} className="auth-panel-line">
      {lines[index]}
    </p>
  );
}

export function Login() {
  const { t, language } = useLanguage();
  const copy = COPY[language] || COPY.en;
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  // Landing's two CTAs ("Get started" vs "Sign in") land here with a
  // distinct ?mode= so they don't feel like the same button twice.
  const [mode, setMode] = useState(searchParams.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const panelRef = useRef(null);

  // Soft parallax on the brand panel's Oracle, fine pointers only.
  function handlePanelMove(event) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    panelRef.current?.style.setProperty("--ax", `${(x * 18).toFixed(1)}px`);
    panelRef.current?.style.setProperty("--ay", `${(y * 18).toFixed(1)}px`);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result =
        mode === "signin"
          ? await signIn.email({ email, password })
          : await signUp.email({ email, password, name: name || email.split("@")[0] });

      if (result.error) {
        showToast(result.error.message || pickLine(t.common.genericError), "error");
      } else {
        // Read by Today.jsx right after this reload to fire an Oracle-voiced
        // greeting. Only a sign-in greets, a brand-new account goes straight
        // to onboarding instead.
        if (mode === "signin") {
          try {
            window.localStorage.setItem("innerverse.justSignedIn", "1");
          } catch {
            // Greeting is a nice-to-have, sign-in itself already succeeded.
          }
        }
        // Full reload instead of a client-side navigate: useSession()'s cache
        // can lag a tick behind the sign-in/sign-up response, which would
        // otherwise bounce straight back to /login via RequireAuth before the
        // session catches up. A reload reads the now-set cookie fresh.
        window.location.href = "/today";
      }
    } catch {
      showToast(pickLine(t.common.genericError), "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: `${window.location.origin}/today` });
    } catch {
      setGoogleLoading(false);
      showToast(pickLine(t.common.genericError), "error");
    }
  }

  const isSignup = mode === "signup";

  return (
    <div className="auth-page">
      <aside
        className="auth-panel nebula grain"
        data-moment="decompress"
        ref={panelRef}
        onPointerMove={handlePanelMove}
        aria-hidden="true"
      >
        <div className="auth-panel-stars" />
        <div className="auth-panel-inner">
          <BrandMark size={34} name={t.common.appName} className="auth-panel-brand" />
          <div className="auth-panel-oracle">
            <div className="auth-panel-ring" />
            <Oracle size={200} variant={isSignup ? "hi" : "main"} />
          </div>
          <div className="auth-panel-card">
            <p className="auth-panel-eyebrow">{copy.panelEyebrow}</p>
            <RotatingLine lines={copy.panelLines} />
          </div>
          <p className="auth-panel-foot">{copy.panelFoot}</p>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-main-top">
          <Link to="/" className="auth-mobile-brand landing-nav-brand">
            <BrandMark size={30} name={t.common.appName} />
          </Link>
          <Link to="/" className="auth-back">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {copy.back}
          </Link>
        </div>

        <div className="auth-card">
          <div className={`auth-tabs ${isSignup ? "signup" : ""}`} role="tablist">
            <span className="auth-tabs-indicator" aria-hidden="true" />
            <button type="button" role="tab" aria-selected={!isSignup} onClick={() => setMode("signin")}>
              {t.common.signIn}
            </button>
            <button type="button" role="tab" aria-selected={isSignup} onClick={() => setMode("signup")}>
              {t.common.signUp}
            </button>
          </div>

          <div key={mode} className="auth-heading">
            <h1>{isSignup ? copy.signupTitle : copy.signinTitle}</h1>
            <p>{isSignup ? copy.signupSub : copy.signinSub}</p>
          </div>

          <button type="button" className="auth-google" onClick={handleGoogle} disabled={googleLoading}>
            {googleLoading ? <span className="auth-spinner dark" aria-hidden="true" /> : <GoogleIcon />}
            {t.common.signInWithGoogle}
          </button>

          <div className="auth-divider">
            <span />
            {copy.or}
            <span />
          </div>

          <form onSubmit={handleSubmit} className="auth-form-v2">
            <div className={`auth-collapse ${isSignup ? "open" : ""}`}>
              <div>
                <Field
                  id="auth-name"
                  label={copy.name}
                  value={name}
                  onChange={setName}
                  autoComplete={isSignup ? "name" : "off"}
                />
              </div>
            </div>
            <Field
              id="auth-email"
              type="email"
              label={t.common.email}
              value={email}
              onChange={setEmail}
              autoComplete="email"
              required
            />
            <Field
              id="auth-password"
              type={showPassword ? "text" : "password"}
              label={t.common.password}
              value={password}
              onChange={setPassword}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={8}
              hint={isSignup ? copy.hint : null}
              trailing={
                <button
                  type="button"
                  className="auth-reveal"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? copy.hide : copy.show}
                </button>
              }
            />
            <button type="submit" className="button-primary auth-submit" disabled={submitting}>
              <span className={`auth-submit-label ${submitting ? "busy" : ""}`}>
                {isSignup ? t.common.signUp : t.common.signIn}
              </span>
              {submitting && <span className="auth-spinner" aria-hidden="true" />}
            </button>
          </form>

          <p className="auth-terms">{copy.terms}</p>
        </div>
      </main>
    </div>
  );
}
