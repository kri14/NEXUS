import React, { useState } from 'react';
import { CareerModule } from './components/CareerModule';
import { DashboardView } from './components/DashboardView';
import { MbaModule } from './components/MbaModule';
import { NewsModule } from './components/NewsModule';
import { NexusAIView } from './components/NexusAIView';
import { ProductivityModule } from './components/ProductivityModule';
import { ResearchModule } from './components/ResearchModule';
import { Sidebar } from './components/Sidebar';
import { SkillsModule } from './components/SkillsModule';
import { TaskModal } from './components/TaskModal';
import { TopBar } from './components/TopBar';
import { useNexusStore } from './hooks/useNexusStore';
import { getAIProvider } from './services/aiProvider';
import {
  ChatMessage,
  CoreModuleId,
  NavViewId,
  SuggestedAction,
  TaskItem,
} from './types/nexus';

export default function App() {
  const store = useNexusStore();
  const { state } = store;

  const [activeView, setActiveView] = useState<NavViewId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const openTaskCount = state.tasks.filter((t) => t.status !== 'Completed').length;

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (
    data: Omit<TaskItem, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      store.updateTask(existingId, data);
    } else {
      store.addTask(data);
    }
  };

  const handleSendAIPrompt = async (prompt: string) => {
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    store.appendChatMessages([userMsg]);
    setAiLoading(true);

    try {
      const provider = getAIProvider(state.aiConfig);
      const reply = await provider.generateResponse({
        prompt,
        history: state.chatMessages,
        workspace: state,
      });

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        timestamp: new Date().toISOString(),
        classifiedModule: reply.classifiedModule,
        confidenceLabel: reply.confidenceLabel,
        actionItems: reply.actionItems,
        clarifyingQuestions: reply.clarifyingQuestions,
        suggestedActions: reply.suggestedActions,
        providerLabel: reply.providerLabel,
        errorNote: reply.errorNote,
      };
      store.appendChatMessages([assistantMsg]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestedAction = (messageId: string, action: SuggestedAction) => {
    if (action.type === 'create_task' && action.taskDraft) {
      store.addTask({
        ...action.taskDraft,
        status: 'Todo',
        isDemo: false,
      });
      store.markSuggestedActionApplied(messageId, action.id);
    }
  };

  const defaultTaskModule: CoreModuleId =
    activeView === 'dashboard' || activeView === 'ai' ? 'productivity' : activeView;

  return (
    <div className="min-h-screen flex bg-[#F7F5EF] text-[#343630]">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        aiConfig={state.aiConfig}
        openTaskCount={openTaskCount}
        onResetDemo={store.resetToDemo}
        profileName={state.profile.name}
        profileProgram={state.profile.program}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeView={activeView}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenNewTask={handleOpenNewTask}
        />

        <main className="flex-1">
          {activeView === 'dashboard' && (
            <DashboardView
              state={state}
              isAiLoading={aiLoading}
              onNavigate={setActiveView}
              onToggleTask={store.toggleTaskComplete}
              onEditTask={handleEditTask}
              onDeleteTask={store.deleteTask}
              onOpenNewTask={handleOpenNewTask}
              onUpdateProject={store.updateProject}
              onSendPrompt={handleSendAIPrompt}
              onApplySuggestedAction={handleApplySuggestedAction}
              onResetDemo={store.resetToDemo}
              onClearBlank={store.clearAllToBlank}
            />
          )}

          {activeView === 'ai' && (
            <NexusAIView
              state={state}
              isLoading={aiLoading}
              onSendMessage={handleSendAIPrompt}
              onApplySuggestedAction={handleApplySuggestedAction}
              onNavigate={setActiveView}
              onUpdateAIConfig={store.updateAIConfig}
              onClearChat={store.clearChat}
            />
          )}

          {activeView === 'career' && (
            <CareerModule
              applications={state.applications}
              companyResearch={state.companyResearch}
              interviewQuestions={state.interviewQuestions}
              onAddApplication={store.addApplication}
              onUpdateApplication={store.updateApplication}
              onDeleteApplication={store.deleteApplication}
              onAddCompanyResearch={store.addCompanyResearch}
              onDeleteCompanyResearch={store.deleteCompanyResearch}
              onAddInterviewQuestion={store.addInterviewQuestion}
              onUpdateInterviewQuestion={store.updateInterviewQuestion}
              onDeleteInterviewQuestion={store.deleteInterviewQuestion}
            />
          )}

          {activeView === 'mba' && (
            <MbaModule
              courses={state.courses}
              caseCompetitions={state.caseCompetitions}
              networkingContacts={state.networkingContacts}
              onAddCourse={store.addCourse}
              onUpdateCourse={store.updateCourse}
              onDeleteCourse={store.deleteCourse}
              onAddCaseComp={store.addCaseComp}
              onUpdateCaseComp={store.updateCaseComp}
              onDeleteCaseComp={store.deleteCaseComp}
              onAddContact={store.addContact}
              onUpdateContact={store.updateContact}
              onDeleteContact={store.deleteContact}
            />
          )}

          {activeView === 'productivity' && (
            <ProductivityModule
              tasks={state.tasks}
              projects={state.projects}
              weeklyReflection={state.weeklyReflection}
              onUpdateReflection={store.setWeeklyReflection}
              onToggleTask={store.toggleTaskComplete}
              onUpdateTask={store.updateTask}
              onEditTask={handleEditTask}
              onDeleteTask={store.deleteTask}
              onOpenNewTask={handleOpenNewTask}
              onAddProject={store.addProject}
              onUpdateProject={store.updateProject}
              onDeleteProject={store.deleteProject}
            />
          )}

          {activeView === 'news' && (
            <NewsModule
              newsBriefs={state.newsBriefs}
              onAddNewsBrief={store.addNewsBrief}
              onDeleteNewsBrief={store.deleteNewsBrief}
            />
          )}

          {activeView === 'skills' && (
            <SkillsModule
              roadmaps={state.roadmaps}
              assignments={state.assignments}
              assessments={state.skillAssessments}
              onToggleGoal={store.toggleRoadmapGoal}
              onAddGoal={store.addRoadmapGoal}
              onAddRoadmap={store.addRoadmap}
              onToggleAssignment={store.toggleAssignment}
              onAddAssignment={store.addAssignment}
              onUpdateAssessment={store.updateAssessment}
              onAddAssessment={store.addAssessment}
            />
          )}

          {activeView === 'research' && (
            <ResearchModule
              deliverables={state.deliverables}
              onAddDeliverable={store.addDeliverable}
              onUpdateDeliverable={store.updateDeliverable}
              onDeleteDeliverable={store.deleteDeliverable}
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        defaultModule={defaultTaskModule}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
}
