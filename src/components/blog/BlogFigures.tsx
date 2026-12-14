// Figures a blog section can carry besides text: stat tiles, a horizontal bar chart, a funnel of
// steps, a quoted chat line and a grid of short points. Plain HTML and CSS (server-rendered, no
// chart library): one series per chart in the site's accent, the value written at the end of
// every bar, a hover or focus tooltip for the detail, and the same numbers in a table for
// screen readers.
import type {
  BlogBarChart,
  BlogFunnelStep,
  BlogPoint,
  BlogQuote,
  BlogStat,
} from "@/lib/blog";

export function StatTiles({ stats }: { stats: BlogStat[] }) {
  return (
    <dl className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-line bg-surface px-4 py-4"
        >
          <dd className="text-3xl font-bold tracking-tight text-ink tabular-nums sm:text-4xl">
            {s.value}
          </dd>
          <dt className="mt-1 text-sm leading-snug text-muted">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function BarChart({ chart }: { chart: BlogBarChart }) {
  const max = Math.max(...chart.rows.map((r) => r.value)) || 1;
  // Room for the longest written value (plus its gap), in characters of the small text.
  const valueCh = Math.max(...chart.rows.map((r) => String(r.display ?? r.value).length)) + 2;
  return (
    <figure className="my-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <figcaption className="mb-4">
        <div className="font-semibold text-ink">{chart.title}</div>
        {chart.note && (
          <div className="mt-0.5 text-sm text-muted">{chart.note}</div>
        )}
      </figcaption>
      <ul className="space-y-2.5" aria-hidden="true">
        {chart.rows.map((r) => (
          <li
            key={r.label}
            tabIndex={r.detail ? 0 : undefined}
            className="group relative grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent sm:grid-cols-[minmax(0,11rem)_1fr]"
          >
            <span
              className={`truncate text-sm ${r.emphasis ? "font-semibold text-ink" : "text-muted"}`}
            >
              {r.label}
            </span>
            {/* Every bar is measured against the same track: the room for the longest value is
                kept free on the right, so a long label never squeezes its own bar. */}
            <span className="block min-w-0" style={{ paddingRight: `${valueCh}ch` }}>
              <span className="relative block h-5">
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px] bg-accent transition-colors group-hover:bg-accent-dark group-focus:bg-accent-dark"
                  style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }}
                />
                <span
                  className={`absolute top-1/2 -translate-y-1/2 whitespace-nowrap pl-2 text-sm tabular-nums ${r.emphasis ? "font-semibold text-ink" : "text-ink"}`}
                  style={{ left: `${Math.max(1, (r.value / max) * 100)}%` }}
                >
                  {r.display ?? r.value}
                </span>
              </span>
            </span>
            {r.detail && (
              <span className="pointer-events-none absolute -top-9 left-1/3 z-10 hidden max-w-[60vw] whitespace-normal rounded-md bg-ink px-2.5 py-1.5 text-xs text-white shadow-md group-hover:block group-focus:block">
                {r.detail}
              </span>
            )}
          </li>
        ))}
      </ul>
      {/* A table ignores the 1px box sr-only gives it, so the wrapper is the hidden part. */}
      <div className="sr-only">
        <table>
          <caption>{chart.title}</caption>
          <tbody>
            {chart.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td>{r.display ?? r.value}</td>
                {r.detail && <td>{r.detail}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chart.caption && (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          {chart.caption}
        </p>
      )}
    </figure>
  );
}

export function Funnel({
  steps,
  caption,
}: {
  steps: BlogFunnelStep[];
  caption?: string;
}) {
  return (
    <figure className="my-6">
      <ol className="grid gap-2 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li
            key={s.label}
            className="relative rounded-2xl border border-line bg-surface px-4 py-4"
          >
            {s.rate && (
              <span className="mb-2 inline-block rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent-dark">
                {i === 0 ? s.rate : `${s.rate} of the step before`}
              </span>
            )}
            <div className="text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">
              {s.value}
            </div>
            <div className="mt-1 text-sm leading-snug text-muted">
              {s.label}
            </div>
          </li>
        ))}
      </ol>
      {caption && (
        <figcaption className="mt-3 text-xs leading-relaxed text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ChatQuote({ quote }: { quote: BlogQuote }) {
  return (
    <figure className="my-6 border-l-4 border-accent py-1 pl-5">
      <blockquote className="text-2xl font-semibold leading-snug text-ink sm:text-3xl">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      <figcaption className="mt-2 text-sm text-muted">{quote.who}</figcaption>
    </figure>
  );
}

export function Points({ points }: { points: BlogPoint[] }) {
  return (
    <ul className="my-6 grid gap-3 sm:grid-cols-2">
      {points.map((p) => (
        <li
          key={p.title}
          className="rounded-2xl border border-line bg-surface p-4"
        >
          <div className="font-semibold text-ink">{p.title}</div>
          <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
        </li>
      ))}
    </ul>
  );
}
