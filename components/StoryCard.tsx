type StoryCardProps = {
  title: string;
  html: string;
};

export function StoryCard({ title, html }: StoryCardProps) {
  return (
    <article className="mb-3 rounded-xl border border-white/10 bg-white/5 p-4">
      <h4 className="mb-1 text-sm font-semibold text-indigo-300">{title}</h4>
      <div
        className="text-[0.98rem] leading-relaxed text-slate-200 [&_strong]:font-semibold [&_strong]:text-slate-50"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}
