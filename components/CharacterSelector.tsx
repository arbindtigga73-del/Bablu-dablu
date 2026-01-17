
import React from 'react';
import { Character } from '../types';

interface Props {
  onSelect: (char: Character) => void;
  selected: Character;
}

const CharacterSelector: React.FC<Props> = ({ onSelect, selected }) => {
  return (
    <div className="flex gap-8 mb-8">
      <button
        onClick={() => onSelect(Character.BABLU)}
        className={`p-4 rounded-2xl transition-all border-4 transform hover:scale-105 ${
          selected === Character.BABLU ? 'border-yellow-400 bg-yellow-100' : 'border-transparent bg-white'
        }`}
      >
        <div className="w-24 h-24 bg-[#D97706] rounded-full mb-2 flex items-center justify-center text-4xl shadow-lg">
          🐻
        </div>
        <p className="font-game text-xl text-amber-900">BABLU</p>
      </button>

      <button
        onClick={() => onSelect(Character.DABLU)}
        className={`p-4 rounded-2xl transition-all border-4 transform hover:scale-105 ${
          selected === Character.DABLU ? 'border-yellow-400 bg-yellow-100' : 'border-transparent bg-white'
        }`}
      >
        <div className="w-24 h-24 bg-[#4B2C20] rounded-full mb-2 flex items-center justify-center text-4xl shadow-lg">
          🐻
        </div>
        <p className="font-game text-xl text-stone-900">DABLU</p>
      </button>
    </div>
  );
};

export default CharacterSelector;
