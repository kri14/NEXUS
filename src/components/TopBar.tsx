import { Menu, Plus } from 'lucide-react';
import React from 'react';
import { MODULE_META } from '../data/demoData';
import { NavViewId } from '../types/nexus';

interface TopBarProps {
  activeView: NavViewId;
  onOpenMobileNav: () => void;
  onOpenNewTask: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onOpenMobileNav,
  onOpenNewTask,
}) => {
  const title =
    activeView === 'dashboard'
      ? 'Home Sanctuary'
      : activeView === 'ai'
      ? 'NEXUS Assistant'
      : MODULE_META[activeView].label;

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F7F5EF]/90 backdrop-blur-sm border-b border-[#E6E3DA] px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-xl text-[#54574E] hover:text-[#343630] hover:bg-[#E8EDE3]/60"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2.5 text-[15px] min-w-0">
          <span className="font-serif-display font-medium text-[#343630] whitespace-nowrap shrink-0">
            NEXUS
          </span>
          <span className="text-[#C9C1D9]" aria-hidden="true">
            /
          </span>
          <span className="text-[#686B61] truncate">{title}</span>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-2.5 text-[14px] text-[#686B61] whitespace-nowrap shrink-0">
        <span>DMS, IIT Delhi</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums text-[13px]">Dec 2026</span>
      </div>

      <div className="shrink-0">
        <button
          type="button"
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Note or Task</span>
        </button>
      </div>
    </header>
  );
};
