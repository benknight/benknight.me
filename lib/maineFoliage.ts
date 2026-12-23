import data from '../data/maine-foliage.json';

export const LEVELS = ['Very low', 'Low', 'Moderate', 'High', 'Peak', 'Past peak'];

// Reports come out on Wednesdays, so each one falls in exactly one of these weeks.
// Narrow screens only have room for the first day.
export const WEEKS = [
  { start: 'Sep 9', end: '15' },
  { start: 'Sep 16', end: '22' },
  { start: 'Sep 23', end: '29' },
  { start: 'Sep 30', end: 'Oct 6' },
  { start: 'Oct 7', end: '13' },
  { start: 'Oct 14', end: '20' },
  { start: 'Oct 21' },
];

export const { pieces } = data;

export const reports = data.reports.map(report => {
  const [year, month, day] = report.date.split('-').map(Number);
  const dayOfSeason = (month - 9) * 30 + day; // days since August 31
  return {
    ...report,
    year,
    dayOfSeason,
    week: Math.floor((dayOfSeason - 9) / 7),
    label: `${month === 9 ? 'Sep' : 'Oct'} ${day}, ${year}`,
  };
});

// When a report leaves an area out ("-"), use the level Ben confirmed for it (`assumed`)
// if there is one. Otherwise it hadn't changed since the last report: keep that report's
// level, or past peak if it was at peak. With no earlier report that year, it hadn't
// started to turn.
export const colors: string[] = [];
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

export const years = [...new Set(reports.map(report => report.year))];

export function formatDay(dayOfSeason: number) {
  return dayOfSeason > 30 ? `Oct ${dayOfSeason - 30}` : `Sep ${dayOfSeason}`;
}

// The ten areas the charts count, north to south, and the map pieces they cover. Zone 1
// is rarely reported in halves, so it counts once, by the half that's further along.
export const areas = [
  { name: 'Fort Kent, Caribou', pieces: ['7'] },
  { name: 'Allagash, far northwest', pieces: ['6'] },
  { name: 'Jackman, Greenville', pieces: ['5N'] },
  { name: 'Rangeley, Bethel', pieces: ['5S'] },
  { name: 'Houlton, Millinocket', pieces: ['4N'] },
  { name: 'Calais, inland Downeast', pieces: ['4S'] },
  { name: 'Bangor, Dover-Foxcroft', pieces: ['3N'] },
  { name: 'Augusta, Fryeburg', pieces: ['3S'] },
  { name: 'Bar Harbor, Machias', pieces: ['2'] },
  { name: 'Camden to Kittery', pieces: ['1N', '1S'] },
].map(area => ({
  name: area.name,
  // One level per report, in the order of `reports`
  levels: colors.map(shown =>
    Math.max(
      ...area.pieces.map(id => +shown[pieces.findIndex(piece => piece.id === id)]),
    ),
  ),
}));
