import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  CheckCircle2,
  PauseCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Project, ProjectSnapshot } from '../types';
import { formatCurrency, getHealthBadgeColor } from '../utils/formatters';
import { getStagnantProjects } from '../utils/alerts';
import { getBudgetWarningProjects } from '../utils/budget';
import { calculateTeamVelocity } from '../utils/velocity';
import { useTheme } from '../context/ThemeContext';

interface KPISectionProps {
  projects: Project[];
  snapshots?: ProjectSnapshot[];
  currency: string;
  onFilterStatus: (status: string) => void;
  selectedStatus: string;
}

export const KPISection: React.FC<KPISectionProps> = ({
  projects,
  snapshots = [],
  currency,
  onFilterStatus,
  selectedStatus,
}) => {
  const { isDark } = useTheme();
  const stagnantItems = getStagnantProjects(projects, snapshots);
  const budgetWarningItems = getBudgetWarningProjects(projects);
  const velocity = useMemo(() => calculateTeamVelocity(projects), [projects]);
  const total = projects.length;
  const active = projects.filter((p) => p.status === 'active').length;
  const completed = projects.filter((p) => p.status === 'completed').length;
  const onHold = projects.filter((p) => p.status === 'on_hold').length;

  const activeProjects = projects.filter((p) => p.status === 'active');
  const avgProgress = activeProjects.length
    ? Math.round(
        activeProjects.reduce((acc, p) => acc + (p.progress_percentage || 0), 0) /
          activeProjects.length
      )
    : projects.length
    ? Math.round(
        projects.reduce((acc, p) => acc + (p.progress_percentage || 0), 0) /
          projects.length
      )
    : 0;

  const totalValue = projects.reduce((acc, p) => acc + (p.project_value || 0), 0);
  const realizedValue = projects.reduce((acc, p) => acc + (p.realized_value || 0), 0);
  const potentialValue = projects.reduce((acc, p) => acc + (p.potential_value || 0), 0);

  const avgHealth = projects.length
    ? Math.round(
        projects.reduce((acc, p) => acc + (p.health_score || 0), 0) / projects.length
      )
    : 80;

  const healthBadge = getHealthBadgeColor(avgHealth);

  const velocityStrokeColor =
    velocity.trend === 'down'
      ? isDark
        ? '#F87171'
        : '#DC2626'
      : velocity.trend === 'up'
      ? isDark
        ? '#34D399'
        : '#16A34A'
      : isDark
      ? '#FAFAFA'
      : '#0A0A0A';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {/* 1. Total Projects Card */}
      <div className="bg-white dark:bg-[#111215] p-7 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm hover:border-black dark:hover:border-zinc-600 transition-colors flex flex-col justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
            Total Projects
          </div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-3xl font-semibold text-[#0A0A0A] dark:text-zinc-50 mono-num">{total}</span>
            <span className="text-sm text-slate-500 dark:text-zinc-400 font-medium">
              {completed === total ? `${completed} Completed` : `${active} Active`}
            </span>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <button
            onClick={() => onFilterStatus('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedStatus === 'all'
                ? 'bg-black dark:bg-white text-white dark:text-zinc-950 font-semibold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            All ({total})
          </button>
          <button
            onClick={() => onFilterStatus('completed')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedStatus === 'completed'
                ? 'bg-black dark:bg-white text-white dark:text-zinc-950 font-semibold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            <CheckCircle2 className={`w-3 h-3 inline mr-1 ${selectedStatus === 'completed' ? 'text-white dark:text-zinc-950' : 'text-slate-700 dark:text-zinc-300'}`} />
            {completed} Done
          </button>
          <button
            onClick={() => onFilterStatus('active')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedStatus === 'active'
                ? 'bg-black dark:bg-white text-white dark:text-zinc-950 font-semibold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block mr-1.5" />
            {active} Active
          </button>
          <button
            onClick={() => onFilterStatus('on_hold')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedStatus === 'on_hold'
                ? 'bg-black dark:bg-white text-white dark:text-zinc-950 font-semibold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            <PauseCircle className={`w-3 h-3 inline mr-1 ${selectedStatus === 'on_hold' ? 'text-white dark:text-zinc-950' : 'text-slate-500 dark:text-zinc-400'}`} />
            {onHold} Hold
          </button>
          {stagnantItems.length > 0 && (
            <button
              onClick={() => onFilterStatus('stagnant')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                selectedStatus === 'stagnant'
                  ? 'bg-amber-600 text-white font-semibold'
                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950 border border-amber-200/80 dark:border-amber-800/60'
              }`}
              title="Show projects with progress stagnant for > 14 days"
            >
              <AlertTriangle className={`w-3 h-3 inline mr-1 ${selectedStatus === 'stagnant' ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`} />
              {stagnantItems.length} Stagnant
            </button>
          )}
          {budgetWarningItems.length > 0 && (
            <button
              onClick={() => onFilterStatus('budget_warning')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                selectedStatus === 'budget_warning'
                  ? 'bg-rose-600 text-white font-semibold'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 border border-rose-200/80 dark:border-rose-800/60'
              }`}
              title="Show projects where cost_to_date exceeds 80% of project_value"
            >
              <AlertTriangle className={`w-3 h-3 inline mr-1 ${selectedStatus === 'budget_warning' ? 'text-white' : 'text-rose-600 dark:text-rose-400'}`} />
              {budgetWarningItems.length} &gt;80% Budget
            </button>
          )}
        </div>
      </div>

      {/* 2. Portfolio Value Card */}
      <div className="bg-white dark:bg-[#111215] p-7 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm hover:border-black dark:hover:border-zinc-600 transition-colors flex flex-col justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
            Portfolio Value
          </div>
          <div className="flex flex-col">
            <div className="text-3xl font-semibold text-[#0A0A0A] dark:text-zinc-50 mono-num">
              {formatCurrency(totalValue, currency)}
            </div>
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold mt-1 flex items-center">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              ↑ 12.4% vs July
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <div>
            <span className="text-slate-400 dark:text-zinc-500">Realized: </span>
            <span className="text-slate-900 dark:text-zinc-100 font-semibold mono-num">
              {formatCurrency(realizedValue, currency)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-zinc-500">Pipeline: </span>
            <span className="text-slate-900 dark:text-zinc-100 font-semibold mono-num">
              {formatCurrency(potentialValue, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Overall Progress Card */}
      <div className="bg-white dark:bg-[#111215] p-7 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm hover:border-black dark:hover:border-zinc-600 transition-colors flex flex-col justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-2">
            Overall Progress
          </div>
          <div className="flex flex-col">
            <div className="text-3xl font-semibold text-[#0A0A0A] dark:text-zinc-50 mono-num">{avgProgress}%</div>
            <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
              <div
                className="bg-black dark:bg-white h-full transition-all duration-500"
                style={{ width: `${avgProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 dark:text-zinc-400 pt-4 border-t border-slate-100 dark:border-zinc-800">
          <span>{avgProgress === 100 ? '100% Completed' : '+8% MoM velocity'}</span>
          <span className="text-slate-700 dark:text-zinc-200 font-medium">
            {completed === total ? 'All completed this year' : `${active} active streams`}
          </span>
        </div>
      </div>

      {/* 4. Health Score & Team Velocity Card */}
      <div className="bg-white dark:bg-[#111215] p-7 rounded-2xl border border-slate-100 dark:border-zinc-800 shadow-sm hover:border-black dark:hover:border-zinc-600 transition-colors flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-widest">
              Health Score
            </span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {healthBadge.label}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-3 mb-2">
            <span className="text-3xl font-semibold text-[#0A0A0A] dark:text-zinc-50 mono-num">{avgHealth}</span>

            <div className="text-right">
              <div className="text-[11px] font-medium text-slate-400 dark:text-zinc-500">Team Velocity</div>
              <div className="flex items-center justify-end gap-1.5">
                <span className="text-sm font-semibold text-[#0A0A0A] dark:text-zinc-100 font-mono tabular-nums">
                  {velocity.avgPerWeek}/wk
                </span>
                <span
                  className={`inline-flex items-center text-[11px] font-semibold font-mono tabular-nums ${
                    velocity.trend === 'up'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : velocity.trend === 'down'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-zinc-400'
                  }`}
                  title={`Completed milestones: ${velocity.previousWeekCount} last week → ${velocity.currentWeekCount} this week`}
                >
                  {velocity.trend === 'up' ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : velocity.trend === 'down' ? (
                    <ArrowDownRight className="w-3 h-3" />
                  ) : (
                    <Minus className="w-3 h-3 mr-0.5" />
                  )}
                  {velocity.deltaFromPreviousWeek > 0
                    ? `+${velocity.deltaFromPreviousWeek}`
                    : velocity.deltaFromPreviousWeek}{' '}
                  wk
                </span>
              </div>
            </div>
          </div>

          {/* Weekly Completed Milestones Sparkline (Last 4 Weeks) */}
          <div className="h-14 w-full" aria-label="Team velocity weekly milestone line chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={velocity.weeklyPoints}
                margin={{ top: 6, right: 8, left: 8, bottom: 0 }}
              >
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 10, fill: isDark ? '#71717A' : '#94A3B8' }}
                  axisLine={false}
                  tickLine={false}
                  height={14}
                  interval={0}
                />
                <YAxis
                  hide
                  domain={[0, (dataMax: number) => Math.max(dataMax + 1, 2)]}
                />
                <Tooltip
                  cursor={{ stroke: isDark ? '#27272A' : '#E2E8F0', strokeWidth: 1 }}
                  content={({ active: isTooltipActive, payload }) => {
                    if (!isTooltipActive || !payload || !payload.length) return null;
                    const pt = payload[0].payload as (typeof velocity.weeklyPoints)[number];
                    return (
                      <div className="bg-[#0A0A0A] dark:bg-zinc-900 border border-transparent dark:border-zinc-700 text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-md whitespace-nowrap">
                        <div className="text-slate-300 dark:text-zinc-400 font-medium">{pt.rangeLabel}</div>
                        <div className="font-mono tabular-nums font-semibold">
                          {pt.completedCount} {pt.completedCount === 1 ? 'milestone' : 'milestones'}
                        </div>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="completedCount"
                  stroke={velocityStrokeColor}
                  strokeWidth={2}
                  dot={{ r: 2.5, fill: isDark ? '#111215' : '#FFFFFF', stroke: velocityStrokeColor, strokeWidth: 1.75 }}
                  activeDot={{ r: 4, fill: isDark ? '#FAFAFA' : '#0A0A0A', stroke: isDark ? '#111215' : '#FFFFFF', strokeWidth: 1.5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 pt-3 mt-1 border-t border-slate-100 dark:border-zinc-800">
          <span className="font-mono tabular-nums text-slate-600 dark:text-zinc-300">
            {velocity.totalLastMonth} done · 4 wks
          </span>
          {stagnantItems.length > 0 ? (
            <span className="text-amber-800 dark:text-amber-300 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              {stagnantItems.length} Stagnant
            </span>
          ) : budgetWarningItems.length > 0 ? (
            <span className="text-rose-700 dark:text-rose-300 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
              {budgetWarningItems.length} Budget alert{budgetWarningItems.length > 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-slate-400 dark:text-zinc-500 font-medium">0 Critical risks</span>
          )}
        </div>
      </div>
    </div>
  );
};

