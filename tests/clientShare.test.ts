import { describe, expect, it } from 'vitest';
import {
  buildClientSharePayload,
  decodeClientSharePayload,
  encodeClientSharePayload,
  generateClientMarkdownSummary,
} from '../src/utils/clientShare';
import type { Project, ProjectSnapshot, ProjectUpdateRecord } from '../src/types';

const SENSITIVE_PROJECT: Project = {
  id: 'proj-secret-test',
  name: 'Acme Client Portal',
  slug: 'acme-client-portal',
  description: 'Client delivery tracker for upcoming launch milestones.',
  category: 'SaaS',
  status: 'active',
  stage: 'Development',
  progress_percentage: 65,
  project_value: 987654,
  currency: '$',
  realized_value: 640000,
  potential_value: 1500000,
  cost_to_date: 512345,
  health_score: 52,
  health_status: 'At Risk',
  performance_score: 48,
  performance_trend: 'declining',
  performance_delta_month: -9,
  performance_delta_year: -12,
  progress_delta_month: 0,
  progress_delta_year: 65,
  value_delta_month: -25000,
  value_delta_year: 987654,
  target_completion_date: '2026-12-01',
  start_date: '2026-06-01',
  owner: 'Project Lead',
  team: [{ name: 'Alex Morgan', role: 'Lead Engineer' }],
  icon: 'Layers',
  color: '#0A0A0A',
  tags: ['Portal'],
  milestones: [
    {
      id: 'ms-1',
      title: 'Beta Release',
      target_date: '2026-10-01',
      completed: true,
      completed_at: '2026-09-29',
    },
  ],
  business_signals: ['Beta deployment signed off'],
  last_updated: '2026-09-30T12:00:00Z',
  days_since_update: 21,
  architecture: 'React SPA -> Express API',
  tech_stack: ['React', 'TypeScript'],
};

const SNAPSHOTS: ProjectSnapshot[] = [
  {
    id: 'snap-1',
    project_id: 'proj-secret-test',
    snapshot_date: '2026-09-15',
    progress_percentage: 65,
    project_value: 987654,
    health_score: 52,
    performance_score: 48,
    note: 'Beta QA started',
  },
];

const UPDATES: ProjectUpdateRecord[] = [
  {
    id: 'upd-1',
    project_id: 'proj-secret-test',
    project_name: 'Acme Client Portal',
    original_message: 'Progress at 65%',
    ai_summary: 'Beta release milestone completed ahead of schedule.',
    confidence_score: 0.95,
    timestamp: '2026-09-29T12:00:00Z',
    changes: [],
    business_signals: ['Beta deployment signed off'],
  },
];

describe('clientShare sanitization & token encoding', () => {
  it('excludes all internal financial, ROI, budget, health, and risk fields from ClientSharePayload', () => {
    const payload = buildClientSharePayload(SENSITIVE_PROJECT, SNAPSHOTS, UPDATES, {
      clientNote: 'Weekly milestone review link',
    });

    const projectKeys = Object.keys(payload.project);
    const forbiddenProjectKeys = [
      'project_value',
      'realized_value',
      'potential_value',
      'cost_to_date',
      'currency',
      'roi',
      'budget',
      'health_score',
      'health_status',
      'performance_score',
      'performance_trend',
      'performance_delta_month',
      'performance_delta_year',
      'value_delta_month',
      'value_delta_year',
      'days_since_update',
      'isStagnant',
      'risk_flag',
    ];

    for (const key of forbiddenProjectKeys) {
      expect(projectKeys).not.toContain(key);
    }

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain('987654');
    expect(serialized).not.toContain('640000');
    expect(serialized).not.toContain('1500000');
    expect(serialized).not.toContain('512345');
    expect(serialized).not.toContain('At Risk');
    expect(serialized).not.toContain('cost_to_date');
    expect(serialized).not.toContain('project_value');
    expect(serialized).not.toContain('realized_value');
    expect(serialized).not.toContain('potential_value');
    expect(serialized).not.toContain('health_score');
  });

  it('roundtrips UTF-8 payloads through Base64URL encoding and rejects invalid tokens', () => {
    const payload = buildClientSharePayload(SENSITIVE_PROJECT, SNAPSHOTS, UPDATES, {
      clientNote: 'Progress review — Q4',
    });

    const token = encodeClientSharePayload(payload);
    expect(token).not.toMatch(/[+/=]/);

    const decoded = decodeClientSharePayload(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.project.name).toBe('Acme Client Portal');
    expect(decoded?.project.milestones).toHaveLength(1);
    expect(decoded?.client_note).toBe('Progress review — Q4');

    expect(decodeClientSharePayload('')).toBeNull();
    expect(decodeClientSharePayload('not-valid-base64-json!!!')).toBeNull();
  });

  it('generates client-safe markdown summary without financial details', () => {
    const payload = buildClientSharePayload(SENSITIVE_PROJECT, SNAPSHOTS, UPDATES);
    const md = generateClientMarkdownSummary(payload);

    expect(md).toContain('# Acme Client Portal — Client Progress Report');
    expect(md).toContain('Beta Release');
    expect(md).not.toContain('987,654');
    expect(md).not.toContain('512,345');
    expect(md).not.toContain('At Risk');
  });
});
