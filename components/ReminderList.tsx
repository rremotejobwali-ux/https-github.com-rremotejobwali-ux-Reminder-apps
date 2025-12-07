import React, { useMemo } from 'react';
import { Reminder, Priority } from '../types';
import { Check, Trash2, Clock, Calendar, Flag, AlertTriangle } from 'lucide-react';
import { format, isToday, isPast, isTomorrow, parseISO } from 'date-fns';

interface ReminderListProps {
  reminders: Reminder[];
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

const ReminderList: React.FC<ReminderListProps> = ({ reminders, onToggleComplete, onDelete }) => {
  
  const sortedReminders = useMemo(() => {
    return [...reminders].sort((a, b) => {
      // Sort by completion status (incomplete first)
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      // Then by date
      return new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime();
    });
  }, [reminders]);

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH: return 'text-red-600 bg-red-50';
      case Priority.MEDIUM: return 'text-yellow-600 bg-yellow-50';
      case Priority.LOW: return 'text-green-600 bg-green-50';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  const formatDueDate = (isoString: string) => {
    const date = parseISO(isoString);
    if (isPast(date) && !isToday(date)) return <span className="text-red-600 font-medium">Overdue</span>;
    if (isToday(date)) return <span className="text-indigo-600 font-medium">Today, {format(date, 'h:mm a')}</span>;
    if (isTomorrow(date)) return <span className="text-slate-600">Tomorrow, {format(date, 'h:mm a')}</span>;
    return <span className="text-slate-600">{format(date, 'MMM d, h:mm a')}</span>;
  };

  if (reminders.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
        <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <Calendar className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900">No reminders yet</h3>
        <p className="text-slate-500 mt-1">Create one manually or use the AI assistant.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sortedReminders.map((reminder) => (
        <div
          key={reminder.id}
          className={`group bg-white rounded-lg p-4 border transition-all duration-200 hover:shadow-md ${
            reminder.isCompleted ? 'border-slate-100 bg-slate-50' : 'border-slate-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <button
              onClick={() => onToggleComplete(reminder.id)}
              className={`mt-1 flex-shrink-0 w-5 h-5 rounded border transition-colors flex items-center justify-center ${
                reminder.isCompleted
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-slate-300 hover:border-indigo-500 text-transparent'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className={`font-medium truncate ${reminder.isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {reminder.title}
                  </h3>
                  {reminder.description && (
                    <p className={`text-sm mt-0.5 ${reminder.isCompleted ? 'text-slate-300' : 'text-slate-500'}`}>
                      {reminder.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => onDelete(reminder.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all rounded"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {formatDueDate(reminder.dueDateTime)}
                </div>
                
                <span className={`px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${getPriorityColor(reminder.priority)}`}>
                  {reminder.priority === Priority.HIGH && <AlertTriangle className="w-3 h-3" />}
                  {reminder.priority}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReminderList;