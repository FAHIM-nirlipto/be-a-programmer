import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Blocks, Bot, Compass, Cpu, GitBranch, Kanban, Lightbulb, Network, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { AgentLab } from "@/components/labs/AgentLab";
import { ChainLab } from "@/components/labs/ChainLab";
import { CircuitLab } from "@/components/labs/CircuitLab";
import { CpuLab } from "@/components/labs/CpuLab";
import { GitLab } from "@/components/labs/GitLab";
import { PlanLab } from "@/components/labs/PlanLab";
import { PriorityLab } from "@/components/labs/PriorityLab";
import { SubnetLab } from "@/components/labs/SubnetLab";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { useT, type MessageKey } from "@/lib/i18n";

interface LabInfo {
  id: string;
  icon: LucideIcon;
  view: ComponentType;
  tab: MessageKey;
  intro: MessageKey;
  cta: MessageKey;
  to: string;
  questions: MessageKey[];
}

const LABS: LabInfo[] = [
  {
    id: "git",
    icon: GitBranch,
    view: GitLab,
    tab: "labs.git.tab",
    intro: "labs.git.intro",
    cta: "labs.git.cta",
    to: "/learn/fund-git-basics",
    questions: ["labs.git.try1", "labs.git.try2", "labs.git.try3"],
  },
  {
    id: "cpu",
    icon: Cpu,
    view: CpuLab,
    tab: "labs.cpu.tab",
    intro: "labs.cpu.intro",
    cta: "labs.cpu.cta",
    to: "/roadmaps/computer-fundamentals",
    questions: ["labs.cpu.try1", "labs.cpu.try2", "labs.cpu.try3"],
  },
  {
    id: "subnet",
    icon: Network,
    view: SubnetLab,
    tab: "labs.net.tab",
    intro: "labs.net.intro",
    cta: "labs.net.cta",
    to: "/roadmaps/networking",
    questions: ["labs.net.try1", "labs.net.try2", "labs.net.try3"],
  },
  {
    id: "circuit",
    icon: Lightbulb,
    view: CircuitLab,
    tab: "labs.circuit.tab",
    intro: "labs.circuit.intro",
    cta: "labs.circuit.cta",
    to: "/roadmaps/electronics",
    questions: ["labs.circuit.try1", "labs.circuit.try2", "labs.circuit.try3"],
  },
  {
    id: "agent",
    icon: Bot,
    view: AgentLab,
    tab: "practice.labs.tabAgent",
    intro: "practice.labs.agentIntro",
    cta: "practice.labs.agentCta",
    to: "/roadmaps/ai-agent-dev",
    questions: ["practice.labs.try.agent1", "practice.labs.try.agent2", "practice.labs.try.agent3"],
  },
  {
    id: "chain",
    icon: Blocks,
    view: ChainLab,
    tab: "practice.labs.tabChain",
    intro: "practice.labs.chainIntro",
    cta: "practice.labs.chainCta",
    to: "/roadmaps/blockchain",
    questions: ["practice.labs.try.chain1", "practice.labs.try.chain2", "practice.labs.try.chain3"],
  },
  {
    id: "plan",
    icon: Kanban,
    view: PlanLab,
    tab: "practice.labs.tabPlan",
    intro: "practice.labs.planIntro",
    cta: "practice.labs.planCta",
    to: "/roadmaps/project-management",
    questions: ["practice.labs.try.plan1", "practice.labs.try.plan2", "practice.labs.try.plan3"],
  },
  {
    id: "priority",
    icon: Compass,
    view: PriorityLab,
    tab: "practice.labs.tabPriority",
    intro: "practice.labs.priorityIntro",
    cta: "practice.labs.priorityCta",
    to: "/roadmaps/product-management",
    questions: ["practice.labs.try.priority1", "practice.labs.try.priority2", "practice.labs.try.priority3"],
  },
];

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
  const lab = LABS.find((x) => x.id === params.get("lab")) ?? LABS[0]!;
  return (
    <div>
      <PageHeader title={t("practice.labs.title")} description={t("practice.labs.description")} />
      <Tabs value={lab.id} onValueChange={(v) => setParams({ lab: v }, { replace: true })}>
        <TabsList className="mb-6 max-w-full flex-wrap rounded-3xl">
          {LABS.map((l) => (
            <TabsTrigger key={l.id} value={l.id}>
              <l.icon /> {t(l.tab)}
            </TabsTrigger>
          ))}
        </TabsList>
        {LABS.map((l) => (
          <TabsContent key={l.id} value={l.id}>
            <p className="mb-5 max-w-2xl text-[15px] text-muted">{t(l.intro)}</p>
            <l.view />
            <Questions items={l.questions} to={l.to} label={t(l.cta)} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
