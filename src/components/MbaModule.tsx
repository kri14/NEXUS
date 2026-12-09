import { Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { CaseCompetition, MbaCourse, NetworkingContact } from '../types/nexus';

interface MbaModuleProps {
  courses: MbaCourse[];
  caseCompetitions: CaseCompetition[];
  networkingContacts: NetworkingContact[];
  onAddCourse: (c: Omit<MbaCourse, 'id'>) => void;
  onUpdateCourse: (id: string, patch: Partial<MbaCourse>) => void;
  onDeleteCourse: (id: string) => void;
  onAddCaseComp: (cc: Omit<CaseCompetition, 'id'>) => void;
  onUpdateCaseComp: (id: string, patch: Partial<CaseCompetition>) => void;
  onDeleteCaseComp: (id: string) => void;
  onAddContact: (nc: Omit<NetworkingContact, 'id'>) => void;
  onUpdateContact: (id: string, patch: Partial<NetworkingContact>) => void;
  onDeleteContact: (id: string) => void;
}

type MbaTab = 'courses' | 'cases' | 'networking';

export const MbaModule: React.FC<MbaModuleProps> = ({
  courses,
  caseCompetitions,
  networkingContacts,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  onAddCaseComp,
  onUpdateCaseComp,
  onDeleteCaseComp,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const [tab, setTab] = useState<MbaTab>('courses');
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showAddCase, setShowAddCase] = useState(false);
  const [showAddContact, setShowAddContact] = useState(false);

  const [courseForm, setCourseForm] = useState({
    code: '',
    title: '',
    term: 'Term II · Core',
    credits: 3,
    instructor: '',
    attendancePct: 90,
    completedAssignments: 0,
    totalAssignments: 4,
    nextExamDate: '2026-12-28',
    focusTopic: '',
  });

  const [caseForm, setCaseForm] = useState({
    name: '',
    organizer: '',
    role: '',
    stage: 'Registered' as CaseCompetition['stage'],
    deadline: '2026-12-20',
    teamNotes: '',
  });

  const [contactForm, setContactForm] = useState({
    name: '',
    organization: '',
    role: '',
    connectionContext: '',
    lastContacted: '2026-12-09',
    nextFollowUp: '2026-12-16',
    status: 'To Reach Out' as NetworkingContact['status'],
    takeaways: '',
  });

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code.trim() || !courseForm.title.trim()) return;
    onAddCourse({ ...courseForm, isDemo: false });
    setCourseForm({
      code: '',
      title: '',
      term: 'Term II · Core',
      credits: 3,
      instructor: '',
      attendancePct: 90,
      completedAssignments: 0,
      totalAssignments: 4,
      nextExamDate: '2026-12-28',
      focusTopic: '',
    });
    setShowAddCourse(false);
  };

  const handleAddCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseForm.name.trim()) return;
    onAddCaseComp({ ...caseForm, isDemo: false });
    setCaseForm({
      name: '',
      organizer: '',
      role: '',
      stage: 'Registered',
      deadline: '2026-12-20',
      teamNotes: '',
    });
    setShowAddCase(false);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim()) return;
    onAddContact({ ...contactForm, isDemo: false });
    setContactForm({
      name: '',
      organization: '',
      role: '',
      connectionContext: '',
      lastContacted: '2026-12-09',
      nextFollowUp: '2026-12-16',
      status: 'To Reach Out',
      takeaways: '',
    });
    setShowAddContact(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            MBA Command Centre
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            DMS, IIT Delhi courses, examination dates, case competitions, and alumni conversations organized in one quiet place.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1 shrink-0">
          {(
            [
              ['courses', 'Courses & Exams'],
              ['cases', 'Case Comps & Clubs'],
              ['networking', 'Networking & Alumni'],
            ] as [MbaTab, string][]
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

      {/* TAB 1: COURSES */}
      {tab === 'courses' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Keep track of attendance, coursework submissions, and upcoming exams.
            </p>
            <button
              type="button"
              onClick={() => setShowAddCourse((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course</span>
            </button>
          </div>

          {showAddCourse && (
            <form
              onSubmit={handleAddCourse}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Course Code (e.g., MSL710)"
                value={courseForm.code}
                onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                required
                placeholder="Course Title"
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Instructor"
                value={courseForm.instructor}
                onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="date"
                value={courseForm.nextExamDate}
                onChange={(e) => setCourseForm({ ...courseForm, nextExamDate: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Current Focus Topic"
                value={courseForm.focusTopic}
                onChange={(e) => setCourseForm({ ...courseForm, focusTopic: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCourse(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Course
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {courses.map((course) => {
              const pct =
                course.totalAssignments > 0
                  ? Math.round((course.completedAssignments / course.totalAssignments) * 100)
                  : 0;
              return (
                <article
                  key={course.id}
                  className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] text-[#686B61] font-mono">
                        {course.code} · {course.term} · {course.credits} Credits
                        {course.isDemo ? ' · Sample' : ''}
                      </p>
                      <h2 className="font-serif-display text-xl font-medium text-[#343630] mt-1">
                        {course.title}
                      </h2>
                      <p className="text-[14px] text-[#686B61] mt-0.5">{course.instructor}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.id)}
                      aria-label={`Remove ${course.title}`}
                      className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[15px] text-[#4E5148] bg-[#E8EDE3]/50 border border-[#E6E3DA] rounded-xl px-4 py-2.5">
                    Focus: {course.focusTopic || 'General syllabus review'}
                  </p>

                  <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E6E3DA] text-[14px]">
                    <div>
                      <p className="text-[13px] text-[#686B61]">Attendance</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono font-medium tabular-nums text-[#343630]">
                          {course.attendancePct}%
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCourse(course.id, {
                              attendancePct: Math.min(100, course.attendancePct + 2),
                            })
                          }
                          className="px-2 py-0.5 text-[13px] font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[13px] text-[#686B61]">Assignments</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="font-mono font-medium tabular-nums text-[#343630]">
                          {course.completedAssignments}/{course.totalAssignments} ({pct}%)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCourse(course.id, {
                              completedAssignments: Math.min(
                                course.totalAssignments,
                                course.completedAssignments + 1
                              ),
                            })
                          }
                          className="px-2 py-0.5 text-[13px] font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                        >
                          +1
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[13px] text-[#686B61]">Next Exam</p>
                      <p className="mt-1 font-mono font-medium tabular-nums text-[#5A6D55]">
                        {course.nextExamDate}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CASE COMPETITIONS */}
      {tab === 'cases' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Track national case competitions, club initiatives, and team milestones.
            </p>
            <button
              type="button"
              onClick={() => setShowAddCase((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Case / Initiative</span>
            </button>
          </div>

          {showAddCase && (
            <form
              onSubmit={handleAddCase}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Competition or Initiative Name"
                value={caseForm.name}
                onChange={(e) => setCaseForm({ ...caseForm, name: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Organizer / Club"
                value={caseForm.organizer}
                onChange={(e) => setCaseForm({ ...caseForm, organizer: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Your Role"
                value={caseForm.role}
                onChange={(e) => setCaseForm({ ...caseForm, role: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="date"
                value={caseForm.deadline}
                onChange={(e) => setCaseForm({ ...caseForm, deadline: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Team & deliverable notes"
                value={caseForm.teamNotes}
                onChange={(e) => setCaseForm({ ...caseForm, teamNotes: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCase(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Entry
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {caseCompetitions.map((comp) => (
              <div
                key={comp.id}
                className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-[13px] text-[#686B61]">
                    {comp.organizer} · {comp.role}
                    {comp.isDemo ? ' · Sample' : ''}
                  </p>
                  <h2 className="font-serif-display text-xl font-medium text-[#343630]">
                    {comp.name}
                  </h2>
                  <p className="text-[15px] text-[#4E5148]">{comp.teamNotes}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-[12px] text-[#686B61]">Deadline</p>
                    <p className="font-mono text-[14px] tabular-nums text-[#343630]">
                      {comp.deadline}
                    </p>
                  </div>
                  <select
                    aria-label={`Stage for ${comp.name}`}
                    value={comp.stage}
                    onChange={(e) =>
                      onUpdateCaseComp(comp.id, {
                        stage: e.target.value as CaseCompetition['stage'],
                      })
                    }
                    className="px-3.5 py-2 text-[14px] font-medium bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl"
                  >
                    <option value="Registered">Registered</option>
                    <option value="Round 1 Deck">Round 1 Deck</option>
                    <option value="Semi-Final">Semi-Final</option>
                    <option value="National Finalist">National Finalist</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteCaseComp(comp.id)}
                    aria-label={`Delete ${comp.name}`}
                    className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NETWORKING */}
      {tab === 'networking' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Remember key takeaways from DMS alumni chats and placement outreach.
            </p>
            <button
              type="button"
              onClick={() => setShowAddContact((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Contact</span>
            </button>
          </div>

          {showAddContact && (
            <form
              onSubmit={handleAddContact}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Contact Name"
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Organization"
                value={contactForm.organization}
                onChange={(e) =>
                  setContactForm({ ...contactForm, organization: e.target.value })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Role / Batch"
                value={contactForm.role}
                onChange={(e) => setContactForm({ ...contactForm, role: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="date"
                value={contactForm.nextFollowUp}
                onChange={(e) =>
                  setContactForm({ ...contactForm, nextFollowUp: e.target.value })
                }
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Key takeaways or prep notes"
                value={contactForm.takeaways}
                onChange={(e) => setContactForm({ ...contactForm, takeaways: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="sm:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddContact(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Contact
                </button>
              </div>
            </form>
          )}

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl divide-y divide-[#E6E3DA]">
            {networkingContacts.map((c) => (
              <div
                key={c.id}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-[17px] font-medium text-[#343630]">
                    {c.name} · {c.organization}
                  </p>
                  <p className="text-[14px] text-[#686B61]">
                    {c.role} · Follow-up:{' '}
                    <span className="font-mono tabular-nums">{c.nextFollowUp}</span>
                    {c.isDemo ? ' · Sample' : ''}
                  </p>
                  <p className="text-[15px] text-[#4E5148] pt-1">{c.takeaways}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Outreach status for ${c.name}`}
                    value={c.status}
                    onChange={(e) =>
                      onUpdateContact(c.id, {
                        status: e.target.value as NetworkingContact['status'],
                      })
                    }
                    className="px-3.5 py-2 text-[14px] font-medium bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl"
                  >
                    <option value="To Reach Out">To Reach Out</option>
                    <option value="Message Sent">Message Sent</option>
                    <option value="Coffee Chat Scheduled">Coffee Chat Scheduled</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteContact(c.id)}
                    aria-label={`Delete ${c.name}`}
                    className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
