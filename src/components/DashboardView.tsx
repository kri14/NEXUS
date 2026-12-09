import {
  ArrowRight,
  Check,
  Edit2,
  Plus,
  Send,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { MODULE_META } from '../data/demoData';
import {
  NavViewId,
  NexusWorkspaceState,
  ProjectItem,
  SuggestedAction,
  TaskItem,
} from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface DashboardViewProps {
  state: NexusWorkspaceState;
  isAiLoading: boolean;
  onNavigate: (view: NavViewId) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (id: string) => void;
  onOpenNewTask: () => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
  onSendPrompt: (prompt: string) => void;
  onApplySuggestedAction: (messageId: string, action: SuggestedAction) => void;
  onResetDemo: () => void;
  onClearBlank: () => void;
}

interface UnifiedDeadline {
  id: string;
  title: string;
  date: string;
  category: string;
  targetView: NavViewId;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 12 && hour < 17) return "Good afternoon. Let's keep things calm and steady.";
  if (hour >= 17) return "Good evening. Let's wrap up with clarity.";
  return "Good morning. Let's make today count.";
}

const SIMPLE_SUGGESTIONS = [
  'Help me prioritize my tasks for today between DMS classes and placement prep',
  'Draft talking points linking my software engineering work to Atlassian APM',
  'Outline a clean 3-slide structure for the EV fleet case competition',
  'Suggest a focused 1-hour DCF valuation study block for this evening',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  isAiLoading,
  onNavigate,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  onUpdateProject,
  onSendPrompt,
  onApplySuggestedAction,
  onResetDemo,
  onClearBlank,
}) => {
  const [promptInput, setPromptInput] = useState('');

  const hasDemoItems = useMemo(
    () =>
      state.tasks.some((t) => t.isDemo) ||
      state.applications.some((a) => a.isDemo) ||
      state.courses.some((c) => c.isDemo),
    [state.tasks, state.applications, state.courses]
  );

  const todaysPriorities = useMemo(() => {
    const filtered = state.tasks.filter(
      (t) => t.bucket === 'Today' || (t.priority === 'High' && t.status !== 'Completed')
    );
    return filtered.sort((a, b) => {
      if (a.status === 'Completed' && b.status !== 'Completed') return 1;
      if (a.status !== 'Completed' && b.status === 'Completed') return -1;
      const pWeight = { High: 0, Medium: 1, Low: 2 };
      return pWeight[a.priority] - pWeight[b.priority];
    });
  }, [state.tasks]);

  const upcomingDeadlines = useMemo(() => {
    const items: UnifiedDeadline[] = [];

    state.tasks
      .filter((t) => t.status !== 'Completed')
      .forEach((t) =>
        items.push({
          id: `dl-task-${t.id}`,
          title: t.title,
          date: t.dueDate,
          category: MODULE_META[t.module].shortLabel,
          targetView: t.module,
        })
      );

    state.applications
      .filter((a) => a.status !== 'Closed' && a.status !== 'Offer')
      .forEach((a) =>
        items.push({
          id: `dl-app-${a.id}`,
          title: `${a.company} — ${a.role}`,
          date: a.deadline,
          category: `Career · ${a.status}`,
          targetView: 'career',
        })
      );

    state.caseCompetitions
      .filter((c) => c.stage !== 'Completed')
      .forEach((c) =>
        items.push({
          id: `dl-cc-${c.id}`,
          title: c.name,
          date: c.deadline,
          category: 'Case Comp',
          targetView: 'mba',
        })
      );

    state.courses.forEach((c) =>
      items.push({
        id: `dl-course-${c.id}`,
        title: `${c.code} ${c.title} Exam`,
        date: c.nextExamDate,
        category: 'MBA Exam',
        targetView: 'mba',
      })
    );

    state.deliverables
      .filter((d) => d.status !== 'Final')
      .forEach((d) =>
        items.push({
          id: `dl-del-${d.id}`,
          title: d.title,
          date: d.targetDate,
          category: d.format,
          targetView: 'research',
        })
      );

    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  }, [state.tasks, state.applications, state.caseCompetitions, state.courses, state.deliverables]);

  // One small suggested next step computed gently from real open state
  const suggestedNextStep = useMemo(() => {
    const openHigh = todaysPriorities.find((t) => t.status !== 'Completed');
    if (openHigh) {
      return {
        label: openHigh.title,
        context: `${MODULE_META[openHigh.module].label} · Due ${openHigh.dueDate} · ${openHigh.estimatedMinutes} min`,
        taskId: openHigh.id,
        targetView: openHigh.module as NavViewId,
      };
    }
    const nextDeadline = upcomingDeadlines[0];
    if (nextDeadline) {
      return {
        label: `Review ${nextDeadline.title}`,
        context: `${nextDeadline.category} · Due ${nextDeadline.date}`,
        taskId: null,
        targetView: nextDeadline.targetView,
      };
    }
    return null;
  }, [todaysPriorities, upcomingDeadlines]);

  const recentMessages = useMemo(() => state.chatMessages.slice(-4), [state.chatMessages]);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim() || isAiLoading) return;
    onSendPrompt(promptInput.trim());
    setPromptInput('');
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-12">
      {/* Welcome Sanctuary Header with Sleeping Cat & Botanical Plant */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#E6E3DA]">
        <div className="space-y-3 max-w-2xl">
          <p className="text-[14px] text-[#686B61]">
            NEXUS · {state.profile.name}
          </p>
          <h1 className="font-serif-display text-3xl sm:text-[40px] font-medium tracking-tight text-[#343630] leading-[1.18] headline-balance">
            {getTimeGreeting()}
          </h1>
          <p className="text-[17px] text-[#54574E] leading-relaxed">
            Your ideas, goals and plans, all in one place.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-4 text-[13px] text-[#686B61]">
            <span>
              {hasDemoItems ? 'Includes sample demonstration data' : 'Personal workspace'}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onResetDemo}
              className="hover:text-[#343630] underline decoration-[#E6E3DA] underline-offset-4 transition-colors"
            >
              Restore Demo Data
            </button>
            <button
              type="button"
              onClick={onClearBlank}
              className="hover:text-[#343630] underline decoration-[#E6E3DA] underline-offset-4 transition-colors"
            >
              Clear to Blank
            </button>
          </div>
        </div>

        <div className="shrink-0 flex justify-center md:justify-end">
          <BotanicalIllustration
            variant="sleeping-cat"
            className="w-44 sm:w-52 h-auto"
          />
        </div>
      </section>

      {/* Central Focus: Large, Welcoming Conversational AI Area */}
      <section aria-label="NEXUS Assistant conversation" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BotanicalIllustration
              variant="mascot-cat"
              className="w-9 h-9 rounded-full shrink-0"
            />
            <div>
              <h2 className="font-serif-display text-xl font-medium text-[#343630]">
                Talk with NEXUS
              </h2>
              <p className="text-[13px] text-[#686B61]">
                {state.aiConfig.mode === 'ollama'
                  ? `Connected to Ollama (${state.aiConfig.ollamaModel})`
                  : 'Local structured assistant · Ready for Ollama'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ai')}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#5A6D55] hover:text-[#343630] transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Full chat & Ollama settings</span>
          </button>
        </div>

        <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-5 sm:p-7 space-y-6 shadow-[0_2px_12px_rgba(52,54,48,0.03)]">
          {/* Conversation thread */}
          <div className="space-y-5 max-h-[420px] overflow-y-auto pr-1">
            {recentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-xl bg-[#E8EDE3] text-[#343630] rounded-2xl px-5 py-3.5 text-[16px] leading-relaxed">
                    {msg.content}
                  </div>
                ) : (
                  <div className="max-w-2xl w-full flex items-start gap-3.5">
                    <BotanicalIllustration
                      variant="mascot-cat"
                      className="w-8 h-8 rounded-full shrink-0 mt-1 hidden sm:block"
                    />
                    <div className="flex-1 space-y-3.5 bg-[#F7F5EF]/70 border border-[#E6E3DA] rounded-2xl p-5">
                      {msg.classifiedModule && (
                        <p className="text-[13px] text-[#686B61]">
                          Routed to <span className="font-medium text-[#5A6D55]">{MODULE_META[msg.classifiedModule].label}</span>
                        </p>
                      )}

                      <p className="text-[16px] text-[#343630] leading-[1.68] whitespace-pre-line">
                        {msg.content}
                      </p>

                      {msg.actionItems && msg.actionItems.length > 0 && (
                        <ul className="space-y-1.5 text-[15px] text-[#4E5148] list-disc pl-5 pt-1">
                          {msg.actionItems.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      )}

                      {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                        <div className="pt-2 border-t border-[#E6E3DA] space-y-1.5">
                          <p className="text-[13px] font-medium text-[#686B61]">
                            To tailor this further:
                          </p>
                          {msg.clarifyingQuestions.map((q, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPromptInput(q)}
                              className="block text-left text-[15px] text-[#5A6D55] hover:text-[#343630] underline decoration-[#C9C1D9] underline-offset-4"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          {msg.suggestedActions.map((act) =>
                            act.type === 'create_task' ? (
                              <button
                                key={act.id}
                                type="button"
                                disabled={act.applied}
                                onClick={() => onApplySuggestedAction(msg.id, act)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[14px] font-medium rounded-xl border transition-colors ${
                                  act.applied
                                    ? 'bg-[#E8EDE3] text-[#5A6D55] border-[#E6E3DA]'
                                    : 'bg-[#71866C] text-[#FCFBF7] border-[#71866C] hover:bg-[#5A6D55]'
                                }`}
                              >
                                {act.applied ? (
                                  <>
                                    <Check className="w-4 h-4" />
                                    <span>Added to plan</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-4 h-4" />
                                    <span>{act.label}</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <button
                                key={act.id}
                                type="button"
                                onClick={() => onNavigate(act.module)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[14px] font-medium text-[#343630] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]/50"
                              >
                                <span>{act.label}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isAiLoading && (
              <div className="flex items-center gap-3 text-[15px] text-[#686B61] py-2">
                <BotanicalIllustration variant="mascot-cat" className="w-7 h-7 rounded-full" />
                <span>Thinking quietly through your workspace...</span>
              </div>
            )}
          </div>

          {/* Message Input */}
          <form onSubmit={handleChatSubmit} className="pt-2 border-t border-[#E6E3DA] space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask anything — plan your day, prepare an interview, or organize a case deck..."
                className="flex-1 px-4 py-3.5 text-[16px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] placeholder:text-[#7E8176] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              />
              <button
                type="submit"
                disabled={isAiLoading || !promptInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[15px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>

            {/* Suggested prompts as simple, inviting text suggestions */}
            <div className="space-y-1.5">
              <p className="text-[13px] text-[#787B70]">Try asking:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                {SIMPLE_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setPromptInput(suggestion)}
                    className="text-left text-[14px] text-[#54574E] hover:text-[#5A6D55] py-0.5 transition-colors truncate"
                  >
                    → {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* One Small Suggested Next Step */}
      {suggestedNextStep && (
        <section
          aria-label="Suggested next step"
          className="bg-[#E8EDE3]/65 border border-[#E6E3DA] rounded-2xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-[13px] font-medium text-[#5A6D55]">Gentle Next Step</p>
            <p className="text-[17px] font-medium text-[#343630]">{suggestedNextStep.label}</p>
            <p className="text-[14px] text-[#686B61]">{suggestedNextStep.context}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {suggestedNextStep.taskId && (
              <button
                type="button"
                onClick={() => onToggleTask(suggestedNextStep.taskId!)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Mark Done</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate(suggestedNextStep.targetView)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium text-[#343630] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl hover:bg-[#F7F5EF] transition-colors"
            >
              <span>Open Space</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Calm, Uncluttered Summary Below: Today's Priorities | Deadlines & Active Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
        {/* Today's Priorities (7 cols) */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-medium text-[#343630]">
              Today’s Priorities
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onOpenNewTask}
                className="inline-flex items-center gap-1 text-[14px] font-medium text-[#5A6D55] hover:text-[#343630]"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('productivity')}
                className="text-[14px] text-[#686B61] hover:text-[#343630]"
              >
                View all
              </button>
            </div>
          </div>

          <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl overflow-hidden">
            {todaysPriorities.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <BotanicalIllustration
                  variant="empty-sanctuary"
                  className="w-44 mx-auto"
                />
                <p className="text-[16px] text-[#54574E]">
                  Your priority list is open and peaceful.
                </p>
                <button
                  type="button"
                  onClick={onOpenNewTask}
                  className="px-4 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55]"
                >
                  Add a priority for today
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E3DA]">
                {todaysPriorities.map((task) => {
                  const done = task.status === 'Completed';
                  return (
                    <li
                      key={task.id}
                      className="px-5 py-4 flex items-start justify-between gap-4 hover:bg-[#F7F5EF]/60 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          aria-label={
                            done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`
                          }
                          className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-[#71866C] border-[#71866C] text-[#FCFBF7]'
                              : 'bg-[#FCFBF7] border-[#C9C1D9] hover:border-[#71866C]'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`text-[16px] leading-snug ${
                              done ? 'line-through text-[#8B8E83]' : 'text-[#343630]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-1 text-[13px] text-[#686B61]">
                            {MODULE_META[task.module].shortLabel} · {task.priority} ·{' '}
                            <span className="font-mono tabular-nums">{task.dueDate}</span>
                            {task.isDemo ? ' · Sample' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          aria-label={`Edit ${task.title}`}
                          className="p-1.5 rounded-lg text-[#787B70] hover:text-[#343630] hover:bg-[#E8EDE3]/60"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="p-1.5 rounded-lg text-[#787B70] hover:text-[#9F4A3B] hover:bg-[#EBCDBB]/40"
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
        </section>

        {/* Deadlines & Active Projects (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          <section className="space-y-4">
            <h2 className="font-serif-display text-2xl font-medium text-[#343630]">
              Upcoming Deadlines
            </h2>
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl overflow-hidden">
              {upcomingDeadlines.length === 0 ? (
                <p className="p-6 text-[15px] text-[#686B61]">
                  No upcoming deadlines recorded.
                </p>
              ) : (
                <ul className="divide-y divide-[#E6E3DA]">
                  {upcomingDeadlines.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onNavigate(item.targetView)}
                        className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F7F5EF]/60 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-[15px] font-medium text-[#343630] truncate">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-[#686B61] mt-0.5 truncate">
                            {item.category}
                          </p>
                        </div>
                        <span className="font-mono text-[13px] tabular-nums text-[#5A6D55] shrink-0">
                          {item.date}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-medium text-[#343630]">
                Active Projects
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('productivity')}
                className="text-[14px] text-[#686B61] hover:text-[#343630]"
              >
                Manage
              </button>
            </div>
            <div className="bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl divide-y divide-[#E6E3DA]">
              {state.projects.length === 0 ? (
                <p className="p-6 text-[15px] text-[#686B61]">
                  No active projects right now.
                </p>
              ) : (
                state.projects.map((proj) => (
                  <div key={proj.id} className="px-5 py-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[15px] font-medium text-[#343630]">{proj.title}</p>
                      <span className="font-mono text-[13px] tabular-nums text-[#5A6D55] shrink-0">
                        {proj.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#E8EDE3] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#71866C] rounded-full"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[13px] text-[#686B61]">
                      <span className="truncate">{proj.nextMilestone}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject(proj.id, {
                              progress: Math.max(0, proj.progress - 10),
                            })
                          }
                          aria-label={`Decrease progress for ${proj.title}`}
                          className="px-2 py-0.5 font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                        >
                          -10%
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject(proj.id, {
                              progress: Math.min(100, proj.progress + 10),
                            })
                          }
                          aria-label={`Increase progress for ${proj.title}`}
                          className="px-2 py-0.5 font-mono border border-[#E6E3DA] rounded-lg hover:bg-[#E8EDE3]/50"
                        >
                          +10%
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
