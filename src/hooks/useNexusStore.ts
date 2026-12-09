import { useEffect, useState } from 'react';
import { createBlankState, createDemoState } from '../data/demoData';
import {
  AIConfig,
  CareerApplication,
  CaseCompetition,
  ChatMessage,
  CompanyResearch,
  DeliverableItem,
  InterviewQuestion,
  MbaCourse,
  NetworkingContact,
  NewsBrief,
  NexusWorkspaceState,
  PracticalAssignment,
  ProjectItem,
  SkillAssessment,
  SkillRoadmap,
  TaskItem,
} from '../types/nexus';

const STORAGE_KEY = 'nexus_chief_of_staff_state_v1';

function loadInitialState(): NexusWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDemoState();
    const parsed = JSON.parse(raw) as Partial<NexusWorkspaceState>;
    const fallback = createDemoState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      aiConfig: { ...fallback.aiConfig, ...(parsed.aiConfig ?? {}) },
    };
  } catch {
    return createDemoState();
  }
}

export function useNexusStore() {
  const [state, setState] = useState<NexusWorkspaceState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Workspace resets
  const resetToDemo = () => setState(createDemoState());
  const clearAllToBlank = () => setState(createBlankState());

  // Tasks CRUD
  const addTask = (task: Omit<TaskItem, 'id' | 'createdAt'>) => {
    const newTask: TaskItem = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    return newTask;
  };

  const updateTask = (id: string, patch: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const toggleTaskComplete = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'Completed' ? 'Todo' : 'Completed' }
          : t
      ),
    }));
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  // Projects CRUD
  const addProject = (project: Omit<ProjectItem, 'id'>) => {
    const item: ProjectItem = { ...project, id: `proj-${Date.now()}` };
    setState((prev) => ({ ...prev, projects: [item, ...prev.projects] }));
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProject = (id: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  // Weekly reflection
  const setWeeklyReflection = (text: string) => {
    setState((prev) => ({ ...prev, weeklyReflection: text }));
  };

  // Career CRUD
  const addApplication = (app: Omit<CareerApplication, 'id'>) => {
    setState((prev) => ({
      ...prev,
      applications: [{ ...app, id: `app-${Date.now()}` }, ...prev.applications],
    }));
  };

  const updateApplication = (id: string, patch: Partial<CareerApplication>) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const deleteApplication = (id: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  };

  const addCompanyResearch = (item: Omit<CompanyResearch, 'id'>) => {
    setState((prev) => ({
      ...prev,
      companyResearch: [{ ...item, id: `cr-${Date.now()}` }, ...prev.companyResearch],
    }));
  };

  const deleteCompanyResearch = (id: string) => {
    setState((prev) => ({
      ...prev,
      companyResearch: prev.companyResearch.filter((c) => c.id !== id),
    }));
  };

  const addInterviewQuestion = (q: Omit<InterviewQuestion, 'id'>) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: [{ ...q, id: `iq-${Date.now()}` }, ...prev.interviewQuestions],
    }));
  };

  const updateInterviewQuestion = (id: string, patch: Partial<InterviewQuestion>) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: prev.interviewQuestions.map((q) =>
        q.id === id ? { ...q, ...patch } : q
      ),
    }));
  };

  const deleteInterviewQuestion = (id: string) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: prev.interviewQuestions.filter((q) => q.id !== id),
    }));
  };

  // MBA Command Centre CRUD
  const addCourse = (course: Omit<MbaCourse, 'id'>) => {
    setState((prev) => ({
      ...prev,
      courses: [{ ...course, id: `course-${Date.now()}` }, ...prev.courses],
    }));
  };

  const updateCourse = (id: string, patch: Partial<MbaCourse>) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const deleteCourse = (id: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  };

  const addCaseComp = (comp: Omit<CaseCompetition, 'id'>) => {
    setState((prev) => ({
      ...prev,
      caseCompetitions: [{ ...comp, id: `cc-${Date.now()}` }, ...prev.caseCompetitions],
    }));
  };

  const updateCaseComp = (id: string, patch: Partial<CaseCompetition>) => {
    setState((prev) => ({
      ...prev,
      caseCompetitions: prev.caseCompetitions.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const deleteCaseComp = (id: string) => {
    setState((prev) => ({
      ...prev,
      caseCompetitions: prev.caseCompetitions.filter((c) => c.id !== id),
    }));
  };

  const addContact = (contact: Omit<NetworkingContact, 'id'>) => {
    setState((prev) => ({
      ...prev,
      networkingContacts: [{ ...contact, id: `nc-${Date.now()}` }, ...prev.networkingContacts],
    }));
  };

  const updateContact = (id: string, patch: Partial<NetworkingContact>) => {
    setState((prev) => ({
      ...prev,
      networkingContacts: prev.networkingContacts.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    }));
  };

  const deleteContact = (id: string) => {
    setState((prev) => ({
      ...prev,
      networkingContacts: prev.networkingContacts.filter((c) => c.id !== id),
    }));
  };

  // News Briefs CRUD
  const addNewsBrief = (brief: Omit<NewsBrief, 'id'>) => {
    setState((prev) => ({
      ...prev,
      newsBriefs: [{ ...brief, id: `nb-${Date.now()}` }, ...prev.newsBriefs],
    }));
  };

  const deleteNewsBrief = (id: string) => {
    setState((prev) => ({
      ...prev,
      newsBriefs: prev.newsBriefs.filter((n) => n.id !== id),
    }));
  };

  // Skills CRUD
  const toggleRoadmapGoal = (roadmapId: string, goalId: string) => {
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.map((rm) =>
        rm.id === roadmapId
          ? {
              ...rm,
              goals: rm.goals.map((g) =>
                g.id === goalId ? { ...g, completed: !g.completed } : g
              ),
            }
          : rm
      ),
    }));
  };

  const addRoadmapGoal = (roadmapId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      roadmaps: prev.roadmaps.map((rm) =>
        rm.id === roadmapId
          ? {
              ...rm,
              goals: [...rm.goals, { id: `g-${Date.now()}`, text, completed: false }],
            }
          : rm
      ),
    }));
  };

  const addRoadmap = (roadmap: Omit<SkillRoadmap, 'id'>) => {
    setState((prev) => ({
      ...prev,
      roadmaps: [{ ...roadmap, id: `rm-${Date.now()}` }, ...prev.roadmaps],
    }));
  };

  const toggleAssignment = (id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id ? { ...a, completed: !a.completed } : a
      ),
    }));
  };

  const addAssignment = (item: Omit<PracticalAssignment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      assignments: [{ ...item, id: `as-${Date.now()}` }, ...prev.assignments],
    }));
  };

  const updateAssessment = (id: string, patch: Partial<SkillAssessment>) => {
    setState((prev) => ({
      ...prev,
      skillAssessments: prev.skillAssessments.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    }));
  };

  const addAssessment = (item: Omit<SkillAssessment, 'id'>) => {
    setState((prev) => ({
      ...prev,
      skillAssessments: [{ ...item, id: `sa-${Date.now()}` }, ...prev.skillAssessments],
    }));
  };

  // Research Deliverables CRUD
  const addDeliverable = (item: Omit<DeliverableItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      deliverables: [{ ...item, id: `del-${Date.now()}` }, ...prev.deliverables],
    }));
  };

  const updateDeliverable = (id: string, patch: Partial<DeliverableItem>) => {
    setState((prev) => ({
      ...prev,
      deliverables: prev.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const deleteDeliverable = (id: string) => {
    setState((prev) => ({
      ...prev,
      deliverables: prev.deliverables.filter((d) => d.id !== id),
    }));
  };

  // Chat & AI Config
  const appendChatMessages = (messages: ChatMessage[]) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, ...messages],
    }));
  };

  const markSuggestedActionApplied = (messageId: string, actionId: string) => {
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              suggestedActions: msg.suggestedActions?.map((act) =>
                act.id === actionId ? { ...act, applied: true } : act
              ),
            }
          : msg
      ),
    }));
  };

  const clearChat = () => {
    setState((prev) => ({
      ...prev,
      chatMessages: createDemoState().chatMessages,
    }));
  };

  const updateAIConfig = (patch: Partial<AIConfig>) => {
    setState((prev) => ({
      ...prev,
      aiConfig: { ...prev.aiConfig, ...patch },
    }));
  };

  return {
    state,
    resetToDemo,
    clearAllToBlank,
    addTask,
    updateTask,
    toggleTaskComplete,
    deleteTask,
    addProject,
    updateProject,
    deleteProject,
    setWeeklyReflection,
    addApplication,
    updateApplication,
    deleteApplication,
    addCompanyResearch,
    deleteCompanyResearch,
    addInterviewQuestion,
    updateInterviewQuestion,
    deleteInterviewQuestion,
    addCourse,
    updateCourse,
    deleteCourse,
    addCaseComp,
    updateCaseComp,
    deleteCaseComp,
    addContact,
    updateContact,
    deleteContact,
    addNewsBrief,
    deleteNewsBrief,
    toggleRoadmapGoal,
    addRoadmapGoal,
    addRoadmap,
    toggleAssignment,
    addAssignment,
    updateAssessment,
    addAssessment,
    addDeliverable,
    updateDeliverable,
    deleteDeliverable,
    appendChatMessages,
    markSuggestedActionApplied,
    clearChat,
    updateAIConfig,
  };
}
