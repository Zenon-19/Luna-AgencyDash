import { describe, expect, it } from 'vitest';
import { checkProjectStagnation } from '../src/utils/alerts';
import type { Project, ProjectSnapshot } from '../src/types';

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: 'proj-1',
    name: 'Test Project',
    slug: 'test-project',
    description: 'Test description',
    category: 'SaaS',
    status: 'active',
    stage: 'Development',
    progress_percentage: 50,
    project_value: 10000,
    currency: '$',
    realized_value: 5000,
    potential_value: 15000,
    cost_to_date: 4000,
    health_score: 85,
    health_status: 'Healthy',
    performance_score: 80,
    performance_trend: 'stable',
    performance_delta_month: 0,
    performance_delta_year: 10,
    progress_delta_month: 0,
    progress_delta_year: 50,
    value_delta_month: 0,
    value_delta_year: 10000,
    target_completion_date: '2026-12-31',
    start_date: '2026-06-01',
    owner: 'Project Lead',
    icon: 'Layers',
    color: '#0A0A0A',
    tags: [],
    milestones: [],
    business_signals: [],
    last_updated: '2026-08-01T00:00:00Z',
    days_since_update: 20,
    ...overrides,
  };
}

function makeSnapshot(date: string, progress: number): ProjectSnapshot {
  return {
    id: `snap-${date}`,
    project_id: 'proj-1',
    snapshot_date: date,
    progress_percentage: progress,
    project_value: 10000,
    health_score: 85,
    performance_score: 80,
  };
}

describe('checkProjectStagnation', () => {
  it('flags projects stagnant for more than 14 days when progress is unchanged', () => {
    const project = makeProject({ progress_percentage: 50, progress_delta_month: 0 });
    const snapshots = [
      makeSnapshot('2026-07-01', 35),
      makeSnapshot('2026-07-20', 50),
      makeSnapshot('2026-08-05', 50),
    ];

    const result = checkProjectStagnation(project, snapshots, '2026-08-10T00:00:00Z');
    expect(result.isStagnant).toBe(true);
    expect(result.stagnantDays).toBe(21);
    expect(result.severity).toBe('warning');
    expect(result.sinceSnapshotDate).toBe('2026-07-20');
  });

  it('escalates to critical after 30 stagnant days', () => {
    const project = makeProject({ progress_percentage: 40, progress_delta_month: 0 });
    const snapshots = [makeSnapshot('2026-07-01', 40)];

    const result = checkProjectStagnation(project, snapshots, '2026-08-10T00:00:00Z');
    expect(result.isStagnant).toBe(true);
    expect(result.stagnantDays).toBe(40);
    expect(result.severity).toBe('critical');
  });

  it('does not flag projects within the 14-day window or with positive monthly delta', () => {
    const project = makeProject({ progress_percentage: 60, progress_delta_month: 0 });
    const recentSnapshots = [makeSnapshot('2026-08-01', 60)];

    const withinWindow = checkProjectStagnation(project, recentSnapshots, '2026-08-15T00:00:00Z');
    expect(withinWindow.isStagnant).toBe(false);
    expect(withinWindow.stagnantDays).toBe(14);
    expect(withinWindow.severity).toBe('normal');

    const advancingProject = makeProject({ progress_percentage: 60, progress_delta_month: 5 });
    const olderSnapshots = [makeSnapshot('2026-07-01', 60)];
    const notStagnant = checkProjectStagnation(advancingProject, olderSnapshots, '2026-08-15T00:00:00Z');
    expect(notStagnant.isStagnant).toBe(false);
  });

  it('ignores completed and archived projects regardless of snapshot age', () => {
    const oldSnapshots = [makeSnapshot('2026-01-01', 100)];

    const completed = checkProjectStagnation(
      makeProject({ status: 'completed', progress_percentage: 100 }),
      oldSnapshots,
      '2026-08-22T00:00:00Z'
    );
    expect(completed.isStagnant).toBe(false);
    expect(completed.stagnantDays).toBe(0);

    const archived = checkProjectStagnation(
      makeProject({ status: 'archived', progress_percentage: 40 }),
      oldSnapshots,
      '2026-08-22T00:00:00Z'
    );
    expect(archived.isStagnant).toBe(false);
    expect(archived.stagnantDays).toBe(0);
  });

  it('uses days_since_update fallback when no snapshots exist', () => {
    const project = makeProject({ days_since_update: 19, progress_delta_month: 0 });
    const result = checkProjectStagnation(project, [], '2026-08-22T00:00:00Z');
    expect(result.isStagnant).toBe(true);
    expect(result.stagnantDays).toBe(19);
    expect(result.severity).toBe('warning');
  });
});
