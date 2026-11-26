import type { LanguageData, LanguageChange, LanguageRanking } from './types';

/**
 * Compares two language snapshots and returns detailed delta statistics.
 */
export function calculateLanguageChanges(
  previous: LanguageData[],
  current: LanguageData[]
): LanguageChange[] {
  const changes: LanguageChange[] = [];
  const prevMap = new Map(previous.map((l) => [l.name, l]));
  const currMap = new Map(current.map((l) => [l.name, l]));

  for (const [name, lang] of currMap) {
    const prev = prevMap.get(name);
    if (!prev) {
      changes.push({
        language: name,
        changeType: 'new',
        newPercentage: lang.percentage,
        byteGrowth: lang.bytes,
      });
    } else {
      const diff = Math.round((lang.percentage - prev.percentage) * 100) / 100;
      const byteDiff = lang.bytes - prev.bytes;
      const byteGrowthPercentage = prev.bytes > 0
        ? Math.round(((lang.bytes - prev.bytes) / prev.bytes) * 10000) / 100
        : 100;

      if (Math.abs(diff) < 0.2 && Math.abs(byteGrowthPercentage) < 1) {
        changes.push({
          language: name,
          changeType: 'unchanged',
          oldPercentage: prev.percentage,
          newPercentage: lang.percentage,
          changePoints: diff,
          byteGrowth: byteDiff,
          byteGrowthPercentage,
        });
      } else {
        changes.push({
          language: name,
          changeType: diff >= 0 ? 'growing' : 'declining',
          oldPercentage: prev.percentage,
          newPercentage: lang.percentage,
          changePoints: diff,
          byteGrowth: byteDiff,
          byteGrowthPercentage,
        });
      }
    }
  }

  for (const [name, lang] of prevMap) {
    if (!currMap.has(name)) {
      changes.push({
        language: name,
        changeType: 'removed',
        oldPercentage: lang.percentage,
        newPercentage: 0,
        changePoints: -lang.percentage,
        byteGrowth: -lang.bytes,
        byteGrowthPercentage: -100,
      });
    }
  }

  return changes.sort((a, b) => {
    const order = { new: 0, growing: 1, declining: 2, removed: 3, unchanged: 4 };
    return order[a.changeType] - order[b.changeType];
  });
}

/**
 * Computes language rankings and growth metrics.
 */
export function computeLanguageRanking(
  current: LanguageData[],
  changes?: LanguageChange[] | null
): LanguageRanking {
  const mostUsed = current.length > 0 ? current[0] : null;
  const secondMostUsed = current.length > 1 ? current[1] : null;

  let fastestGrowing: LanguageChange | null = null;
  let declining: LanguageChange | null = null;
  let newlyIntroduced: LanguageChange | null = null;

  if (changes && changes.length > 0) {
    const growingList = changes
      .filter((c) => c.changeType === 'growing' && (c.changePoints || 0) > 0)
      .sort((a, b) => (b.changePoints || 0) - (a.changePoints || 0));

    if (growingList.length > 0) {
      fastestGrowing = growingList[0];
    }

    const decliningList = changes
      .filter((c) => c.changeType === 'declining')
      .sort((a, b) => (a.changePoints || 0) - (b.changePoints || 0));

    if (decliningList.length > 0) {
      declining = decliningList[0];
    }

    const newList = changes.filter((c) => c.changeType === 'new');
    if (newList.length > 0) {
      newlyIntroduced = newList[0];
    }
  }

  return {
    mostUsed,
    secondMostUsed,
    fastestGrowing,
    declining,
    newlyIntroduced,
  };
}
