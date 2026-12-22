import type { PointerEvent } from 'react';

import { useLocale } from '@/hooks/use-locale';

export interface ChartPoint {
  start: number;
  value: number | null;
}

interface HistoryChartProps {
  title: string;
  type: 'line' | 'bar';
  points: ChartPoint[];
  /** Shown until a point is hovered. */
  summary: string;
  bucketHours: number;
  format: (value: number | null) => string;
  hovered: number | null;
  onHover: (index: number | null) => void;
}

const HOUR = 3_600_000;

const formatTime = (time: number, tag: string) =>
  new Date(time).toLocaleString(tag, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

const formatDay = (time: number, tag: string) =>
  new Date(time).toLocaleDateString(tag, { month: 'short', day: 'numeric' });

function getDomain(values: number[], type: HistoryChartProps['type']) {
  const max = Math.max(...values, 0);
  if (type === 'bar') return { min: 0, max: max || 1 };

  const min = Math.min(...values);
  // Keeps tiny wobbles from looking like a crash.
  const padding = Math.max((max - min) * 0.1, max * 0.05);
  return { min: Math.max(0, min - padding), max: max + padding };
}

export function HistoryChart({
  title,
  type,
  points,
  summary,
  bucketHours,
  format,
  hovered,
  onHover,
}: HistoryChartProps) {
  const { t } = useLocale();
  const values = points.flatMap(({ value }) => (value === null ? [] : [value]));
  const { min, max } = getDomain(values, type);

  const bucket = bucketHours * HOUR;
  const first = points[0].start;
  const span = points[points.length - 1].start + bucket - first;
  const getX = (start: number) => ((start + bucket / 2 - first) / span) * 100;
  const getY = (value: number) => 100 - ((value - min) / (max - min)) * 100;

  const latest = points.findLastIndex(({ value }) => value !== null);
  const hoveredPoint = hovered === null ? undefined : points[hovered];
  const activePoint = hoveredPoint ?? points.at(latest);

  const path = points
    .map(({ start, value }, index) => {
      if (value === null) return '';
      const position = `${getX(start)} ${getY(value)}`;
      const continues = index > 0 && points[index - 1].value !== null;
      return continues ? `L${position}` : `M${position}L${position}`;
    })
    .join('');

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const time = first + ((event.clientX - left) / width) * span;
    const distances = points.map(({ start }) =>
      Math.abs(start + bucket / 2 - time),
    );
    onHover(distances.indexOf(Math.min(...distances)));
  }

  return (
    <figure data-slot="history-chart" className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{title}</span>
        <span className="text-[13px] text-muted">
          {hoveredPoint ? (
            <>
              <strong className="text-foreground">
                {format(hoveredPoint.value)}
              </strong>{' '}
              {formatTime(hoveredPoint.start, t.tag)}
            </>
          ) : (
            summary
          )}
        </span>
      </figcaption>

      <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 text-xs text-muted tabular-nums">
        <div className="flex flex-col justify-between text-right" aria-hidden>
          <span>{format(max)}</span>
          <span>{format(min)}</span>
        </div>
        <div
          aria-hidden
          className="relative h-28 touch-pan-y border-y border-border"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => onHover(null)}
        >
          {hovered !== null && (
            <span
              className="absolute inset-y-0 w-px bg-muted"
              style={{ left: `${getX(points[hovered].start)}%` }}
            />
          )}

          {type === 'line' ? (
            <>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible"
              >
                <path
                  d={path}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-gold"
                />
              </svg>
              {activePoint && activePoint.value !== null && (
                <span
                  className="absolute size-2 -translate-1/2 rounded-full bg-gold ring-2 ring-card"
                  style={{
                    left: `${getX(activePoint.start)}%`,
                    top: `${getY(activePoint.value)}%`,
                  }}
                />
              )}
            </>
          ) : (
            points.map(
              ({ start, value }, index) =>
                value !== null &&
                value > 0 && (
                  <span
                    key={start}
                    data-dimmed={
                      (hovered !== null && hovered !== index) || undefined
                    }
                    className="absolute bottom-0 max-w-6 -translate-x-1/2 rounded-t bg-gold data-dimmed:opacity-50"
                    style={{
                      left: `${getX(start)}%`,
                      width: `calc(${(bucket / span) * 100}% - 2px)`,
                      height: `max(2px, ${100 - getY(value)}%)`,
                    }}
                  />
                ),
            )
          )}
        </div>
        <span />
        <div className="mt-1 flex justify-between" aria-hidden>
          <span>{formatDay(first, t.tag)}</span>
          <span>{formatDay(points[points.length - 1].start, t.tag)}</span>
        </div>
      </div>

      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {points.map(({ start, value }) => (
            <tr key={start}>
              <th scope="row">{formatTime(start, t.tag)}</th>
              <td>{format(value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
