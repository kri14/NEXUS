export type CoreModuleId =
  | 'career'
  | 'mba'
  | 'productivity'
  | 'news'
  | 'skills'
  | 'research';

export type NavViewId = 'dashboard' | 'ai' | CoreModuleId;

export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Todo' | 'In Progress' | 'Completed';
export type PlanningBucket = 'Today' | 'This Week' | 'Later';

export interface TaskItem {
  id: string;
  title: string;
  module: CoreModuleId;
  priority: PriorityLevel;
  dueDate: string; // YYYY-MM-DD
  status: TaskStatus;
  bucket: PlanningBucket;
  estimatedMinutes: number;
  notes: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  module: CoreModuleId;
  targetDate: string;
  progress: number; // 0-100
  nextMilestone: string;
  status: 'Active' | 'On Hold' | 'Completed';
  summary: string;
  isDemo?: boolean;
}

export type ApplicationStatus =
  | 'Researching'
  | 'CV Tailoring'
  | 'Applied'
  | 'Shortlisted'
  | 'Interviewing'
  | 'Offer'
  | 'Closed';

export interface CareerApplication {
  id: string;
  company: string;
  role: string;
  domain: 'Product Management' | 'Strategy Consulting' | 'Tech Program Mgmt' | 'Analytics & AI' | 'General Management';
  location: string;
  compensationNote: string;
  status: ApplicationStatus;
  deadline: string;
  notes: string;
  roundsSummary: string;
  isDemo?: boolean;
}

export interface CompanyResearch {
  id: string;
  company: string;
  sector: string;
  businessModel: string;
  recentMoves: string;
  csMbaAngle: string;
  questionsToAsk: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface InterviewQuestion {
  id: string;
  category: 'Product Sense' | 'Consulting Case' | 'Tech-to-Business' | 'Behavioral (STAR)';
  prompt: string;
  frameworkHint: string;
  draftAnswer: string;
  confidence: 'Needs Work' | 'Drafted' | 'Ready';
  isDemo?: boolean;
}

export interface MbaCourse {
  id: string;
  code: string;
  title: string;
  term: string;
  credits: number;
  instructor: string;
  attendancePct: number;
  completedAssignments: number;
  totalAssignments: number;
  nextExamDate: string;
  focusTopic: string;
  isDemo?: boolean;
}

export interface CaseCompetition {
  id: string;
  name: string;
  organizer: string;
  role: string;
  stage: 'Registered' | 'Round 1 Deck' | 'Semi-Final' | 'National Finalist' | 'Completed';
  deadline: string;
  teamNotes: string;
  isDemo?: boolean;
}

export interface NetworkingContact {
  id: string;
  name: string;
  organization: string;
  role: string;
  connectionContext: string;
  lastContacted: string;
  nextFollowUp: string;
  status: 'To Reach Out' | 'Message Sent' | 'Coffee Chat Scheduled' | 'Completed';
  takeaways: string;
  isDemo?: boolean;
}

export interface NewsBrief {
  id: string;
  title: string;
  region: 'India' | 'Global';
  sector: 'Business' | 'Finance' | 'Consulting' | 'Technology & AI';
  publishedLabel: string;
  sourceNote: string;
  summary: string;
  whyItMatters: string;
  mbaTakeaway: string;
  interviewAngle: string;
  isDemo?: boolean;
}

export interface LearningGoal {
  id: string;
  text: string;
  completed: boolean;
}

export interface PracticalAssignment {
  id: string;
  title: string;
  roadmapId: string;
  dueDate: string;
  completed: boolean;
  artifactNote: string;
}

export interface SkillRoadmap {
  id: string;
  title: string;
  track: 'Product & Tech' | 'Consulting & Strategy' | 'Finance & Analytics';
  targetOutcome: string;
  weeklyHours: number;
  goals: LearningGoal[];
  isDemo?: boolean;
}

export interface SkillAssessment {
  id: string;
  competency: string;
  category: string;
  currentLevel: number; // 1-5
  targetLevel: number; // 1-5
  evidenceNote: string;
  isDemo?: boolean;
}

export interface DeliverableSection {
  id: string;
  heading: string;
  notes: string;
  done: boolean;
}

export interface DeliverableItem {
  id: string;
  title: string;
  format: 'Slide Deck' | 'Research Report' | 'Spreadsheet Model' | 'PDF Brief';
  moduleContext: string;
  status: 'Scoping' | 'Researching' | 'Drafting' | 'Review' | 'Final';
  targetDate: string;
  objective: string;
  sources: string;
  sections: DeliverableSection[];
  isDemo?: boolean;
}

export interface SuggestedAction {
  id: string;
  label: string;
  type: 'create_task' | 'navigate_module';
  module: CoreModuleId;
  taskDraft?: {
    title: string;
    module: CoreModuleId;
    priority: PriorityLevel;
    dueDate: string;
    bucket: PlanningBucket;
    estimatedMinutes: number;
    notes: string;
  };
  applied?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  classifiedModule?: CoreModuleId;
  confidenceLabel?: string;
  actionItems?: string[];
  clarifyingQuestions?: string[];
  suggestedActions?: SuggestedAction[];
  providerLabel?: string;
  errorNote?: string;
}

export type AIProviderMode = 'local-structured' | 'ollama';

export interface AIConfig {
  mode: AIProviderMode;
  ollamaBaseUrl: string;
  ollamaModel: string;
}

export interface NexusWorkspaceState {
  profile: {
    name: string;
    program: string;
    background: string;
    email: string;
  };
  weeklyReflection: string;
  tasks: TaskItem[];
  projects: ProjectItem[];
  applications: CareerApplication[];
  companyResearch: CompanyResearch[];
  interviewQuestions: InterviewQuestion[];
  courses: MbaCourse[];
  caseCompetitions: CaseCompetition[];
  networkingContacts: NetworkingContact[];
  newsBriefs: NewsBrief[];
  roadmaps: SkillRoadmap[];
  assignments: PracticalAssignment[];
  skillAssessments: SkillAssessment[];
  deliverables: DeliverableItem[];
  chatMessages: ChatMessage[];
  aiConfig: AIConfig;
}
