import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
        <Compass className="size-7" />
      </div>
      <h1 className="text-2xl font-bold">404 - this page does not exist</h1>
      <p className="mt-2 text-muted">Even good developers mistype URLs. Let's get you back to learning.</p>
      <Button asChild variant="accent" className="mt-6">
        <Link to="/dashboard">Go to your dashboard</Link>
      </Button>
    </div>
  );
}