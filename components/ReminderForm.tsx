import React, { useState, useCallback } from 'react';
import { Sparkles, Plus, Loader2, Calendar, Clock, AlertCircle } from 'lucide-react';
import { parseNaturalLanguageReminder } from '../services/geminiService';
import { Reminder, Priority } from '../types';

interface ReminderFormProps {
  onAddReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'isCompleted'>) => void;
}

const ReminderForm: React.FC<ReminderFormProps> = ({ onAddReminder }) => {
  const [mode, setMode] = useState<'manual' | 'ai'>('ai');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Manual State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);

  // AI State
  const [aiInput, setAiInput] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const dueDateTime = date && time ? new Date(`${date}T${time}`).toISOString() : new Date().toISOString();
    
    onAddReminder({
      title,
      description,
      dueDateTime,
      priority,
    });
    
    resetForm();
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setIsProcessing(true);
    setError(null);

    try {
      const parsedData = await parseNaturalLanguageReminder(aiInput);
      
      onAddReminder({
        title: parsedData.title,
        description: parsedData.description,
        dueDateTime: parsedData.dueDateTime || new Date().toISOString(),
        priority: parsedData.priority,
      });
      setAiInput('');
    } catch (err) {
      setError("Failed to understand the reminder. Please try again or use manual mode.");
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate('');
    setTime('');
    setPriority(Priority.MEDIUM);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setMode('ai')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center transition-colors ${
            mode === 'ai' 
              ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          AI Assistant
        </button>
        <button
          onClick={() => setMode('manual')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center transition-colors ${
            mode === 'manual' 
              ? 'bg-indigo-50 text-indigo-700 border-b-2 border-indigo-600' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Plus className="w-4 h-4 mr-2" />
          Manual Entry
        </button>
      </div>

      <div className="p-6">
        {mode === 'ai' ? (
          <form onSubmit={handleAiSubmit} className="space-y-4">
            <div>
              <label htmlFor="ai-input" className="block text-sm font-medium text-slate-700 mb-2">
                What would you like to be reminded about?
              </label>
              <div className="relative">
                <textarea
                  id="ai-input"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="e.g., Remind me to call the dentist tomorrow at 2 PM urgently"
                  className="w-full h-24 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                />
                <div className="absolute bottom-3 right-3">
                  <span className="text-xs text-slate-400">Powered by Gemini</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                <AlertCircle className="w-4 h-4 mr-2" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing || !aiInput.trim()}
              className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create Reminder
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Buy groceries"
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Milk, Eggs, Bread"
                className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <div className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> Date</div>
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  <div className="flex items-center"><Clock className="w-3 h-3 mr-1" /> Time</div>
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
              <div className="flex space-x-2">
                {[Priority.LOW, Priority.MEDIUM, Priority.HIGH].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg border ${
                      priority === p
                        ? p === Priority.HIGH 
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : p === Priority.MEDIUM
                            ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            : 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all"
            >
              Add Reminder
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ReminderForm;