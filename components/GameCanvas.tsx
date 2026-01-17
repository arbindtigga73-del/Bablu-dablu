
import React, { useEffect, useRef, useState } from 'react';
import { Character, GameObject } from '../types';
import { GRAVITY, JUMP_FORCE, BASE_SPEED, PLAYER_SIZE, HONEY_VALUE } from '../constants';

interface Props {
  character: Character;
  onGameOver: (score: number) => void;
  isPaused: boolean;
}

const GameCanvas: React.FC<Props> = ({ character, onGameOver, isPaused }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const gameStateRef = useRef({
    playerY: 0,
    playerVY: 0,
    isJumping: false,
    obstacles: [] as GameObject[],
    frame: 0,
    gameSpeed: BASE_SPEED,
    lastTime: 0,
  });

  const requestRef = useRef<number>();

  const spawnObstacle = (canvasWidth: number, canvasHeight: number) => {
    const types: ('LOG' | 'HONEY' | 'TRAP')[] = ['LOG', 'HONEY', 'LOG', 'TRAP'];
    const type = types[Math.floor(Math.random() * types.length)];
    const width = type === 'HONEY' ? 40 : 60;
    const height = type === 'HONEY' ? 40 : 40;
    
    // Y position: LOGS are on ground, HONEY can be floating
    const groundY = canvasHeight - 100 - height;
    const y = type === 'HONEY' && Math.random() > 0.5 ? groundY - 80 : groundY;

    return {
      x: canvasWidth + 100,
      y,
      width,
      height,
      type
    };
  };

  const update = (time: number) => {
    if (isPaused) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { lastTime } = gameStateRef.current;
    const deltaTime = time - lastTime;
    gameStateRef.current.lastTime = time;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Background (Sky & Ground)
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Ground
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(0, canvas.height - 110, canvas.width, 10);

    // Player Physics
    gameStateRef.current.playerVY += GRAVITY;
    gameStateRef.current.playerY += gameStateRef.current.playerVY;

    const groundLevel = canvas.height - 100 - PLAYER_SIZE;
    if (gameStateRef.current.playerY > groundLevel) {
      gameStateRef.current.playerY = groundLevel;
      gameStateRef.current.playerVY = 0;
      gameStateRef.current.isJumping = false;
    }

    // Draw Player
    const playerX = 100;
    const playerY = gameStateRef.current.playerY;
    
    ctx.fillStyle = character === Character.BABLU ? '#D97706' : '#4B2C20';
    // Draw simple bear body
    ctx.beginPath();
    ctx.roundRect(playerX, playerY, PLAYER_SIZE, PLAYER_SIZE, 15);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.arc(playerX + 15, playerY, 15, 0, Math.PI * 2);
    ctx.arc(playerX + PLAYER_SIZE - 15, playerY, 15, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(playerX + 25, playerY + 25, 8, 0, Math.PI * 2);
    ctx.arc(playerX + PLAYER_SIZE - 25, playerY + 25, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(playerX + 25, playerY + 25, 4, 0, Math.PI * 2);
    ctx.arc(playerX + PLAYER_SIZE - 25, playerY + 25, 4, 0, Math.PI * 2);
    ctx.fill();

    // Update Obstacles
    if (gameStateRef.current.frame % 100 === 0) {
      gameStateRef.current.obstacles.push(spawnObstacle(canvas.width, canvas.height));
    }
    gameStateRef.current.frame++;

    gameStateRef.current.obstacles = gameStateRef.current.obstacles.filter(obs => {
      obs.x -= gameStateRef.current.gameSpeed;

      // Collision Detection
      const collides = (
        playerX < obs.x + obs.width &&
        playerX + PLAYER_SIZE > obs.x &&
        playerY < obs.y + obs.height &&
        playerY + PLAYER_SIZE > obs.y
      );

      if (collides) {
        if (obs.type === 'HONEY') {
          setScore(s => s + HONEY_VALUE);
          return false; // Remove honey
        } else {
          onGameOver(score);
          return false;
        }
      }

      return obs.x + obs.width > 0;
    });

    // Draw Obstacles
    gameStateRef.current.obstacles.forEach(obs => {
      if (obs.type === 'HONEY') {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.ellipse(obs.x + obs.width/2, obs.y + obs.height/2, obs.width/2, obs.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.fillText('HONEY', obs.x, obs.y + obs.height/2 + 5);
      } else if (obs.type === 'LOG') {
        ctx.fillStyle = '#3e2723';
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        // Wood rings
        ctx.strokeStyle = '#5d4037';
        ctx.lineWidth = 3;
        ctx.strokeRect(obs.x + 5, obs.y + 5, obs.width - 10, obs.height - 10);
      } else {
        // TRAP
        ctx.fillStyle = '#212121';
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.height);
        ctx.lineTo(obs.x + obs.width/2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.fill();
      }
    });

    // Score Update (Passive)
    setScore(s => s + 0.1);
    gameStateRef.current.gameSpeed += 0.001; // Accelerate slowly

    requestRef.current = requestAnimationFrame(update);
  };

  const handleJump = () => {
    if (!gameStateRef.current.isJumping) {
      gameStateRef.current.playerVY = JUMP_FORCE;
      gameStateRef.current.isJumping = true;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = Math.min(600, window.innerHeight);
    };

    window.addEventListener('resize', resize);
    resize();

    requestRef.current = requestAnimationFrame(update);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        handleJump();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleJump);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleJump);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPaused, character]);

  return (
    <div className="relative w-full overflow-hidden bg-sky-300">
      <canvas ref={canvasRef} className="w-full h-[600px] shadow-2xl" />
      <div className="absolute top-4 left-4 font-game text-4xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
        Score: {Math.floor(score)}
      </div>
      <div className="absolute top-4 right-4 flex gap-2">
        <div className="bg-yellow-400 p-2 rounded-full border-2 border-yellow-600 animate-bounce">
          🍯
        </div>
      </div>
    </div>
  );
};

export default GameCanvas;
