import { AgentPlanner } from "@/components/AgentPlanner";

export default function Home() {
  return (
    <main className="relative">
      <div className="absolute inset-x-0 top-0 h-[320px] bg-gradient-to-b from-indigo-100 via-white to-transparent blur-3xl" />
      <AgentPlanner />
    </main>
  );
}
