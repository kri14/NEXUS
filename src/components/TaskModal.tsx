import { X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MODULE_META } from '../data/demoData';
import {
  CoreModuleId,
  PlanningBucket,
  PriorityLevel,
  TaskItem,
  TaskStatus,
} from '../types/nexus';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: TaskItem | null;
  defaultModule?: CoreModuleId;
  onClose: () => void;
  onSave: (data: Omit<TaskItem, 'id' | 'createdAt'>, existingId?: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  editingTask,
  defaultModule = 'productivity',
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [module, setModule] = useState<CoreModuleId>(defaultModule);
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [dueDate, setDueDate] = useState('2026-12-12');
  const [status, setStatus] = useState<TaskStatus>('Todo');
  const [bucket, setBucket] = useState<PlanningBucket>('Today');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setModule(editingTask.module);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setStatus(editingTask.status);
      setBucket(editingTask.bucket);
      setEstimatedMinutes(editingTask.estimatedMinutes);
      setNotes(editingTask.notes);
    } else {
      setTitle('');
      setModule(defaultModule);
      setPriority('Medium');
      setDueDate('2026-12-12');
      setStatus('Todo');
      setBucket('Today');
      setEstimatedMinutes(45);
      setNotes('');
    }
  }, [editingTask, defaultModule, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        module,
        priority,
        dueDate,
        status,
        bucket,
        estimatedMinutes: Number(estimatedMinutes) || 30,
        notes: notes.trim(),
        isDemo: false,
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#343630]/30 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="w-full max-w-xl bg-[#FCFBF7] border border-[#E6E3DA] rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="flex items-center justify-between px-7 py-5 border-b border-[#E6E3DA]">
          <h2 id="task-modal-title" className="font-serif-display text-xl font-medium text-[#343630]">
            {editingTask ? 'Edit Task' : 'Add to Your Plan'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-[#686B61] hover:text-[#343630] hover:bg-[#E8EDE3]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div>
            <label htmlFor="task-title" className="block text-[14px] font-medium text-[#343630] mb-2">
              What would you like to get done?
            </label>
            <input
              id="task-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Finalize BCG case deck profitability slide"
              className="w-full px-4 py-3 text-[16px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="task-module" className="block text-[14px] font-medium text-[#343630] mb-2">
                Space
              </label>
              <select
                id="task-module"
                value={module}
                onChange={(e) => setModule(e.target.value as CoreModuleId)}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              >
                {(Object.keys(MODULE_META) as CoreModuleId[]).map((m) => (
                  <option key={m} value={m}>
                    {MODULE_META[m].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-[14px] font-medium text-[#343630] mb-2">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="task-date" className="block text-[14px] font-medium text-[#343630] mb-2">
                Due Date
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-[15px] font-mono bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              />
            </div>

            <div>
              <label htmlFor="task-bucket" className="block text-[14px] font-medium text-[#343630] mb-2">
                Timeframe
              </label>
              <select
                id="task-bucket"
                value={bucket}
                onChange={(e) => setBucket(e.target.value as PlanningBucket)}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              >
                <option value="Today">Today</option>
                <option value="This Week">This Week</option>
                <option value="Later">Later</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-mins" className="block text-[14px] font-medium text-[#343630] mb-2">
                Est. Minutes
              </label>
              <input
                id="task-mins"
                type="number"
                min={5}
                max={480}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-[15px] font-mono tabular-nums bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              />
            </div>
          </div>

          {editingTask && (
            <div>
              <label htmlFor="task-status" className="block text-[14px] font-medium text-[#343630] mb-2">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full px-3.5 py-2.5 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="task-notes" className="block text-[14px] font-medium text-[#343630] mb-2">
              Notes
            </label>
            <textarea
              id="task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gentle context, reading notes, or links..."
              className="w-full px-4 py-3 text-[15px] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl text-[#343630] focus:bg-[#FCFBF7] focus:outline-none focus:ring-2 focus:ring-[#71866C]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6E3DA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-[15px] font-medium text-[#54574E] bg-[#F7F5EF] border border-[#E6E3DA] rounded-xl hover:bg-[#E8EDE3]/50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-[15px] font-medium text-[#FCFBF7] bg-[#71866C] rounded-xl hover:bg-[#5A6D55]"
            >
              {editingTask ? 'Save Changes' : 'Save Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
