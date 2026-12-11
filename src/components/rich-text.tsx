import type { ReactNode } from "react";

/**
 * Renders static copy containing `**bold key phrases**`.
 * The reference studio site emphasises keywords inside body paragraphs,
 * which reads far more human than uniform grey paragraphs.
 */
export function RichText({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter((part) => part !== "");

  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={index} className="font-semibold text-[#231C18]">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}
