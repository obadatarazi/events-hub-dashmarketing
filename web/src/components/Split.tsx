import parse from "html-react-parser";
import { Children, cloneElement, isValidElement, type ElementType, type ReactElement, type ReactNode } from "react";

/* Masked word spans for GSAP reveals (see components/motion/PageMotion). Rendered on the server,
   so the markup is final before any script runs. */
function splitString(text: string, key: string): ReactNode[] {
  return text.split(/(\s+)/).filter(Boolean).map((part, i) =>
    /^\s+$/.test(part) ? " " : (
      <span key={`${key}-${i}`} className="split-line" style={{ display: "inline-block" }}>
        <span className="split-inner">{part}</span>
      </span>
    ),
  );
}

function splitNode(node: ReactNode, key: string): ReactNode {
  if (typeof node === "string") return splitString(node, key);
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.type === "br" || el.props.children == null) return cloneElement(el, { key });
    return cloneElement(el, { key }, splitChildren(el.props.children, key));
  }
  return node;
}

function splitChildren(children: ReactNode, key = "s"): ReactNode[] {
  return Children.toArray(children).flatMap((c, i) => splitNode(c, `${key}.${i}`));
}

type SplitProps = {
  as?: ElementType;
  html: string;
  mode?: "lines" | "words";
  className?: string;
  id?: string;
};

export function Split({ as: Tag = "h2", html, mode, className, id }: SplitProps) {
  return (
    <Tag className={className} id={id} data-split={mode === "words" ? "words" : ""}>
      {splitChildren(parse(html))}
    </Tag>
  );
}
