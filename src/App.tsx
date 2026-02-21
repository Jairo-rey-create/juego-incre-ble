/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Shield, 
  Eye, 
  EyeOff, 
  Trophy, 
  AlertCircle, 
  Book, 
  Flame, 
  Ghost, 
  Video, 
  RefreshCw,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX
} from 'lucide-react';
import { GameState, ClientMessage, ServerMessage, Player, GameMode } from './types';

const CATEGORIES = ['Comida', 'Animales', 'Países', 'Bíblico', 'Absurdo', 'Profesiones', 'Películas', 'Objetos', 'Deportes', 'Videojuegos'];

const PUNISHMENTS = [
  "Cantar el coro de una canción infantil con voz de ópera.",
  "Hacer 10 sentadillas mientras explicas por qué no eres el infiltrado.",
  "Imitar a un animal que el grupo elija durante 30 segundos.",
  "Contar un chiste tan malo que nadie se ría (si alguien se ríe, pierdes).",
  "Hablar con acento extranjero hasta la próxima ronda.",
  "Mantener una cara seria mientras todos intentan hacerte reír.",
  "Publicar un estado absurdo en WhatsApp elegido por el grupo.",
  "Bailar 'Baby Shark' sin música.",
  "Hacer mímica de una película famosa hasta que alguien adivine.",
  "Decir un trabalenguas difícil 3 veces rápido sin equivocarte."
];

export default function App() {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '';
  });
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [joined, setJoined] = useState(false);
  const [showWord, setShowWord] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(5);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (isMusicPlaying) {
      if (!audioRef.current) {
        audioRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3');
        audioRef.current.loop = true;
        audioRef.current.volume = 0.2;
      }
      audioRef.current.play().catch(e => console.error("Audio play failed", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isMusicPlaying]);

  useEffect(() => {
    if (joined && !socketRef.current) {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const socket = new WebSocket(`${protocol}//${window.location.host}`);
      
      socket.onopen = () => {
        const msg: ClientMessage = { type: 'JOIN_ROOM', name, roomId: roomId || 'default' };
        socket.send(JSON.stringify(msg));
      };

      socket.onmessage = (event) => {
        const msg: ServerMessage = JSON.parse(event.data);
        if (msg.type === 'STATE_UPDATE') {
          setGameState(msg.state);
          setError(null);
        } else if (msg.type === 'ERROR') {
          setError(msg.message);
        }
      };

      socketRef.current = socket;
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [joined]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState?.status === 'PLAYING') {
      setTimeLeft(5);
      timer = setInterval(() => {
        setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState?.status, gameState?.currentTurn]);

  const sendMessage = (msg: ClientMessage) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(msg));
    }
  };

  const getModeColors = (mode: GameMode) => {
    switch (mode) {
      case 'EXTREME': return 'from-red-600 to-orange-600 shadow-red-500/20';
      case 'BIBLICAL': return 'from-blue-600 to-cyan-500 shadow-blue-500/20';
      case 'CHAOTIC': return 'from-purple-600 to-pink-500 shadow-purple-500/20';
      case 'TIKTOK': return 'from-pink-500 to-rose-500 shadow-pink-500/20';
      default: return 'from-orange-500 to-red-600 shadow-orange-500/20';
    }
  };

  const getModeIcon = (mode: GameMode) => {
    switch (mode) {
      case 'EXTREME': return <Flame size={24} />;
      case 'BIBLICAL': return <Book size={24} />;
      case 'CHAOTIC': return <Ghost size={24} />;
      case 'TIKTOK': return <Video size={24} />;
      default: return <Shield size={24} />;
    }
  };

  const me = gameState?.players.find(p => p.name === name);

  if (!joined) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 font-sans overflow-hidden relative">
        {/* Animated Background Accents */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-600/20 blur-[120px] rounded-full animate-pulse delay-700" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-[#111] border border-white/10 rounded-[2.5rem] p-10 shadow-[0_0_80px_rgba(0,0,0,0.5)] relative z-10"
        >
          <div className="text-center mb-10">
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="inline-block"
            >
              <h1 className="text-5xl font-black tracking-tighter mb-2 bg-gradient-to-br from-orange-400 via-red-500 to-purple-600 bg-clip-text text-transparent drop-shadow-sm">
                INFILTRADO
              </h1>
            </motion.div>
            <p className="text-white/40 text-[10px] uppercase font-black tracking-[0.3em]">Multiverso Edition</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-2">Tu Identidad</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-lg font-bold placeholder:text-white/10"
                placeholder="Nombre de agente..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-2">Código de Misión</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-lg font-bold placeholder:text-white/10"
                  placeholder="SALA-PRIVADA"
                />
                {roomId && (
                  <button 
                    onClick={() => {
                      const url = new URL(window.location.href);
                      url.searchParams.set('room', roomId);
                      navigator.clipboard.writeText(url.toString());
                      alert('¡Enlace de invitación copiado!');
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                    title="Copiar enlace de invitación"
                  >
                    <RefreshCw size={18} className="text-orange-500" />
                  </button>
                )}
              </div>
            </div>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => name && setJoined(true)}
              className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-orange-900/20 flex items-center justify-center gap-3 text-lg"
            >
              INICIAR OPERACIÓN <ChevronRight size={24} />
            </motion.button>
          </div>

          <div className="mt-10 pt-8 border-t border-white/5 flex justify-around opacity-30">
            <Shield size={24} />
            <Users size={24} />
            <Ghost size={24} />
          </div>
        </motion.div>
      </div>
    );
  }

  if (!gameState) return <div className="min-h-screen bg-black flex items-center justify-center text-white">Conectando...</div>;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Players & Info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#141414] border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Users size={20} className="text-orange-500" />
                Jugadores ({gameState.players.length})
              </h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsMusicPlaying(!isMusicPlaying)}
                  className={`p-1.5 rounded-lg transition-all ${isMusicPlaying ? 'bg-orange-500/20 text-orange-500' : 'bg-white/5 text-white/30'}`}
                  title={isMusicPlaying ? "Pausar música" : "Poner música relajante"}
                >
                  {isMusicPlaying ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
                <div className="px-3 py-1 bg-white/5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white/50">
                  SALA: {gameState.roomId}
                </div>
                <button 
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('room', gameState.roomId);
                    navigator.clipboard.writeText(url.toString());
                    alert('¡Enlace de invitación copiado!');
                  }}
                  className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-orange-500"
                  title="Copiar enlace"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {gameState.players.map((p) => (
                <motion.div 
                  layout
                  key={p.id}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                    p.isEliminated 
                      ? 'bg-red-950/20 border-red-900/30 opacity-50' 
                      : p.id === me?.id 
                        ? 'bg-orange-500/10 border-orange-500/50' 
                        : 'bg-white/5 border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      p.isEliminated ? 'bg-red-900 text-white' : 'bg-orange-600 text-white'
                    }`}>
                      {p.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm flex items-center gap-2">
                        {p.name}
                        {p.isOrganizer && <Shield size={12} className="text-orange-500" />}
                      </p>
                      <p className="text-[10px] text-white/40 uppercase font-bold">
                        {p.isEliminated ? 'Eliminado' : 'En juego'}
                      </p>
                    </div>
                  </div>
                  {gameState.status === 'VOTING' && !me?.isEliminated && p.id !== me?.id && !p.isEliminated && (
                    <button 
                      onClick={() => sendMessage({ type: 'VOTE', targetId: p.id })}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase transition-all ${
                        me?.votedFor === p.id 
                          ? 'bg-orange-500 text-white' 
                          : 'bg-white/10 hover:bg-white/20 text-white/70'
                      }`}
                    >
                      {me?.votedFor === p.id ? 'Votado' : 'Votar'}
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          <div className="bg-[#141414] border border-white/10 rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase text-white/40 mb-4 flex items-center gap-2">
              <Info size={16} /> Reglas Rápidas
            </h3>
            <ul className="text-xs space-y-3 text-white/70">
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0" /> Pistas de UNA sola palabra.</li>
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0" /> No repetir pistas de otros.</li>
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0" /> Tienes 5 segundos para hablar.</li>
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1 shrink-0" /> Infiltrado gana si sobrevive 2 rondas.</li>
            </ul>
          </div>

          <div className="bg-[#141414] border border-white/10 rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase text-white/40 mb-4 flex items-center gap-2">
              <Trophy size={16} /> Consejos Pro
            </h3>
            <ul className="text-xs space-y-3 text-white/70">
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1 shrink-0" /> Mantén el ritmo: no dejes que piensen mucho.</li>
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1 shrink-0" /> Fomenta las acusaciones dramáticas.</li>
              <li className="flex gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1 shrink-0" /> Usa el chat para votaciones secretas si es necesario.</li>
            </ul>
          </div>
        </div>

        {/* Right Column: Game Area */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {gameState.status === 'LOBBY' && (
              <motion.div 
                key="lobby"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="bg-[#111] border border-white/10 rounded-[2.5rem] p-10 h-full flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-500 via-red-500 to-purple-600" />
                
                <div className="w-24 h-24 bg-orange-500/10 rounded-[2rem] flex items-center justify-center mb-8 border border-orange-500/20">
                  <RefreshCw size={48} className="text-orange-500 animate-spin-slow" />
                </div>
                <h2 className="text-4xl font-black mb-4 tracking-tighter">SALA DE ESPERA</h2>
                <p className="text-white/40 mb-12 max-w-md font-medium">
                  Configura la misión. Elige una categoría o un modo especial para alterar la realidad del juego.
                </p>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 p-4 bg-red-600/20 border border-red-500/50 rounded-2xl text-red-500 font-black text-sm flex items-center gap-3 justify-center"
                  >
                    <AlertCircle size={20} />
                    {error}
                  </motion.div>
                )}

                {me?.isOrganizer ? (
                  <div className="w-full max-w-2xl space-y-8">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      {CATEGORIES.map(cat => (
                        <motion.button 
                          whileHover={{ y: -2 }}
                          key={cat}
                          onClick={() => sendMessage({ type: 'START_GAME', category: cat, mode: 'NORMAL' })}
                          className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hover:border-orange-500/50"
                        >
                          {cat}
                        </motion.button>
                      ))}
                    </div>
                    
                    <div className="pt-8 border-t border-white/5">
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-6">Modos Especiales</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          onClick={() => sendMessage({ type: 'START_GAME', category: 'Comida', mode: 'EXTREME' })}
                          className="flex flex-col items-center gap-3 bg-red-600/10 text-red-500 border border-red-500/30 p-6 rounded-3xl hover:bg-red-600/20 transition-all"
                        >
                          <Flame size={28} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Extremo</span>
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          onClick={() => sendMessage({ type: 'START_GAME', category: 'Bíblico', mode: 'BIBLICAL' })}
                          className="flex flex-col items-center gap-3 bg-blue-600/10 text-blue-400 border border-blue-400/30 p-6 rounded-3xl hover:bg-blue-600/20 transition-all"
                        >
                          <Book size={28} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Bíblico</span>
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          onClick={() => sendMessage({ type: 'START_GAME', category: 'Absurdo', mode: 'CHAOTIC' })}
                          className="flex flex-col items-center gap-3 bg-purple-600/10 text-purple-400 border border-purple-400/30 p-6 rounded-3xl hover:bg-purple-600/20 transition-all"
                        >
                          <Ghost size={28} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Caótico</span>
                        </motion.button>
                        <motion.button 
                          whileHover={{ scale: 1.02 }}
                          onClick={() => sendMessage({ type: 'START_GAME', category: 'Comida', mode: 'TIKTOK' })}
                          className="flex flex-col items-center gap-3 bg-pink-600/10 text-pink-400 border border-pink-400/30 p-6 rounded-3xl hover:bg-pink-600/20 transition-all"
                        >
                          <Video size={28} />
                          <span className="text-[10px] font-black uppercase tracking-widest">TikTok</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex items-center gap-3 text-orange-500 font-black uppercase tracking-widest animate-pulse">
                      <AlertCircle size={24} />
                      Esperando órdenes del líder...
                    </div>
                    <p className="text-white/20 text-xs font-bold">Prepárate para cualquier categoría.</p>
                  </div>
                )}
              </motion.div>
            )}

            {gameState.status === 'PLAYING' && (
              <motion.div 
                key="playing"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-[#111] border-2 rounded-[3rem] p-10 h-full flex flex-col relative overflow-hidden border-white/10`}
              >
                {/* Mode Indicator Bar */}
                <div className={`absolute top-0 left-0 w-full h-3 bg-gradient-to-r ${getModeColors(gameState.mode)}`} />
                
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl font-black tracking-tighter text-white">RONDA {gameState.round}</span>
                      <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/5 border border-white/10`}>
                        {gameState.mode}
                      </div>
                    </div>
                    <p className="text-white/40 text-[10px] uppercase font-black tracking-[0.3em]">Misión: {gameState.category}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className={`px-6 py-3 bg-gradient-to-r ${getModeColors(gameState.mode)} rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg`}>
                      FASE: PISTAS
                    </div>
                  </div>
                </div>

                {/* Turn Indicator & Timer */}
                <div className="mb-8 flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center font-black text-white">
                      {gameState.players.filter(p => !p.isEliminated)[gameState.currentTurn]?.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Turno de:</p>
                      <p className="font-black text-white">{gameState.players.filter(p => !p.isEliminated)[gameState.currentTurn]?.name}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-1">Tiempo</p>
                    <div className={`text-2xl font-black ${timeLeft <= 2 ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}>
                      0:0{timeLeft}
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="relative group cursor-pointer" 
                    onClick={() => setShowWord(!showWord)}
                  >
                    <motion.div 
                      animate={{ 
                        scale: showWord ? 1.1 : 1,
                        rotateY: showWord ? 180 : 0
                      }}
                      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                      className={`w-64 h-64 rounded-[4rem] flex flex-col items-center justify-center border-8 transition-all duration-500 ${
                        showWord 
                          ? `bg-gradient-to-br ${getModeColors(gameState.mode)} border-white/20 shadow-[0_0_100px_rgba(234,88,12,0.4)]` 
                          : 'bg-black/60 border-white/5 backdrop-blur-xl'
                      }`}
                    >
                      <div className={showWord ? "[transform:rotateY(180deg)]" : ""}>
                        {showWord ? (
                          <div className="text-center">
                            <div className="mb-4 opacity-40 flex justify-center">{getModeIcon(gameState.mode)}</div>
                            <p className="text-[10px] uppercase font-black tracking-[0.3em] opacity-60 mb-3">Tu Palabra</p>
                            <h3 className="text-4xl font-black tracking-tighter drop-shadow-2xl">{me?.word}</h3>
                          </div>
                        ) : (
                          <div className="text-center">
                            <Eye size={48} className="mb-4 text-white/20 mx-auto group-hover:text-orange-500 transition-colors" />
                            <p className="text-xs font-black uppercase tracking-[0.4em] text-white/30">REVELAR</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                    {!showWord && (
                      <motion.div 
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[10px] font-black px-5 py-2 rounded-full uppercase tracking-widest shadow-2xl z-20 border-2 border-white/20"
                      >
                        ¡SOLO PARA TUS OJOS!
                      </motion.div>
                    )}
                  </motion.div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  {me?.isOrganizer && (
                    <>
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => sendMessage({ type: 'NEXT_TURN' })}
                        className="bg-white/10 text-white font-black py-4 rounded-2xl hover:bg-white/20 transition-all border border-white/10"
                      >
                        SIGUIENTE TURNO
                      </motion.button>
                      <motion.button 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => sendMessage({ type: 'START_VOTING' })}
                        className="bg-orange-600 text-white font-black py-4 rounded-2xl hover:bg-orange-500 transition-all shadow-xl shadow-orange-900/20"
                      >
                        VOTAR AHORA
                      </motion.button>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {gameState.status === 'VOTING' && (
              <motion.div 
                key="voting"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#111] border-2 border-red-600/30 rounded-[3rem] p-10 h-full flex flex-col relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-3 bg-red-600 animate-pulse" />
                <div className="flex items-center justify-between mb-12">
                  <h2 className="text-4xl font-black tracking-tighter text-red-500">EL JUICIO</h2>
                  <div className="px-6 py-3 bg-red-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest">
                    FASE: VOTACIÓN
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-red-600/10 rounded-full flex items-center justify-center mb-8 border border-red-600/20">
                    <AlertCircle size={48} className="text-red-600 animate-bounce" />
                  </div>
                  <h3 className="text-2xl font-black mb-4">¿Quién es el Infiltrado?</h3>
                  <p className="text-white/40 max-w-md font-bold mb-12">
                    Selecciona al agente que creas que ha dado la pista más sospechosa. Si fallan, el infiltrado estará más cerca de la victoria.
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                    {gameState.players.filter(p => !p.isEliminated && p.id !== me?.id).map(p => (
                      <motion.button
                        key={p.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => sendMessage({ type: 'VOTE', targetId: p.id })}
                        className={`p-6 rounded-[2rem] border-2 transition-all flex items-center gap-4 ${
                          me?.votedFor === p.id 
                            ? 'bg-red-600 border-red-400 shadow-lg shadow-red-600/20' 
                            : 'bg-white/5 border-white/10 hover:border-red-600/50'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-black">
                          {p.name[0]}
                        </div>
                        <span className="text-lg font-black">{p.name}</span>
                        {me?.votedFor === p.id && <CheckCircle2 className="ml-auto" />}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {gameState.status === 'REVEAL' && (
              <motion.div 
                key="reveal"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#111] border-4 border-white/10 rounded-[3.5rem] p-12 h-full flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                {/* Background Glow */}
                <div className={`absolute inset-0 opacity-10 blur-[100px] ${
                  gameState.players.find(p => p.isInfiltrator)?.isEliminated ? 'bg-green-500' : 'bg-red-500'
                }`} />

                <div className="mb-12 relative z-10">
                  {gameState.players.find(p => p.isInfiltrator)?.isEliminated ? (
                    <div className="space-y-6">
                      <motion.div 
                        initial={{ y: 20 }} animate={{ y: 0 }}
                        className="w-32 h-32 bg-green-500/20 rounded-[2.5rem] flex items-center justify-center mx-auto border-2 border-green-500/30"
                      >
                        <Trophy size={64} className="text-green-500" />
                      </motion.div>
                      <h2 className="text-6xl font-black text-green-500 tracking-tighter">¡VICTORIA!</h2>
                      <p className="text-white/40 font-black uppercase tracking-[0.3em]">El Infiltrado ha sido neutralizado</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <motion.div 
                        initial={{ y: 20 }} animate={{ y: 0 }}
                        className="w-32 h-32 bg-red-500/20 rounded-[2.5rem] flex items-center justify-center mx-auto border-2 border-red-500/30"
                      >
                        <Ghost size={64} className="text-red-500" />
                      </motion.div>
                      <h2 className="text-6xl font-black text-red-500 tracking-tighter">¡DERROTA!</h2>
                      <p className="text-white/40 font-black uppercase tracking-[0.3em]">El Infiltrado escapó con la información</p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-2xl mb-12 relative z-10">
                  <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
                    <p className="text-[10px] uppercase font-black text-white/20 mb-4 tracking-widest">Palabra de Agentes</p>
                    <p className="text-4xl font-black tracking-tighter">{gameState.commonWord}</p>
                  </div>
                  <div className="p-8 bg-orange-500/10 rounded-[2.5rem] border border-orange-500/30 backdrop-blur-md">
                    <p className="text-[10px] uppercase font-black text-orange-500/60 mb-4 tracking-widest">Palabra del Infiltrado</p>
                    <p className="text-4xl font-black tracking-tighter text-orange-500">{gameState.infiltratorWord}</p>
                  </div>
                </div>

                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                  className="w-full max-w-xl p-8 bg-red-950/20 border-2 border-red-900/30 rounded-[2.5rem] mb-12 relative z-10"
                >
                  <h4 className="text-[10px] font-black uppercase text-red-500 mb-4 flex items-center justify-center gap-3 tracking-[0.4em]">
                    <AlertCircle size={18} /> PENALIZACIÓN
                  </h4>
                  <p className="text-xl font-bold italic text-white/90 leading-relaxed">
                    "{PUNISHMENTS[Math.floor(Math.random() * PUNISHMENTS.length)]}"
                  </p>
                </motion.div>

                {me?.isOrganizer && (
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => sendMessage({ type: 'RESET_GAME' })}
                    className="bg-white text-black font-black px-16 py-6 rounded-[2rem] hover:bg-orange-500 hover:text-white transition-all text-xl shadow-2xl relative z-10"
                  >
                    NUEVA MISIÓN
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer / Versions Info */}
      <div className="max-w-6xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#141414] border border-white/10 rounded-2xl">
          <div className="flex items-center gap-2 mb-2 text-red-500">
            <Flame size={16} />
            <span className="text-xs font-black uppercase">Extremo</span>
          </div>
          <p className="text-[10px] text-white/50">Eliminación inmediata si dudan mucho. Rondas relámpago de 3 segundos.</p>
        </div>
        <div className="p-4 bg-[#141414] border border-white/10 rounded-2xl">
          <div className="flex items-center gap-2 mb-2 text-blue-400">
            <Book size={16} />
            <span className="text-xs font-black uppercase">Bíblico</span>
          </div>
          <p className="text-[10px] text-white/50">Categorías de personajes, milagros y lugares de la Biblia. Tono respetuoso.</p>
        </div>
        <div className="p-4 bg-[#141414] border border-white/10 rounded-2xl">
          <div className="flex items-center gap-2 mb-2 text-purple-500">
            <Ghost size={16} />
            <span className="text-xs font-black uppercase">Caótico</span>
          </div>
          <p className="text-[10px] text-white/50">Palabras absurdas y acusaciones dramáticas estilo novela mexicana.</p>
        </div>
        <div className="p-4 bg-[#141414] border border-white/10 rounded-2xl">
          <div className="flex items-center gap-2 mb-2 text-pink-500">
            <Video size={16} />
            <span className="text-xs font-black uppercase">TikTok Live</span>
          </div>
          <p className="text-[10px] text-white/50">Involucra al chat en las votaciones. Frases gancho para retención.</p>
        </div>
      </div>
    </div>
  );
}
