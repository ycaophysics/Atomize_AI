import React, { useState, useEffect } from 'react';
import { Task, SpicinessLevel, Importance, Urgency } from './types';
import { TaskItem } from './components/TaskItem';
import { SpicinessSelector } from './components/SpicinessSelector';
import { TriStateToggle } from './components/TriStateToggle';
import { NowMode } from './components/NowMode';
import { SettingsModal } from './components/SettingsModal';
import { HelpModal } from './components/HelpModal';
import { Plus, Mic, HelpCircle, Star, Zap, LayoutList, Calendar, X, Settings } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'magic-todo-tasks';
const SETTINGS_KEY = 'magic-todo-settings';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [spiciness, setSpiciness] = useState<SpicinessLevel>(SpicinessLevel.HOT); // Default to Standard
  const [viewMode, setViewMode] = useState<'inventory' | 'focus'>('inventory');
  
  // Intake State
  const [importance, setImportance] = useState<Importance>('Unknown');
  const [urgency, setUrgency] = useState<Urgency>('Unknown');
  const [deadline, setDeadline] = useState<string>('');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        // Migration logic for old data
        const migrated = parsed.map((t: any) => ({
            ...t,
            importance: (t.importance === 'High' ? 'High' : (t.importance === 'Low' ? 'Unknown' : t.importance)) || 'Unknown',
            urgency: (t.urgency === 'High' ? 'High' : (t.urgency === 'Low' ? 'Unknown' : t.urgency)) || 'Unknown',
            status: t.status || (t.isCompleted ? 'Done' : 'Todo'),
            energyLevel: t.energyLevel || 'Unknown',
            deadline: t.deadline || undefined
        }));
        setTasks(migrated);
      } catch (e) {
        console.error("Failed to load tasks", e);
      }
    } else {
        // Initial Seed
        setTasks([{
            id: '1',
            text: 'Win Nobel Prize',
            isCompleted: false,
            status: 'Todo',
            importance: 'High',
            urgency: 'Low',
            energyLevel: 'Deep',
            isExpanded: true,
            subtasks: [
                {
                    id: '1-1',
                    text: 'Research criteria and eligibility',
                    isCompleted: false,
                    status: 'Todo',
                    importance: 'High',
                    urgency: 'Unknown',
                    energyLevel: 'Quick',
                    isExpanded: false,
                    subtasks: [],
                    estimate: "30 mins"
                }
            ],
            estimate: '1 day 6 hours'
        }]);
    }

    // Check for AI Settings on first load
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (!savedSettings) {
        setIsSettingsOpen(true);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText,
      isCompleted: false,
      status: 'Todo',
      importance: importance,
      urgency: urgency,
      energyLevel: 'Unknown',
      subtasks: [],
      isExpanded: false,
      deadline: deadline || undefined,
    };

    setTasks([newTask, ...tasks]);
    setNewTaskText('');
    setImportance('Unknown');
    setUrgency('Unknown');
    setDeadline('');
    setShowDatePicker(false);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  // Sort Tasks: Eisenhower Matrix Logic (Tri-state)
  const sortedTasks = [...tasks].sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      
      const getScore = (imp: Importance, urg: Urgency) => {
          let score = 0;
          if (imp === 'High') score += 4;
          if (imp === 'Unknown') score += 2;
          
          if (urg === 'High') score += 2;
          if (urg === 'Unknown') score += 1;
          return score;
      };

      const scoreA = getScore(a.importance, a.urgency);
      const scoreB = getScore(b.importance, b.urgency);
      
      return scoreB - scoreA;
  });

  const activeTaskCount = tasks.filter(t => !t.isCompleted).length;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 transition-colors duration-500">
        <SettingsModal 
            isOpen={isSettingsOpen} 
            onClose={() => setIsSettingsOpen(false)} 
            onSave={() => {}} 
        />
        
        <HelpModal 
            isOpen={isHelpOpen}
            onClose={() => setIsHelpOpen(false)}
        />

        {/* Header */}
        <header className="pt-8 pb-6 text-center px-4 max-w-4xl mx-auto relative">
            <div className="absolute top-4 left-4">
                 <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex items-center text-gray-500 bg-white border border-gray-200 px-3 py-1 rounded-full hover:bg-gray-50 hover:text-gray-900 transition-colors text-sm font-medium shadow-sm"
                 >
                    <Settings size={14} className="mr-1.5" /> Config
                 </button>
            </div>

            <div className="absolute top-4 right-4">
                 <button 
                    onClick={() => setIsHelpOpen(true)}
                    className="flex items-center text-red-500 border border-red-200 bg-white px-3 py-1 rounded-full hover:bg-red-50 transition-colors text-sm font-medium"
                 >
                    Help <HelpCircle size={14} className="ml-1" />
                 </button>
            </div>
            
            {/* Logo */}
            <h1 className="text-4xl md:text-5xl font-bold mb-2 tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                    Atomize
                </span>
            </h1>
            
            {/* Mode Switcher */}
            <div className="flex justify-center mt-6">
                <div className="flex bg-white p-1 rounded-full border border-gray-200 shadow-sm">
                    <button 
                        onClick={() => setViewMode('inventory')}
                        className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${
                            viewMode === 'inventory' 
                            ? 'bg-gray-900 text-white shadow-md' 
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        <LayoutList size={16} className="mr-2" />
                        Inventory
                    </button>
                    <button 
                        onClick={() => setViewMode('focus')}
                        className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-all ${
                            viewMode === 'focus' 
                            ? 'bg-blue-600 text-white shadow-md' 
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                        disabled={activeTaskCount === 0}
                    >
                        <Zap size={16} className="mr-2" />
                        Focus Mode
                        {activeTaskCount > 0 && (
                            <span className="ml-2 bg-white/20 px-1.5 py-0.5 rounded text-xs">
                                {activeTaskCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 pb-20">
            {viewMode === 'focus' ? (
                <NowMode 
                    tasks={tasks} 
                    onUpdate={updateTask} 
                    onExit={() => setViewMode('inventory')} 
                />
            ) : (
                <>
                    {/* Smart Intake Bar */}
                    <form onSubmit={addTask} className="mb-10 relative z-10 animate-in slide-in-from-bottom-2">
                        <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-xl shadow-blue-900/5 transition-all focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10">
                            
                            {/* Input Field */}
                            <div className="flex items-center p-2">
                                <input
                                    type="text"
                                    placeholder="What needs to be done?"
                                    className="flex-grow px-4 py-3 text-xl outline-none text-gray-800 placeholder-gray-400 bg-transparent"
                                    value={newTaskText}
                                    onChange={(e) => setNewTaskText(e.target.value)}
                                />
                                <button type="button" className="p-3 text-gray-400 hover:text-gray-600 transition-colors">
                                    <Mic size={22} />
                                </button>
                            </div>

                            {/* Controls Bar */}
                            <div className="flex items-center justify-between bg-gray-50/50 px-2 py-2 border-t border-gray-100 rounded-b-[14px]">
                                <div className="flex items-center gap-2 pl-2 flex-wrap">
                                    {/* Spiciness */}
                                    <SpicinessSelector level={spiciness} onChange={setSpiciness} />
                                    
                                    <div className="w-px h-6 bg-gray-200 shrink-0"></div>

                                    {/* Importance Tri-State */}
                                    <TriStateToggle 
                                        type="importance" 
                                        value={importance} 
                                        onChange={setImportance} 
                                    />

                                    {/* Urgency Tri-State */}
                                    <TriStateToggle 
                                        type="urgency" 
                                        value={urgency} 
                                        onChange={setUrgency} 
                                    />

                                    {/* Deadline Picker Button */}
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => setShowDatePicker(!showDatePicker)}
                                            className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap border ${
                                                deadline 
                                                ? 'bg-blue-100 text-blue-700 border-blue-200' 
                                                : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                                            }`}
                                        >
                                            <Calendar size={14} className="mr-1.5" />
                                            {deadline ? (() => {
                                                // Manually parse YYYY-MM-DD to create a local date
                                                const [y, m, d] = deadline.split('-').map(Number);
                                                const date = new Date(y, m - 1, d);
                                                return date.toLocaleDateString(undefined, {month: 'numeric', day: 'numeric'});
                                            })() : 'Deadline'}
                                        </button>

                                        {/* Clear Button */}
                                        {deadline && (
                                             <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setDeadline('');
                                                }}
                                                className="absolute -top-2 -right-2 bg-white rounded-full p-0.5 border border-gray-200 shadow-sm hover:bg-red-50 hover:text-red-500 z-10"
                                                title="Clear deadline"
                                             >
                                                <X size={12} />
                                             </button>
                                        )}
                                        
                                        {showDatePicker && (
                                            <>
                                                <div className="fixed inset-0 z-20" onClick={() => setShowDatePicker(false)}></div>
                                                <div className="absolute top-full left-0 mt-2 z-30 bg-white p-3 rounded-xl shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 min-w-[240px]">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-xs font-semibold text-gray-500 uppercase">Set Deadline</span>
                                                    </div>
                                                    <input 
                                                        type="date" 
                                                        value={deadline}
                                                        onChange={(e) => {
                                                            setDeadline(e.target.value);
                                                            setShowDatePicker(false);
                                                        }}
                                                        className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                                                        onClick={(e) => e.stopPropagation()} 
                                                    />
                                                    <div className="flex justify-end">
                                                         <button
                                                            type="button"
                                                            onClick={() => {
                                                                setDeadline('');
                                                                setShowDatePicker(false);
                                                            }}
                                                            className="text-xs text-red-500 hover:text-red-600 hover:underline"
                                                         >
                                                            Clear Deadline
                                                         </button>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={!newTaskText.trim()}
                                    className="bg-gray-900 text-white p-2.5 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md ml-2 shrink-0"
                                    aria-label="Add task"
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Task List */}
                    <div className="space-y-4">
                        {sortedTasks.length === 0 ? (
                            <div className="py-20 text-center">
                                <div className="inline-block p-4 rounded-full bg-blue-50 mb-4 text-blue-400">
                                    <Star size={32} />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-2">All caught up!</h3>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    Your inventory is empty. Add a task above to start organizing your flow.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {sortedTasks.map(task => (
                                    <TaskItem
                                        key={task.id}
                                        task={task}
                                        onUpdate={updateTask}
                                        onDelete={deleteTask}
                                        spiciness={spiciness}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </main>
    </div>
  );
}