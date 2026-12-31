import type { ReactElement, ReactNode } from "react";

type StepProps = { id: string; title: string; children: ReactNode };

export function Step({ id, title, children }: StepProps) {
  return (
    <section id={id} className="guide">
      <h2><a href={`#${id}`}>{title}</a></h2>
      {children}
    </section>
  );
}

export function Guide({ children }: { children: (ReactElement<StepProps> | false)[] }) {
  return (
    <div className="reading">
      <nav aria-label="On this page">
        <ol>
          {children.map(step => step && (
            <li key={step.props.id}>
              <a href={`#${step.props.id}`}>{step.props.title}</a>
            </li>
          ))}
        </ol>
        <a href="#content">Back to top <span aria-hidden="true">↑</span></a>
      </nav>
      <div>{children}</div>
    </div>
  );
}
