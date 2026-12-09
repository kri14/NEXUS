import { Check, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { MODULE_META } from '../data/demoData';
import {
  CoreModuleId,
  PlanningBucket,
  PriorityLevel,
  ProjectItem,
  TaskItem,
  TaskStatus,
} from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface ProductivityModuleProps {
  tasks: TaskItem[];
  projects: ProjectItem[];
  weeklyReflection: string;
  onUpdateReflection: (text: string) => void;
  onToggleTask: (id: string) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => void;
  onOpenNewTask: () => void;
  onAddProject: (proj: Omit<ProjectItem, 'id'>) => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
  onDeleteProject: (id: string) => void;
}

type ProductivityTab = 'tasks' | 'planner' | 'projects';

export const ProductivityModule: React.FC<ProductivityModuleProps> = ({
  tasks,
  projects,
  weeklyReflection,
  onUpdateReflection,
  onToggleTask,
  onUpdateTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
}) => {
  const [tab, setTab] = useState<ProductivityTab>('tasks');
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'All' | CoreModuleId>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | PriorityLevel>('All');

  const [showAddProject, setShowAddProject] = useState(false);
  const [projForm, setProjForm] = useState({
    title: '',
    module: 'productivity' as CoreModuleId,
    targetDate: '2026-12-24',
    nextMilestone: '',
    summary: '',
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const mMod = moduleFilter === 'All' || t.module === moduleFilter;
      const mStat = statusFilter === 'All' || t.status === statusFilter;
      const mPri = priorityFilter === 'All' || t.priority === priorityFilter;
      const mSearch =
        !search.trim() ||
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.notes.toLowerCase().includes(search.toLowerCase());
      return mMod && mStat && mPri && mSearch;
    });
  }, [tasks, moduleFilter, statusFilter, priorityFilter, search]);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projForm.title.trim()) return;
    onAddProject({
      ...projForm,
      title: projForm.title.trim(),
      progress: 0,
      status: 'Active',
      isDemo: false,
    });
    setProjForm({
      title: '',
      module: 'productivity',
      targetDate: '2026-12-24',
      nextMilestone: '',
      summary: '',
    });
    setShowAddProject(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E6E3DA]">
        <div className="space-y-2">
          <h1 className="font-serif-display text-3xl font-medium text-[#343630]">
            Personal Productivity
          </h1>
          <p className="text-[16px] text-[#54574E] leading-relaxed max-w-2xl">
            Organize your tasks, plan today and this week thoughtfully, and shepherd ongoing projects forward.
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl gap-1 shrink-0">
          {(
            [
              ['tasks', 'Tasks & Priorities'],
              ['planner', 'Weekly Planner'],
              ['projects', 'Projects'],
            ] as [ProductivityTab, string][]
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

      {/* TAB 1: TASKS */}
      {tab === 'tasks' && (
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-[#787B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full pl-10 pr-4 py-2.5 text-[15px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                />
              </div>

              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value as 'All' | CoreModuleId)}
                className="px-3 py-2.5 text-[14px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl text-[#343630]"
              >
                <option value="All">All Spaces</option>
                {(Object.keys(MODULE_META) as CoreModuleId[]).map((m) => (
                  <option key={m} value={m}>
                    {MODULE_META[m].shortLabel}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | TaskStatus)}
                className="px-3 py-2.5 text-[14px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl text-[#343630]"
              >
                <option value="All">All Statuses</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'All' | PriorityLevel)}
                className="px-3 py-2.5 text-[14px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl text-[#343630]"
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenNewTask}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </button>
          </div>

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl overflow-hidden">
            {filteredTasks.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <BotanicalIllustration variant="empty-sanctuary" className="w-44 mx-auto" />
                <p className="text-[16px] text-[#54574E]">No tasks match these filters.</p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E3DA]">
                {filteredTasks.map((task) => {
                  const done = task.status === 'Completed';
                  return (
                    <li
                      key={task.id}
                      className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F7F5EF]/60"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={
                            done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`
                          }
                          className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            done
                              ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                              : 'bg-[#FCFBF7] border-[#C9C1D9] hover:border-[#71866C]'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>

                        <div className="min-w-0">
                          <p
                            className={`text-[16px] font-medium ${
                              done ? 'line-through text-[#8B8E83]' : 'text-[#343630]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-1 text-[13px] text-[#686B61]">
                            {MODULE_META[task.module].label} · {task.priority} · Due{' '}
                            <span className="font-mono tabular-nums">{task.dueDate}</span> ·{' '}
                            <span className="font-mono tabular-nums">{task.estimatedMinutes}m</span>
                            {task.isDemo ? ' · Sample' : ''}
                          </p>
                          {task.notes && (
                            <p className="text-[15px] text-[#4E5148] mt-1.5">{task.notes}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                        <select
                          aria-label={`Plan window for ${task.title}`}
                          value={task.bucket}
                          onChange={(e) =>
                            onUpdateTask(task.id, {
                              bucket: e.target.value as PlanningBucket,
                            })
                          }
                          className="px-3 py-1.5 text-[14px] bg-[#E8EDE3]/60 border border-[#E6E3DA] rounded-xl text-[#343630]"
                        >
                          <option value="Today">Today</option>
                          <option value="This Week">This Week</option>
                          <option value="Later">Later</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          aria-label={`Edit ${task.title}`}
                          className="p-2 rounded-xl text-[#787B70] hover:text-[#343630] hover:bg-[#E8EDE3]/60"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="p-2 rounded-xl text-[#787B70] hover:text-[#9F4A3B] hover:bg-[#EBCDBB]/40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WEEKLY PLANNER */}
      {tab === 'planner' && (
        <div className="space-y-7">
          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6">
            <label
              htmlFor="weekly-focus-note"
              className="block font-serif-display text-lg font-medium text-[#343630] mb-2"
            >
              Weekly Intention & Reminders
            </label>
            <textarea
              id="weekly-focus-note"
              rows={2}
              value={weeklyReflection}
              onChange={(e) => onUpdateReflection(e.target.value)}
              placeholder="Write your gentle priorities and non-negotiables for the week..."
              className="w-full p-4 text-[16px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {(['Today', 'This Week', 'Later'] as PlanningBucket[]).map((bucket) => {
              const bucketTasks = tasks.filter((t) => t.bucket === bucket);
              const totalMins = bucketTasks
                .filter((t) => t.status !== 'Completed')
                .reduce((sum, t) => sum + t.estimatedMinutes, 0);

              return (
                <section
                  key={bucket}
                  className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl flex flex-col"
                >
                  <div className="px-5 py-4 border-b border-[#E6E3DA] flex items-center justify-between">
                    <h2 className="font-serif-display text-lg font-medium text-[#343630]">
                      {bucket}
                    </h2>
                    <span className="font-mono text-[13px] tabular-nums text-[#686B61]">
                      {bucketTasks.length} · {totalMins}m
                    </span>
                  </div>

                  <div className="p-4 space-y-3 flex-1">
                    {bucketTasks.length === 0 ? (
                      <p className="text-[14px] text-[#787B70] text-center py-8">
                        Nothing scheduled here.
                      </p>
                    ) : (
                      bucketTasks.map((task) => {
                        const done = task.status === 'Completed';
                        return (
                          <div
                            key={task.id}
                            className="p-4 bg-[#F7F5EF]/70 border border-[#E6E3DA] rounded-xl space-y-2.5"
                          >
                            <div className="flex items-start gap-2.5">
                              <button
                                type="button"
                                onClick={() => onToggleTask(task.id)}
                                className={`mt-1 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                  done
                                    ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                                    : 'bg-[#FCFBF7] border-[#C9C1D9]'
                                }`}
                              >
                                {done && <Check className="w-3 h-3" />}
                              </button>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-[15px] leading-snug ${
                                    done ? 'line-through text-[#8B8E83]' : 'text-[#343630]'
                                  }`}
                                >
                                  {task.title}
                                </p>
                                <p className="text-[13px] text-[#686B61] mt-1 font-mono tabular-nums">
                                  {task.dueDate} · {task.estimatedMinutes}m
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E3DA] text-[12px]">
                              <span className="text-[#686B61]">
                                {MODULE_META[task.module].shortLabel}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {(['Today', 'This Week', 'Later'] as PlanningBucket[])
                                  .filter((b) => b !== bucket)
                                  .map((target) => (
                                    <button
                                      key={target}
                                      type="button"
                                      onClick={() => onUpdateTask(task.id, { bucket: target })}
                                      className="px-2.5 py-1 text-[#54574E] hover:text-[#343630] bg-[#FCFBF7] border border-[#E6E3DA] rounded-lg"
                                    >
                                      → {target}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: PROJECTS */}
      {tab === 'projects' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[15px] text-[#54574E]">
              Multi-week initiatives across academics, placements, and research.
            </p>
            <button
              type="button"
              onClick={() => setShowAddProject((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          </div>

          {showAddProject && (
            <form
              onSubmit={handleCreateProject}
              className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Project Title"
                value={projForm.title}
                onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <select
                value={projForm.module}
                onChange={(e) =>
                  setProjForm({ ...projForm, module: e.target.value as CoreModuleId })
                }
                className="px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              >
                {(Object.keys(MODULE_META) as CoreModuleId[]).map((m) => (
                  <option key={m} value={m}>
                    {MODULE_META[m].label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={projForm.targetDate}
                onChange={(e) => setProjForm({ ...projForm, targetDate: e.target.value })}
                className="px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <input
                type="text"
                placeholder="Next milestone"
                value={projForm.nextMilestone}
                onChange={(e) => setProjForm({ ...projForm, nextMilestone: e.target.value })}
                className="sm:col-span-2 px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddProject(false)}
                  className="px-4 py-2 text-[14px] border border-[#E6E3DA] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl"
                >
                  Save Project
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {projects.map((proj) => (
              <article
                key={proj.id}
                className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] text-[#686B61]">
                      {MODULE_META[proj.module].label} · Target{' '}
                      <span className="font-mono tabular-nums">{proj.targetDate}</span>
                      {proj.isDemo ? ' · Sample' : ''}
                    </p>
                    <h2 className="font-serif-display text-xl font-medium text-[#343630] mt-1">
                      {proj.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    aria-label={`Delete ${proj.title}`}
                    className="p-2 text-[#787B70] hover:text-[#9F4A3B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {proj.summary && (
                  <p className="text-[15px] text-[#4E5148] leading-relaxed">{proj.summary}</p>
                )}

                <div>
                  <div className="flex items-center justify-between text-[14px] mb-1.5">
                    <span className="text-[#686B61]">Progress</span>
                    <span className="font-mono font-medium tabular-nums text-[#5A6D55]">
                      {proj.progress}%
                    </span>
                  </div>
                  <div className="h-2 bg-[#E8EDE3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#71866C] rounded-full"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E6E3DA] flex items-center justify-between gap-3">
                  <input
                    type="text"
                    aria-label={`Next milestone for ${proj.title}`}
                    value={proj.nextMilestone}
                    onChange={(e) =>
                      onUpdateProject(proj.id, { nextMilestone: e.target.value })
                    }
                    className="flex-1 text-[14px] text-[#4E5148] bg-transparent border-b border-transparent hover:border-[#E6E3DA] focus:border-[#71866C] focus:outline-none py-1"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject(proj.id, { progress: Math.max(0, proj.progress - 10) })
                      }
                      className="px-2.5 py-1 text-[13px] font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                    >
                      -10%
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject(proj.id, { progress: Math.min(100, proj.progress + 10) })
                      }
                      className="px-2.5 py-1 text-[13px] font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                    >
                      +10%
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
