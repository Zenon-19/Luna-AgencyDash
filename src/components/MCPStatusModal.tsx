import React from 'react';
import { X, Database, FileCode, GitBranch, Cloud, CheckCircle2, RefreshCw, Cpu } from 'lucide-react';
import { MCPStatus } from '../types';

interface MCPStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  mcps: MCPStatus[];
}

export const MCPStatusModal: React.FC<MCPStatusModalProps> = ({ isOpen, onClose, mcps }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#111215] border border-slate-100 dark:border-zinc-800 rounded-3xl shadow-xl overflow-hidden text-slate-900 dark:text-zinc-100">
        {/* Header */}
        <div className="p-7 sm:p-8 border-b border-slate-100 dark:border-zinc-800 bg-white dark:bg-[#111215] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-black dark:bg-white flex items-center justify-center text-white dark:text-zinc-950">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0A0A0A] dark:text-zinc-50 tracking-tight">
                Model Context Protocol (MCP) Architecture
              </h3>
              <p className="text-xs text-slate-400 dark:text-zinc-400 mt-0.5">
                Luna 0.1 multi-server tool orchestration protocol
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-7 sm:p-8 space-y-4">
          <div className="bg-slate-50/70 dark:bg-zinc-900/70 border border-slate-100 dark:border-zinc-800 rounded-2xl p-5 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed shadow-xs">
            <span className="font-bold text-[#0A0A0A] dark:text-zinc-100 block mb-1">
              Active Tool Orchestration Pipeline:
            </span>
            Luna uses MCP tools to read/write persistent snapshots to PostgreSQL/Supabase, inspect repository commits via GitHub MCP, and save immutable local audit records via Filesystem MCP.
          </div>

          <div className="space-y-3">
            {mcps.map((mcp, idx) => {
              let icon = <Database className="w-4 h-4 text-black dark:text-white" />;
              if (mcp.type === 'filesystem') icon = <FileCode className="w-4 h-4 text-slate-700 dark:text-zinc-200" />;
              if (mcp.type === 'git') icon = <GitBranch className="w-4 h-4 text-slate-700 dark:text-zinc-200" />;
              if (mcp.type === 'cloud') icon = <Cloud className="w-4 h-4 text-slate-700 dark:text-zinc-200" />;

              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800 hover:border-black dark:hover:border-zinc-600 rounded-2xl p-4.5 flex items-center justify-between shadow-xs transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200/60 dark:border-zinc-700 flex items-center justify-center">
                      {icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-xs text-[#0A0A0A] dark:text-zinc-100">{mcp.name}</h4>
                        <span className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-zinc-300 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {mcp.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-zinc-400 mt-0.5">{mcp.details}</p>
                    </div>
                  </div>

                  <span className="text-xs mono-num text-slate-400 dark:text-zinc-500 font-medium">{mcp.latency}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-zinc-800 bg-white dark:bg-[#111215] flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
          <span>All 4 MCP server agents communicating seamlessly</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-black dark:bg-white hover:bg-slate-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-bold cursor-pointer shadow-xs transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
