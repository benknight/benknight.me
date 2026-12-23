import { useState } from 'react';
import { LEVELS, WEEKS, areas, reports } from '../lib/maineFoliage';
import Tip, { TipPosition } from './MaineFoliageTip';
import styles from './MaineFoliage.module.css';

const WIDTH = 760;
const HEIGHT = 320;
const MARGIN = 12; // for the leaves that stick out at the sides
const PILE_WIDTH = WIDTH / WEEKS.length;
const LEAF_SIZE = 19;
const LEAVES_ACROSS = 12.5; // at the bottom of a pile

// A maple leaf in a 24 by 24 box
const LEAF =
  'M12 1l2 4 3-1.5-.7 5L19.5 6l.6 1.9 3.4-.6-1.3 3.2 1.4.9-5 3.9.5 2-4.6-.7.2 5h-1.4l.2-5-4.6.7.5-2-5-3.9 1.4-.9L.5 7.3l3.4.6.6-1.9 3.2 2.5L7 3.5 10 5z';

// Seeded, so the server and the browser scatter the leaves the same way
let seed = 7;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

// One leaf per area per report, with the furthest along at the bottom of the pile
const piles = WEEKS.map((_, week) => {
  const leaves = reports
    .flatMap(({ week: reportWeek, label }, i) =>
      reportWeek === week
        ? areas.map(({ name, levels }) => ({ name, label, level: levels[i] }))
        : [],
    )
    .sort((a, b) => b.level - a.level);

  const rows = leaves.length / 8 + 1;
  const spots: string[] = [];
  for (let row = 0; spots.length < leaves.length; row++) {
    const across = Math.max(
      3,
      Math.round(LEAVES_ACROSS * Math.sqrt(Math.max(0, 1 - row / rows))),
    );
    for (let i = 0; i < across && spots.length < leaves.length; i++) {
      const x =
        PILE_WIDTH * (week + 0.5) +
        (i - (across - 1) / 2 + (random() - 0.5) * 0.7) * (PILE_WIDTH / 13);
      const y = HEIGHT - LEAF_SIZE * 0.6 - (row + (random() - 0.5) * 0.9) * 14.5;
      const angle = Math.floor(random() * 360);
      spots.push(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle})`);
    }
  }
  return leaves.map((leaf, i) => ({ ...leaf, transform: spots[i] }));
});

export default function MaineFoliageLeaves() {
  const [tip, setTip] = useState<
    (TipPosition & { name: string; label: string; level: number }) | null
  >(null);

  const showTip = (event: React.PointerEvent) => {
    const { leaf } = (event.target as SVGElement).dataset;
    if (!leaf) return setTip(null);
    const [week, i] = leaf.split('-').map(Number);
    setTip({ ...piles[week][i], x: event.clientX, y: event.clientY });
  };

  return (
    <figure className={`not-prose ${styles.chart}`}>
      <figcaption>
        <div className={styles.title}>Every report, raked into piles by week</div>
        <p>
          Each leaf is one area of the state in one report, in the same colors as the
          maps. By the time the coast goes red, the north is on the ground.
        </p>
      </figcaption>
      <svg
        className={styles.leaves}
        viewBox={`${-MARGIN} 0 ${WIDTH + 2 * MARGIN} ${HEIGHT}`}
        role="img"
        aria-label="Seven piles of leaves, one for each week from September 9 to October 21. They go from mostly green to yellow and orange, then red, then purple for past peak."
        onPointerDown={showTip}
        onPointerMove={showTip}
        onPointerLeave={() => setTip(null)}>
        <defs>
          <path
            id="maine-leaf"
            d={LEAF}
            transform={`scale(${LEAF_SIZE / 24}) translate(-12 -12)`}
          />
        </defs>
        {piles.map((leaves, week) =>
          leaves.map(({ level, transform }, i) => (
            <use
              key={`${week}-${i}`}
              data-leaf={`${week}-${i}`}
              href="#maine-leaf"
              className={styles[`l${level}`]}
              transform={transform}
            />
          )),
        )}
      </svg>
      <div className={styles.pileLabels}>
        {WEEKS.map(({ start, end }) => (
          <span key={start}>
            {start}
            {end && <span className={styles.weekEnd}>–{end}</span>}
          </span>
        ))}
      </div>
      {tip && (
        <Tip position={tip} title={LEVELS[tip.level]}>
          {tip.name}
          <br />
          {tip.label}
        </Tip>
      )}
    </figure>
  );
}
