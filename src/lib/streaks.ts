export function calculateCurrentStreak(completions: string[], today?: string): number {
  if (completions.length === 0) return 0;

  const todayStr = today || new Date().toISOString().split('T')[0];
  
  // Remove duplicates and sort descending
  const uniqueSortedDates = Array.from(new Set(completions)).sort((a, b) => b.localeCompare(a));

  if (!uniqueSortedDates.includes(todayStr)) {
    return 0;
  }

  let streak = 0;
  let currentDate = new Date(todayStr);

  for (let i = 0; i < uniqueSortedDates.length; i++) {
    const dateStr = currentDate.toISOString().split('T')[0];
    if (uniqueSortedDates.includes(dateStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
