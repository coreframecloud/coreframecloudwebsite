import { cn } from "@/lib/utils";
import { toPointers } from "@/lib/pointers";

/**
 * A piece of explanatory text as pointers (owner, 1 Dec 2026: no paragraphs
 * where bullets work). One sentence renders as a paragraph; more become a
 * list, one sentence a pointer, words unchanged (lib/pointers.ts).
 *
 * `className` goes on the wrapper and carries the text size and colour the
 * paragraph had, so swapping <p> for this changes the shape, not the type.
 */
export function PointerText({ text, className, leadClassName }: { text: string; className?: string; leadClassName?: string }) {
  const { lead, points } = toPointers(text);
  if (!points.length) return <p className={className}>{lead}</p>;
  return (
    <div className={className}>
      {lead ? <p className={leadClassName}>{lead}</p> : null}
      <ul className={cn("list-disc space-y-1 pl-5", lead ? "mt-1" : "")}>
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
