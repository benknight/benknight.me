import { useState } from 'react';
import data from '../data/maine-foliage.json';
import styles from './MaineFoliage.module.css';

const LEVELS = ['Very low', 'Low', 'Moderate', 'High', 'Peak', 'Past peak'];
const RANGES = ['under 10%', '10–30%', '30–50%', '50–70%', '70% and up', ''];
const DROPS = ['very low', 'low', 'moderate', 'high', 'near total'];

const AREAS: Record<string, string> = {
  '7': 'Zone 7: Fort Kent, Caribou',
  '6': 'Zone 6: Allagash, far northwest',
  '5N': 'Zone 5 north: Jackman, Greenville',
  '5S': 'Zone 5 south: Rangeley, Bethel',
  '4N': 'Zone 4 north: Houlton, Millinocket',
  '4S': 'Zone 4 south: Calais, inland Downeast',
  '3N': 'Zone 3 north: Bangor, Dover-Foxcroft',
  '3S': 'Zone 3 south: Augusta, Fryeburg',
  '2': 'Zone 2: Bar Harbor, Machias',
  '1N': 'Zone 1: Camden, Bath',
  '1S': 'Zone 1: Portland, Kittery',
};

// Where each zone's number sits on the big map, and the piece it sits on
const LABELS = [
  { zone: 7, x: 590, y: 210, piece: '7' },
  { zone: 6, x: 330, y: 270, piece: '6' },
  { zone: 5, x: 300, y: 515, piece: '5N' },
  { zone: 4, x: 590, y: 520, piece: '4N' },
  { zone: 3, x: 215, y: 800, piece: '3S' },
  { zone: 2, x: 650, y: 765, piece: '2' },
  { zone: 1, x: 370, y: 905, piece: '1N' },
];

// Reports come out on Wednesdays, so each one falls in exactly one of these weeks.
// Narrow screens only have room for the first day.
const WEEKS = [
  { start: 'Sep 9', end: '15' },
  { start: 'Sep 16', end: '22' },
  { start: 'Sep 23', end: '29' },
  { start: 'Sep 30', end: 'Oct 6' },
  { start: 'Oct 7', end: '13' },
  { start: 'Oct 14', end: '20' },
  { start: 'Oct 21' },
];

const { pieces } = data;

const reports = data.reports.map(report => {
  const [year, month, day] = report.date.split('-').map(Number);
  const dayOfSeason = (month - 9) * 30 + day; // days since August 31
  return {
    ...report,
    year,
    week: Math.floor((dayOfSeason - 9) / 7),
    label: `${month === 9 ? 'Sep' : 'Oct'} ${day}, ${year}`,
  };
});

// When a report leaves an area out ("-"), use the level Ben confirmed for it (`assumed`)
// if there is one. Otherwise it hadn't changed since the last report: keep that report's
// level, or past peak if it was at peak. With no earlier report that year, it hadn't
// started to turn.
const colors: string[] = [];
reports.forEach((report, i) => {
  const last = i > 0 && reports[i - 1].year === report.year ? colors[i - 1] : null;
  const shown = [...report.color].map((level, j) => {
    if (level !== '-') return level;
    const assumed = report.assumed?.[j] ?? '-';
    if (assumed !== '-') return assumed;
    if (!last) return '0';
    return last[j] === '4' ? '5' : last[j];
  });
  colors.push(shown.join(''));
});

const years = [...new Set(reports.map(report => report.year))];

const levelClass = (level: string) => styles[`l${level}`];

function describe(reported: string, shown: string, drop: string) {
  if (reported === '-') return `${LEVELS[+shown]} (not in this report)`;
  return LEVELS[+shown] + (drop === '-' ? '' : `, leaf drop ${DROPS[+drop]}`);
}

export default function MaineFoliage() {
  const [selected, setSelected] = useState(reports.length - 2);
  const [tip, setTip] = useState<{ piece: number; x: number; y: number } | null>(null);
  const report = reports[selected];
  const shown = colors[selected];

  return (
    <div className={`not-prose ${styles.root}`}>
      <ul className={styles.key}>
        {LEVELS.map((level, i) => (
          <li key={level}>
            <i className={levelClass(String(i))} />
            {level}
            {RANGES[i] && `, ${RANGES[i]}`}
          </li>
        ))}
      </ul>
      <div className={styles.columns}>
        <div className={styles.panel}>
          <svg
            className={styles.map}
            viewBox="-10 -10 910 1250"
            role="img"
            aria-label={`Foliage by zone, ${report.label}`}
            onPointerLeave={() => setTip(null)}>
            {pieces.map((piece, i) => {
              const showTip = (event: React.PointerEvent) =>
                setTip({ piece: i, x: event.clientX, y: event.clientY });
              return (
                <path
                  key={piece.id}
                  d={piece.map}
                  className={levelClass(shown[i])}
                  onPointerDown={showTip}
                  onPointerMove={showTip}
                />
              );
            })}
            {LABELS.map(({ zone, x, y, piece }) => {
              const level = shown[pieces.findIndex(({ id }) => id === piece)];
              return (
                <text
                  key={zone}
                  x={x}
                  y={y}
                  className={'045'.includes(level) ? styles.onDark : styles.onLight}>
                  {zone}
                </text>
              );
            })}
          </svg>
          <div className={styles.details} aria-live="polite">
            <div className={styles.date}>{report.label}</div>
            <div className={styles.headline}>
              {report.headline || 'No headline that week'}
            </div>
          </div>
        </div>
        <div
          className={styles.wall}
          style={{ '--years': years.length } as React.CSSProperties}>
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              {pieces.map(piece => (
                <path key={piece.id} id={`maine-${piece.id}`} d={piece.mini} />
              ))}
            </defs>
          </svg>
          {WEEKS.map(({ start, end }, i) => (
            <span
              key={start}
              className={styles.week}
              style={{ '--week': i + 2 } as React.CSSProperties}>
              {start}
              {end && <span className={styles.weekEnd}>–{end}</span>}
            </span>
          ))}
          {years.map((year, i) => (
            <span
              key={year}
              className={styles.year}
              style={{ '--year': i + 2 } as React.CSSProperties}>
              {year}
            </span>
          ))}
          {reports.map(({ date, label, year, week }, i) => (
            <button
              key={date}
              type="button"
              className={styles.report}
              style={
                {
                  '--year': years.indexOf(year) + 2,
                  '--week': week + 2,
                } as React.CSSProperties
              }
              aria-label={label}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}>
              <svg viewBox="0 0 890 1230" aria-hidden="true">
                {pieces.map((piece, j) => (
                  <use
                    key={piece.id}
                    href={`#maine-${piece.id}`}
                    className={levelClass(colors[i][j])}
                  />
                ))}
              </svg>
            </button>
          ))}
        </div>
      </div>
      <p className={styles.note}>
        One small Maine for each report, colored the way the state colors its own map.
        Pick one to see it up close. Areas a report left out are filled in from the
        reports around it. Blank spots are weeks with no report in my inbox.
      </p>
      {tip && (
        <div
          className={styles.tip}
          style={{ left: `min(${tip.x + 14}px, 100vw - 280px)`, top: tip.y + 18 }}>
          <span className="font-bold">
            {describe(report.color[tip.piece], shown[tip.piece], report.drop[tip.piece])}
          </span>
          <br />
          {AREAS[pieces[tip.piece].id]}
        </div>
      )}
    </div>
  );
}
