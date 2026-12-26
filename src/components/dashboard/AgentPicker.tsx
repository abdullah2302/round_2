import SubmitButton from "@/components/SubmitButton";
import type { Profile } from "@prisma/client";
import { chooseAgent } from "@/actions/students";

export default function AgentPicker({ me, agents }: { me: Profile; agents: Profile[] }) {
  return (
        <form action={chooseAgent} className="panel mb-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <select name="agentId" aria-label="Agent" required defaultValue={me.pendingAgentId ?? me.agentId ?? ""} className="min-w-0">
            <option value="" disabled>Select your agent</option>
            {agents.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <SubmitButton className="w-full sm:w-auto">Send hire request</SubmitButton>
        </form>
  );
}
