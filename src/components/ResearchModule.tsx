import { Check, Download, Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { DeliverableItem } from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface ResearchModuleProps {
  deliverables: DeliverableItem[];
  onAddDeliverable: (item: Omit<DeliverableItem, 'id'>) => void;
  onUpdateDeliverable: (id: string, patch: Partial<DeliverableItem>) => void;
  onDeleteDeliverable: (id: string) => void;
}

type ResearchTab = 'deliverables' | 'studio' | 'analyzer';

export const ResearchModule: React.FC<ResearchModuleProps> = ({
  deliverables,
  onAddDeliverable,
  onUpdateDeliverable,
  onDeleteDeliverable,
}) => {
  const [tab, setTab] = useState<ResearchTab>('deliverables');
  const [selectedId, setSelectedId] = useState<string>(deliverables[0]?.id ?? '');
  const [newSectionHeading, setNewSectionHeading] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    format: 'Slide Deck' as DeliverableItem['format'],
    moduleContext: 'MBA Command Centre',
    targetDate: '2026-12-20',
    objective: '',
    sources: '',
  });

  const [rawDocText, setRawDocText] = useState(
    'India’s enterprise SaaS spending is projected to grow 24% YoY as mid-market CIOs consolidate point tools. However, gross margins on AI copilots compress by 8% to 14% when token usage scales uncapped. Recommendations: 1) Introduce tiered usage caps at 1,500 queries/seat; 2) Route lightweight classification tasks to smaller local models to cut inference cost by 40%; 3) Quantify payback period within 6 months during procurement reviews.'
  );

  const selectedDeliverable =
    deliverables.find((d) => d.id === selectedId) ?? deliverables[0] ?? null;

  const docAnalysis = useMemo(() => {
    const trimmed = rawDocText.trim();
    if (!trimmed) {
      return {
        words: 0,
        sentences: 0,
        readMins: 0,
        numbers: [] as string[],
        topTerms: [] as string[],
      };
    }
    const wordList = trimmed.split(/\s+/);
    const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    const readMins = Math.max(1, Math.ceil(wordList.length / 200));
    const numbers = Array.from(
      new Set(trimmed.match(/\b\d+(?:[.,]\d+)?%?(?:\s?(?:months?|years?|x|k|M|B|YoY|bps))?/gi) ?? [])
    );

    const stop = new Set(['that', 'this', 'with', 'from', 'when', 'into', 'however', 'during']);
    const freq: Record<string, number> = {};
    trimmed
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 5 && !stop.has(w))
      .forEach((w) => {
        freq[w] = (freq[w] || 0) + 1;
      });
    const topTerms = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([w]) => w);

    return {
      words: wordList.length,
      sentences,
      readMins,
      numbers: numbers.slice(0, 12),
      topTerms,
    };
  }, [rawDocText]);

  const handleCreateDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onAddDeliverable({
      ...form,
      title: form.title.trim(),
      status: 'Scoping',
      isDemo: false,
      sections: [
        { id: `sec-${Date.now()}-1`, heading: '01. Executive Summary', notes: '', done: false },
        { id: `sec-${Date.now()}-2`, heading: '02. Core Analysis & Evidence', notes: '', done: false },
        { id: `sec-${Date.now()}-3`, heading: '03. Recommendation & Next Steps', notes: '', done: false },
      ],
    });
    setForm({
      title: '',
      format: 'Slide Deck',
      moduleContext: 'MBA Command Centre',
      targetDate: '2026-12-20',
      objective: '',
      sources: '',
    });
    setShowAdd(false);
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeliverable || !newSectionHeading.trim()) return;
    onUpdateDeliverable(selectedDeliverable.id, {
      sections: [
        ...selectedDeliverable.sections,
        {
          id: `sec-${Date.now()}`,
          heading: newSectionHeading.trim(),
          notes: '',
          done: false,
        },
      ],
    });
    setNewSectionHeading('');
  };

  const handleExportMarkdown = (item: DeliverableItem) => {
    const md = [
      `# ${item.title}`,
      `Format: ${item.format} | Context: ${item.moduleContext} | Target: ${item.targetDate} | Status: ${item.status}`,
      '',
      `## Objective`,
      item.objective || '—',
      '',
      `## Sources & References`,
      item.sources || '—',
      '',
      `## Section Outline`,
      ...item.sections.map(
        (s) => `### [${s.done ? 'x' : ' '}] ${s.heading}\n${s.notes || '_No notes yet._'}\n`
      ),
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveAnalysisAsDeliverable = () => {
    if (!rawDocText.trim()) return;
    onAddDeliverable({
      title: `Document Brief (${docAnalysis.topTerms.slice(0, 2).join(' & ') || 'Research Note'})`,
      format: 'PDF Brief',
      moduleContext: 'Research Studio',
      status: 'Drafting',
      targetDate: '2026-12-18',
      objective: rawDocText.slice(0, 180) + (rawDocText.length > 180 ? '...' : ''),
      sources: 'Extracted from Text & Brief Analyzer',
      isDemo: false,
      sections: [
        {
          id: `sec-${Date.now()}-1`,
          heading: '01. Key Figures Identified',
          notes: docAnalysis.numbers.join(', ') || 'No quantitative figures extracted.',
          done: true,
        },
        {
          id: `sec-${Date.now()}-2`,
          heading: '02. Core Takeaways & Strategic Implications',
          notes: rawDocText,
          done: false,
        },
      ],
    });
    setTab('deliverables');
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            Research & Deliverable Studio
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            Shape slide decks, research reports, spreadsheets, and PDF briefs from first outline to clean Markdown export.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1 shrink-0">
          {(
            [
              ['deliverables', 'Deliverables'],
              ['studio', 'Outline Studio'],
              ['analyzer', 'Text Analyzer'],
            ] as [ResearchTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 text-[14px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                tab === id
                  ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                  : 'text-[#686B61] hover:text-[#343630]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: DELIVERABLES */}
      {tab === 'deliverables' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Organize reports, slide decks, models, and PDF analyses.
            </p>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Deliverable</span>
            </button>
          </div>

          {showAdd && (
            <form
              onSubmit={handleCreateDeliverable}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Deliverable Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={form.format}
                onChange={(e) =>
                  setForm({ ...form, format: e.target.value as DeliverableItem['format'] })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                <option value="Slide Deck">Slide Deck</option>
                <option value="Research Report">Research Report</option>
                <option value="Spreadsheet Model">Spreadsheet Model</option>
                <option value="PDF Brief">PDF Brief</option>
              </select>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Objective"
                value={form.objective}
                onChange={(e) => setForm({ ...form, objective: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Context (Course / Company)"
                value={form.moduleContext}
                onChange={(e) => setForm({ ...form, moduleContext: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Create Deliverable
                </button>
              </div>
            </form>
          )}

          {deliverables.length === 0 ? (
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-10 text-center space-y-3">
              <BotanicalIllustration variant="empty-sanctuary" className="w-44 mx-auto" />
              <p className="text-[16px] text-[#54574E]">
                Start your first report, slide outline, or spreadsheet project.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {deliverables.map((del) => {
                const doneSections = del.sections.filter((s) => s.done).length;
                return (
                  <article
                    key={del.id}
                    className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[13px] text-[#686B61]">
                          {del.format} · {del.moduleContext} · Due{' '}
                          <span className="font-mono tabular-nums">{del.targetDate}</span>
                          {del.isDemo ? ' · Sample' : ''}
                        </p>
                        <h2 className="font-serif-display text-xl font-medium text-[#343630] mt-1">
                          {del.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteDeliverable(del.id)}
                        aria-label={`Delete ${del.title}`}
                        className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[15px] text-[#4E5148] leading-relaxed">{del.objective}</p>

                    <div className="pt-3 border-t border-[#E6E3DA] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <select
                          aria-label={`Status for ${del.title}`}
                          value={del.status}
                          onChange={(e) =>
                            onUpdateDeliverable(del.id, {
                              status: e.target.value as DeliverableItem['status'],
                            })
                          }
                          className="px-3 py-1.5 text-[14px] font-medium bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl"
                        >
                          <option value="Scoping">Scoping</option>
                          <option value="Researching">Researching</option>
                          <option value="Drafting">Drafting</option>
                          <option value="Review">Review</option>
                          <option value="Final">Final</option>
                        </select>
                        <span className="text-[13px] font-mono tabular-nums text-[#686B61]">
                          {doneSections}/{del.sections.length} sections
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(del.id);
                            setTab('studio');
                          }}
                          className="px-3.5 py-1.5 text-[14px] font-medium text-[#5A6D55] bg-[#E8EDE3] border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]/80"
                        >
                          Open Outline
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportMarkdown(del)}
                          title="Export Markdown outline"
                          className="p-2 text-[#54574E] hover:text-[#343630] border border-[#E6E3DA] rounded-xl"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OUTLINE STUDIO */}
      {tab === 'studio' && (
        <div className="space-y-5">
          {!selectedDeliverable ? (
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-10 text-center space-y-3">
              <BotanicalIllustration variant="empty-sanctuary" className="w-44 mx-auto" />
              <p className="text-[16px] text-[#54574E]">
                Create a deliverable first to shape its outline.
              </p>
            </div>
          ) : (
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6E3DA]">
                <div className="flex flex-wrap items-center gap-3">
                  <label htmlFor="select-del" className="text-[14px] font-medium text-[#686B61]">
                    Deliverable:
                  </label>
                  <select
                    id="select-del"
                    value={selectedDeliverable.id}
                    onChange={(e) => setSelectedId(e.target.value)}
                    className="px-3.5 py-2 text-[15px] font-medium bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630]"
                  >
                    {deliverables.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} ({d.format})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleExportMarkdown(selectedDeliverable)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-[#343630] bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Markdown (.md)</span>
                </button>
              </div>

              <div>
                <label className="block text-[14px] font-medium text-[#343630] mb-1.5">
                  Sources & Evidence Notes
                </label>
                <input
                  type="text"
                  value={selectedDeliverable.sources}
                  onChange={(e) =>
                    onUpdateDeliverable(selectedDeliverable.id, { sources: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                />
              </div>

              <div className="space-y-4">
                {selectedDeliverable.sections.map((sec) => (
                  <div
                    key={sec.id}
                    className="p-5 bg-[#F7F5EF]/60 border border-[#E6E3DA] rounded-2xl space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateDeliverable(selectedDeliverable.id, {
                            sections: selectedDeliverable.sections.map((s) =>
                              s.id === sec.id ? { ...s, done: !s.done } : s
                            ),
                          })
                        }
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          sec.done
                            ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                            : 'bg-[#FCFBF7] border-[#C9C1D9]'
                        }`}
                      >
                        {sec.done && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <span className="text-[16px] font-medium text-[#343630]">{sec.heading}</span>
                    </div>
                    <textarea
                      rows={2}
                      value={sec.notes}
                      placeholder="Draft bullet points, data notes, or structure..."
                      onChange={(e) =>
                        onUpdateDeliverable(selectedDeliverable.id, {
                          sections: selectedDeliverable.sections.map((s) =>
                            s.id === sec.id ? { ...s, notes: e.target.value } : s
                          ),
                        })
                      }
                      className="w-full p-3.5 text-[15px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                    />
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSection} className="flex gap-3 pt-2">
                <input
                  type="text"
                  value={newSectionHeading}
                  onChange={(e) => setNewSectionHeading(e.target.value)}
                  placeholder="Add new slide or section heading..."
                  className="flex-1 px-4 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55]"
                >
                  Add Section
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TEXT ANALYZER */}
      {tab === 'analyzer' && (
        <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6E3DA]">
            <div>
              <h2 className="font-serif-display text-xl font-medium text-[#343630]">
                Document & Text Analyzer
              </h2>
              <p className="text-[15px] text-[#686B61] mt-1">
                Paste a case excerpt, PDF text, or article to extract key numbers, themes, and length locally.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveAnalysisAsDeliverable}
              className="px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] whitespace-nowrap shrink-0"
            >
              Save as Deliverable Brief
            </button>
          </div>

          <textarea
            rows={7}
            value={rawDocText}
            onChange={(e) => setRawDocText(e.target.value)}
            placeholder="Paste PDF text, HBR case excerpt, or research notes here..."
            className="w-full p-4 text-[16px] leading-relaxed bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl p-4">
              <p className="text-[13px] text-[#686B61]">Document Volume</p>
              <p className="mt-1 font-mono text-[17px] font-medium tabular-nums text-[#343630]">
                {docAnalysis.words} words · {docAnalysis.sentences} sentences
              </p>
              <p className="text-[13px] text-[#686B61] mt-1">
                Est. reading time: {docAnalysis.readMins} min
              </p>
            </div>

            <div className="bg-[#E8EDE3]/55 border border-[#E6E3DA] rounded-xl p-4">
              <p className="text-[13px] text-[#5A6D55]">Figures Extracted</p>
              <p className="mt-1 font-mono text-[14px] text-[#343630] leading-relaxed">
                {docAnalysis.numbers.length > 0
                  ? docAnalysis.numbers.join(' · ')
                  : 'No numeric figures detected.'}
              </p>
            </div>

            <div className="bg-[#C9C1D9]/25 border border-[#E6E3DA] rounded-xl p-4">
              <p className="text-[13px] text-[#343630]">Recurring Subject Terms</p>
              <p className="mt-1 font-mono text-[14px] text-[#4E5148] leading-relaxed">
                {docAnalysis.topTerms.length > 0
                  ? docAnalysis.topTerms.join(' · ')
                  : 'Paste longer text to extract themes.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
