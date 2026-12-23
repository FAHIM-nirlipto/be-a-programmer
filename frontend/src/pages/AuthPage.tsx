import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm, type FieldValues, type Path, type UseFormSetError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Bug, CheckCircle2, Info, PlayCircle } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { ApiError, errorMessage, http } from "@/lib/api";
import { useT, type Translator } from "@/lib/i18n";
import type { AuthResponse } from "@/lib/types";
import { useAuth } from "@/stores/auth";
import { usePrefs } from "@/stores/prefs";

/** Schemas are built per render language, so the validation messages follow the language switch. */
const loginSchema = (t: Translator) =>
  z.object({
    username: z.string().trim().min(1, t("account.auth.errUsernameOrEmail")),
    password: z.string().min(1, t("account.auth.errPassword")),
  });
type LoginValues = z.infer<ReturnType<typeof loginSchema>>;

const registerSchema = (t: Translator) =>
  z.object({
    displayName: z.string().trim().max(60, t("account.auth.errNameMax")).optional().or(z.literal("")),
    username: z
      .string()
      .trim()
      .min(3, t("account.auth.errMin3"))
      .max(30, t("account.auth.errMax30"))
      .regex(/^[A-Za-z0-9_.-]+$/, t("account.auth.errUsernamePattern")),
    email: z.string().trim().min(1, t("account.auth.errEmailRequired")).email(t("account.auth.errEmailInvalid")),
    password: z.string().min(8, t("account.auth.errMin8")).max(100, t("account.auth.errMax100")),
  });
type RegisterValues = z.infer<ReturnType<typeof registerSchema>>;

/** Copies API field errors onto the form; returns the general message for anything left over. */
function applyApiError<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>, known: string[]): string | null {
  if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
    let unmatched = false;
    for (const [field, msg] of Object.entries(err.fields)) {
      if (known.includes(field)) setError(field as Path<T>, { type: "server", message: capitalize(msg) });
      else unmatched = true;
    }
    return unmatched ? errorMessage(err) : null;
  }
  return errorMessage(err);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function FormAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
      {message}
    </p>
  );
}

function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = usePrefs();
  const t = useT();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "bn" ? "en" : "bn")}
      className={`h-9 cursor-pointer rounded-lg px-2 text-sm font-medium text-muted hover:bg-surface-2 hover:text-fg ${className ?? ""}`}
      aria-label={lang === "bn" ? t("account.lang.switchToEn") : t("account.lang.switchToBn")}
    >
      {lang === "bn" ? "EN" : "বাংলা"}
    </button>
  );
}

function LoginForm({ onSuccess }: { onSuccess: (res: AuthResponse) => void }) {
  const t = useT();
  const resolver = zodResolver(loginSchema(t));
  const [demoBefore, demoAfter] = t("account.auth.demoHint").split("{account}");
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver, defaultValues: { username: "", password: "" } });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const res = await http.post<AuthResponse>("/auth/login", values);
      onSuccess(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setFormError(t("account.auth.wrongCredentials"));
      else setFormError(applyApiError(err, setError, ["username", "password"]));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormAlert message={formError} />
      <Field label={t("account.auth.usernameOrEmail")} htmlFor="username" error={errors.username?.message}>
        <Input
          id="username"
          autoComplete="username"
          autoFocus
          aria-invalid={!!errors.username}
          aria-describedby={errors.username ? "username-error" : undefined}
          {...register("username")}
        />
      </Field>
      <Field label={t("account.auth.password")} htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
      </Field>
      <Button type="submit" variant="accent" size="lg" className="w-full" loading={isSubmitting}>
        {t("account.auth.signIn")} <ArrowRight />
      </Button>
      <div className="flex items-start gap-2.5 rounded-xl bg-info-soft px-3.5 py-3 text-sm text-info">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          {demoBefore}
          <button
            type="button"
            className="cursor-pointer font-mono font-semibold underline underline-offset-2"
            onClick={() => {
              setValue("username", "learner", { shouldValidate: true });
              setValue("password", "learner12345", { shouldValidate: true });
            }}
          >
            learner / learner12345
          </button>
          {demoAfter}
        </p>
      </div>
    </form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: (res: AuthResponse) => void }) {
  const t = useT();
  const resolver = zodResolver(registerSchema(t));
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver,
    defaultValues: { displayName: "", username: "", email: "", password: "" },
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const res = await http.post<AuthResponse>("/auth/register", {
        ...values,
        displayName: values.displayName?.trim() || undefined,
      });
      onSuccess(res);
    } catch (err) {
      setFormError(applyApiError(err, setError, ["displayName", "username", "email", "password"]));
    }
  });

  const describe = (name: keyof RegisterValues) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormAlert message={formError} />
      <Field label={t("account.auth.nameOptional")} htmlFor="displayName" error={errors.displayName?.message} hint={t("account.auth.nameHint")}>
        <Input id="displayName" autoComplete="name" autoFocus aria-invalid={!!errors.displayName} aria-describedby={describe("displayName")} {...register("displayName")} />
      </Field>
      <Field label={t("account.auth.username")} htmlFor="username" error={errors.username?.message}>
        <Input id="username" autoComplete="username" aria-invalid={!!errors.username} aria-describedby={describe("username")} {...register("username")} />
      </Field>
      <Field label={t("account.auth.email")} htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={describe("email")} {...register("email")} />
      </Field>
      <Field label={t("account.auth.password")} htmlFor="password" error={errors.password?.message} hint={t("account.auth.passwordHint")}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          aria-describedby={describe("password")}
          {...register("password")}
        />
      </Field>
      <Button type="submit" variant="accent" size="lg" className="w-full" loading={isSubmitting}>
        {t("account.auth.createAccount")} <ArrowRight />
      </Button>
    </form>
  );
}

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const t = useT();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const setSession = useAuth((s) => s.setSession);
  const from = (location.state as { from?: string } | null)?.from;

  const onSuccess = (res: AuthResponse) => {
    qc.removeQueries();
    setSession(res);
    if (mode === "register") navigate("/onboarding", { replace: true });
    else navigate(from && from !== "/login" ? from : "/dashboard", { replace: true });
  };

  const login = mode === "login";
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-code-bg p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-25" aria-hidden />
        <div className="pointer-events-none absolute -left-32 top-1/3 size-[420px] rounded-full bg-[#6d4aff]/35 blur-[110px]" aria-hidden />
        <Link to="/" className="relative">
          <Logo className="text-white" />
        </Link>
        <div className="relative mt-auto max-w-md">
          <h2 className="font-display text-4xl font-bold leading-tight">
            {t("account.auth.asideTitle")} <span className="text-gradient">{t("account.auth.asideTitleLast")}</span>
          </h2>
          <ul className="mt-8 space-y-4 text-white/80">
            <li className="flex gap-3">
              <PlayCircle className="mt-0.5 size-5 shrink-0 text-[#22d3ee]" /> {t("account.auth.pointRuns")}
            </li>
            <li className="flex gap-3">
              <Bug className="mt-0.5 size-5 shrink-0 text-[#a3e635]" /> {t("account.auth.pointDebug")}
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#a993ff]" /> {t("account.auth.pointProgress")}
            </li>
          </ul>
        </div>
      </aside>

      <main className="relative flex items-center justify-center px-4 py-10 sm:px-6">
        <LangToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 inline-block lg:hidden">
            <Logo />
          </Link>
          <h1 className="text-3xl font-bold">{login ? t("account.auth.loginTitle") : t("account.auth.registerTitle")}</h1>
          <p className="mb-7 mt-1.5 text-muted">
            {login ? t("account.auth.loginText") : t("account.auth.registerText")}
          </p>
          {login ? <LoginForm onSuccess={onSuccess} /> : <RegisterForm onSuccess={onSuccess} />}
          <p className="mt-6 text-center text-sm text-muted">
            {login ? (
              <>
                {t("account.auth.newHere")}{" "}
                <Link to="/register" className="font-semibold text-accent-strong hover:underline">
                  {t("account.auth.createFreeAccount")}
                </Link>
              </>
            ) : (
              <>
                {t("account.auth.haveAccount")}{" "}
                <Link to="/login" className="font-semibold text-accent-strong hover:underline">
                  {t("account.auth.signIn")}
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
