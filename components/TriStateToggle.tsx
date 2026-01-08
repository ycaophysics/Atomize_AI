import React from 'react';
import { Star, Flame, MinusCircle, HelpCircle } from 'lucide-react';
import { Importance, Urgency } from '../types';

interface TriStateToggleProps {
  type: 'importance' | 'urgency';
  value: 'High' | 'Unknown' | 'Low';
  onChange: (val: 'High' | 'Unknown' | 'Low') => void;
}

export const TriStateToggle: React.FC<TriStateToggleProps> = ({ type, value, onChange }) => {
  const isImp = type === 'importance';
  
  const handleClick = () => {
    // Cycle: Unknown -> High -> Low -> Unknown
    if (value === 'Unknown') onChange('High');
    else if (value === 'High') onChange('Low');
    else onChange('Unknown');
  };

  // Configuration based on type and state
  const config = {
    importance: {
      High: { 
        icon: Star, 
        style: 'bg-yellow-100 text-yellow-700 border-yellow-200 fill-yellow-500', 
        label: 'Important',
        iconFill: true
      },
      Low: { 
        icon: MinusCircle, 
        style: 'bg-gray-100 text-gray-500 border-gray-200', 
        label: 'Not Important',
        iconFill: false
      },
      Unknown: { 
        icon: Star, 
        style: 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50', 
        label: 'Importance?',
        iconFill: false
      }
    },
    urgency: {
      High: { 
        icon: Flame, 
        style: 'bg-red-100 text-red-700 border-red-200', 
        label: 'Urgent',
        iconFill: true
      },
      Low: { 
        icon: MinusCircle, 
        style: 'bg-gray-100 text-gray-500 border-gray-200', 
        label: 'Not Urgent',
        iconFill: false
      },
      Unknown: { 
        icon: Flame, 
        style: 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50', 
        label: 'Urgency?',
        iconFill: false
      }
    }
  };

  const currentConfig = config[type][value];
  const Icon = currentConfig.icon;

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap border ${currentConfig.style}`}
      title={`Current: ${value}. Click to cycle.`}
    >
      <Icon 
        size={14} 
        className={`mr-1.5 ${currentConfig.iconFill ? (isImp ? 'fill-yellow-500' : 'fill-red-500') : ''}`} 
      />
      {currentConfig.label}
    </button>
  );
};