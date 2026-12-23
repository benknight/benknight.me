import { useState } from 'react';
import { LEVELS, WEEKS, colors, pieces, reports, years } from '../lib/maineFoliage';
import Tip, { TipPosition } from './MaineFoliageTip';
import styles from './MaineFoliage.module.css';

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

const levelClass = (level: string) => styles[`l${level}`];

function describe(reported: string, shown: string, drop: string) {
  if (reported === '-') return `${LEVELS[+shown]} (not in this report)`;
  return LEVELS[+shown] + (drop === '-' ? '' : `, leaf drop ${DROPS[+drop]}`);
}

export default function MaineFoliage() {
  const [selected, setSelected] = useState(reports.length - 2);
  const [tip, setTip] = useState<(TipPosition & { piece: number }) | null>(null);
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
        <Tip
          position={tip}
          title={describe(
            report.color[tip.piece],
            shown[tip.piece],
            report.drop[tip.piece],
          )}>
          {AREAS[pieces[tip.piece].id]}
        </Tip>
      )}
    </div>
  );
}
