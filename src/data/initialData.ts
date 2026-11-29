import {
  Project,
  ProjectSnapshot,
  ProjectUpdateRecord,
  LunaInsight,
  MCPStatus,
} from '../types';

/**
 * Clean-slate defaults: new public installations start with an empty workspace
 * so users track only their own projects.
 */
export const initialProjects: Project[] = [];
export const initialSnapshots: ProjectSnapshot[] = [];
export const initialUpdateRecords: ProjectUpdateRecord[] = [];
export const initialInsights: LunaInsight[] = [];

/**
 * Optional generic sample dataset triggered explicitly via "Load Sample Portfolio"
 * on the onboarding empty state. Contains no real client names or sensitive data.
 */
export const demoProjects: Project[] = [
  {
    id: 'demo-proj-01',
    name: 'Acme Studio Portal',
    slug: 'acme-studio-portal',
    description:
      'Client-facing delivery portal with milestone approvals, progress history, and automated status summaries.',
    category: 'SaaS',
    status: 'active',
    stage: 'Beta Testing',
    progress_percentage: 78,
    project_value: 25000,
    currency: '$',
    realized_value: 19500,
    potential_value: 35000,
    cost_to_date: 14200,
    health_score: 91,
    health_status: 'Excellent',
    performance_score: 92,
    performance_trend: 'improving',
    performance_delta_month: 6,
    performance_delta_year: 18,
    progress_delta_month: 14,
    progress_delta_year: 78,
    value_delta_month: 2500,
    value_delta_year: 25000,
    target_completion_date: '2026-12-15',
    start_date: '2026-08-01',
    owner: 'Project Lead',
    team: [
      { name: 'Project Lead', role: 'Delivery Lead' },
      { name: 'Alex Morgan', role: 'Full-Stack Engineer' },
      { name: 'Sam Taylor', role: 'Product Designer' },
    ],
    icon: 'Layers',
    color: '#0A0A0A',
    tags: ['Portal', 'Client UX', 'TypeScript'],
    milestones: [
      {
        id: 'demo-proj-01-m1',
        title: 'Architecture & Information Design',
        target_date: '2026-09-01',
        completed: true,
        completed_at: '2026-08-29',
      },
      {
        id: 'demo-proj-01-m2',
        title: 'Interactive Milestone Feed',
        target_date: '2026-10-20',
        completed: true,
        completed_at: '2026-10-18',
      },
      {
        id: 'demo-proj-01-m3',
        title: 'Production Handoff & QA',
        target_date: '2026-12-15',
        completed: false,
      },
    ],
    business_signals: ['Beta feedback cycle completed with zero critical issues'],
    last_updated: '2026-11-20T10:00:00Z',
    days_since_update: 4,
    architecture: 'React SPA -> Express REST API -> Local Storage + JSON Store',
    tech_stack: ['React', 'TypeScript', 'Vite', 'Express'],
    how_made: 'Built with a local-first client store and sanitized share links.',
  },
  {
    id: 'demo-proj-02',
    name: 'Demo Project Alpha',
    slug: 'demo-project-alpha',
    description:
      'Internal automation workflow and reporting pipeline replacing manual weekly status spreadsheets.',
    category: 'Internal Tool',
    status: 'completed',
    stage: 'Completed',
    progress_percentage: 100,
    project_value: 18000,
    currency: '$',
    realized_value: 18000,
    potential_value: 24000,
    cost_to_date: 10500,
    health_score: 94,
    health_status: 'Excellent',
    performance_score: 95,
    performance_trend: 'improving',
    performance_delta_month: 8,
    performance_delta_year: 22,
    progress_delta_month: 12,
    progress_delta_year: 100,
    value_delta_month: 1800,
    value_delta_year: 18000,
    target_completion_date: '2026-11-10',
    start_date: '2026-07-10',
    owner: 'Engineering Lead',
    team: [
      { name: 'Engineering Lead', role: 'Solution Architect' },
      { name: 'Jordan Lee', role: 'Backend Engineer' },
    ],
    icon: 'Database',
    color: '#1E293B',
    tags: ['Automation', 'Reporting', 'Node.js'],
    milestones: [
      {
        id: 'demo-proj-02-m1',
        title: 'Schema & Ingestion Pipeline',
        target_date: '2026-08-25',
        completed: true,
        completed_at: '2026-08-24',
      },
      {
        id: 'demo-proj-02-m2',
        title: 'Scheduled Markdown Export',
        target_date: '2026-11-10',
        completed: true,
        completed_at: '2026-11-08',
      },
    ],
    business_signals: ['Cut weekly reporting time by 70%'],
    last_updated: '2026-11-10T15:00:00Z',
    days_since_update: 2,
    architecture: 'Worker Queue -> Structured Aggregator -> Markdown Exporter',
    tech_stack: ['Node.js', 'TypeScript', 'PostgreSQL'],
    how_made: 'Automated recurring milestone rollups with deterministic validation.',
  },
];

export const demoSnapshots: ProjectSnapshot[] = [
  {
    id: 'demo-snap-1',
    project_id: 'demo-proj-01',
    snapshot_date: '2026-09-01',
    progress_percentage: 35,
    project_value: 22000,
    health_score: 86,
    performance_score: 85,
    note: 'Architecture and scope baseline',
  },
  {
    id: 'demo-snap-2',
    project_id: 'demo-proj-01',
    snapshot_date: '2026-11-20',
    progress_percentage: 78,
    project_value: 25000,
    health_score: 91,
    performance_score: 92,
    note: 'Beta testing milestone completed',
  },
  {
    id: 'demo-snap-3',
    project_id: 'demo-proj-02',
    snapshot_date: '2026-08-24',
    progress_percentage: 50,
    project_value: 18000,
    health_score: 89,
    performance_score: 88,
    note: 'Ingestion pipeline complete',
  },
  {
    id: 'demo-snap-4',
    project_id: 'demo-proj-02',
    snapshot_date: '2026-11-10',
    progress_percentage: 100,
    project_value: 18000,
    health_score: 94,
    performance_score: 95,
    note: 'Production sign-off complete',
  },
];

export const demoUpdateRecords: ProjectUpdateRecord[] = [
  {
    id: 'demo-rec-1',
    project_id: 'demo-proj-01',
    project_name: 'Acme Studio Portal',
    original_message: 'Acme Studio Portal reached 78% progress after completing the interactive milestone feed.',
    ai_summary: 'Updated Acme Studio Portal progress to 78% and recorded milestone completion.',
    confidence_score: 0.94,
    timestamp: '2026-11-20T10:00:00Z',
    changes: [
      { field_name: 'progress_percentage', label: 'Progress', old_value: '64%', new_value: '78%' },
    ],
    business_signals: ['Beta feedback cycle completed with zero critical issues'],
    user_confirmed: true,
  },
];

export const demoInsights: LunaInsight[] = [
  {
    id: 'demo-ins-1',
    type: 'growth',
    title: 'Sample portfolio tracking active',
    description:
      'Review milestone progress, test client share links, or clear the workspace at any time to add your own projects.',
    project_id: 'demo-proj-01',
    project_name: 'Acme Studio Portal',
    impact: 'info',
    timestamp: '2026-11-20T10:00:00Z',
    action_prompt: 'Acme Studio Portal progress is now 85%',
  },
];

export const initialMCPStatus: MCPStatus[] = [
  {
    name: 'Local Storage Engine',
    type: 'database',
    status: 'connected',
    latency: '2ms',
    details: 'Browser local-first portfolio synchronization ready',
  },
  {
    name: 'Filesystem Comment Store',
    type: 'filesystem',
    status: 'connected',
    latency: '4ms',
    details: 'JSON milestone comment persistence active',
  },
  {
    name: 'Heuristic Parser',
    type: 'git',
    status: 'connected',
    latency: '1ms',
    details: 'Deterministic offline natural-language fallback ready',
  },
  {
    name: 'Gemini Intelligence Bridge',
    type: 'cloud',
    status: 'idle',
    latency: '—',
    details: 'Activates automatically when GEMINI_API_KEY is configured',
  },
];
