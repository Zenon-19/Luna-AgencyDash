import { Project } from '../types';

export interface WeeklyVelocityPoint {
  weekIndex: number;
  shortLabel: string;
  rangeLabel: string;
  completedCount: number;
}

export interface TeamVelocitySummary {
  weeklyPoints: WeeklyVelocityPoint[];
  totalLastMonth: number;
  currentWeekCount: number;
  previousWeekCount: number;
  avgPerWeek: number;
  deltaFromPreviousWeek: number;
  deltaPercent: number | null;
  trend: 'up' | 'down' | 'flat';
}

const MS_PER_DAY = 86400000;

function parseYmdToLocalMs(dateStr?: string): number | null {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day).getTime();
}

function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function calculateTeamVelocity(
  projects: Project[],
  referenceDate: Date = new Date()
): TeamVelocitySummary {
  const todayLocalMs = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  ).getTime();

  const buckets = [0, 1, 2, 3].map((idx) => {
    // idx 0 = oldest week (27..21 days ago), idx 3 = current week (6..0 days ago)
    const daysEnd = (3 - idx) * 7;
    const daysStart = daysEnd + 6;
    const startMs = todayLocalMs - daysStart * MS_PER_DAY;
    const endMs = todayLocalMs - daysEnd * MS_PER_DAY;
    const shortLabels = ['W1', 'W2', 'W3', 'W4'];
    return {
      weekIndex: idx,
      shortLabel: idx === 3 ? 'Now' : shortLabels[idx],
      rangeLabel: `${formatShortDate(startMs)} – ${formatShortDate(endMs)}`,
      completedCount: 0,
    };
  });

  for (const project of projects) {
    if (project.status === 'archived') continue;
    for (const milestone of project.milestones || []) {
      if (!milestone.completed) continue;
      const completedMs = parseYmdToLocalMs(milestone.completed_at || milestone.target_date);
      if (completedMs === null) continue;

      const diffDays = Math.round((todayLocalMs - completedMs) / MS_PER_DAY);
      // Handle -1 gracefully in case UTC ISO date is 1 day ahead of local date
      const normalizedDiff = diffDays === -1 ? 0 : diffDays;
      if (normalizedDiff < 0 || normalizedDiff > 27) continue;

      const bucketFromEnd = Math.floor(normalizedDiff / 7); // 0 = current week, 3 = oldest week
      const bucketIdx = 3 - bucketFromEnd;
      if (bucketIdx >= 0 && bucketIdx <= 3) {
        buckets[bucketIdx].completedCount += 1;
      }
    }
  }

  const totalLastMonth = buckets.reduce((sum, b) => sum + b.completedCount, 0);
  const currentWeekCount = buckets[3].completedCount;
  const previousWeekCount = buckets[2].completedCount;
  const avgPerWeek = Number((totalLastMonth / 4).toFixed(1));
  const deltaFromPreviousWeek = currentWeekCount - previousWeekCount;

  let deltaPercent: number | null = null;
  if (previousWeekCount > 0) {
    deltaPercent = Math.round((deltaFromPreviousWeek / previousWeekCount) * 100);
  } else if (currentWeekCount > 0) {
    deltaPercent = 100;
  }

  const trend: 'up' | 'down' | 'flat' =
    deltaFromPreviousWeek > 0 ? 'up' : deltaFromPreviousWeek < 0 ? 'down' : 'flat';

  return {
    weeklyPoints: buckets,
    totalLastMonth,
    currentWeekCount,
    previousWeekCount,
    avgPerWeek,
    deltaFromPreviousWeek,
    deltaPercent,
    trend,
  };
}
