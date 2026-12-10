'use client';

interface Props {
  grupos: { id: string; nombre: string }[];
}

export function CategoryFilter({ grupos }: Props) {
  return (
    <nav
      aria-label="Filtro por categoría"
      className="container flex flex-wrap gap-2 pb-8 border-b border-border"
    >
      {grupos.map((g) => (
        <a
          key={g.id}
          href={`#${g.id}`}
          className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-white px-[22px] text-xs tracking-[0.06em] text-charcoal no-underline hover:border-ink hover:bg-ink hover:text-white hover:no-underline"
        >
          {g.nombre}
        </a>
      ))}
    </nav>
  );
}
