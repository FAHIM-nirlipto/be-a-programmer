import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Blocks, Bot } from "lucide-react";
import { AgentLab } from "@/components/labs/AgentLab";
import { ChainLab } from "@/components/labs/ChainLab";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { useT, type MessageKey } from "@/lib/i18n";

const TRY: Record<"agent" | "chain", MessageKey[]> = {
  agent: ["practice.labs.try.agent1", "practice.labs.try.agent2", "practice.labs.try.agent3"],
  chain: ["practice.labs.try.chain1", "practice.labs.try.chain2", "practice.labs.try.chain3"],
};

function Questions({ items, to, label }: { items: MessageKey[]; to: string; label: string }) {
  const t = useT();
  return (
    <section className="mt-8 grid gap-6 border-t border-border pt-6 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <h2 className="text-lg font-semibold">{t("practice.labs.tryTitle")}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] marker:text-muted">
          {items.map((x) => (
            <li key={x}>{t(x)}</li>
          ))}
        </ul>
      </div>
      <Button asChild variant="outline">
        <Link to={to}>
          {label} <ArrowRight />
        </Link>
      </Button>
    </section>
  );
}

export default function LabsPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const lab = params.get("lab") === "chain" ? "chain" : "agent";
  return (
    <div>
      <PageHeader title={t("practice.labs.title")} description={t("practice.labs.description")} />
      <Tabs value={lab} onValueChange={(v) => setParams({ lab: v }, { replace: true })}>
        <TabsList className="mb-6">
          <TabsTrigger value="agent">
            <Bot /> {t("practice.labs.tabAgent")}
          </TabsTrigger>
          <TabsTrigger value="chain">
            <Blocks /> {t("practice.labs.tabChain")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="agent">
          <p className="mb-5 max-w-2xl text-[15px] text-muted">
            {t("practice.labs.agentIntro")}
          </p>
          <AgentLab />
          <Questions items={TRY.agent} to="/roadmaps/ai-agent-dev" label={t("practice.labs.agentCta")} />
        </TabsContent>
        <TabsContent value="chain">
          <p className="mb-5 max-w-2xl text-[15px] text-muted">
            {t("practice.labs.chainIntro")}
          </p>
          <ChainLab />
          <Questions items={TRY.chain} to="/roadmaps/blockchain" label={t("practice.labs.chainCta")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
