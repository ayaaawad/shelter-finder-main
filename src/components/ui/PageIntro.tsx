type PageIntroProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export default function PageIntro({ eyebrow, title, description }: PageIntroProps) {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 pt-10 pb-8 text-center sm:px-6 lg:px-8">
      {eyebrow ? (
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-heading text-4xl leading-tight text-[var(--ink)] sm:text-5xl">
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[var(--muted-ink)] sm:text-lg">
        {description}
      </p>
    </section>
  );
}
