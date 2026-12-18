// SHARED-UI

import { FC, Fragment, ReactNode, useMemo } from "react";
import Link from "next/link";
import { cn } from "@/shared/lib";
import { MdInline, parseMarkdown } from "@/shared/lib/safe-markdown";

const renderInline = (nodes: MdInline[]): ReactNode =>
  nodes.map((node, index) => {
    switch (node.type) {
      case "text":
        return <Fragment key={index}>{node.text}</Fragment>;
      case "br":
        return <br key={index} />;
      case "strong":
        return (
          <strong key={index} className="font-semibold">
            {renderInline(node.children)}
          </strong>
        );
      case "em":
        return <em key={index}>{renderInline(node.children)}</em>;
      case "code":
        return (
          <code
            key={index}
            className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[0.9em] dark:bg-neutral-800"
          >
            {node.text}
          </code>
        );
      case "link":
        return (
          <Link
            key={index}
            href={node.href}
            className="font-medium underline underline-offset-2 hover:no-underline"
          >
            {renderInline(node.children)}
          </Link>
        );
    }
  });

// Text from an AI or another person, shown with simple formatting. No HTML is ever built from it:
// everything goes through React, images stay words and only Studytracker's own pages can be linked
export const SafeMarkdown: FC<{ text: string; className?: string }> = ({
  text,
  className,
}) => {
  const blocks = useMemo(() => parseMarkdown(text), [text]);

  return (
    <div className={cn("flex flex-col gap-2 break-words", className)}>
      {blocks.map((block, index) => {
        if (block.type === "paragraph")
          return <p key={index}>{renderInline(block.children)}</p>;
        if (block.type === "code")
          return (
            <pre
              key={index}
              className="overflow-x-auto rounded-lg bg-neutral-100 p-3 font-mono text-sm dark:bg-neutral-800"
            >
              <code>{block.text}</code>
            </pre>
          );

        const List = block.ordered ? "ol" : "ul";
        return (
          <List
            key={index}
            start={block.ordered && block.start !== 1 ? block.start : undefined}
            className={cn(
              "flex flex-col gap-1 pl-5",
              block.ordered ? "list-decimal" : "list-disc",
            )}
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInline(item)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
};
