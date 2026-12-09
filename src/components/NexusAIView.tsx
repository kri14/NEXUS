import {
  ArrowRight,
  Check,
  Plus,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { MODULE_META } from '../data/demoData';
import { testOllamaConnection } from '../services/aiProvider';
import {
  AIConfig,
  CoreModuleId,
  NavViewId,
  NexusWorkspaceState,
  SuggestedAction,
} from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface NexusAIViewProps {
  state: NexusWorkspaceState;
  isLoading: boolean;
  onSendMessage: (prompt: string) => void;
  onApplySuggestedAction: (messageId: string, action: SuggestedAction) => void;
  onNavigate: (view: NavViewId) => void;
  onUpdateAIConfig: (patch: Partial<AIConfig>) => void;
  onClearChat: () => void;
}

const SUGGESTED_PROMPTS: { module: CoreModuleId; text: string }[] = [
  {
    module: 'career',
    text: 'Help me position my CS engineering background for Atlassian APM and BCG X interviews.',
  },
  {
    module: 'mba',
    text: 'Organize my DMS IIT Delhi Term II exam and case competition schedule for this week.',
  },
  {
    module: 'productivity',
    text: 'Prioritize my open tasks for today so I clear high-urgency deadlines first.',
  },
  {
    module: 'skills',
    text: 'Build a calm 7-day learning plan for Corporate Finance DCF modeling and MECE cases.',
  },
];

export const NexusAIView: React.FC<NexusAIViewProps> = ({
  state,
  isLoading,
  onSendMessage,
  onApplySuggestedAction,
  onNavigate,
  onUpdateAIConfig,
  onClearChat,
}) => {
  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [testingOllama, setTestingOllama] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    models: string[];
    error?: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [state.chatMessages.length, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleTestOllama = async () => {
    setTestingOllama(true);
    const res = await testOllamaConnection(state.aiConfig.ollamaBaseUrl);
    setTestResult(res);
    if (res.ok && res.models.length > 0 && !res.models.includes(state.aiConfig.ollamaModel)) {
      onUpdateAIConfig({ ollamaModel: res.models[0] });
    }
    setTestingOllama(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-7 h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E3DA] shrink-0">
        <div className="flex items-center gap-3.5">
          <BotanicalIllustration
            variant="mascot-cat"
            className="w-11 h-11 rounded-full shrink-0"
          />
          <div>
            <h1 className="font-serif-display text-2xl font-medium text-[#343630]">
              NEXUS Assistant
            </h1>
            <p className="text-[14px] text-[#686B61]">
              {state.aiConfig.mode === 'ollama'
                ? `Connected to Ollama (${state.aiConfig.ollamaModel})`
                : 'Built-in Local Structured Assistant · Ready for Ollama'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-[14px] font-medium rounded-xl border transition-colors ${
              showSettings
                ? 'bg-[#E8EDE3] text-[#343630] border-[#71866C]/40'
                : 'bg-[#FCFBF7] text-[#54574E] border-[#E6E3DA] hover:bg-[#E8EDE3]/40'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Ollama & Model Settings</span>
          </button>
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[14px] font-medium text-[#686B61] bg-[#FCFBF7] border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]/40"
          >
            <Trash2 className="w-4 h-4" />
            <span>New Thread</span>
          </button>
        </div>
      </div>

      {/* Ollama & Provider Settings Panel (Preserved & Restyled) */}
      {showSettings && (
        <div className="mt-5 p-5 bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl space-y-4 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-lg font-medium text-[#343630]">
                AI Engine Connection
              </h2>
              <p className="text-[14px] text-[#686B61] mt-0.5">
                Use the offline structured assistant or connect your local Ollama model anytime.
              </p>
            </div>
            <div className="inline-flex p-1 bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => onUpdateAIConfig({ mode: 'local-structured' })}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
                  state.aiConfig.mode === 'local-structured'
                    ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                    : 'text-[#686B61] hover:text-[#343630]'
                }`}
              >
                Local Structured
              </button>
              <button
                type="button"
                onClick={() => onUpdateAIConfig({ mode: 'ollama' })}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-lg transition-colors ${
                  state.aiConfig.mode === 'ollama'
                    ? 'bg-[#FCFBF7] text-[#343630] shadow-sm'
                    : 'text-[#686B61] hover:text-[#343630]'
                }`}
              >
                Local Ollama
              </button>
            </div>
          </div>

          {state.aiConfig.mode === 'ollama' && (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-[#E6E3DA] items-end">
              <div className="sm:col-span-5">
                <label className="block text-[13px] font-medium text-[#54574E] mb-1.5">
                  Ollama Endpoint URL
                </label>
                <input
                  type="url"
                  value={state.aiConfig.ollamaBaseUrl}
                  onChange={(e) => onUpdateAIConfig({ ollamaBaseUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full px-3.5 py-2.5 text-[14px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[13px] font-medium text-[#54574E] mb-1.5">
                  Model Name
                </label>
                {testResult?.ok && testResult.models.length > 0 ? (
                  <select
                    value={state.aiConfig.ollamaModel}
                    onChange={(e) => onUpdateAIConfig({ ollamaModel: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-[14px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                  >
                    {testResult.models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={state.aiConfig.ollamaModel}
                    onChange={(e) => onUpdateAIConfig({ ollamaModel: e.target.value })}
                    placeholder="llama3.2"
                    className="w-full px-3.5 py-2.5 text-[14px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
                  />
                )}
              </div>
              <div className="sm:col-span-3">
                <button
                  type="button"
                  onClick={handleTestOllama}
                  disabled={testingOllama}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 ${testingOllama ? 'animate-spin' : ''}`} />
                  <span>{testingOllama ? 'Checking...' : 'Test Connection'}</span>
                </button>
              </div>

              {testResult && (
                <div className="sm:col-span-12 text-[14px]">
                  {testResult.ok ? (
                    <p className="text-[#5A6D55]">
                      Connected to Ollama. Available models:{' '}
                      <span className="font-mono text-[13px]">
                        {testResult.models.length > 0
                          ? testResult.models.join(', ')
                          : 'None pulled yet'}
                      </span>
                    </p>
                  ) : (
                    <p className="text-[#9F4A3B]">
                      Could not reach Ollama ({testResult.error}). Run{' '}
                      <code className="font-mono bg-[#F7F5EF] px-2 py-0.5 rounded">
                        OLLAMA_ORIGINS="*" ollama serve
                      </code>{' '}
                      locally to allow browser access.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Comfortable Chat Conversation Area */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6 pr-1">
        {state.chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'user' ? (
              <div className="max-w-xl bg-[#E8EDE3] text-[#343630] rounded-2xl px-5 py-3.5 text-[16px] leading-relaxed">
                {msg.content}
              </div>
            ) : (
              <div className="max-w-3xl w-full flex items-start gap-3.5">
                <BotanicalIllustration
                  variant="mascot-cat"
                  className="w-9 h-9 rounded-full shrink-0 mt-1 hidden sm:block"
                />
                <div className="flex-1 bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E3DA] text-[13px] text-[#686B61]">
                    <span>
                      <strong className="font-medium text-[#343630]">NEXUS</strong>
                      {msg.classifiedModule && (
                        <>
                          {' · '}
                          <span className="text-[#5A6D55]">
                            {MODULE_META[msg.classifiedModule].label}
                          </span>
                        </>
                      )}
                    </span>
                    <span>{msg.providerLabel ?? 'Local Structured Assistant'}</span>
                  </div>

                  <p className="text-[16px] text-[#343630] leading-[1.7] whitespace-pre-line">
                    {msg.content}
                  </p>

                  {msg.actionItems && msg.actionItems.length > 0 && (
                    <div className="bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl p-4 space-y-2">
                      <p className="text-[14px] font-medium text-[#343630]">Suggested Steps</p>
                      <ul className="space-y-1.5 text-[15px] text-[#4E5148] list-disc pl-5">
                        {msg.actionItems.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                    <div className="bg-[#C9C1D9]/20 border border-[#C9C1D9]/50 rounded-xl p-4 space-y-1.5">
                      <p className="text-[14px] font-medium text-[#343630]">
                        A quick question to refine this:
                      </p>
                      <ul className="space-y-1 text-[15px] text-[#4E5148]">
                        {msg.clarifyingQuestions.map((q, idx) => (
                          <li key={idx}>
                            <button
                              type="button"
                              onClick={() => setInput(q)}
                              className="text-left hover:text-[#5A6D55] underline decoration-[#C9C1D9] underline-offset-4"
                            >
                              {q}
                            </button>
                          </li>
                        ))}
                      </ul>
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
                            className={`inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium rounded-xl border transition-colors ${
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
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-[14px] font-medium text-[#343630] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]/50"
                          >
                            <span>{act.label}</span>
                            <ArrowRight className="w-4 h-4" />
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

        {isLoading && (
          <div className="flex items-center gap-3 text-[15px] text-[#686B61] py-2">
            <BotanicalIllustration variant="mascot-cat" className="w-8 h-8 rounded-full" />
            <span>Organizing a thoughtful response...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Simple Text Suggestions + Message Input */}
      <div className="pt-4 border-t border-[#E6E3DA] shrink-0 space-y-3 bg-[#F7F5EF]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
          {SUGGESTED_PROMPTS.map((tpl) => (
            <button
              key={tpl.module}
              type="button"
              onClick={() => setInput(tpl.text)}
              className="text-left text-[13px] text-[#686B61] hover:text-[#5A6D55] truncate py-0.5 transition-colors"
            >
              → {tpl.text}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a message to NEXUS..."
            className="flex-1 px-4 py-3.5 text-[16px] bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl text-[#343630] placeholder:text-[#7E8176] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-[15px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-2xl hover:bg-[#5A6D55] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
