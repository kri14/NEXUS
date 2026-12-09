import { Check, Plus } from 'lucide-react';
import React, { useState } from 'react';
import {
  PracticalAssignment,
  SkillAssessment,
  SkillRoadmap,
} from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface SkillsModuleProps {
  roadmaps: SkillRoadmap[];
  assignments: PracticalAssignment[];
  assessments: SkillAssessment[];
  onToggleGoal: (roadmapId: string, goalId: string) => void;
  onAddGoal: (roadmapId: string, text: string) => void;
  onAddRoadmap: (rm: Omit<SkillRoadmap, 'id'>) => void;
  onToggleAssignment: (id: string) => void;
  onAddAssignment: (item: Omit<PracticalAssignment, 'id'>) => void;
  onUpdateAssessment: (id: string, patch: Partial<SkillAssessment>) => void;
  onAddAssessment: (item: Omit<SkillAssessment, 'id'>) => void;
}

type SkillsTab = 'roadmaps' | 'assignments' | 'assessment';

export const SkillsModule: React.FC<SkillsModuleProps> = ({
  roadmaps,
  assignments,
  assessments,
  onToggleGoal,
  onAddGoal,
  onAddRoadmap,
  onToggleAssignment,
  onAddAssignment,
  onUpdateAssessment,
  onAddAssessment,
}) => {
  const [tab, setTab] = useState<SkillsTab>('roadmaps');
  const [goalInputs, setGoalInputs] = useState<Record<string, string>>({});
  const [showAddRoadmap, setShowAddRoadmap] = useState(false);
  const [rmForm, setRmForm] = useState({
    title: '',
    track: 'Product & Tech' as SkillRoadmap['track'],
    targetOutcome: '',
    weeklyHours: 4,
  });

  const [showAddAssign, setShowAddAssign] = useState(false);
  const [asForm, setAsForm] = useState({
    title: '',
    roadmapId: roadmaps[0]?.id ?? '',
    dueDate: '2026-12-18',
    artifactNote: '',
  });

  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillForm, setSkillForm] = useState({
    competency: '',
    category: 'Product Management',
    currentLevel: 3,
    targetLevel: 5,
    evidenceNote: '',
  });

  const handleAddGoalSubmit = (e: React.FormEvent, roadmapId: string) => {
    e.preventDefault();
    const txt = (goalInputs[roadmapId] || '').trim();
    if (!txt) return;
    onAddGoal(roadmapId, txt);
    setGoalInputs((prev) => ({ ...prev, [roadmapId]: '' }));
  };

  const handleAddRoadmapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rmForm.title.trim()) return;
    onAddRoadmap({
      ...rmForm,
      title: rmForm.title.trim(),
      goals: [],
      isDemo: false,
    });
    setRmForm({
      title: '',
      track: 'Product & Tech',
      targetOutcome: '',
      weeklyHours: 4,
    });
    setShowAddRoadmap(false);
  };

  const handleAddAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asForm.title.trim()) return;
    onAddAssignment({
      ...asForm,
      title: asForm.title.trim(),
      completed: false,
    });
    setAsForm({
      title: '',
      roadmapId: roadmaps[0]?.id ?? '',
      dueDate: '2026-12-18',
      artifactNote: '',
    });
    setShowAddAssign(false);
  };

  const handleAddSkillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillForm.competency.trim()) return;
    onAddAssessment({ ...skillForm, isDemo: false });
    setSkillForm({
      competency: '',
      category: 'Product Management',
      currentLevel: 3,
      targetLevel: 5,
      evidenceNote: '',
    });
    setShowAddSkill(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            Skill Development
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            Grow steadily from software engineering into product strategy, consulting, and corporate finance through weekly goals and hands-on practice.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1 shrink-0">
          {(
            [
              ['roadmaps', 'Roadmaps & Goals'],
              ['assignments', 'Practical Assignments'],
              ['assessment', 'Self-Assessment'],
            ] as [SkillsTab, string][]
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

      {/* TAB 1: ROADMAPS */}
      {tab === 'roadmaps' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Check off weekly goals as you complete them.
            </p>
            <button
              type="button"
              onClick={() => setShowAddRoadmap((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Roadmap</span>
            </button>
          </div>

          {showAddRoadmap && (
            <form
              onSubmit={handleAddRoadmapSubmit}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Roadmap Title"
                value={rmForm.title}
                onChange={(e) => setRmForm({ ...rmForm, title: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={rmForm.track}
                onChange={(e) =>
                  setRmForm({ ...rmForm, track: e.target.value as SkillRoadmap['track'] })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                <option value="Product & Tech">Product & Tech</option>
                <option value="Consulting & Strategy">Consulting & Strategy</option>
                <option value="Finance & Analytics">Finance & Analytics</option>
              </select>
              <input
                type="number"
                min={1}
                max={30}
                value={rmForm.weeklyHours}
                onChange={(e) => setRmForm({ ...rmForm, weeklyHours: Number(e.target.value) })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Target outcome"
                value={rmForm.targetOutcome}
                onChange={(e) => setRmForm({ ...rmForm, targetOutcome: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddRoadmap(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {roadmaps.length === 0 ? (
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-10 text-center space-y-3">
              <BotanicalIllustration variant="corner-plant" className="w-36 mx-auto" />
              <p className="text-[16px] text-[#54574E]">
                Create your first learning roadmap to plant new weekly goals.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {roadmaps.map((rm) => {
                const total = rm.goals.length;
                const done = rm.goals.filter((g) => g.completed).length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <article
                    key={rm.id}
                    className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-5 flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[13px] text-[#686B61]">
                            {rm.track} ·{' '}
                            <span className="font-mono tabular-nums">{rm.weeklyHours} hrs/wk</span>
                            {rm.isDemo ? ' · Sample' : ''}
                          </p>
                          <h2 className="font-serif-display text-xl font-medium text-[#343630] mt-1">
                            {rm.title}
                          </h2>
                        </div>
                        <span className="font-mono text-[15px] font-medium tabular-nums text-[#5A6D55]">
                          {pct}%
                        </span>
                      </div>

                      <p className="text-[15px] text-[#4E5148] leading-relaxed">
                        {rm.targetOutcome}
                      </p>

                      <div className="h-2 bg-[#E8EDE3] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#71866C] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <ul className="space-y-2.5 pt-2">
                        {rm.goals.map((g) => (
                          <li key={g.id} className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => onToggleGoal(rm.id, g.id)}
                              className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                g.completed
                                  ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                                  : 'bg-[#FCFBF7] border-[#C9C1D9] hover:border-[#71866C]'
                              }`}
                            >
                              {g.completed && <Check className="w-3.5 h-3.5" />}
                            </button>
                            <span
                              className={`text-[15px] leading-relaxed ${
                                g.completed ? 'line-through text-[#8B8E83]' : 'text-[#343630]'
                              }`}
                            >
                              {g.text}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <form
                      onSubmit={(e) => handleAddGoalSubmit(e, rm.id)}
                      className="flex gap-2.5 pt-4 border-t border-[#E6E3DA]"
                    >
                      <input
                        type="text"
                        value={goalInputs[rm.id] ?? ''}
                        onChange={(e) =>
                          setGoalInputs((prev) => ({ ...prev, [rm.id]: e.target.value }))
                        }
                        placeholder="Add weekly learning goal..."
                        className="flex-1 px-3.5 py-2 text-[14px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-[14px] font-medium text-[#343630] bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]"
                      >
                        Add
                      </button>
                    </form>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRACTICAL ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Hands-on outputs—PRDs, financial models, and case teardowns.
            </p>
            <button
              type="button"
              onClick={() => setShowAddAssign((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Assignment</span>
            </button>
          </div>

          {showAddAssign && (
            <form
              onSubmit={handleAddAssignmentSubmit}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Assignment Title"
                value={asForm.title}
                onChange={(e) => setAsForm({ ...asForm, title: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={asForm.roadmapId}
                onChange={(e) => setAsForm({ ...asForm, roadmapId: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                {roadmaps.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={asForm.dueDate}
                onChange={(e) => setAsForm({ ...asForm, dueDate: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Artifact note or target deliverable"
                value={asForm.artifactNote}
                onChange={(e) => setAsForm({ ...asForm, artifactNote: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAssign(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl divide-y divide-[#E6E3DA]">
            {assignments.map((a) => {
              const rm = roadmaps.find((r) => r.id === a.roadmapId);
              return (
                <div
                  key={a.id}
                  className="p-5 sm:px-6 flex items-start justify-between gap-4 hover:bg-[#F7F5EF]/60"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleAssignment(a.id)}
                      className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        a.completed
                          ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                          : 'bg-[#FCFBF7] border-[#C9C1D9]'
                      }`}
                    >
                      {a.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <div>
                      <p
                        className={`text-[16px] font-medium ${
                          a.completed ? 'line-through text-[#8B8E83]' : 'text-[#343630]'
                        }`}
                      >
                        {a.title}
                      </p>
                      <p className="text-[13px] text-[#686B61] mt-0.5">
                        {rm ? rm.title : 'General Practice'} · Due{' '}
                        <span className="font-mono tabular-nums">{a.dueDate}</span>
                      </p>
                      {a.artifactNote && (
                        <p className="text-[15px] text-[#4E5148] mt-1.5">{a.artifactNote}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SELF-ASSESSMENT */}
      {tab === 'assessment' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Personal competency ratings (1 = Foundational, 5 = Interview Ready) with reflection notes.
            </p>
            <button
              type="button"
              onClick={() => setShowAddSkill((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Competency</span>
            </button>
          </div>

          {showAddSkill && (
            <form
              onSubmit={handleAddSkillSubmit}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Competency (e.g., B2B SaaS Pricing)"
                value={skillForm.competency}
                onChange={(e) => setSkillForm({ ...skillForm, competency: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Category"
                value={skillForm.category}
                onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Evidence / next step"
                value={skillForm.evidenceNote}
                onChange={(e) => setSkillForm({ ...skillForm, evidenceNote: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSkill(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl divide-y divide-[#E6E3DA]">
            {assessments.map((item) => (
              <div
                key={item.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 flex-1">
                  <p className="text-[13px] text-[#686B61]">
                    {item.category}
                    {item.isDemo ? ' · Sample' : ''}
                  </p>
                  <h3 className="text-[17px] font-medium text-[#343630]">{item.competency}</h3>
                  <input
                    type="text"
                    value={item.evidenceNote}
                    onChange={(e) =>
                      onUpdateAssessment(item.id, { evidenceNote: e.target.value })
                    }
                    className="w-full text-[15px] text-[#4E5148] bg-transparent border-b border-transparent hover:border-[#E6E3DA] focus:border-[#71866C] focus:outline-none py-1"
                  />
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div>
                    <p className="text-[12px] text-[#686B61] mb-1.5">Current Level</p>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => onUpdateAssessment(item.id, { currentLevel: lvl })}
                          className={`w-8 h-8 text-[14px] font-mono rounded-lg border transition-colors ${
                            lvl <= item.currentLevel
                              ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                              : 'bg-[#F7F5EF] border-[#E6E3DA] text-[#54574E] hover:bg-[#E8EDE3]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] text-[#686B61]">Target</p>
                    <p className="font-mono text-[15px] font-medium tabular-nums text-[#343630] mt-2">
                      {item.targetLevel}/5
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
