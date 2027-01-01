import { Children, type ReactNode } from "react";
import type { MDXComponents } from "mdx/types";

/**
 * Typed MDX building blocks available inside note.mdx files.
 * Knowledge entries never use raw HTML: structured blocks are these components, everything
 * else is plain Markdown (headings, lists, tables, code fences, links).
 */

const TONE_RE = /^[a-z0-9-]+$/;

function toneClass(base: string, tone?: string): string {
  if (!tone) return base;
  const safe = tone
    .split(/\s+/)
    .filter((part) => TONE_RE.test(part))
    .join(" ");
  return safe ? `${base} ${safe}` : base;
}

function Kicker({
  children,
  tone,
}: {
  children?: ReactNode;
  tone?: string;
}) {
  return <span className={toneClass("np-kicker", tone)}>{children}</span>;
}

function Sub({ children }: { children?: ReactNode }) {
  return <div className="np-sec-sub">{children}</div>;
}

function Callout({
  children,
  tone,
}: {
  children?: ReactNode;
  tone?: string;
}) {
  return <div className={toneClass("np-callout", tone)}>{children}</div>;
}

function Figure({
  src,
  alt,
  children,
}: {
  src: string;
  alt?: string;
  children?: ReactNode;
}) {
  return (
    <figure className="np-diagram">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt ?? ""} loading="lazy" />
      {children ? <figcaption>{children}</figcaption> : null}
    </figure>
  );
}

function Grid({
  cols,
  children,
}: {
  cols?: string | number;
  children?: ReactNode;
}) {
  const count = String(cols) === "3" ? "3" : "2";
  return <div className={`np-grid np-grid--${count}`}>{children}</div>;
}

function Card({
  title,
  tone,
  children,
}: {
  title?: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className={toneClass("np-card", tone)}>
      {title ? <h4>{title}</h4> : null}
      <div className="np-card-body">{children}</div>
    </div>
  );
}

function Formulas({ children }: { children?: ReactNode }) {
  return <div className="np-formula-grid">{children}</div>;
}

function Formula({
  label,
  children,
}: {
  label?: string;
  children?: ReactNode;
}) {
  return (
    <div className="np-formula">
      {label ? <div className="np-flabel">{label}</div> : null}
      <div className="np-formula-body">{children}</div>
    </div>
  );
}

function Nodes({ children }: { children?: ReactNode }) {
  return <div className="np-node-grid">{children}</div>;
}

function Node({
  id,
  num,
  title,
  badge,
  tone,
  children,
}: {
  id?: string;
  num?: string;
  title: string;
  badge?: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <article id={id} className={toneClass("np-node", tone)}>
      <div className="np-node-top">
        {num ? <span className="np-num">{num}</span> : null}
        <h4>{title}</h4>
        {badge ? <span className="np-badge">{badge}</span> : null}
      </div>
      <div className="np-node-body">{children}</div>
    </article>
  );
}

function Plane({
  tone,
  sub,
  children,
}: {
  tone?: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <h3 className={toneClass("np-plane-title", tone)}>
      <span>{children}</span>
      {sub ? <small>{sub}</small> : null}
    </h3>
  );
}

function Algos({ children }: { children?: ReactNode }) {
  return <div className="np-algo-grid">{children}</div>;
}

function Algo({
  name,
  children,
}: {
  name: string;
  children?: ReactNode;
}) {
  return (
    <div className="np-algo">
      <span className="np-aname">{name}</span>
      <div className="np-algo-body">{children}</div>
    </div>
  );
}

function Tools({ children }: { children?: ReactNode }) {
  return <div className="np-tool-grid">{children}</div>;
}

function ToolCard({
  title,
  tone,
  children,
}: {
  title: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className={toneClass("np-tool-card", tone)}>
      <h4>{title}</h4>
      <div className="np-tool-body">{children}</div>
    </div>
  );
}

function Stats({ children }: { children?: ReactNode }) {
  return <div className="np-stats">{children}</div>;
}

function Stat({
  value,
  children,
}: {
  value: string;
  children?: ReactNode;
}) {
  return (
    <div className="np-stat">
      <div className="np-big">{value}</div>
      <div className="np-stat-body">{children}</div>
    </div>
  );
}

function Steps({ children }: { children?: ReactNode }) {
  return <div className="np-flow">{children}</div>;
}

function Step({
  num,
  title,
  tone,
  children,
}: {
  num?: string;
  title: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className={toneClass("np-flow-step", tone)}>
      {num ? <span className="np-fs-n">{num}</span> : null}
      <h4>{title}</h4>
      {children}
    </div>
  );
}

function Loop({ children }: { children?: ReactNode }) {
  const items = Children.toArray(children);
  return (
    <div className="np-agent-loop">
      {items.map((child, index) => (
        <FragmentWithArrow key={index} last={index === items.length - 1}>
          {child}
        </FragmentWithArrow>
      ))}
    </div>
  );
}

function FragmentWithArrow({
  children,
  last,
}: {
  children: ReactNode;
  last: boolean;
}) {
  return (
    <>
      {children}
      {last ? null : (
        <div className="np-loop-arrow" aria-hidden="true">
          →
        </div>
      )}
    </>
  );
}

function LoopStep({
  num,
  title,
  tone,
  children,
}: {
  num?: string;
  title: string;
  tone?: string;
  children?: ReactNode;
}) {
  return (
    <div className={toneClass("np-loop-step", tone)}>
      {num ? <span className="np-step-num">{num}</span> : null}
      <b>{title}</b>
      {children ? <small>{children}</small> : null}
    </div>
  );
}

function LoopNote({ children }: { children?: ReactNode }) {
  return <div className="np-loop-note">{children}</div>;
}

function Rules({ children }: { children?: ReactNode }) {
  return <div className="np-rules">{children}</div>;
}

function Checklist({ children }: { children?: ReactNode }) {
  return <div className="np-checklist">{children}</div>;
}

function Decisions({ children }: { children?: ReactNode }) {
  return <div className="np-decisions">{children}</div>;
}

function Stack({ children }: { children?: ReactNode }) {
  return <div className="np-stack">{children}</div>;
}

function List({
  tone,
  children,
}: {
  tone?: string;
  children?: ReactNode;
}) {
  return <div className={toneClass("np-list", tone)}>{children}</div>;
}

function Note({ children }: { children?: ReactNode }) {
  return <div className="np-table-note">{children}</div>;
}

export const noteMdxComponents: MDXComponents = {
  Algo,
  Algos,
  Callout,
  Card,
  Checklist,
  Decisions,
  Figure,
  Formula,
  Formulas,
  Grid,
  Kicker,
  List,
  Loop,
  LoopNote,
  LoopStep,
  Node,
  Nodes,
  Note,
  Plane,
  Rules,
  Stack,
  Stat,
  Stats,
  Step,
  Steps,
  Sub,
  Tools,
  ToolCard,
};
