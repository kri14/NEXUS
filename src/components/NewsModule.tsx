import { Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { NewsBrief } from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface NewsModuleProps {
  newsBriefs: NewsBrief[];
  onAddNewsBrief: (brief: Omit<NewsBrief, 'id'>) => void;
  onDeleteNewsBrief: (id: string) => void;
}

export const NewsModule: React.FC<NewsModuleProps> = ({
  newsBriefs,
  onAddNewsBrief,
  onDeleteNewsBrief,
}) => {
  const [regionFilter, setRegionFilter] = useState<'All' | 'India' | 'Global'>('All');
  const [sectorFilter, setSectorFilter] = useState<
    'All' | 'Business' | 'Finance' | 'Consulting' | 'Technology & AI'
  >('All');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    title: '',
    region: 'India' as NewsBrief['region'],
    sector: 'Technology & AI' as NewsBrief['sector'],
    sourceNote: '',
    summary: '',
    whyItMatters: '',
    mbaTakeaway: '',
    interviewAngle: '',
  });

  const filtered = useMemo(() => {
    return newsBriefs.filter((item) => {
      const rOk = regionFilter === 'All' || item.region === regionFilter;
      const sOk = sectorFilter === 'All' || item.sector === sectorFilter;
      return rOk && sOk;
    });
  }, [newsBriefs, regionFilter, sectorFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;
    onAddNewsBrief({
      ...form,
      title: form.title.trim(),
      publishedLabel: 'Personal Brief · Added Dec 2026',
      sourceNote: form.sourceNote.trim() || 'User-Curated Reading Note',
      isDemo: false,
    });
    setForm({
      title: '',
      region: 'India',
      sector: 'Technology & AI',
      sourceNote: '',
      summary: '',
      whyItMatters: '',
      mbaTakeaway: '',
      interviewAngle: '',
    });
    setShowAdd(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            News Intelligence
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            Quietly synthesize India and global business shifts into clear strategic implications and interview talking points.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Briefing Note</span>
        </button>
      </div>

      {/* Explicit transparency notice */}
      <div className="bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-2xl px-5 py-4 text-[15px] text-[#4E5148] leading-relaxed">
        <strong className="font-medium text-[#343630]">Offline Demonstration Briefs: </strong>
        Live external news feeds are intentionally not fabricated. Read the curated sample briefs below or capture your own reading notes from Mint, Financial Times, or The Ken.
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1">
          {(['All', 'India', 'Global'] as const).map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`px-3.5 py-1.5 text-[14px] font-medium rounded-lg transition-colors ${
                regionFilter === reg
                  ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                  : 'text-[#686B61] hover:text-[#343630]'
              }`}
            >
              {reg}
            </button>
          ))}
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1">
          {(['All', 'Business', 'Finance', 'Consulting', 'Technology & AI'] as const).map(
            (sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectorFilter(sec)}
                className={`px-3.5 py-1.5 text-[14px] font-medium rounded-lg transition-colors ${
                  sectorFilter === sec
                    ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                    : 'text-[#686B61] hover:text-[#343630]'
                }`}
              >
                {sec}
              </button>
            )
          )}
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Headline or Development Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
            />
            <select
              value={form.region}
              onChange={(e) =>
                setForm({ ...form, region: e.target.value as NewsBrief['region'] })
              }
              className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
            >
              <option value="India">India</option>
              <option value="Global">Global</option>
            </select>
            <select
              value={form.sector}
              onChange={(e) =>
                setForm({ ...form, sector: e.target.value as NewsBrief['sector'] })
              }
              className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
            >
              <option value="Business">Business</option>
              <option value="Finance">Finance</option>
              <option value="Consulting">Consulting</option>
              <option value="Technology & AI">Technology & AI</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Source citation (e.g., Mint, Dec 2026)"
            value={form.sourceNote}
            onChange={(e) => setForm({ ...form, sourceNote: e.target.value })}
            className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
          />
          <textarea
            rows={2}
            required
            placeholder="Summary of the development"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
          />
          <textarea
            rows={2}
            placeholder="Why it matters strategically"
            value={form.whyItMatters}
            onChange={(e) => setForm({ ...form, whyItMatters: e.target.value })}
            className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="MBA Framework / Course Takeaway"
              value={form.mbaTakeaway}
              onChange={(e) => setForm({ ...form, mbaTakeaway: e.target.value })}
              className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
            />
            <input
              type="text"
              placeholder="Career / Interview Talking Point"
              value={form.interviewAngle}
              onChange={(e) => setForm({ ...form, interviewAngle: e.target.value })}
              className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              Save Briefing
            </button>
          </div>
        </form>
      )}

      {/* Brief Articles */}
      <div className="space-y-5">
        {filtered.length === 0 ? (
          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-10 text-center space-y-3">
            <BotanicalIllustration variant="empty-sanctuary" className="w-44 mx-auto" />
            <p className="text-[16px] text-[#54574E]">
              No briefings match the selected filters.
            </p>
          </div>
        ) : (
          filtered.map((brief) => (
            <article
              key={brief.id}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E3DA]">
                <div>
                  <p className="text-[13px] text-[#686B61]">
                    {brief.region} · {brief.sector} · {brief.publishedLabel} · {brief.sourceNote}
                  </p>
                  <h2 className="font-serif-display text-2xl font-medium text-[#343630] mt-1.5 leading-snug">
                    {brief.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteNewsBrief(brief.id)}
                  aria-label={`Delete ${brief.title}`}
                  className="p-2 text-[#787B70] hover:text-[#9F4A3B] shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[16px] text-[#343630] leading-[1.7]">{brief.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl p-4">
                  <p className="text-[13px] font-medium text-[#343630] mb-1.5">Why It Matters</p>
                  <p className="text-[15px] text-[#4E5148] leading-relaxed">
                    {brief.whyItMatters || '—'}
                  </p>
                </div>
                <div className="bg-[#E8EDE3]/55 border border-[#E6E3DA] rounded-xl p-4">
                  <p className="text-[13px] font-medium text-[#5A6D55] mb-1.5">MBA Takeaway</p>
                  <p className="text-[15px] text-[#4E5148] leading-relaxed">
                    {brief.mbaTakeaway || '—'}
                  </p>
                </div>
                <div className="bg-[#C9C1D9]/25 border border-[#E6E3DA] rounded-xl p-4">
                  <p className="text-[13px] font-medium text-[#343630] mb-1.5">
                    Career & Interview Angle
                  </p>
                  <p className="text-[15px] text-[#4E5148] leading-relaxed">
                    {brief.interviewAngle || '—'}
                  </p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
