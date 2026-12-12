import type { CSSProperties } from "react";

interface MaskedTextProps {
  text: string;
  charClass: string;
  maskClass?: string;
  spaceClass?: string;
  charStyle?: CSSProperties;
}

/**
 * Splits text into individually masked characters for staggered reveal animations.
 */
export function MaskedText({
  text,
  charClass,
  maskClass = "-mx-[0.04em] inline-block overflow-hidden px-[0.04em]",
  spaceClass,
  charStyle,
}: MaskedTextProps) {
  return (
    <>
      {text.split("").map((ch, i) =>
        ch === " " && spaceClass ? (
          <span key={i} className={`inline-block ${spaceClass}`} />
        ) : (
          <span key={i} className={maskClass}>
            <span className={`${charClass} inline-block will-change-transform`} style={charStyle}>
              {ch === " " ? "\u00A0" : ch}
            </span>
          </span>
        )
      )}
    </>
  );
}
