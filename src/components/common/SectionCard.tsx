import type { ReactNode } from "react";

type SectionCardProps = {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  soft?: boolean;
};

export default function SectionCard({ title, subtitle, children, soft }: SectionCardProps) {
  return (
    <section className={`card${soft ? " soft" : ""}`}>
      {title ? <h3 className="section-title">{title}</h3> : null}
      {subtitle ? <div className="section-subtitle">{subtitle}</div> : null}
      {children}
    </section>
  );
}
