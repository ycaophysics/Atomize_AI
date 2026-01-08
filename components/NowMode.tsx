import React, { useState, useMemo } from 'react';
import { Task, Importance, Urgency } from '../types';
import { CheckCircle, Clock, ArrowRight, ArrowLeft, Footprints, Play, SkipForward } from 'lucide-react';

interface NowModeProps {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onExit: () => void;
}

export const NowMode: React.FC<NowModeProps> = ({ tasks, onUpdate, onExit }) => {
  const [skippedIds, setSkippedIds] = useState<Set<string>>(new Set());
  const [isWorking, setIsWorking] = useState(false);

  const focusQueue = useMemo(() => {
    // 1. Filter out completed and skipped
    const active = tasks.filter(t => !t.isCompleted && !skippedIds.has(t.id));
    
    // 2. Sort by Priority
    const getScore = (imp: Importance, urg: Urgency) => {
        let score = 0;
        if (imp === 'High') score += 4;
        if (imp === 'Unknown') score += 2;
        // Low = 0
        
        if (urg === 'High') score += 2;
        if (urg === 'Unknown') score += 1;
        // Low = 0
        return score;
    };

    return active.sort((a, b) => {
      const scoreA = getScore(a.importance, a.urgency);
      const scoreB = getScore(b.importance, b.urgency);
      return scoreB - scoreA;
    });
  }, [tasks, skippedIds]);

  const currentTask = focusQueue[0];
  const alternates = focusQueue.slice(1, 3);

  const handleComplete = () => {
    if (!currentTask) return;
    
    onUpdate({ 
        ...currentTask, 
        isCompleted: true, 
        status: 'Done' 
    });
    setIsWorking(false);
  };

  const handleSkip = () => {
    if (currentTask) {
      const newSkipped = new Set(skippedIds);
      newSkipped.add(currentTask.id);
      setSkippedIds(newSkipped);
      setIsWorking(false);
    }
  };

  const handleSnooze = () => {
      // Downgrade urgency for now
      if (currentTask) {
          onUpdate({ ...currentTask, urgency: 'Low' });
          handleSkip();
      }
  };

  if (!currentTask) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 animate-in fade-in duration-500">
        <div className="bg-green-100 p-6 rounded-full text-green-600 mb-6">
          <CheckCircle size={64} />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-2">All Clear!</h2>
        <p className="text-gray-500 mb-8 max-w-md">
          You've cleared your focus queue for this session. Great work!
        </p>
        <button 
          onClick={onExit}
          className="px-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
        >
          Return to Inventory
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pt-4 pb-20 animate-in slide-in-from-bottom-4 duration-500">
      {/* Navigation */}
      <div className="mb-8">
        <button 
          onClick={onExit}
          className="flex items-center text-gray-500 hover:text-gray-800 transition-colors"
        >
          <ArrowLeft size={20} className="mr-1" /> Back to Inventory
        </button>
      </div>

      {/* Main Now Card */}
      <div className="bg-white border-2 border-blue-500/20 rounded-3xl shadow-2xl overflow-hidden relative mb-12">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 to-purple-600"></div>
        
        <div className="p-8 md:p-12 text-center">
            <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold tracking-wider uppercase rounded-full mb-6">
                Now Focused On
            </div>

            {/* Content */}
            <div className="mb-10">
                {currentTask.tinyFirstStep ? (
                    <>
                         <div className="flex items-center justify-center space-x-2 text-indigo-600 mb-3 animate-pulse">
                            <Footprints size={20} />
                            <span className="font-semibold uppercase tracking-wide text-sm">Tiny Next Step</span>
                         </div>
                         <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4 leading-tight">
                            {currentTask.tinyFirstStep}
                         </h2>
                         <div className="text-lg text-gray-400 font-medium">
                            Task: {currentTask.text}
                         </div>
                    </>
                ) : (
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-2 leading-tight">
                        {currentTask.text}
                    </h2>
                )}
            </div>

            {/* Timer / Status Placeholder */}
            {isWorking && (
                <div className="mb-8 p-4 bg-blue-50 rounded-xl border border-blue-100 inline-block animate-in fade-in zoom-in">
                    <div className="flex items-center space-x-2 text-blue-700">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                        </span>
                        <span className="font-mono font-bold text-xl">Focus Mode Active</span>
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                {!isWorking ? (
                     <button 
                        onClick={() => setIsWorking(true)}
                        className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-xl shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:scale-105 transition-all flex items-center justify-center"
                    >
                        <Play size={24} className="mr-2 fill-current" />
                        Start Focus
                    </button>
                ) : (
                    <button 
                        onClick={handleComplete}
                        className="w-full sm:w-auto px-8 py-4 bg-green-500 text-white text-lg font-bold rounded-xl shadow-lg shadow-green-500/30 hover:bg-green-600 hover:scale-105 transition-all flex items-center justify-center"
                    >
                        <CheckCircle size={24} className="mr-2" />
                        Mark Done
                    </button>
                )}

                <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                        onClick={handleSkip}
                        className="flex-1 sm:flex-none px-6 py-4 bg-white border border-gray-200 text-gray-600 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center"
                        title="Skip for now"
                    >
                        <SkipForward size={20} className="mr-2" />
                        Skip
                    </button>
                    <button 
                        onClick={handleSnooze}
                        className="flex-1 sm:flex-none px-6 py-4 bg-white border border-gray-200 text-gray-600 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center"
                        title="Low Urgency"
                    >
                        <Clock size={20} className="mr-2" />
                        Defer
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Alternates */}
      {alternates.length > 0 && (
          <div className="px-4">
              <h3 className="text-gray-400 font-semibold uppercase tracking-wider text-sm mb-4 text-center">Up Next</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {alternates.map(task => (
                      <div key={task.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm opacity-75 hover:opacity-100 transition-opacity">
                          <div className="flex items-start justify-between mb-2">
                              <span className="font-semibold text-gray-700 line-clamp-2">{task.text}</span>
                              {task.importance === 'High' && <span className="text-yellow-500">★</span>}
                          </div>
                          <div className="flex items-center text-xs text-gray-400">
                              {task.estimate || 'No estimate'}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
};