import { AIParseResult, LunaInsight, Project } from '../types';

type HeuristicProjectInput = Pick<
  Project,
  'id' | 'name' | 'progress_percentage' | 'project_value' | 'cost_to_date' | 'currency' | 'health_score' | 'status'
>;

export function parseUpdateHeuristic(
  message: string,
  projects: HeuristicProjectInput[] = []
): AIParseResult {
  const safeMessage = typeof message === 'string' ? message.trim() : '';
  const lower = safeMessage.toLowerCase();
  const matchedProject = projects.find(
    (p) => p?.name && lower.includes(p.name.toLowerCase())
  );

  // Extract percentage (clamped 0-100)
  const percentMatch = safeMessage.match(/(\d{1,3})\s*%/);
  const progressVal = percentMatch
    ? Math.min(100, Math.max(0, parseInt(percentMatch[1], 10)))
    : undefined;

  // Extract currency value (e.g. 3 lakh, 1.5 cr, 50k, $50,000, ₹8,00,000)
  let valueVal: number | undefined = undefined;
  const lakhMatch = safeMessage.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|l\b)/i);
  const croreMatch = safeMessage.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore|crores)/i);
  const thousandMatch = safeMessage.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand)/i);
  const millionMatch = safeMessage.match(/(\d+(?:\.\d+)?)\s*(?:m|million)/i);
  const rawValMatch = safeMessage.match(/(?:₹|\$|€|rs\.?)\s*([\d,]+)/i);

  if (lakhMatch) {
    valueVal = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else if (croreMatch) {
    valueVal = Math.round(parseFloat(croreMatch[1]) * 10000000);
  } else if (millionMatch) {
    valueVal = Math.round(parseFloat(millionMatch[1]) * 1000000);
  } else if (thousandMatch) {
    valueVal = Math.round(parseFloat(thousandMatch[1]) * 1000);
  } else if (rawValMatch) {
    const parsed = parseInt(rawValMatch[1].replace(/,/g, ''), 10);
    if (!Number.isNaN(parsed)) {
      valueVal = parsed;
    }
  }

  const changes: AIParseResult['changes'] = [];
  const updated_fields: NonNullable<AIParseResult['updated_fields']> = {};
  const curr = matchedProject?.currency || '₹';

  if (matchedProject) {
    if (progressVal !== undefined) {
      changes.push({
        field_name: 'progress_percentage',
        label: 'Progress',
        old_value: `${matchedProject.progress_percentage}%`,
        new_value: `${progressVal}%`,
      });
      updated_fields.progress_percentage = progressVal;
    }

    if (valueVal !== undefined) {
      const isCostUpdate = /\b(cost|spend|spent|expense|budget used)\b/i.test(safeMessage);
      if (isCostUpdate) {
        changes.push({
          field_name: 'cost_to_date',
          label: 'Cost to Date',
          old_value: `${curr}${(matchedProject.cost_to_date || 0).toLocaleString()}`,
          new_value: `${curr}${valueVal.toLocaleString()}`,
        });
        updated_fields.cost_to_date = valueVal;
      } else {
        changes.push({
          field_name: 'project_value',
          label: 'Project Value',
          old_value: `${curr}${(matchedProject.project_value || 0).toLocaleString()}`,
          new_value: `${curr}${valueVal.toLocaleString()}`,
        });
        updated_fields.project_value = valueVal;
      }
    }
  }

  const confidence = matchedProject ? (changes.length > 0 ? 0.92 : 0.6) : 0.45;

  return {
    target_project_id: matchedProject ? matchedProject.id : '',
    target_project_name: matchedProject ? matchedProject.name : 'Unknown Project',
    confidence_score: confidence,
    requires_confirmation: confidence < 0.75,
    clarification_question: matchedProject
      ? `I identified ${matchedProject.name}, but I need more details. Would you like me to update progress, value, health, or add a note?`
      : 'Which project does this update belong to?',
    ai_summary: matchedProject
      ? `Identified update for ${matchedProject.name}${
          changes.length > 0
            ? ': ' + changes.map((c) => `${c.label} → ${c.new_value}`).join(', ')
            : ' (recorded as activity note)'
        }.`
      : 'Please specify the project name.',
    changes,
    updated_fields,
    new_milestones:
      lower.includes('finished') || lower.includes('completed')
        ? [{ title: 'Module update completed', completed: true }]
        : [],
    completed_milestone_titles: [],
    business_signals:
      lower.includes('client') || lower.includes('feedback')
        ? ['Client feedback received']
        : [],
    performance_impact: 'improving',
  };
}

export function generateHeuristicInsights(projects: HeuristicProjectInput[]): LunaInsight[] {
  const insights: LunaInsight[] = [];
  if (projects.length === 0) return insights;

  if (
    projects.every(
      (p) => p.status === 'completed' || p.progress_percentage === 100
    )
  ) {
    insights.push({
      id: 'ins-all-completed',
      type: 'milestone',
      title: '100% Portfolio Completed',
      description: `All ${projects.length} tracked projects have reached 100% progress and final delivery.`,
      project_id: projects[0]?.id || '',
      project_name: 'Portfolio Milestone',
      impact: 'high',
      timestamp: new Date().toISOString(),
      action_prompt: 'Export Portfolio Completion Report',
    });
  }

  const sorted = [...projects].sort(
    (a, b) => (b.progress_percentage || 0) - (a.progress_percentage || 0)
  );
  if (sorted[0]) {
    insights.push({
      id: 'ins-1',
      type: 'growth',
      title: `${sorted[0].name} leads portfolio velocity`,
      description: `${sorted[0].name} has reached ${sorted[0].progress_percentage}% progression and is on track for target delivery.`,
      project_id: sorted[0].id,
      project_name: sorted[0].name,
      impact: 'high',
      timestamp: new Date().toISOString(),
      action_prompt: `Review milestone roadmap for ${sorted[0].name}`,
    });
  }

  const needsAttention = projects.find(
    (p) => p.status === 'on_hold' || (p.health_score && p.health_score < 75)
  );
  if (needsAttention) {
    insights.push({
      id: 'ins-2',
      type: 'risk',
      title: `Attention recommended on ${needsAttention.name}`,
      description: `${needsAttention.name} health score is ${needsAttention.health_score}/100 with delayed milestone velocity.`,
      project_id: needsAttention.id,
      project_name: needsAttention.name,
      impact: 'medium',
      timestamp: new Date().toISOString(),
      action_prompt: `Update status or assign blockers on ${needsAttention.name}`,
    });
  }

  const highestValue = [...projects].sort(
    (a, b) => (b.project_value || 0) - (a.project_value || 0)
  )[0];
  if (highestValue) {
    const curr = highestValue.currency || '$';
    insights.push({
      id: 'ins-3',
      type: 'recommendation',
      title: `Highest asset valuation in ${highestValue.name}`,
      description: `${highestValue.name} represents the largest valuation in your portfolio at ${curr}${(
        highestValue.project_value || 0
      ).toLocaleString()}.`,
      project_id: highestValue.id,
      project_name: highestValue.name,
      impact: 'info',
      timestamp: new Date().toISOString(),
      action_prompt: `Check ROI and realized value for ${highestValue.name}`,
    });
  }

  return insights;
}

export function generateHeuristicNewProject(prompt: string): Partial<Project> {
  const safePrompt = typeof prompt === 'string' ? prompt.trim() : '';
  const nameMatch = safePrompt.match(
    /(?:named|called|project)\s+([A-Za-z0-9_\- &]+?)(?:,|\.|\s+in\s+|\s+for\s+|\s+with\s+|\s+at\s+|$)/i
  );
  const name = nameMatch ? nameMatch[1].trim() : 'New Project';
  const percentMatch = safePrompt.match(/(\d{1,3})\s*%/);

  let valueVal = 50000;
  const lakhMatch = safePrompt.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|l\b)/i);
  const croreMatch = safePrompt.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore|crores)/i);
  const thousandMatch = safePrompt.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand)/i);
  if (lakhMatch) {
    valueVal = Math.round(parseFloat(lakhMatch[1]) * 100000);
  } else if (croreMatch) {
    valueVal = Math.round(parseFloat(croreMatch[1]) * 10000000);
  } else if (thousandMatch) {
    valueVal = Math.round(parseFloat(thousandMatch[1]) * 1000);
  }

  return {
    name,
    description: safePrompt
      ? `Created from prompt: "${safePrompt}"`
      : 'Project initialized in workspace.',
    category: 'SaaS',
    status: 'active',
    stage: 'Development',
    progress_percentage: percentMatch
      ? Math.min(100, Math.max(0, parseInt(percentMatch[1], 10)))
      : 15,
    project_value: valueVal,
    currency: safePrompt.includes('₹') || lakhMatch || croreMatch ? '₹' : '$',
    health_score: 85,
    owner: 'Project Lead',
  };
}
