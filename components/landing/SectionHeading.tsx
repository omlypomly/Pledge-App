export function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-title-2 font-bold tracking-tight">{title}</h2>
      <p className="mt-2 text-body-lg text-fg-2">{description}</p>
    </div>
  );
}
