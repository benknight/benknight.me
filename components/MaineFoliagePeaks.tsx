import { useState } from 'react';
import { areas, formatDay, reports, years } from '../lib/maineFoliage';
import Tip, { TipPosition } from './MaineFoliageTip';
import styles from './MaineFoliage.module.css';

const FIRST_DAY = 24; // September 24
const LAST_DAY = 51; // October 21
const TICKS = [24, 31, 38, 45, 51];

// The October 10, 2012 report is missing. The next one says Augusta and the southern coast
// were at peak "for the second straight week". Bar Harbor went from high to past peak
// between the reports on either side, so there's no telling when it peaked.
const PEAKS_2012: Record<string, number | null> = {
  'Augusta, Fryeburg': 40,
  'Camden to Kittery': 40,
  'Bar Harbor, Machias': null,
};

function median(days: number[]) {
  const sorted = [...days].sort((a, b) => a - b);
  const middle = sorted.length / 2;
  return sorted.length % 2
    ? sorted[Math.floor(middle)]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

// The first report each year that put the area at peak or beyond. Some seasons' reports
// stopped before an area got there.
const rows = areas.map(({ name, levels }) => {
  const peaks = years.flatMap(year => {
    if (year === 2012 && name in PEAKS_2012) {
      const day = PEAKS_2012[name];
      return day ? [{ year, day }] : [];
    }
    const report = reports.find((report, i) => report.year === year && levels[i] >= 4);
    return report ? [{ year, day: report.dayOfSeason }] : [];
  });
  return {
    name,
    median: median(peaks.map(({ day }) => day)),
    dots: peaks.map(peak => {
      const sameDay = peaks.filter(({ day }) => day === peak.day);
      return { ...peak, offset: sameDay.indexOf(peak) - (sameDay.length - 1) / 2 };
    }),
  };
});

const left = (day: number) => `${((day - FIRST_DAY) / (LAST_DAY - FIRST_DAY)) * 100}%`;

export default function MaineFoliagePeaks() {
  const [tip, setTip] = useState<(TipPosition & { title: string; name: string }) | null>(
    null,
  );

  const tipHandlers = (title: string, name: string) => {
    const show = (event: React.PointerEvent) =>
      setTip({ title, name, x: event.clientX, y: event.clientY });
    return {
      onPointerDown: show,
      onPointerMove: show,
      onPointerLeave: () => setTip(null),
    };
  };

  return (
    <figure className={`not-prose ${styles.chart}`}>
      <figcaption>
        <div className={styles.title}>
          Peak takes two weeks to walk from Fort Kent to Kittery
        </div>
        <p>
          Each dot is the first report of a season that put the area at peak or beyond.
          The bar marks the middle year.
        </p>
      </figcaption>
      {rows.map(({ name, median, dots }) => {
        const typical = formatDay(Math.round(median));
        return (
          <div key={name} className={styles.peakRow}>
            <div>{name}</div>
            <div
              className={styles.track}
              role="img"
              aria-label={`${name}: middle year ${typical}, earliest ${formatDay(
                Math.min(...dots.map(({ day }) => day)),
              )}, latest ${formatDay(Math.max(...dots.map(({ day }) => day)))}`}>
              {TICKS.map(day => (
                <i key={day} className={styles.gridline} style={{ left: left(day) }} />
              ))}
              {dots.map(({ year, day, offset }) => (
                <i
                  key={year}
                  className={styles.dot}
                  style={{ left: left(day), top: `calc(50% + ${offset * 9}px)` }}
                  {...tipHandlers(`${formatDay(day)}, ${year}`, name)}
                />
              ))}
              <i
                className={styles.median}
                style={{ left: left(median) }}
                {...tipHandlers(`Middle year: ${typical}`, name)}
              />
            </div>
          </div>
        );
      })}
      <div className={styles.peakRow} aria-hidden="true">
        <div />
        <div className={styles.axis}>
          {TICKS.map(day => (
            <span key={day} style={{ left: left(day) }}>
              {formatDay(day)}
            </span>
          ))}
        </div>
      </div>
      {tip && (
        <Tip position={tip} title={tip.title}>
          {tip.name}
        </Tip>
      )}
    </figure>
  );
}
