export function calculateProbability(yesPoints: number, noPoints: number) {
  const total = yesPoints + noPoints;
  if (total === 0) return { yes: 50, no: 50 };
  return {
    yes: Math.round((yesPoints / total) * 100),
    no: Math.round((noPoints / total) * 100),
  };
}
