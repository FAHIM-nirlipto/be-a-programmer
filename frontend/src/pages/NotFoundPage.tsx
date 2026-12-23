import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export default function NotFoundPage() {
  const t = useT();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
        <Compass className="size-7" />
      </div>
      <h1 className="text-2xl font-bold">{t("account.notFound.title")}</h1>
      <p className="mt-2 text-muted">{t("account.notFound.text")}</p>
      <Button asChild variant="accent" className="mt-6">
        <Link to="/dashboard">{t("account.notFound.action")}</Link>
      </Button>
    </div>
  );
}