import React, { useState } from 'react';
import { Task, SpicinessLevel, Importance, Urgency } from '../types';
import { GripVertical, ChevronRight, ChevronDown, Wand2, MoreVertical, Trash2, Clock, CheckSquare, Square, Edit2, Plus, Star, Flame, Footprints, Calendar, X, Save, MinusCircle } from 'lucide-react';
import { breakDownTask, estimateTime } from '../services/geminiService';

interface TaskItemProps {
  task: Task;
  onUpdate: (updatedTask: Task) => void;
  onDelete: (taskId: string) => void;
  spiciness: SpicinessLevel;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdate, onDelete, spiciness }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<{
      text: string;
      importance: Importance;
      urgency: Urgency;
      deadline: string;
  }>({
    text: task.text,
    importance: task.importance,
    urgency: task.urgency,
    deadline: task.deadline || ''
  });

  const toggleComplete = () => {
    const newStatus = !task.isCompleted ? 'Done' : 'Todo';
    onUpdate({ 
        ...task, 
        isCompleted: !task.isCompleted,
        status: newStatus
    });
  };

  const toggleExpand = () => {
    onUpdate({ ...task, isExpanded: !task.isExpanded });
  };

  const handleBreakDown = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const result = await breakDownTask(task.text, spiciness);
      
      const newSubtasks: Task[] = result.subtasks.map((sub, idx) => ({
        id: `${task.id}-sub-${Date.now()}-${idx}`,
        text: sub.text,
        isCompleted: false,
        status: 'Todo',
        importance: task.importance,
        urgency: task.urgency,
        energyLevel: 'Unknown',
        subtasks: [],
        estimate: sub.estimate, // Now populated from AI
        isExpanded: false,
      }));
      
      onUpdate({ 
        ...task, 
        tinyFirstStep: result.tinyFirstStep, // Save the tiny step
        subtasks: [...task.subtasks, ...newSubtasks],
        isExpanded: true 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEstimate = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const estimate = await estimateTime(task.text);
      onUpdate({ ...task, estimate });
    } finally {
      setIsLoading(false);
      setIsMenuOpen(false);
    }
  };

  const handleAddSubtaskManual = () => {
    const newSubtask: Task = {
      id: `${task.id}-manual-${Date.now()}`,
      text: "New subtask",
      isCompleted: false,
      status: 'Todo',
      importance: task.importance,
      urgency: task.urgency,
      energyLevel: 'Unknown',
      subtasks: [],
      isExpanded: false
    };
    onUpdate({ 
      ...task, 
      subtasks: [...task.subtasks, newSubtask],
      isExpanded: true 
    });
    setIsMenuOpen(false);
  };

  const handleUpdateSubtask = (updatedSubtask: Task) => {
    const newSubtasks = task.subtasks.map(t => 
      t.id === updatedSubtask.id ? updatedSubtask : t
    );
    onUpdate({ ...task, subtasks: newSubtasks });
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const newSubtasks = task.subtasks.filter(t => t.id !== subtaskId);
    onUpdate({ ...task, subtasks: newSubtasks });
  };

  const startEditing = () => {
      setEditForm({
          text: task.text,
          importance: task.importance,
          urgency: task.urgency,
          deadline: task.deadline || ''
      });
      setIsEditing(true);
      setIsMenuOpen(false);
  }

  const saveEdit = () => {
    onUpdate({ 
        ...task, 
        text: editForm.text,
        importance: editForm.importance,
        urgency: editForm.urgency,
        deadline: editForm.deadline
    });
    setIsEditing(false);
  };

  // Determine styling based on Priority
  const isHighPriority = task.importance === 'High';
  const isUrgent = task.urgency === 'High';
  const isDoFirst = isHighPriority && isUrgent;
  const isSchedule = isHighPriority && !isUrgent;
  
  let borderClass = 'border-transparent';
  if (!task.isCompleted) {
    if (isDoFirst) borderClass = 'border-l-4 border-l-red-500';
    else if (isSchedule) borderClass = 'border-l-4 border-l-yellow-400';
  }

  // Calculate Overdue Status correctly (comparing Dates, ignoring Time/Timezone shifts)
  const isOverdue = (() => {
      if (!task.deadline) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Midnight local
      
      const [y, m, d] = task.deadline.split('-').map(Number);
      const deadlineDate = new Date(y, m - 1, d); // Midnight local
      
      return deadlineDate < today;
  })();

  const deadlineDisplay = (() => {
      if (!task.deadline) return '';
      const [y, m, d] = task.deadline.split('-').map(Number);
      const deadlineDate = new Date(y, m - 1, d);
      return deadlineDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  })();

  // Edit Mode Render
  if (isEditing) {
      return (
        <div className="flex flex-col w-full bg-white border-2 border-blue-500 rounded-xl shadow-lg p-4 animate-in fade-in zoom-in-95 duration-200">
            {/* Text Input */}
            <input 
                type="text" 
                value={editForm.text}
                onChange={(e) => setEditForm({...editForm, text: e.target.value})}
                className="w-full text-lg font-medium p-2 border-b-2 border-gray-100 focus:border-blue-500 outline-none mb-4"
                placeholder="Task name"
                autoFocus
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Importance Selector */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Importance</label>
                    <div className="flex bg-gray-50 p-1 rounded-lg">
                        {(['High', 'Unknown', 'Low'] as Importance[]).map((level) => (
                             <button 
                                key={level}
                                onClick={() => setEditForm({...editForm, importance: level})}
                                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${
                                    editForm.importance === level 
                                    ? 'bg-white text-gray-900 shadow-sm border border-gray-200' 
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {level === 'High' && 'Important'}
                                {level === 'Unknown' && 'Unknown'}
                                {level === 'Low' && 'Not Important'}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Urgency Selector */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Urgency</label>
                    <div className="flex bg-gray-50 p-1 rounded-lg">
                        {(['High', 'Unknown', 'Low'] as Urgency[]).map((level) => (
                             <button 
                                key={level}
                                onClick={() => setEditForm({...editForm, urgency: level})}
                                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${
                                    editForm.urgency === level 
                                    ? 'bg-white text-gray-900 shadow-sm border border-gray-200' 
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {level === 'High' && 'Urgent'}
                                {level === 'Unknown' && 'Unknown'}
                                {level === 'Low' && 'Not Urgent'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Deadline & Actions Row */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <div className="flex items-center">
                    <Calendar size={16} className="text-gray-400 mr-2" />
                    <input 
                        type="date" 
                        value={editForm.deadline}
                        onChange={(e) => setEditForm({...editForm, deadline: e.target.value})}
                        className="text-sm text-gray-700 bg-gray-50 border-gray-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500"
                    />
                </div>

                <div className="flex space-x-2">
                    <button onClick={() => setIsEditing(false)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors" title="Cancel">
                        <X size={20} />
                    </button>
                    <button onClick={saveEdit} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium">
                        <Save size={16} className="mr-2" /> Save
                    </button>
                </div>
            </div>
        </div>
      );
  }

  // View Mode Render
  return (
    <div className="flex flex-col w-full">
      {/* Task Row */}
      <div 
        className={`group relative flex items-center py-4 px-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-all ${task.isCompleted ? 'opacity-50 bg-gray-50' : ''} ${borderClass}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Drag Handle */}
        <div className={`mr-2 text-gray-300 cursor-move ${isHovered ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
          <GripVertical size={16} />
        </div>

        {/* Checkbox */}
        <button onClick={toggleComplete} className="mr-4 text-gray-300 hover:text-blue-500 transition-colors">
          {task.isCompleted ? <CheckSquare className="text-blue-500" size={24} /> : <Square size={24} />}
        </button>

        {/* Content Container */}
        <div className="flex-grow min-w-0 flex flex-col justify-center">
            
            <div className="flex items-center">
                <span 
                    className={`text-lg text-gray-800 break-words cursor-pointer ${task.isCompleted ? 'line-through text-gray-400' : ''}`}
                    onClick={() => toggleExpand()}
                >
                    {task.text}
                </span>
            </div>

            {/* Meta Row: Tiny Step + Badges */}
            <div className="flex flex-wrap items-center mt-1 gap-2 min-h-[20px]">
                
                {/* Tiny First Step Indicator */}
                {!task.isCompleted && task.tinyFirstStep && (
                    <div className="flex items-center text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md animate-in fade-in slide-in-from-left-2">
                        <Footprints size={12} className="mr-1.5" />
                        Next: {task.tinyFirstStep}
                    </div>
                )}

                {/* Priority Badges */}
                {!task.isCompleted && (
                    <>
                        {task.importance === 'High' && (
                            <span className="flex items-center text-[10px] uppercase tracking-wider font-bold text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100">
                                Important
                            </span>
                        )}
                        {task.importance === 'Low' && (
                            <span className="flex items-center text-[10px] uppercase tracking-wider font-bold text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100">
                                Low Priority
                            </span>
                        )}

                        {task.urgency === 'High' && (
                            <span className="flex items-center text-[10px] uppercase tracking-wider font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                                Urgent
                            </span>
                        )}
                        {task.urgency === 'Low' && (
                            <span className="flex items-center text-[10px] uppercase tracking-wider font-bold text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-100">
                                Chill
                            </span>
                        )}
                    </>
                )}

                {/* Deadline Badge */}
                {!task.isCompleted && task.deadline && (
                    <div className={`flex items-center text-xs font-medium px-2 py-0.5 rounded border ${
                        isOverdue ? 'text-red-600 bg-red-50 border-red-100' : 'text-gray-500 bg-gray-50 border-gray-100'
                    }`}>
                        <Calendar size={10} className="mr-1.5" />
                        {deadlineDisplay}
                    </div>
                )}

                {/* Estimate Badge */}
                {task.estimate && (
                    <div className="flex items-center text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                        <Clock size={10} className="mr-1" />
                        {task.estimate}
                    </div>
                )}
            </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center pl-2">
             {/* Expand/Collapse */}
             {task.subtasks.length > 0 && (
                <button 
                onClick={toggleExpand}
                className="p-1 mr-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                >
                <div className="flex items-center space-x-1 text-xs font-medium">
                    <span>{task.subtasks.filter(t => t.isCompleted).length}/{task.subtasks.length}</span>
                    {task.isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </div>
                </button>
            )}

            {/* Magic Wand */}
            <button 
                onClick={handleBreakDown}
                disabled={isLoading}
                className={`p-2 rounded-full text-blue-500 bg-blue-50 hover:bg-blue-100 transition-all ml-2 ${isLoading ? 'animate-pulse' : ''} ${!isHovered && !isLoading && !isMenuOpen ? 'opacity-0' : 'opacity-100'}`}
                title="Atomize Task"
            >
                <Wand2 size={16} />
            </button>

            {/* Menu */}
            <div className="relative ml-1">
                <button 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className={`p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-opacity ${!isHovered && !isMenuOpen ? 'opacity-0' : 'opacity-100'}`}
                >
                    <MoreVertical size={18} />
                </button>

                {isMenuOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)} />
                        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden text-sm animate-in fade-in zoom-in duration-200">
                            <div className="p-1 space-y-0.5">
                                <button onClick={startEditing} className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-teal-50 rounded-lg text-left font-medium">
                                    <Edit2 size={14} className="mr-2 text-teal-500" /> Edit Details
                                </button>
                                <button onClick={handleEstimate} className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-blue-50 rounded-lg text-left">
                                    <Clock size={14} className="mr-2 text-blue-500" /> Estimate Time
                                </button>
                                <button onClick={handleAddSubtaskManual} className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-green-50 rounded-lg text-left">
                                    <Plus size={14} className="mr-2 text-green-500" /> Add Step manually
                                </button>
                                <div className="border-t border-gray-100 my-1"></div>
                                <button onClick={() => { onDelete(task.id); setIsMenuOpen(false); }} className="flex items-center w-full px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-left">
                                    <Trash2 size={14} className="mr-2" /> Delete
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
      </div>

      {/* Subtasks */}
      {task.isExpanded && task.subtasks.length > 0 && (
        <div className="pl-6 w-full mt-2 space-y-2 border-l-2 border-gray-100 ml-6">
          {task.subtasks.map((subtask) => (
            <TaskItem
              key={subtask.id}
              task={subtask}
              onUpdate={handleUpdateSubtask}
              onDelete={handleDeleteSubtask}
              spiciness={spiciness}
            />
          ))}
        </div>
      )}
    </div>
  );
};