export function calculateProgressTotals(progress = {}) {
  return Object.values(progress).reduce((totals, item) => {
    totals.totalStars += Number.isFinite(item?.stars) ? item.stars : 0;
    totals.totalScore += Number.isFinite(item?.score) ? item.score : 0;
    return totals;
  }, { totalStars: 0, totalScore: 0 });
}
export function isStarCollectorUnlocked(progress = {}) {
  return calculateProgressTotals(progress).totalStars >= 10;
}
