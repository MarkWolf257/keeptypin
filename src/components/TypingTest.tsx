import { type ReactElement, type KeyboardEvent, useEffect, useLayoutEffect, useRef } from "react";
import "./TypingTest.css";
import type { Difference } from "@/hooks/useTypingEngine.ts";

export interface TypingTestProps {
  expectedText: string;
  index: number;
  diffs: Difference[],
  handleKeyDown: (event: KeyboardEvent<HTMLParagraphElement>) => void,
}

export default function TypingTest({ expectedText, index, diffs, handleKeyDown }: TypingTestProps) {
  const contentRef = useRef<HTMLParagraphElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    contentRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    function moveCaret() {
      if (anchorRef.current && caretRef.current) {
        caretRef.current.style.transform = `
          translateX(${anchorRef.current.offsetLeft}px)
          translateY(${anchorRef.current.offsetTop}px)
        `;

        if (contentRef.current) {
          const anchorRect = anchorRef.current.getBoundingClientRect();
          const contentRect = contentRef.current.getBoundingClientRect();
          console.log(contentRect.top, contentRect.bottom, anchorRect.top, anchorRect.bottom);
          if (anchorRect.bottom > contentRect.bottom) {
            contentRef.current.scrollBy({ top: (contentRect.bottom - contentRect.top) / 3, behavior: "smooth" });
          }
          if (anchorRect.top < contentRect.top) {
            contentRef.current.scroll({ top: (contentRect.top - contentRect.bottom) / 3, behavior: "smooth" });
          }
        }
      }
    }

    window.addEventListener("resize", moveCaret);
    moveCaret();
    return () => window.removeEventListener("resize", moveCaret);
  }, [diffs]);

  function getElements() {
    const elements: ReactElement[] = [];

    for (const diff of diffs) {
      elements.push(
        <span key={ elements.length } className={ diff.status || "" }>
          { diff.status === "extra" ? diff.input : diff.expected }
        </span>,
      );
    }

    for (let i = index; i < expectedText.length; i++) {
      elements.push(
        <span
          key={ elements.length }
          ref={ i === index ? anchorRef : undefined }
          className={ i === index ? "caret-anchor" : "" }
        >
          { expectedText[i] }
        </span>
      )
    }

    return elements;
  }

  return (
    <p id="test-content" ref={ contentRef } tabIndex={ 0 } onKeyDown={ handleKeyDown }>
      { getElements() }
      <span ref={ caretRef } className="fake-caret"></span>
    </p>
  )
}
