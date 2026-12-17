import { Tag } from "@/components/ui/Tag";
import { tech } from "@/data/tech";
import type { TechId } from "@/types/project";

export function StackList({ stack }: { stack: readonly TechId[] }) {
  return (
    <ul className="reveal flex flex-wrap gap-2">
      {stack.map((id) => (
        <li key={id}>
          <Tag>{tech[id].label}</Tag>
        </li>
      ))}
    </ul>
  );
}
