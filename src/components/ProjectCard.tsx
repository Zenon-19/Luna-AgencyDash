import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles, 
  Clock, 
  Layers, 
  CheckCircle2, 
  ExternalLink,
  MessageSquarePlus,
  Flame,
  AlertTriangle,
  GitBranch,
  Calendar,
  Share2,
  MessageSquare,
  Archive,
  ArchiveRestore,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Project, ProjectSnapshot } from '../types';
import { formatCurrency, getHealthBadgeColor, getStageColor, timeAgo } from '../utils/formatters';
import { checkProjectStagnation } from '../utils/alerts';
import { monitorProjectBudget } from '../utils/budget';
import { getAssignedTeam, getMemberInitials } from '../utils/team';
import { HighlightedText } from './HighlightedText';

interface ProjectCardProps {
  project: Project;
  snapshots?: ProjectSnapshot[];
  currency: string;
  searchQuery?: string;
  totalCommentsCount?: number;
  unreadCommentsCount?: number;
  onClick: () => void;
  onQuickUpdate: (projectName: string) => void;
  onShare?: (project: Project) => void;
  onToggleArchive?: (project: Project) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  snapshots = [],
  currency,
  searchQuery = '',
  totalCommentsCount = 0,
  unreadCommentsCount = 0,
  onClick,
  onQuickUpdate,
  onShare,
  onToggleArchive,
}) => {
  const healthBadge = getHealthBadgeColor(project.health_score);
  const stageBadge = getStageColor(project.stage);
  const stagnation = checkProjectStagnation(project, snapshots);
  const isStagnant = stagnation.isStagnant;
  const budget = monitorProjectBudget(project);
  const isBudgetWarning = budget.exceedsThreshold;
  const assignedTeam = getAssignedTeam(project);
  const leadMember = assignedTeam[0];
  const teamTooltip = assignedTeam.map((m) => `${m.name} (${m.role})`).join('\n');
  const isArchived = project.status === 'archived';

  const projectSnapshots = snapshots
    .filter((s) => s.project_id === project.id)
    .sort((a, b) => new Date(a.snapshot_date).getTime() - new Date(b.snapshot_date).getTime());

  let healthDelta = 0;
  if (projectSnapshots.length >= 2) {
    const reversed = [...projectSnapshots].reverse();
    const priorDiff = reversed.find((s) => s.health_score !== project.health_score);
    const baseline = priorDiff || projectSnapshots[0];
    healthDelta = project.health_score - baseline.health_score;
  } else if (projectSnapshots.length === 1) {
    healthDelta = project.health_score - projectSnapshots[0].health_score;
  }
  const isHealthImproving =
    healthDelta > 0 ||
    (healthDelta === 0 && project.performance_trend === 'improving' && project.health_score >= 75);
  const isHealthDeclining = healthDelta < 0;

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white dark:bg-[#111215] border rounded-2xl p-6 hover:shadow-sm transition-all duration-200 cursor-pointer flex flex-col justify-between shadow-xs ${
        isArchived ? 'opacity-85 ' : ''
      }${
        budget.isOverBudget
          ? 'border-rose-200/90 dark:border-rose-800/70 hover:border-rose-400 dark:hover:border-rose-500 bg-rose-50/15 dark:bg-rose-950/10'
          : isBudgetWarning || isStagnant
          ? 'border-amber-200/90 dark:border-amber-800/70 hover:border-amber-400 dark:hover:border-amber-500 bg-amber-50/15 dark:bg-amber-950/10'
          : 'border-slate-100 dark:border-zinc-800 hover:border-black dark:hover:border-zinc-500'
      }`}
    >
      {/* Top Bar: Identity & Health */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3.5">
            {/* Minimalist Monogram Avatar */}
            <div
              className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-700 flex items-center justify-center font-bold text-sm text-[#0A0A0A] dark:text-zinc-100 group-hover:bg-black dark:group-hover:bg-white group-hover:text-white dark:group-hover:text-zinc-950 transition-all shadow-xs shrink-0"
            >
              {project.name.slice(0, 2).toUpperCase()}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-base text-[#0A0A0A] dark:text-zinc-50 group-hover:text-black dark:group-hover:text-white transition-colors tracking-tight">
                  <HighlightedText text={project.name} highlight={searchQuery} />
                </h3>
                {project.status === 'completed' && (
                  <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500">
                    · Done
                  </span>
                )}
                {project.status === 'on_hold' && (
                  <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">
                    · On Hold
                  </span>
                )}
                {isArchived && (
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">
                    · Archived
                  </span>
                )}
                {isStagnant && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-[10px] font-semibold tracking-tight"
                    title={stagnation.reason}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    <span>Stagnant ({stagnation.stagnantDays}d)</span>
                  </span>
                )}
                {isBudgetWarning && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold tracking-tight ${
                      budget.isOverBudget
                        ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/90 dark:border-rose-800/60 text-rose-800 dark:text-rose-300'
                        : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300'
                    }`}
                    title={budget.reason}
                  >
                    <AlertTriangle
                      className={`w-2.5 h-2.5 ${
                        budget.isOverBudget ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    />
                    <span>
                      {budget.isOverBudget
                        ? `Over Budget (${budget.utilizationPercentage}%)`
                        : `Budget ${budget.utilizationPercentage}%`}
                    </span>
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-400 dark:text-zinc-400 font-normal">
                <HighlightedText text={project.stage} highlight={searchQuery} /> Stage · <HighlightedText text={project.category} highlight={searchQuery} />
              </span>
            </div>
          </div>

          {/* Improving Health Score Indicator */}
          <div
            className={`text-right shrink-0 px-2.5 py-1.5 rounded-xl border min-w-[96px] ${
              isHealthImproving
                ? 'bg-emerald-50/80 dark:bg-emerald-950/45 border-emerald-200/80 dark:border-emerald-800/60'
                : `${healthBadge.bg} ${healthBadge.border}`
            }`}
            title={
              healthDelta > 0
                ? `Health score improved by +${healthDelta} pts to ${project.health_score}/100`
                : `Health score: ${project.health_score}/100 (${healthBadge.label})`
            }
          >
            <div className="flex items-center justify-end gap-1">
              {isHealthImproving && (
                <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {isHealthDeclining && (
                <TrendingDown className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <span
                className={`text-xs font-bold mono-num ${
                  isHealthImproving ? 'text-emerald-800 dark:text-emerald-200' : healthBadge.text
                }`}
              >
                {project.health_score}/100
              </span>
              {healthDelta > 0 && (
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mono-num">
                  +{healthDelta}
                </span>
              )}
              {healthDelta < 0 && (
                <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 mono-num">
                  {healthDelta}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center justify-end">
              <span
                className={`text-[9px] uppercase font-bold tracking-wider ${
                  isHealthImproving
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : `${healthBadge.text} opacity-85`
                }`}
              >
                {isHealthImproving ? 'Improving' : healthBadge.label}
              </span>
            </div>
            <div className="w-full bg-slate-200/70 dark:bg-zinc-800 h-1 rounded-full mt-1 overflow-hidden">
              <div
                className={`h-1 rounded-full transition-all duration-500 ${
                  isHealthImproving || project.health_score >= 85
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : project.health_score >= 75
                    ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                    : project.health_score >= 60
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-rose-500 dark:bg-rose-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, project.health_score))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-slate-600 dark:text-zinc-300 line-clamp-3 mb-3 leading-relaxed">
          <HighlightedText text={project.description} highlight={searchQuery} />
        </p>

        {/* Assigned Delivery Team */}
        {assignedTeam.length > 0 && (
          <div
            className="flex items-center justify-between gap-2 mb-3.5 py-1.5"
            title={teamTooltip}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center -space-x-1.5 shrink-0">
                {assignedTeam.slice(0, 4).map((member, idx) => (
                  <span
                    key={`${member.name}-${idx}`}
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold ring-2 ring-white dark:ring-[#111215] ${
                      idx === 0
                        ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border border-slate-200/80 dark:border-zinc-700'
                    }`}
                  >
                    {getMemberInitials(member.name)}
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-zinc-400 truncate">
                <span className="font-medium text-slate-800 dark:text-zinc-200">
                  <HighlightedText text={leadMember?.name || project.owner} highlight={searchQuery} />
                </span>
                {assignedTeam.length > 1 && (
                  <span className="text-slate-400 dark:text-zinc-500">
                    {' '}
                    · +{assignedTeam.length - 1} {assignedTeam.length - 1 === 1 ? 'member' : 'members'}
                  </span>
                )}
              </div>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium shrink-0 whitespace-nowrap">
              {assignedTeam.length} {assignedTeam.length === 1 ? 'assignee' : 'assigned'}
            </span>
          </div>
        )}

        {/* Tags with query highlighting */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-100/80 dark:bg-zinc-900 text-[10px] font-medium text-slate-600 dark:text-zinc-300 border border-slate-200/60 dark:border-zinc-800"
              >
                <HighlightedText text={tag} highlight={searchQuery} />
              </span>
            ))}
            {project.tags.length > 4 && (
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 self-center">
                +{project.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Progression Section */}
        <div className={`mb-5 p-4 rounded-xl border ${
          isStagnant
            ? 'bg-amber-50/30 dark:bg-amber-950/30 border-amber-200/60 dark:border-amber-800/60'
            : 'bg-slate-50/70 dark:bg-zinc-900/70 border-slate-100 dark:border-zinc-800'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] uppercase font-bold text-slate-400 dark:text-zinc-500 tracking-wider">
              Progress
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-[#0A0A0A] dark:text-zinc-100 mono-num">
                {project.progress_percentage}%
              </span>
              {isStagnant ? (
                <span className="text-[10px] text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  Stagnant ({stagnation.stagnantDays}d)
                </span>
              ) : project.progress_delta_month > 0 ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  ↑ {project.progress_delta_month}%
                </span>
              ) : (
                <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">
                  → 0%
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                isStagnant ? 'bg-amber-600 dark:bg-amber-400' : 'bg-black dark:bg-white'
              }`}
              style={{
                width: `${project.progress_percentage}%`,
              }}
            />
          </div>
        </div>

        {/* Value & Performance Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {/* Value block */}
          <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-zinc-900/70 border border-slate-100 dark:border-zinc-800">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block uppercase tracking-wider font-bold mb-0.5">
              Value
            </span>
            <div className="text-sm font-semibold text-[#0A0A0A] dark:text-zinc-100 mono-num">
              {formatCurrency(project.project_value, currency)}
            </div>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center mt-0.5">
              <ArrowUpRight className="w-2.5 h-2.5 mr-0.5" />
              +{formatCurrency(project.value_delta_month, currency)}
            </span>
          </div>

          {/* Performance block */}
          <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-zinc-900/70 border border-slate-100 dark:border-zinc-800">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block uppercase tracking-wider font-bold mb-0.5">
              Trajectory
            </span>
            <div className="text-sm font-semibold text-[#0A0A0A] dark:text-zinc-100 mono-num flex items-center gap-1">
              {project.performance_score}/100
              {project.performance_delta_month > 0 ? (
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                  ↑ {project.performance_delta_month}%
                </span>
              ) : project.performance_delta_month < 0 ? (
                <span className="text-[11px] text-rose-600 dark:text-rose-400 font-bold">
                  ↓ {Math.abs(project.performance_delta_month)}%
                </span>
              ) : (
                <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-bold">
                  → 0%
                </span>
              )}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 block mt-0.5 capitalize">
              {project.performance_trend}
            </span>
          </div>
        </div>

        {/* Cost vs Budget Monitor */}
        <div
          className={`mb-5 px-4 py-3 rounded-xl border ${
            budget.isOverBudget
              ? 'bg-rose-50/40 dark:bg-rose-950/30 border-rose-200/80 dark:border-rose-800/60'
              : isBudgetWarning
              ? 'bg-amber-50/40 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/60'
              : 'bg-slate-50/70 dark:bg-zinc-900/70 border-slate-100 dark:border-zinc-800'
          }`}
          title={budget.reason}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
              {isBudgetWarning && (
                <AlertTriangle
                  className={`w-3 h-3 ${
                    budget.isOverBudget ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                />
              )}
              <span
                className={
                  budget.isOverBudget
                    ? 'text-rose-700 dark:text-rose-300'
                    : isBudgetWarning
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-slate-400 dark:text-zinc-500'
                }
              >
                Cost vs Budget
              </span>
            </span>
            <div className="flex items-center gap-1.5 text-[11px] mono-num">
              <span className="text-slate-600 dark:text-zinc-300 font-medium">
                {formatCurrency(project.cost_to_date, currency)} / {formatCurrency(project.project_value, currency)}
              </span>
              <span
                className={`font-bold ${
                  budget.isOverBudget
                    ? 'text-rose-700 dark:text-rose-300'
                    : isBudgetWarning
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-slate-700 dark:text-zinc-200'
                }`}
              >
                ({budget.utilizationPercentage}%)
              </span>
            </div>
          </div>
          <div className="w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden relative">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                budget.isOverBudget
                  ? 'bg-rose-600 dark:bg-rose-400'
                  : isBudgetWarning
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-slate-700 dark:bg-zinc-300'
              }`}
              style={{ width: `${Math.min(100, budget.utilizationPercentage)}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-slate-400/70 dark:bg-zinc-500"
              style={{ left: '80%' }}
              title="80% budget threshold"
            />
          </div>
          {isBudgetWarning && (
            <div
              className={`mt-1.5 text-[10px] font-semibold flex items-center justify-between ${
                budget.isOverBudget ? 'text-rose-700 dark:text-rose-300' : 'text-amber-800 dark:text-amber-300'
              }`}
            >
              <span>
                {budget.isOverBudget
                  ? `Over budget by ${formatCurrency(Math.abs(budget.remainingBudget), currency)}`
                  : 'Exceeds 80% budget threshold'}
              </span>
              <span className="mono-num">
                {budget.remainingBudget >= 0
                  ? `${formatCurrency(budget.remainingBudget, currency)} left`
                  : `-${formatCurrency(Math.abs(budget.remainingBudget), currency)}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer: Milestones, Commits, Quick Actions */}
      <div className="pt-4 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-400 dark:text-zinc-400">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-700 dark:text-zinc-300" />
            {project.milestones.filter((m) => m.completed).length}/{project.milestones.length}
          </span>

          {project.target_completion_date && (
            <span
              className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-zinc-400 font-medium"
              title={`Target Completion: ${project.target_completion_date}`}
            >
              <Calendar className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
              <span>
                {new Date(project.target_completion_date + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </span>
          )}

          {project.github_commits_count && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-slate-400 dark:text-zinc-500">
              <GitBranch className="w-3 h-3" />
              {project.github_commits_count}
            </span>
          )}

          {totalCommentsCount > 0 && (
            <span
              className={`flex items-center gap-1 text-[11px] mono-num ${
                unreadCommentsCount > 0 ? 'text-[#0A0A0A] dark:text-zinc-100 font-semibold' : 'text-slate-500 dark:text-zinc-400 font-medium'
              }`}
              title={
                unreadCommentsCount > 0
                  ? `${unreadCommentsCount} unread client feedback note(s)`
                  : `${totalCommentsCount} milestone comment(s)`
              }
            >
              <MessageSquare className="w-3 h-3 text-slate-500 dark:text-zinc-400" />
              <span>{totalCommentsCount}</span>
              {unreadCommentsCount > 0 && (
                <span className="text-[10px] font-bold text-[#0A0A0A] dark:text-white">
                  · {unreadCommentsCount} new
                </span>
              )}
            </span>
          )}

          {isStagnant && (
            <span
              className="flex items-center gap-1 text-[10px] text-amber-800 dark:text-amber-300 font-semibold bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200/80 dark:border-amber-800/60"
              title={stagnation.reason}
            >
              <AlertTriangle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
              <span>Stagnant &gt; 14d</span>
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          {onToggleArchive && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleArchive(project);
              }}
              aria-label={isArchived ? 'Restore from archive (Toggle Archive)' : 'Toggle Archive'}
              title={isArchived ? 'Restore project from archive' : 'Move project to archive'}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isArchived
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:border-amber-400'
                  : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 hover:border-black dark:hover:border-zinc-400 hover:text-black dark:hover:text-white text-slate-600 dark:text-zinc-300'
              }`}
            >
              {isArchived ? (
                <>
                  <ArchiveRestore className="w-3 h-3" />
                  <span>Unarchive</span>
                </>
              ) : (
                <>
                  <Archive className="w-3 h-3" />
                  <span>Archive</span>
                </>
              )}
            </button>
          )}
          {onShare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShare(project);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-black dark:hover:border-zinc-400 hover:text-black dark:hover:text-white text-slate-600 dark:text-zinc-300 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
              title="Share read-only client progress link"
            >
              <Share2 className="w-3 h-3" />
              <span>Share</span>
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickUpdate(project.name);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-zinc-950 text-slate-700 dark:text-zinc-200 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="w-3 h-3" />
            <span>Update</span>
          </button>
        </div>
      </div>
    </div>
  );
};
