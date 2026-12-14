import React, { useEffect, useState } from 'react';
import { Bot, CheckCircle2, FileText, Send, ShieldCheck, X } from 'lucide-react';
import { ASSISTANTS } from '../data/mockRmsData';
import type { AssistantId, PortalId } from '../types/rms';

interface GenAiDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePortal: PortalId;
  tenantName: string;
  tenantId: string;
  onHitlDraftTrigger: (assistantName: string, actionLabel: string) => void;
}

const PORTAL_TO_ASSISTANT: Partial<Record<PortalId, AssistantId>> = {
  'super-admin': 'AGENT-001',
  'head-office': 'AGENT-006',
  inventory: 'AGENT-002',
  'store-inventory': 'AGENT-002',
  'm-buyer': 'AGENT-003',
  finance: 'AGENT-004',
  vendor: 'AGENT-005',
};

export const GenAiDrawer: React.FC<GenAiDrawerProps> = ({
  isOpen,
  onClose,
  activePortal,
  tenantName,
  tenantId,
  onHitlDraftTrigger,
}) => {
  const [selectedId, setSelectedId] = useState<AssistantId>('AGENT-001');
  const [queryInput, setQueryInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [draftSent, setDraftSent] = useState(false);

  useEffect(() => {
    const mapped = PORTAL_TO_ASSISTANT[activePortal] ?? 'AGENT-001';
    setSelectedId(mapped);
    setSubmittedQuery(null);
    setDraftSent(false);
  }, [activePortal]);

  if (!isOpen) return null;

  const active = ASSISTANTS.find((a) => a.id === selectedId) ?? ASSISTANTS[0];

  const handleRunQuery = (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryInput.trim() || active.sampleQuery;
    setSubmittedQuery(q);
    setQueryInput('');
    setDraftSent(false);
  };

  return (
    <aside
      aria-label="GenAI RAG Assistant Drawer"
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-zinc-900 text-white">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">GenAI / RAG Assistant</h2>
            <p className="font-mono-num text-[11px] text-zinc-500">
              {active.id} · Qdrant filter: {tenantId}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close GenAI Assistant Drawer"
          className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200 text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-950"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-zinc-200 bg-zinc-50 px-5 py-3">
        <label htmlFor="assistant-select" className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Department Router (6 Agents)
        </label>
        <select
          id="assistant-select"
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value as AssistantId);
            setSubmittedQuery(null);
            setDraftSent(false);
          }}
          className="h-11 w-full rounded border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none"
        >
          {ASSISTANTS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.id}: {a.name} ({a.department})
            </option>
          ))}
        </select>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-600">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>
            Tenant-isolated: <strong className="text-zinc-900">{tenantName}</strong> · Mode: <code className="font-mono-num">WRITE_WITH_HITL</code>
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        <div className="rounded border border-zinc-200 bg-zinc-50 p-3.5">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Suggested Prompt</p>
          <p className="mt-1 text-sm text-zinc-900">{active.sampleQuery}</p>
          <button
            type="button"
            onClick={() => {
              setSubmittedQuery(active.sampleQuery);
              setDraftSent(false);
            }}
            className="mt-2.5 inline-flex min-h-[44px] items-center rounded border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-900 transition-colors duration-150 hover:bg-zinc-100"
          >
            Run Sample Query
          </button>
        </div>

        <div className="rounded border border-zinc-200 bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              {submittedQuery ? 'Query Result' : 'Latest Context Synthesis'}
            </span>
            <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono-num text-[11px] text-zinc-700">
              Stage A Mock RAG
            </span>
          </div>
          {submittedQuery && (
            <p className="mb-3 border-l-2 border-zinc-900 pl-2.5 text-xs text-zinc-600">
              Q: {submittedQuery}
            </p>
          )}
          <p className="text-sm leading-relaxed text-zinc-900">{active.mockResponse}</p>

          <div className="mt-4 border-t border-zinc-100 pt-3">
            <p className="mb-1.5 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <FileText className="h-3 w-3" /> Cited Tenant Sources
            </p>
            <div className="flex flex-wrap gap-1.5">
              {active.sources.map((src) => (
                <span key={src} className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono-num text-[11px] text-zinc-700">
                  {src}
                </span>
              ))}
            </div>
          </div>

          {active.hitlActionLabel && (
            <div className="mt-4 border-t border-zinc-100 pt-3">
              <button
                type="button"
                disabled={draftSent}
                onClick={() => {
                  setDraftSent(true);
                  onHitlDraftTrigger(active.name, active.hitlActionLabel!);
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded bg-zinc-900 px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-zinc-800 disabled:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                {draftSent ? 'Draft Logged for HITL Approval' : active.hitlActionLabel}
              </button>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleRunQuery} className="border-t border-zinc-200 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder={`Ask ${active.name}...`}
            aria-label="Ask GenAI assistant"
            className="h-11 flex-1 rounded border border-zinc-300 px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send query"
            className="flex h-11 w-11 items-center justify-center rounded bg-zinc-900 text-white transition-colors duration-150 hover:bg-zinc-800"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </aside>
  );
};
