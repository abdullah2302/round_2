import SubmitButton from "@/components/SubmitButton";
import type { Profile } from "@prisma/client";
import { chooseAgent } from "@/actions/students";

export default function AgentPicker({ me, agents }: { me: Profile; agents: Profile[] }) {
  return (
        <form action={chooseAgent} className="panel mb-8 flex flex-wrap gap-3">
          <select name="agentId" aria-label="Agent" required defaultValue={me.agentId ?? ""} className="flex-1">
            <option value="" disabled>Select your agent</option>
            {agents.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
          <SubmitButton>Send hire request</SubmitButton>
        </form>
  );
}
