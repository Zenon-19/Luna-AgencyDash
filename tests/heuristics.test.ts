import { describe, expect, it } from 'vitest';
import {
  generateHeuristicInsights,
  generateHeuristicNewProject,
  parseUpdateHeuristic,
} from '../src/utils/heuristics';
import type { Project } from '../src/types';

const SAMPLE_PROJECTS: Pick<
  Project,
  'id' | 'name' | 'progress_percentage' | 'project_value' | 'cost_to_date' | 'currency' | 'health_score' | 'status'
>[] = [
  {
    id: 'p-1',
    name: 'Acme Portal',
    progress_percentage: 50,
    project_value: 20000,
    cost_to_date: 8000,
    currency: '$',
    health_score: 88,
    status: 'active',
  },
  {
    id: 'p-2',
    name: 'Inventory Sync',
    progress_percentage: 30,
    project_value: 500000,
    cost_to_date: 200000,
    currency: '₹',
    health_score: 68,
    status: 'active',
  },
];

describe('parseUpdateHeuristic', () => {
  it('extracts progress percentage updates with high confidence when project matches', () => {
    const res = parseUpdateHeuristic(
      'Acme Portal reached 85% and client feedback received',
      SAMPLE_PROJECTS
    );

    expect(res.target_project_id).toBe('p-1');
    expect(res.target_project_name).toBe('Acme Portal');
    expect(res.confidence_score).toBe(0.92);
    expect(res.requires_confirmation).toBe(false);
    expect(res.updated_fields?.progress_percentage).toBe(85);
    expect(res.business_signals).toContain('Client feedback received');
  });

  it('distinguishes cost updates from project value updates', () => {
    const costUpdate = parseUpdateHeuristic(
      'Acme Portal spent 12k on infrastructure',
      SAMPLE_PROJECTS
    );
    expect(costUpdate.updated_fields?.cost_to_date).toBe(12000);
    expect(costUpdate.updated_fields?.project_value).toBeUndefined();

    const valueUpdate = parseUpdateHeuristic(
      'Inventory Sync expanded scope to 1.5 cr',
      SAMPLE_PROJECTS
    );
    expect(valueUpdate.updated_fields?.project_value).toBe(15000000);
    expect(valueUpdate.updated_fields?.cost_to_date).toBeUndefined();
  });

  it('clamps progress percentages to 0-100 and marks unknown projects for confirmation', () => {
    const overClamped = parseUpdateHeuristic('Acme Portal hit 140%', SAMPLE_PROJECTS);
    expect(overClamped.updated_fields?.progress_percentage).toBe(100);

    const unknown = parseUpdateHeuristic('Updated milestone schedule to 40%', SAMPLE_PROJECTS);
    expect(unknown.target_project_id).toBe('');
    expect(unknown.target_project_name).toBe('Unknown Project');
    expect(unknown.confidence_score).toBe(0.45);
    expect(unknown.requires_confirmation).toBe(true);
  });

  it('generates fallback insights and new project drafts without an API key', () => {
    const insights = generateHeuristicInsights(SAMPLE_PROJECTS);
    expect(insights.length).toBeGreaterThanOrEqual(2);
    expect(insights.some((i) => i.type === 'risk' && i.project_id === 'p-2')).toBe(true);

    const draft = generateHeuristicNewProject('Create project Nimbus at 25% with 40k budget');
    expect(draft.name).toBe('Nimbus');
    expect(draft.progress_percentage).toBe(25);
    expect(draft.project_value).toBe(40000);
    expect(draft.currency).toBe('$');
  });
});
