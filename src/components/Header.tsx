import React from 'react';
import { 
  Sparkles, 
  Search, 
  Plus, 
  FileText, 
  Database, 
  SlidersHorizontal,
  LayoutGrid,
  ListFilter,
  Calendar,
  History,
  TrendingUp,
  Cpu,
  Trash2,
  Sun,
  Moon
} from 'lucide-react';
import { FeedbackInboxButton } from './FeedbackInboxButton';
import { FeedbackInboxItem } from '../utils/feedbackInbox';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currency: string;
  onCurrencyChange: (c: string) => void;
  viewMode: 'grid' | 'table' | 'timeline' | 'audit';
  onViewModeChange: (m: 'grid' | 'table' | 'timeline' | 'audit') => void;
  onOpenNewProject: () => void;
  onOpenExportModal: () => void;
  onOpenMCPModal: () => void;
  onOpenAskLuna: () => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  categories: string[];
  projectCount?: number;
  onClearWorkspace?: () => void;
  feedbackItems?: FeedbackInboxItem[];
  unreadFeedbackCount?: number;
  onSelectFeedback?: (item: FeedbackInboxItem) => void;
  onMarkAllFeedbackRead?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  currency,
  onCurrencyChange,
  viewMode,
  onViewModeChange,
  onOpenNewProject,
  onOpenExportModal,
  onOpenMCPModal,
  onOpenAskLuna,
  selectedCategory,
  onSelectCategory,
  categories,
  projectCount = 0,
  onClearWorkspace,
  feedbackItems = [],
  unreadFeedbackCount = 0,
  onSelectFeedback,
  onMarkAllFeedbackRead,
}) => {
  const [confirmClear, setConfirmClear] = React.useState(false);
  const { isDark, toggleTheme } = useTheme();
  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 dark:bg-[#09090B]/95 backdrop-blur-md border-b border-slate-100 dark:border-zinc-800 px-6 lg:px-10 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black dark:bg-white rounded-full flex items-center justify-center text-white dark:text-zinc-950 font-bold text-xs shadow-xs">
              L
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-lg tracking-tight text-[#0A0A0A] dark:text-zinc-50">
                  Luna 0.1
                </span>
                <span className="bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-[10px] font-medium text-slate-500 dark:text-zinc-400 uppercase tracking-widest">
                  Intelligence
                </span>
              </div>
            </div>
          </div>

          {/* MCP Status Chip (Small screens) */}
          <button
            onClick={onOpenMCPModal}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-[11px] text-slate-700 dark:text-zinc-200 shadow-xs md:hidden cursor-pointer whitespace-nowrap shrink-0"
            title="View Model Context Protocol (MCP) Server Status"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span className="font-mono text-[10px]">MCP Online</span>
          </button>
        </div>

        {/* Center: Live Search & Category Filter */}
        <div className="flex items-center gap-2.5 w-full md:max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search projects, milestones, notes (Press '/' to focus)..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 focus:border-black dark:focus:border-zinc-400 focus:ring-1 focus:ring-black dark:focus:ring-zinc-400 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-200 text-xs cursor-pointer"
              >
                ×
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
            className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs text-slate-700 dark:text-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:border-black dark:focus:border-zinc-400 cursor-pointer shadow-xs font-medium"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Right: View Toggles & Action Buttons */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap sm:flex-nowrap">
          {/* MCP Server Button */}
          <button
            onClick={onOpenMCPModal}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs text-slate-700 dark:text-zinc-200 hover:text-black dark:hover:text-white transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
            title="View MCP server integrations (PostgreSQL, Filesystem, GitHub)"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-mono text-[11px] font-medium">MCP Online</span>
          </button>

          {/* Currency Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-zinc-900 dark:border dark:border-zinc-800 rounded-xl p-0.5 text-xs font-mono shrink-0">
            {['₹', '$', '€'].map((curr) => (
              <button
                key={curr}
                onClick={() => onCurrencyChange(curr)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  currency === curr
                    ? 'bg-white dark:bg-zinc-100 text-black dark:text-zinc-950 font-semibold shadow-xs'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="hidden lg:flex items-center bg-slate-100 dark:bg-zinc-900 dark:border dark:border-zinc-800 rounded-xl p-0.5 text-xs shrink-0">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-100 text-black dark:text-zinc-950 font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-100 text-black dark:text-zinc-950 font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
              }`}
              title="Ledger / Table View"
            >
              <ListFilter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('timeline')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-zinc-100 text-black dark:text-zinc-950 font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
              }`}
              title="Milestone Roadmap"
            >
              <Calendar className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('audit')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'audit'
                  ? 'bg-white dark:bg-zinc-100 text-black dark:text-zinc-950 font-semibold shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-black dark:hover:text-white'
              }`}
              title="Historical Audit Trail"
            >
              <History className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Global Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs text-slate-700 dark:text-zinc-200 hover:text-black dark:hover:text-white transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span className="hidden xl:inline font-semibold">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {/* Clear Workspace (two-step confirmation) */}
          {projectCount > 0 && onClearWorkspace && (
            confirmClear ? (
              <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-2 py-1 text-xs">
                <button
                  onClick={() => {
                    onClearWorkspace();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer whitespace-nowrap"
                >
                  Confirm Clear
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 rounded-lg text-slate-600 dark:text-zinc-300 hover:text-black dark:hover:text-white font-medium cursor-pointer whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-slate-200 dark:border-zinc-700 hover:border-rose-200 dark:hover:border-rose-800 text-xs text-slate-600 dark:text-zinc-300 hover:text-rose-700 dark:hover:text-rose-300 transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                title="Remove all projects and reset workspace"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden xl:inline font-semibold">Clear All</span>
              </button>
            )
          )}

          {/* Client Feedback Inbox */}
          {(projectCount > 0 || feedbackItems.length > 0) && onSelectFeedback && onMarkAllFeedbackRead && (
            <FeedbackInboxButton
              items={feedbackItems}
              unreadCount={unreadFeedbackCount}
              onSelectFeedback={onSelectFeedback}
              onMarkAllRead={onMarkAllFeedbackRead}
            />
          )}

          {/* Export Report */}
          {projectCount > 0 && (
            <button
              onClick={onOpenExportModal}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs text-slate-700 dark:text-zinc-200 hover:text-black dark:hover:text-white transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              title="Export Portfolio Report (Markdown / JSON)"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400" />
              <span className="hidden sm:inline font-semibold">Export</span>
            </button>
          )}

          {/* Add Project */}
          <button
            onClick={onOpenNewProject}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black dark:bg-white hover:bg-slate-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-bold shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
        </div>
      </div>
    </header>
  );
};
