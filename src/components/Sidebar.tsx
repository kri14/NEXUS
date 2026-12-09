import {
  BookOpen,
  Briefcase,
  CheckSquare,
  GraduationCap,
  Home,
  MessageCircle,
  Newspaper,
  PenTool,
  RotateCcw,
  X,
} from 'lucide-react';
import React from 'react';
import { AIConfig, NavViewId } from '../types/nexus';
import { BotanicalIllustration } from './BotanicalIllustration';

interface SidebarProps {
  activeView: NavViewId;
  onNavigate: (view: NavViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  aiConfig: AIConfig;
  openTaskCount: number;
  onResetDemo: () => void;
  profileName: string;
  profileProgram: string;
}

const PRIMARY_ITEMS: {
  id: NavViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Home Sanctuary', icon: Home },
  { id: 'ai', label: 'NEXUS Assistant', icon: MessageCircle },
];

const MODULE_ITEMS: {
  id: NavViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'productivity', label: 'Personal Productivity', icon: CheckSquare },
  { id: 'career', label: 'Career Intelligence', icon: Briefcase },
  { id: 'mba', label: 'MBA Command Centre', icon: GraduationCap },
  { id: 'news', label: 'News Intelligence', icon: Newspaper },
  { id: 'skills', label: 'Skill Development', icon: BookOpen },
  { id: 'research', label: 'Research & Deliverable Studio', icon: PenTool },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  aiConfig,
  openTaskCount,
  onResetDemo,
  profileName,
  profileProgram,
}) => {
  const handleSelect = (id: NavViewId) => {
    onNavigate(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#F7F5EF] border-r border-[#E6E3DA] text-[#343630]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-6 pt-7 pb-5 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#71866C] rounded-xl"
        >
          <BotanicalIllustration
            variant="mascot-cat"
            className="w-10 h-10 shrink-0 rounded-xl"
          />
          <div>
            <span className="font-serif-display text-xl font-semibold tracking-tight text-[#343630] block leading-none">
              NEXUS
            </span>
            <span className="text-[13px] text-[#686B61] mt-1 block">
              Personal Sanctuary
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-xl text-[#686B61] hover:text-[#343630] hover:bg-[#E8EDE3]/60"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation lists */}
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-7" aria-label="Main navigation">
        <ul className="space-y-1.5">
          {PRIMARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium rounded-xl transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#E8EDE3] text-[#343630]'
                      : 'text-[#54574E] hover:bg-[#E8EDE3]/50 hover:text-[#343630]'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 stroke-[1.7] ${
                        isActive ? 'text-[#5A6D55]' : 'text-[#787B70]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div>
          <p className="px-3.5 mb-2.5 text-[13px] font-medium text-[#787B70]">
            Spaces
          </p>
          <ul className="space-y-1">
            {MODULE_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-[15px] font-medium rounded-xl transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#E8EDE3] text-[#343630]'
                        : 'text-[#54574E] hover:bg-[#E8EDE3]/50 hover:text-[#343630]'
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 stroke-[1.7] ${
                          isActive ? 'text-[#5A6D55]' : 'text-[#787B70]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'productivity' && openTaskCount > 0 && (
                      <span className="text-[13px] font-mono tabular-nums text-[#71866C] ml-2">
                        {openTaskCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Quiet botanical footer & AI status */}
      <div className="px-4 pb-5 pt-3 border-t border-[#E6E3DA] space-y-3 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('ai')}
          className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#FCFBF7] border border-[#E6E3DA] hover:border-[#71866C]/50 transition-colors"
        >
          <p className="text-[13px] font-medium text-[#343630] truncate">
            {aiConfig.mode === 'ollama'
              ? `Ollama · ${aiConfig.ollamaModel}`
              : 'Local Assistant · Offline'}
          </p>
          <p className="text-[12px] text-[#686B61] truncate mt-0.5">
            {aiConfig.mode === 'ollama' ? aiConfig.ollamaBaseUrl : 'Ready for local Ollama'}
          </p>
        </button>

        <div className="flex items-center justify-between gap-2 px-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#EBCDBB]/70 text-[#343630] font-serif-display text-sm font-medium flex items-center justify-center shrink-0 border border-[#E6E3DA]">
              {profileName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-medium text-[#343630] truncate">{profileName}</p>
              <p className="text-[12px] text-[#686B61] truncate">{profileProgram}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            title="Restore demonstration data"
            aria-label="Restore demonstration data"
            className="p-2 rounded-xl text-[#787B70] hover:text-[#343630] hover:bg-[#E8EDE3]/60 transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#343630]/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-76 max-w-[85vw] h-full z-10 shadow-lg">{navContent}</div>
        </div>
      )}
    </>
  );
};
