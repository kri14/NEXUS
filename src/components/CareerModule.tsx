import { Plus, Search, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  ApplicationStatus,
  CareerApplication,
  CompanyResearch,
  InterviewQuestion,
} from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface CareerModuleProps {
  applications: CareerApplication[];
  companyResearch: CompanyResearch[];
  interviewQuestions: InterviewQuestion[];
  onAddApplication: (app: Omit<CareerApplication, 'id'>) => void;
  onUpdateApplication: (id: string, patch: Partial<CareerApplication>) => void;
  onDeleteApplication: (id: string) => void;
  onAddCompanyResearch: (item: Omit<CompanyResearch, 'id'>) => void;
  onDeleteCompanyResearch: (id: string) => void;
  onAddInterviewQuestion: (q: Omit<InterviewQuestion, 'id'>) => void;
  onUpdateInterviewQuestion: (id: string, patch: Partial<InterviewQuestion>) => void;
  onDeleteInterviewQuestion: (id: string) => void;
}

type CareerTab = 'tracker' | 'research' | 'matcher' | 'interview';

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Researching',
  'CV Tailoring',
  'Applied',
  'Shortlisted',
  'Interviewing',
  'Offer',
  'Closed',
];

const STOP_WORDS = new Set([
  'with', 'that', 'this', 'from', 'your', 'have', 'will', 'work', 'team', 'role',
  'and', 'the', 'for', 'are', 'you', 'our', 'ability', 'experience', 'strong',
  'skills', 'including', 'across', 'into', 'such', 'more', 'than', 'using', 'must',
]);

function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return Array.from(new Set(words));
}

export const CareerModule: React.FC<CareerModuleProps> = ({
  applications,
  companyResearch,
  interviewQuestions,
  onAddApplication,
  onUpdateApplication,
  onDeleteApplication,
  onAddCompanyResearch,
  onDeleteCompanyResearch,
  onAddInterviewQuestion,
  onUpdateInterviewQuestion,
  onDeleteInterviewQuestion,
}) => {
  const [tab, setTab] = useState<CareerTab>('tracker');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');

  const [showAddApp, setShowAddApp] = useState(false);
  const [appForm, setAppForm] = useState({
    company: '',
    role: '',
    domain: 'Product Management' as CareerApplication['domain'],
    location: 'Bengaluru',
    compensationNote: '',
    status: 'Researching' as ApplicationStatus,
    deadline: '2026-12-20',
    notes: '',
    roundsSummary: '',
  });

  const [showAddResearch, setShowAddResearch] = useState(false);
  const [resForm, setResForm] = useState({
    company: '',
    sector: '',
    businessModel: '',
    recentMoves: '',
    csMbaAngle: '',
    questionsToAsk: '',
  });

  const [cvText, setCvText] = useState(
    'B.Tech CSE software developer with 2 years experience building distributed REST APIs, microservices, telemetry dashboards, and SQL pipelines. MBA candidate at DMS, IIT Delhi focusing on Product Management, unit economics, GTM strategy, and cross-functional stakeholder alignment.'
  );
  const [jdText, setJdText] = useState(
    'Seeking an Associate Product Manager Intern to own product roadmap discovery, write PRDs, define north-star metrics, partner with engineering on API integrations, analyze SQL retention cohorts, and drive enterprise SaaS adoption.'
  );

  const [showAddQ, setShowAddQ] = useState(false);
  const [qCategoryFilter, setQCategoryFilter] = useState<'All' | InterviewQuestion['category']>('All');
  const [qForm, setQForm] = useState({
    category: 'Product Sense' as InterviewQuestion['category'],
    prompt: '',
    frameworkHint: '',
    draftAnswer: '',
  });

  const filteredApps = useMemo(() => {
    return applications.filter((a) => {
      const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
      const matchesSearch =
        !search.trim() ||
        a.company.toLowerCase().includes(search.toLowerCase()) ||
        a.role.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [applications, statusFilter, search]);

  const matchAnalysis = useMemo(() => {
    const cvTokens = new Set(extractKeywords(cvText));
    const jdTokens = extractKeywords(jdText);
    const matched = jdTokens.filter((t) => cvTokens.has(t));
    const missing = jdTokens.filter((t) => !cvTokens.has(t));
    const score = jdTokens.length > 0 ? Math.round((matched.length / jdTokens.length) * 100) : 0;
    return {
      score,
      matched: matched.slice(0, 24),
      missing: missing.slice(0, 20),
      totalJdKeywords: jdTokens.length,
    };
  }, [cvText, jdText]);

  const filteredQuestions = useMemo(() => {
    return interviewQuestions.filter(
      (q) => qCategoryFilter === 'All' || q.category === qCategoryFilter
    );
  }, [interviewQuestions, qCategoryFilter]);

  const handleCreateApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appForm.company.trim() || !appForm.role.trim()) return;
    onAddApplication({
      ...appForm,
      company: appForm.company.trim(),
      role: appForm.role.trim(),
      isDemo: false,
    });
    setAppForm({
      company: '',
      role: '',
      domain: 'Product Management',
      location: 'Bengaluru',
      compensationNote: '',
      status: 'Researching',
      deadline: '2026-12-20',
      notes: '',
      roundsSummary: '',
    });
    setShowAddApp(false);
  };

  const handleCreateResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resForm.company.trim()) return;
    onAddCompanyResearch({
      ...resForm,
      company: resForm.company.trim(),
      updatedAt: '2026-12-09',
      isDemo: false,
    });
    setResForm({
      company: '',
      sector: '',
      businessModel: '',
      recentMoves: '',
      csMbaAngle: '',
      questionsToAsk: '',
    });
    setShowAddResearch(false);
  };

  const handleCreateQ = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qForm.prompt.trim()) return;
    onAddInterviewQuestion({
      ...qForm,
      prompt: qForm.prompt.trim(),
      confidence: 'Needs Work',
      isDemo: false,
    });
    setQForm({
      category: 'Product Sense',
      prompt: '',
      frameworkHint: '',
      draftAnswer: '',
    });
    setShowAddQ(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            Career Intelligence
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            Track internships and full-time roles, collect company notes, match your CV against job descriptions, and rehearse interviews calmly.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1 shrink-0">
          {(
            [
              ['tracker', 'Applications'],
              ['research', 'Company Research'],
              ['matcher', 'CV & JD Matcher'],
              ['interview', 'Interview Prep'],
            ] as [CareerTab, string][]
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

      {/* TAB 1: APPLICATIONS TRACKER */}
      {tab === 'tracker' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-xs">
                <Search className="w-4 h-4 text-[#787B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search company or role..."
                  className="w-full pl-10 pr-4 py-2.5 text-[15px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ApplicationStatus)}
                className="px-3.5 py-2.5 text-[15px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              >
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowAddApp((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Application</span>
            </button>
          </div>

          {showAddApp && (
            <form
              onSubmit={handleCreateApp}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Company Name"
                value={appForm.company}
                onChange={(e) => setAppForm({ ...appForm, company: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                required
                placeholder="Role Title"
                value={appForm.role}
                onChange={(e) => setAppForm({ ...appForm, role: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={appForm.domain}
                onChange={(e) =>
                  setAppForm({
                    ...appForm,
                    domain: e.target.value as CareerApplication['domain'],
                  })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                <option value="Product Management">Product Management</option>
                <option value="Strategy Consulting">Strategy Consulting</option>
                <option value="Tech Program Mgmt">Tech Program Mgmt</option>
                <option value="Analytics & AI">Analytics & AI</option>
                <option value="General Management">General Management</option>
              </select>
              <input
                type="text"
                placeholder="Location"
                value={appForm.location}
                onChange={(e) => setAppForm({ ...appForm, location: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="date"
                value={appForm.deadline}
                onChange={(e) => setAppForm({ ...appForm, deadline: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={appForm.status}
                onChange={(e) =>
                  setAppForm({ ...appForm, status: e.target.value as ApplicationStatus })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Key angle or round notes"
                value={appForm.notes}
                onChange={(e) => setAppForm({ ...appForm, notes: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddApp(false)}
                  className="px-4 py-2 text-[14px] text-[#54574E] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55]"
                >
                  Save Role
                </button>
              </div>
            </form>
          )}

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl overflow-hidden">
            {filteredApps.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <BotanicalIllustration variant="empty-sanctuary" className="w-44 mx-auto" />
                <p className="text-[16px] text-[#54574E]">
                  No applications match your current view.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E3DA]">
                {filteredApps.map((app) => (
                  <li
                    key={app.id}
                    className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F5EF]/60 transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-[17px] font-medium text-[#343630]">
                        {app.company} — {app.role}
                      </p>
                      <p className="text-[14px] text-[#686B61]">
                        {app.domain} · {app.location} · Due{' '}
                        <span className="font-mono tabular-nums">{app.deadline}</span>
                        {app.isDemo ? ' · Sample' : ''}
                      </p>
                      {(app.notes || app.roundsSummary) && (
                        <p className="text-[15px] text-[#4E5148] pt-1">
                          {app.notes || app.roundsSummary}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        aria-label={`Status for ${app.company}`}
                        value={app.status}
                        onChange={(e) =>
                          onUpdateApplication(app.id, {
                            status: e.target.value as ApplicationStatus,
                          })
                        }
                        className="px-3.5 py-2 text-[14px] font-medium bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteApplication(app.id)}
                        aria-label={`Delete ${app.company}`}
                        className="p-2 rounded-xl text-[#787B70] hover:text-[#9F4A3B] hover:bg-[#EBCDBB]/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-[13px] text-[#686B61]">
            Live external job listings are intentionally not scraped or fabricated; log your target applications directly here.
          </p>
        </div>
      )}

      {/* TAB 2: COMPANY RESEARCH */}
      {tab === 'research' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Keep thoughtful notes on business models and how your engineering + MBA background fits.
            </p>
            <button
              type="button"
              onClick={() => setShowAddResearch((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Company Brief</span>
            </button>
          </div>

          {showAddResearch && (
            <form
              onSubmit={handleCreateResearch}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Company Name"
                  value={resForm.company}
                  onChange={(e) => setResForm({ ...resForm, company: e.target.value })}
                  className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                />
                <input
                  type="text"
                  placeholder="Sector (e.g., B2B SaaS, Fintech)"
                  value={resForm.sector}
                  onChange={(e) => setResForm({ ...resForm, sector: e.target.value })}
                  className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Business Model & Revenue Drivers"
                value={resForm.businessModel}
                onChange={(e) => setResForm({ ...resForm, businessModel: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <textarea
                rows={2}
                placeholder="Recent Strategic Moves / Product Launches"
                value={resForm.recentMoves}
                onChange={(e) => setResForm({ ...resForm, recentMoves: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <textarea
                rows={2}
                placeholder="Your CS + DMS MBA Differentiation Angle"
                value={resForm.csMbaAngle}
                onChange={(e) => setResForm({ ...resForm, csMbaAngle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Sharp Question to Ask Interviewer"
                value={resForm.questionsToAsk}
                onChange={(e) => setResForm({ ...resForm, questionsToAsk: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddResearch(false)}
                  className="px-4 py-2 text-[14px] text-[#54574E] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Brief
                </button>
              </div>
            </form>
          )}

          <div className="space-y-5">
            {companyResearch.map((item) => (
              <article
                key={item.id}
                className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E6E3DA]">
                  <div>
                    <h2 className="font-serif-display text-xl font-medium text-[#343630]">
                      {item.company}
                    </h2>
                    <p className="text-[14px] text-[#686B61] mt-0.5">
                      {item.sector} · Updated{' '}
                      <span className="font-mono tabular-nums">{item.updatedAt}</span>
                      {item.isDemo ? ' · Sample' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCompanyResearch(item.id)}
                    aria-label={`Delete ${item.company} research`}
                    className="p-2 rounded-xl text-[#787B70] hover:text-[#9F4A3B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3 text-[16px] text-[#4E5148] leading-relaxed">
                  <p>
                    <strong className="font-medium text-[#343630]">Business Model: </strong>
                    {item.businessModel}
                  </p>
                  <p>
                    <strong className="font-medium text-[#343630]">Recent Moves: </strong>
                    {item.recentMoves}
                  </p>
                  <p className="bg-[#E8EDE3]/55 border border-[#E6E3DA] rounded-xl p-4">
                    <strong className="font-medium text-[#5A6D55]">CS + MBA Angle: </strong>
                    {item.csMbaAngle}
                  </p>
                  <p>
                    <strong className="font-medium text-[#343630]">Question to Ask: </strong>
                    {item.questionsToAsk}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CV & JD MATCHER */}
      {tab === 'matcher' && (
        <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6E3DA]">
            <div>
              <h2 className="font-serif-display text-xl font-medium text-[#343630]">
                CV & Job Description Keyword Matcher
              </h2>
              <p className="text-[15px] text-[#686B61] mt-1">
                Compares your resume bullets against a target job description locally in your browser.
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="font-mono text-2xl font-medium tabular-nums text-[#5A6D55]">
                {matchAnalysis.score}%
              </span>
              <p className="text-[13px] text-[#686B61] font-mono tabular-nums">
                {matchAnalysis.matched.length}/{matchAnalysis.totalJdKeywords} terms matched
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <label className="block text-[14px] font-medium text-[#343630] mb-2">
                Your CV / Experience Summary
              </label>
              <textarea
                rows={7}
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
                className="w-full p-4 text-[15px] leading-relaxed bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#343630] mb-2">
                Target Job Description
              </label>
              <textarea
                rows={7}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                className="w-full p-4 text-[15px] leading-relaxed bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[#E6E3DA]">
            <div className="bg-[#E8EDE3]/55 border border-[#E6E3DA] rounded-xl p-4">
              <h3 className="text-[14px] font-medium text-[#5A6D55] mb-2">
                Matched Terms ({matchAnalysis.matched.length})
              </h3>
              <p className="text-[14px] text-[#343630] leading-relaxed font-mono">
                {matchAnalysis.matched.length > 0
                  ? matchAnalysis.matched.join(' · ')
                  : 'No overlapping terms detected yet.'}
              </p>
            </div>
            <div className="bg-[#EBCDBB]/35 border border-[#E6E3DA] rounded-xl p-4">
              <h3 className="text-[14px] font-medium text-[#343630] mb-2">
                Missing JD Terms to Consider ({matchAnalysis.missing.length})
              </h3>
              <p className="text-[14px] text-[#4E5148] leading-relaxed font-mono">
                {matchAnalysis.missing.length > 0
                  ? matchAnalysis.missing.join(' · ')
                  : 'All extracted JD keywords are represented.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INTERVIEW PREP */}
      {tab === 'interview' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1">
              {(
                ['All', 'Product Sense', 'Consulting Case', 'Tech-to-Business', 'Behavioral (STAR)'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setQCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-[14px] font-medium rounded-lg transition-colors ${
                    qCategoryFilter === cat
                      ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                      : 'text-[#686B61] hover:text-[#343630]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddQ((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Question</span>
            </button>
          </div>

          {showAddQ && (
            <form
              onSubmit={handleCreateQ}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={qForm.category}
                  onChange={(e) =>
                    setQForm({
                      ...qForm,
                      category: e.target.value as InterviewQuestion['category'],
                    })
                  }
                  className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                >
                  <option value="Product Sense">Product Sense</option>
                  <option value="Consulting Case">Consulting Case</option>
                  <option value="Tech-to-Business">Tech-to-Business</option>
                  <option value="Behavioral (STAR)">Behavioral (STAR)</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Interview prompt"
                  value={qForm.prompt}
                  onChange={(e) => setQForm({ ...qForm, prompt: e.target.value })}
                  className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
                />
              </div>
              <input
                type="text"
                placeholder="Framework hint (e.g., STAR, MECE funnel, CIRCLES)"
                value={qForm.frameworkHint}
                onChange={(e) => setQForm({ ...qForm, frameworkHint: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <textarea
                rows={2}
                placeholder="Initial answer draft"
                value={qForm.draftAnswer}
                onChange={(e) => setQForm({ ...qForm, draftAnswer: e.target.value })}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddQ(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Question
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] text-[#686B61]">
                      {q.category}
                      {q.isDemo ? ' · Sample' : ''}
                    </p>
                    <h3 className="text-[17px] font-medium text-[#343630] mt-1">{q.prompt}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label="Readiness level"
                      value={q.confidence}
                      onChange={(e) =>
                        onUpdateInterviewQuestion(q.id, {
                          confidence: e.target.value as InterviewQuestion['confidence'],
                        })
                      }
                      className="px-3 py-1.5 text-[14px] font-medium bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl"
                    >
                      <option value="Needs Work">Needs Work</option>
                      <option value="Drafted">Drafted</option>
                      <option value="Ready">Ready</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteInterviewQuestion(q.id)}
                      aria-label="Delete interview question"
                      className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {q.frameworkHint && (
                  <p className="text-[14px] text-[#5A6D55] bg-[#E8EDE3]/50 border border-[#E6E3DA] rounded-xl px-4 py-2.5">
                    Structure: {q.frameworkHint}
                  </p>
                )}

                <div>
                  <label className="block text-[13px] font-medium text-[#686B61] mb-1.5">
                    Your Answer Draft
                  </label>
                  <textarea
                    rows={3}
                    value={q.draftAnswer}
                    onChange={(e) =>
                      onUpdateInterviewQuestion(q.id, { draftAnswer: e.target.value })
                    }
                    className="w-full p-4 text-[15px] leading-relaxed bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
