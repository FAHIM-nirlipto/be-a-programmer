import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Blocks, Bot } from "lucide-react";
import { AgentLab } from "@/components/labs/AgentLab";
import { ChainLab } from "@/components/labs/ChainLab";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";

const TRY = {
  agent: [
    "Choose “Get stuck” and turn both limits off. How many steps does it take?",
    "Choose “Read a poisoned page” with approval off, then on. What changed, the model or the tool?",
    "Which single guard would you keep if you could keep only one?",
  ],
  chain: [
    "Change one letter in block 2. Why does block 3 break as well?",
    "Mine only block 2. What is still wrong?",
    "Re-mine everything. Your copy is valid, so why would nobody accept it?",
  ],
};

function Questions({ items, to, label }: { items: string[]; to: string; label: string }) {
  return (
    <section className="mt-8 grid gap-6 border-t border-border pt-6 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <h2 className="text-lg font-semibold">Try to answer these</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] marker:text-muted">
          {items.map((x) => (
            <li key={x}>{x}</li>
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
  const [params, setParams] = useSearchParams();
  const lab = params.get("lab") === "chain" ? "chain" : "agent";
  return (
    <div>
      <PageHeader title="Live labs" description="Take a system apart and see how it behaves. Everything runs in this page: no API key, no wallet, no internet." />
      <Tabs value={lab} onValueChange={(v) => setParams({ lab: v }, { replace: true })}>
        <TabsList className="mb-6">
          <TabsTrigger value="agent">
            <Bot /> AI agent
          </TabsTrigger>
          <TabsTrigger value="chain">
            <Blocks /> Blockchain
          </TabsTrigger>
        </TabsList>
        <TabsContent value="agent">
          <p className="mb-5 max-w-2xl text-[15px] text-muted">
            An agent decides, acts and looks at the result, again and again. Here the model is a script, so you can repeat a run and change only the guards.
          </p>
          <AgentLab />
          <Questions items={TRY.agent} to="/roadmaps/ai-agent-dev" label="Learn to build agents" />
        </TabsContent>
        <TabsContent value="chain">
          <p className="mb-5 max-w-2xl text-[15px] text-muted">
            Each block stores the hash of the block before it, and each hash must start with three zeros. The hashes are real SHA-256. The names and amounts are made up.
          </p>
          <ChainLab />
          <Questions items={TRY.chain} to="/roadmaps/blockchain" label="Learn blockchain development" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
