import type { ReactElement, ReactNode } from "react";

type StepProps = { id: string; title: string; children: ReactNode };

export function Step({ id, title, children }: StepProps) {
  return (
    <section id={id} className="guide scroll-mt-8 not-first:mt-10.5 not-first:border-t not-first:border-rule not-first:pt-10.5">
      <h2><a className="no-underline hover:underline hover:decoration-1" href={`#${id}`}>{title}</a></h2>
      {children}
    </section>
  );
}

export function Guide({ children }: { children: (ReactElement<StepProps> | false)[] }) {
  return (
    <div className="reading grid grid-cols-[28%_minmax(0,66ch)] gap-[8%] border-t pt-11.5 pb-16 max-lg:mx-auto max-lg:block max-lg:max-w-[66ch] max-lg:pt-0 max-lg:has-[li:only-child]:pt-8">
      <nav className="sticky top-8 self-start max-lg:static max-lg:mb-9 max-lg:has-[li:only-child]:hidden [@media(max-height:480px)]:static" aria-label="On this page">
        <ol>
          {children.map(step => step && (
            <li className="border-b border-rule" key={step.props.id}>
              <a href={`#${step.props.id}`}>{step.props.title}</a>
            </li>
          ))}
        </ol>
        <a className="gap-2 text-caption text-muted hover:text-teal max-lg:hidden" href="#content">Back to top <span aria-hidden="true">↑</span></a>
      </nav>
      <div>{children}</div>
    </div>
  );
}
