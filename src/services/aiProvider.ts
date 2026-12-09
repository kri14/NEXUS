import { MODULE_META } from '../data/demoData';
import {
  AIConfig,
  ChatMessage,
  CoreModuleId,
  NexusWorkspaceState,
  SuggestedAction,
} from '../types/nexus';

export interface AIRequestContext {
  prompt: string;
  history: ChatMessage[];
  workspace: NexusWorkspaceState;
}

export interface AIResponsePayload {
  content: string;
  classifiedModule: CoreModuleId;
  confidenceLabel: string;
  actionItems: string[];
  clarifyingQuestions: string[];
  suggestedActions: SuggestedAction[];
  providerLabel: string;
  errorNote?: string;
}

export interface AIProvider {
  id: string;
  label: string;
  generateResponse(ctx: AIRequestContext): Promise<AIResponsePayload>;
}

const MODULE_KEYWORDS: Record<CoreModuleId, string[]> = {
  career: [
    'internship',
    'job',
    'cv',
    'resume',
    'jd',
    'interview',
    'placement',
    'atlassian',
    'bcg',
    'microsoft',
    'razorpay',
    'consulting',
    'product manager',
    'pm',
    'offer',
    'shortlist',
    'application',
    'salary',
    'role',
    'company',
  ],
  mba: [
    'course',
    'exam',
    'midterm',
    'endterm',
    'dms',
    'iit',
    'delhi',
    'msl',
    'assignment',
    'attendance',
    'case competition',
    'club',
    'alumni',
    'professor',
    'grade',
    'term',
    'credit',
    'hbr',
    'networking',
  ],
  productivity: [
    'task',
    'priority',
    'today',
    'week',
    'schedule',
    'plan',
    'deadline',
    'reminder',
    'organize',
    'organise',
    'focus',
    'time',
    'project',
    'todo',
    'backlog',
    'morning',
  ],
  news: [
    'news',
    'rbi',
    'india',
    'global',
    'market',
    'economy',
    'macro',
    'regulation',
    'industry',
    'trend',
    'headline',
    'policy',
    'ai market',
    'fintech',
    'brief',
  ],
  skills: [
    'learn',
    'skill',
    'roadmap',
    'goal',
    'practice',
    'dcf',
    'modeling',
    'mece',
    'guesstimate',
    'assess',
    'upskill',
    'python',
    'sql',
    'valuation',
    'study',
  ],
  research: [
    'research',
    'report',
    'deck',
    'slide',
    'presentation',
    'spreadsheet',
    'excel',
    'pdf',
    'document',
    'outline',
    'analyze',
    'analyse',
    'whitepaper',
    'deliverable',
    'summary',
    'memo',
  ],
};

export function classifyModule(prompt: string): {
  module: CoreModuleId;
  matchedTerms: string[];
  confidenceLabel: string;
} {
  const lower = prompt.toLowerCase();
  const scores: Record<CoreModuleId, string[]> = {
    career: [],
    mba: [],
    productivity: [],
    news: [],
    skills: [],
    research: [],
  };

  (Object.keys(MODULE_KEYWORDS) as CoreModuleId[]).forEach((mod) => {
    for (const kw of MODULE_KEYWORDS[mod]) {
      if (lower.includes(kw)) {
        scores[mod].push(kw);
      }
    }
  });

  let bestModule: CoreModuleId = 'productivity';
  let bestCount = 0;

  (Object.keys(scores) as CoreModuleId[]).forEach((mod) => {
    if (scores[mod].length > bestCount) {
      bestCount = scores[mod].length;
      bestModule = mod;
    }
  });

  const confidenceLabel =
    bestCount >= 3
      ? `Primary Match · ${MODULE_META[bestModule].label}`
      : bestCount >= 1
      ? `Routed · ${MODULE_META[bestModule].label}`
      : `Default Route · ${MODULE_META[bestModule].label}`;

  return {
    module: bestModule,
    matchedTerms: scores[bestModule],
    confidenceLabel,
  };
}

function buildWorkspaceSnapshot(workspace: NexusWorkspaceState): string {
  const openTasks = workspace.tasks.filter((t) => t.status !== 'Completed');
  const highPriority = openTasks.filter((t) => t.priority === 'High');
  const activeApps = workspace.applications.filter((a) => a.status !== 'Closed');
  const upcomingExams = workspace.courses.map((c) => `${c.code} (${c.nextExamDate})`);

  return [
    `User: ${workspace.profile.name} (${workspace.profile.program}, Background: ${workspace.profile.background})`,
    `Open tasks: ${openTasks.length} (${highPriority.length} high priority): ${openTasks
      .slice(0, 5)
      .map((t) => `[${t.priority}] ${t.title} due ${t.dueDate}`)
      .join('; ')}`,
    `Active career applications (${activeApps.length}): ${activeApps
      .slice(0, 4)
      .map((a) => `${a.company} - ${a.role} (${a.status})`)
      .join('; ')}`,
    `Courses & upcoming exams: ${upcomingExams.join(', ')}`,
    `Active deliverables: ${workspace.deliverables
      .map((d) => `${d.title} (${d.format}, ${d.status}, due ${d.targetDate})`)
      .join('; ')}`,
  ].join('\n');
}

function extractTaskDraftFromPrompt(
  prompt: string,
  module: CoreModuleId
): SuggestedAction | null {
  const trimmed = prompt.trim();
  if (trimmed.length < 8) return null;

  const isActionable =
    /\b(add|create|remind|plan|prepare|draft|review|schedule|study|practice|build|tailor|finish|submit)\b/i.test(
      trimmed
    );

  if (!isActionable) return null;

  const cleanTitle = trimmed
    .replace(/^(please |can you |help me |nexus,? )/i, '')
    .replace(/\.$/, '')
    .slice(0, 72);

  return {
    id: `act-${Date.now()}`,
    label: `Add Task: "${cleanTitle}"`,
    type: 'create_task',
    module,
    taskDraft: {
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      module,
      priority: /\b(urgent|today|asap|high|tomorrow|exam|deadline)\b/i.test(trimmed)
        ? 'High'
        : 'Medium',
      dueDate: '2026-12-11',
      bucket: /\btoday\b/i.test(trimmed) ? 'Today' : 'This Week',
      estimatedMinutes: 45,
      notes: 'Created from NEXUS AI workspace instruction.',
    },
  };
}

/**
 * Deterministic Local Structured Engine:
 * Runs 100% locally in browser with zero external API calls.
 * Inspects real workspace state, routes across the 6 modules, suggests concrete tasks,
 * and asks clarifying questions when instructions lack specificity.
 */
export class LocalStructuredProvider implements AIProvider {
  id = 'local-structured';
  label = 'Local Structured Assistant (Offline · Ollama Ready)';

  async generateResponse(ctx: AIRequestContext): Promise<AIResponsePayload> {
    const { prompt, workspace } = ctx;
    const { module, confidenceLabel } = classifyModule(prompt);
    const openTasks = workspace.tasks.filter((t) => t.status !== 'Completed');
    const todayTasks = openTasks.filter((t) => t.bucket === 'Today');
    const highTasks = openTasks.filter((t) => t.priority === 'High');
    const lower = prompt.toLowerCase();

    const suggestedActions: SuggestedAction[] = [];
    const taskAction = extractTaskDraftFromPrompt(prompt, module);
    if (taskAction) {
      suggestedActions.push(taskAction);
    }
    suggestedActions.push({
      id: `nav-${Date.now()}`,
      label: `Open ${MODULE_META[module].label}`,
      type: 'navigate_module',
      module,
    });

    let content = '';
    const actionItems: string[] = [];
    const clarifyingQuestions: string[] = [];

    if (module === 'career') {
      const activeApps = workspace.applications.filter((a) => a.status !== 'Closed');
      const nextApp = activeApps[0];
      content = `Classified under Career Intelligence. You currently have ${activeApps.length} active role${
        activeApps.length === 1 ? '' : 's'
      } in your pipeline${
        nextApp
          ? ` (closest milestone: ${nextApp.company} — ${nextApp.role}, status: ${nextApp.status}, deadline ${nextApp.deadline})`
          : ''
      }. To leverage your CS engineering background at DMS IIT Delhi, frame every bullet around business outcome -> system/product trade-off -> quantified metric.`;

      actionItems.push(
        'Run your target Job Description through the CV & JD Matcher tab to identify missing domain keywords.',
        'Draft a 3-point STAR/CAR answer linking prior software architecture decisions to revenue, latency, or user activation.'
      );
      if (!/(atlassian|bcg|microsoft|razorpay|pm|consult|analyst|intern)/i.test(lower)) {
        clarifyingQuestions.push(
          'Which target company or role track (Product Management, Strategy Consulting, or Tech Program Management) should we tailor this for?'
        );
      }
      if (!/(cv|resume|interview|case|research|jd)/i.test(lower)) {
        clarifyingQuestions.push(
          'Are you optimizing your CV bullets, researching a company moat, or preparing for an upcoming interview round?'
        );
      }
    } else if (module === 'mba') {
      const avgAttendance =
        workspace.courses.length > 0
          ? Math.round(
              workspace.courses.reduce((sum, c) => sum + c.attendancePct, 0) /
                workspace.courses.length
            )
          : 0;
      content = `Classified under MBA Command Centre (DMS, IIT Delhi). You are tracking ${workspace.courses.length} active courses${
        workspace.courses.length > 0 ? ` (average attendance ${avgAttendance}%)` : ''
      } and ${workspace.caseCompetitions.length} case competition${
        workspace.caseCompetitions.length === 1 ? '' : 's'
      }.`;
      actionItems.push(
        'Protect high-leverage deadlines first: clear academic submissions before evening case competition blocks.',
        'Log follow-ups with DMS alumni contacts within 48 hours of each informational chat.'
      );
      if (!/(msl|strategy|finance|analytics|operations|case|exam|alumni)/i.test(lower)) {
        clarifyingQuestions.push(
          'Which specific DMS course, exam date, or case competition is this request tied to?'
        );
      }
      clarifyingQuestions.push(
        'Do you want this scheduled as a concrete assignment deadline or a team competition milestone?'
      );
    } else if (module === 'news') {
      content = `Classified under News Intelligence. Note: live external news scraping is disabled in offline mode so nothing is fabricated. I can help you structure your own article notes into "Why It Matters", "MBA Framework Link", and "Interview Talking Point" inside the News Intelligence module.`;
      actionItems.push(
        'Use "+ Add Briefing" in News Intelligence to store real articles you read from Mint, Financial Times, or The Ken.',
        'Connect every macro shift to either unit economics (margins/CAC) or competitive moat (switching costs/regulation).'
      );
      clarifyingQuestions.push(
        'Paste the headline or 3-sentence excerpt you want analyzed, along with your target interview domain (Consulting, PM, or Finance).'
      );
    } else if (module === 'skills') {
      const totalGoals = workspace.roadmaps.reduce((s, r) => s + r.goals.length, 0);
      const doneGoals = workspace.roadmaps.reduce(
        (s, r) => s + r.goals.filter((g) => g.completed).length,
        0
      );
      content = `Classified under Skill Development. Across your ${workspace.roadmaps.length} learning roadmaps, ${doneGoals} of ${totalGoals} weekly goals are completed. Pair conceptual study with one tangible artifact (a spreadsheet model, PRD, or solved case tree) each week.`;
      actionItems.push(
        'Allocate 60-minute deep-work blocks rather than passive reading for DCF modeling or MECE case drills.',
        'Update your Skill Self-Assessment ratings once you complete a practical assignment.'
      );
      if (!/(pm|product|consult|case|finance|dcf|sql|ai|analytics)/i.test(lower)) {
        clarifyingQuestions.push(
          'Which competency track do you want to prioritize this week: Product Strategy, Consulting Case Math, or Corporate Finance?'
        );
      }
      clarifyingQuestions.push('How many hours can you realistically dedicate over the next 7 days?');
    } else if (module === 'research') {
      content = `Classified under Research & Deliverable Studio. You have ${workspace.deliverables.length} active deliverable${
        workspace.deliverables.length === 1 ? '' : 's'
      } in progress. Start with an answer-first pyramid outline (Core Recommendation -> 3 Supporting Pillars -> Quantitative Proof) before opening slides or spreadsheets.`;
      actionItems.push(
        'Lock the section outline in Deliverable Studio and export a clean Markdown brief before formatting slides.',
        'Paste source notes into the Text & Brief Analyzer tab to extract metrics and word-count targets.'
      );
      if (!/(deck|slide|report|spreadsheet|excel|pdf|memo)/i.test(lower)) {
        clarifyingQuestions.push(
          'What output format are you producing: an executive slide deck, a research report, or a spreadsheet model?'
        );
      }
      clarifyingQuestions.push('Who is the target audience (faculty grading, case jury, or hiring manager) and what is the submission deadline?');
    } else {
      content = `Classified under Personal Productivity. Right now you have ${openTasks.length} open task${
        openTasks.length === 1 ? '' : 's'
      } (${todayTasks.length} scheduled for Today, ${highTasks.length} marked High priority). ${
        highTasks.length > 0
          ? `Immediate focus candidate: "${highTasks[0].title}" (due ${highTasks[0].dueDate}).`
          : 'Your high-priority queue is clear.'
      }`;
      actionItems.push(
        'Cap your Today focus list to 3 high-impact tasks to prevent context switching between classes and placements.',
        'Batch administrative emails and low-priority follow-ups into a single 30-minute afternoon window.'
      );
      if (trimmedNeedsClarification(prompt)) {
        clarifyingQuestions.push(
          'What is the target deadline and priority level (High, Medium, Low) for this work item?'
        );
        clarifyingQuestions.push(
          'Should I add this to Today’s focus list or schedule it for later this week?'
        );
      }
    }

    return {
      content,
      classifiedModule: module,
      confidenceLabel,
      actionItems,
      clarifyingQuestions,
      suggestedActions,
      providerLabel: this.label,
    };
  }
}

function trimmedNeedsClarification(prompt: string): boolean {
  const words = prompt.trim().split(/\s+/).length;
  const hasDate = /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|dec|jan|\d{4}-\d{2}-\d{2})\b/i.test(
    prompt
  );
  return words < 10 || !hasDate;
}

/**
 * Local Ollama Provider:
 * Connects directly to a user's local Ollama server (default http://localhost:11434)
 * with live workspace context and structured module routing instructions.
 */
export class OllamaProvider implements AIProvider {
  id = 'ollama';
  label: string;
  private baseUrl: string;
  private model: string;

  constructor(config: AIConfig) {
    this.baseUrl = config.ollamaBaseUrl.replace(/\/+$/, '');
    this.model = config.ollamaModel.trim() || 'llama3.2';
    this.label = `Ollama (${this.model})`;
  }

  async generateResponse(ctx: AIRequestContext): Promise<AIResponsePayload> {
    const { prompt, history, workspace } = ctx;
    const heuristic = classifyModule(prompt);
    const snapshot = buildWorkspaceSnapshot(workspace);

    const systemPrompt = `You are NEXUS, the Personal AI Chief of Staff for an MBA student at DMS, IIT Delhi with a Computer Science & Software Engineering background.
Always classify the user's request into EXACTLY ONE of these 6 modules:
- career (Career Intelligence)
- mba (MBA Command Centre)
- productivity (Personal Productivity)
- news (News Intelligence)
- skills (Skill Development)
- research (Research & Deliverable Studio)

Respond ONLY as valid JSON with this exact schema:
{
  "classifiedModule": "career" | "mba" | "productivity" | "news" | "skills" | "research",
  "summary": "concise, practical executive response tailored to the user's current workspace",
  "actionItems": ["concrete step 1", "concrete step 2"],
  "clarifyingQuestions": ["optional clarifying question if details are missing"]
}

Current live workspace context:
${snapshot}`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: prompt },
    ];

    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model,
          messages,
          stream: false,
          format: 'json',
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama returned HTTP ${response.status}`);
      }

      const data = await response.json();
      const rawText: string = data?.message?.content ?? '';

      try {
        const parsed = JSON.parse(rawText);
        const mod: CoreModuleId =
          parsed.classifiedModule && parsed.classifiedModule in MODULE_META
            ? parsed.classifiedModule
            : heuristic.module;
        const taskAction = extractTaskDraftFromPrompt(prompt, mod);
        const suggestedActions: SuggestedAction[] = [
          ...(taskAction ? [taskAction] : []),
          {
            id: `nav-${Date.now()}`,
            label: `Open ${MODULE_META[mod].label}`,
            type: 'navigate_module',
            module: mod,
          },
        ];

        return {
          content: parsed.summary || rawText,
          classifiedModule: mod,
          confidenceLabel: `Ollama · ${MODULE_META[mod].label}`,
          actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
          clarifyingQuestions: Array.isArray(parsed.clarifyingQuestions)
            ? parsed.clarifyingQuestions
            : [],
          suggestedActions,
          providerLabel: this.label,
        };
      } catch {
        return {
          content: rawText || 'Received an empty response from Ollama.',
          classifiedModule: heuristic.module,
          confidenceLabel: `Ollama · ${MODULE_META[heuristic.module].label}`,
          actionItems: [],
          clarifyingQuestions: [],
          suggestedActions: [
            {
              id: `nav-${Date.now()}`,
              label: `Open ${MODULE_META[heuristic.module].label}`,
              type: 'navigate_module',
              module: heuristic.module,
            },
          ],
          providerLabel: this.label,
        };
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Connection failed';
      return {
        content: `Could not reach your local Ollama server at ${this.baseUrl} (${message}). Verify Ollama is running locally with CORS enabled (e.g., OLLAMA_ORIGINS="*" ollama serve) and that model "${this.model}" is pulled, or switch back to Local Structured mode in AI Settings.`,
        classifiedModule: heuristic.module,
        confidenceLabel: `Connection Error · ${MODULE_META[heuristic.module].label}`,
        actionItems: [
          `Run: ollama pull ${this.model}`,
          'Start Ollama with browser CORS allowed: OLLAMA_ORIGINS="*" ollama serve',
        ],
        clarifyingQuestions: [],
        suggestedActions: [],
        providerLabel: this.label,
        errorNote: message,
      };
    }
  }
}

export async function testOllamaConnection(
  baseUrl: string
): Promise<{ ok: boolean; models: string[]; error?: string }> {
  const cleanUrl = baseUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${cleanUrl}/api/tags`);
    if (!res.ok) {
      return { ok: false, models: [], error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    const models = Array.isArray(data?.models)
      ? data.models.map((m: { name?: string }) => m.name).filter(Boolean)
      : [];
    return { ok: true, models };
  } catch (err) {
    return {
      ok: false,
      models: [],
      error: err instanceof Error ? err.message : 'Network or CORS error',
    };
  }
}

export function getAIProvider(config: AIConfig): AIProvider {
  if (config.mode === 'ollama') {
    return new OllamaProvider(config);
  }
  return new LocalStructuredProvider();
}
