export const MAX_BARS = 12;

/** What the share card says. `percents` is one level's scores, oldest first, at least one. */
export function shareStats(percents) {
  const attempts = percents.length;
  const best = Math.max(...percents);
  const latest = percents[attempts - 1];
  const bars = percents.slice(-MAX_BARS);
  const isNewBest = attempts > 1 && latest > Math.max(...percents.slice(0, -1));
  const isLow = best < 50;

  let headline = 'My best score';
  if (best === 100) headline = 'Perfect score';
  else if (isLow) headline = attempts === 1 ? 'First try done' : 'Still climbing';
  else if (isNewBest) headline = 'New personal best';
  else if (attempts === 1) headline = 'First try done';

  return {
    attempts,
    best,
    average: Math.round(percents.reduce((sum, p) => sum + p, 0) / attempts),
    bars,
    highlight: bars.lastIndexOf(Math.max(...bars)),
    headline,
    isLow,
  };
}
