import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, errorMessage, http } from "@/lib/api";
import { useT } from "@/lib/i18n";

const EMPTY = { current: "", next: "", repeat: "" };

export function PasswordForm() {
  const t = useT();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const change = useMutation({
    mutationFn: () => http.post<void>("/me/password", { currentPassword: form.current, newPassword: form.next }),
    onSuccess: () => {
      setForm(EMPTY);
      toast.success(t("account.password.changed"));
    },
    onError: (e) => setError(e instanceof ApiError && e.fields.currentPassword ? t("account.password.wrong") : errorMessage(e)),
  });
  const field = (key: keyof typeof EMPTY, label: string, autoComplete: string, min?: number) => (
    <div className="min-w-0">
      <label htmlFor={`password-${key}`} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <Input id={`password-${key}`} type="password" required minLength={min} maxLength={100} autoComplete={autoComplete} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
      {key === "next" && <p className="mt-1 text-xs text-muted">{t("account.password.hint")}</p>}
    </div>
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (form.next !== form.repeat) return setError(t("account.password.mismatch"));
        setError("");
        change.mutate();
      }}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {field("current", t("account.password.current"), "current-password")}
        {field("next", t("account.password.new"), "new-password", 8)}
        {field("repeat", t("account.password.repeat"), "new-password", 8)}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="outline" className="mt-4" loading={change.isPending}>
        {t("account.password.change")}
      </Button>
    </form>
  );
}
