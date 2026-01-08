import React from 'react';
import { SpicinessLevel } from '../types';
import { Layers, List, ListTree } from 'lucide-react';

interface SpicinessSelectorProps {
  level: SpicinessLevel;
  onChange: (level: SpicinessLevel) => void;
}

export const SpicinessSelector: React.FC<SpicinessSelectorProps> = ({ level, onChange }) => {
  // Logic to map the internal 5-point scale to 3 clear user options
  // Levels 1-2 => Broad
  // Level 3 => Standard
  // Levels 4-5 => Atomic
  
  const currentSelection = level <= 2 ? 'broad' : (level === 3 ? 'standard' : 'atomic');

  return (
    <div className="flex items-center">
        <span className="text-xs font-semibold text-gray-400 uppercase mr-2 hidden sm:block">Breakdown:</span>
        <div className="flex items-center space-x-1 bg-gray-50 border border-gray-200 rounded-lg p-1">
        <button
            type="button"
            onClick={() => onChange(SpicinessLevel.MILD)}
            className={`flex items-center px-2 py-1.5 rounded-md text-xs font-medium transition-all ${
                currentSelection === 'broad' 
                ? 'bg-white text-gray-900 shadow-sm border border-gray-200' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
            }`}
            title="High-level overview (3-5 broad steps)"
        >
            <Layers size={14} className="mr-1.5" />
            Broad
        </button>

        <button
            type="button"
            onClick={() => onChange(SpicinessLevel.HOT)}
            className={`flex items-center px-2 py-1.5 rounded-md text-xs font-medium transition-all ${
                currentSelection === 'standard' 
                ? 'bg-white text-gray-900 shadow-sm border border-gray-200' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
            }`}
            title="Standard step-by-step guide"
        >
            <List size={14} className="mr-1.5" />
            Standard
        </button>

        <button
            type="button"
            onClick={() => onChange(SpicinessLevel.SUPER_SPICY)}
            className={`flex items-center px-2 py-1.5 rounded-md text-xs font-medium transition-all ${
                currentSelection === 'atomic' 
                ? 'bg-white text-gray-900 shadow-sm border border-gray-200' 
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/50'
            }`}
            title="Extremely granular micro-steps for low energy"
        >
            <ListTree size={14} className="mr-1.5" />
            Atomic
        </button>
        </div>
    </div>
  );
};