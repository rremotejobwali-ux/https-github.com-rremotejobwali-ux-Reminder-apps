import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ReminderForm from './components/ReminderForm';
import ReminderList from './components/ReminderList';
import { Reminder } from './types';

const App: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('mindful_reminders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('mindful_reminders', JSON.stringify(reminders));
  }, [reminders]);

  const addReminder = (newReminderData: Omit<Reminder, 'id' | 'createdAt' | 'isCompleted'>) => {
    const newReminder: Reminder = {
      ...newReminderData,
      id: crypto.randomUUID(),
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    setReminders(prev => [newReminder, ...prev]);
  };

  const toggleComplete = (id: string) => {
    setReminders(prev => prev.map(rem => 
      rem.id === id ? { ...rem, isCompleted: !rem.isCompleted } : rem
    ));
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(rem => rem.id !== id));
  };

  const stats = {
    total: reminders.length,
    completed: reminders.filter(r => r.isCompleted).length,
    pending: reminders.filter(r => !r.isCompleted).length
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <ReminderForm onAddReminder={addReminder} />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">Your Tasks</h2>
              <span className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
                {stats.pending} pending
              </span>
            </div>
            <ReminderList 
              reminders={reminders} 
              onToggleComplete={toggleComplete} 
              onDelete={deleteReminder} 
            />
          </div>

          <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm sticky top-24">
              <h3 className="font-semibold text-slate-800 mb-4">Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
                  <span className="text-indigo-700 text-sm font-medium">Completed</span>
                  <span className="text-indigo-900 font-bold text-lg">{stats.completed}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <span className="text-slate-600 text-sm font-medium">Total Tasks</span>
                  <span className="text-slate-900 font-bold text-lg">{stats.total}</span>
                </div>
                
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Tip: Try telling the AI Assistant "Schedule a weekly review every Friday at 4pm" to quickly set up tasks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;