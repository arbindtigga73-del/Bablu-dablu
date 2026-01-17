
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Character } from './types';
import GameCanvas from './components/GameCanvas';
import CharacterSelector from './components/CharacterSelector';
import { getGameMessage, getForestFact } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [character, setCharacter] = useState<Character>(Character.BABLU);
  const [lastScore, setLastScore] = useState(0);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [forestFact, setForestFact] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchFact = async () => {
      const fact = await getForestFact();
      setForestFact(fact);
    };
    fetchFact();
  }, []);

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setAiMessage('');
  };

  const handleGameOver = useCallback(async (score: number) => {
    setLastScore(Math.floor(score));
    setGameState(GameState.GAME_OVER);
    setIsLoading(true);
    const msg = await getGameMessage(Math.floor(score), character);
    setAiMessage(msg);
    setIsLoading(false);
  }, [character]);

  return (
    <div className="min-h-screen bg-[#2d5a27] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Forest Elements */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-[#1b3d1b] -z-10 blur-sm"></div>
      
      {gameState === GameState.START && (
        <div className="bg-white/95 p-10 rounded-3xl shadow-2xl text-center max-w-lg w-full border-8 border-yellow-500 animate-in fade-in zoom-in duration-500">
          <h1 className="font-game text-6xl text-amber-800 mb-2">BABLU DABLU</h1>
          <h2 className="font-game text-2xl text-green-700 mb-8 italic">Forest Rescue!</h2>
          
          <p className="text-stone-700 mb-8 font-bold text-lg">
            Stop Logger Vick! Help the bears collect honey and dodge the logs.
          </p>

          <div className="mb-8">
            <h3 className="font-bold text-stone-500 mb-4 uppercase tracking-widest text-sm">Choose Your Hero</h3>
            <CharacterSelector onSelect={setCharacter} selected={character} />
          </div>

          <button
            onClick={startGame}
            className="bg-green-600 hover:bg-green-700 text-white font-game text-4xl px-12 py-4 rounded-full shadow-[0_8px_0_#1b3d1b] active:translate-y-2 active:shadow-none transition-all w-full"
          >
            PLAY NOW!
          </button>
          
          {forestFact && (
            <div className="mt-8 p-4 bg-green-50 rounded-xl border border-green-200">
              <p className="text-xs text-green-800 font-bold uppercase mb-1">Forest Fact:</p>
              <p className="text-sm text-green-700 italic">"{forestFact}"</p>
            </div>
          )}
        </div>
      )}

      {gameState === GameState.PLAYING && (
        <div className="w-full max-w-4xl rounded-3xl overflow-hidden border-8 border-white shadow-2xl relative">
          <GameCanvas 
            character={character} 
            onGameOver={handleGameOver} 
            isPaused={false} 
          />
          <div className="absolute bottom-4 left-4 text-white/50 text-xs font-bold uppercase tracking-widest">
            TAP or SPACE to JUMP
          </div>
        </div>
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="bg-white/95 p-10 rounded-3xl shadow-2xl text-center max-w-lg w-full border-8 border-red-500 animate-in fade-in zoom-in duration-500">
          <h1 className="font-game text-5xl text-red-600 mb-2">OH NO!</h1>
          <p className="font-bold text-stone-700 text-xl mb-4">Logger Vick caught up!</p>
          
          <div className="bg-stone-100 p-6 rounded-2xl mb-6">
            <p className="text-stone-500 uppercase tracking-widest text-sm font-bold">Your Score</p>
            <p className="font-game text-6xl text-amber-600">{lastScore}</p>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center gap-3 mb-6">
              <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-stone-400 italic">Talking to the bears...</p>
            </div>
          ) : (
            aiMessage && (
              <div className="relative bg-yellow-100 p-6 rounded-2xl mb-8 border-2 border-yellow-200">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-black uppercase">
                  Forest Message
                </div>
                <p className="text-amber-900 font-bold italic text-lg leading-relaxed">
                  "{aiMessage}"
                </p>
              </div>
            )
          )}

          <div className="flex flex-col gap-4">
            <button
              onClick={startGame}
              className="bg-green-600 hover:bg-green-700 text-white font-game text-3xl px-8 py-4 rounded-full shadow-[0_6px_0_#1b3d1b] active:translate-y-1 active:shadow-none transition-all"
            >
              TRY AGAIN
            </button>
            <button
              onClick={() => setGameState(GameState.START)}
              className="bg-stone-400 hover:bg-stone-500 text-white font-game text-xl px-8 py-3 rounded-full"
            >
              BACK TO MENU
            </button>
          </div>
        </div>
      )}

      {/* Floating Honey Jar Decorations */}
      <div className="fixed top-10 left-10 text-5xl opacity-20 -rotate-12 select-none pointer-events-none">🍯</div>
      <div className="fixed bottom-20 right-10 text-6xl opacity-20 rotate-12 select-none pointer-events-none">🌳</div>
      <div className="fixed top-40 right-20 text-4xl opacity-10 -rotate-45 select-none pointer-events-none">🐝</div>
    </div>
  );
};

export default App;
