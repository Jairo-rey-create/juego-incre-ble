import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { GameState, ClientMessage, ServerMessage, Player, GameMode } from './src/types';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const rooms = new Map<string, GameState>();
const clients = new Map<WebSocket, { roomId: string; playerId: string }>();

function broadcast(roomId: string) {
  const state = rooms.get(roomId);
  if (!state) return;

  const message: ServerMessage = { type: 'STATE_UPDATE', state };
  const payload = JSON.stringify(message);

  clients.forEach((clientInfo, ws) => {
    if (clientInfo.roomId === roomId && ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  });
}

const CATEGORIES: Record<string, { common: string; infiltrator: string }[]> = {
  'Comida': [
    { common: 'Pizza', infiltrator: 'Hamburguesa' },
    { common: 'Sushi', infiltrator: 'Ceviche' },
    { common: 'Tacos', infiltrator: 'Burritos' },
    { common: 'Pasta', infiltrator: 'Lasaña' },
    { common: 'Helado', infiltrator: 'Yogurt' }
  ],
  'Animales': [
    { common: 'Perro', infiltrator: 'Lobo' },
    { common: 'Gato', infiltrator: 'Tigre' },
    { common: 'Elefante', infiltrator: 'Mamut' },
    { common: 'Delfín', infiltrator: 'Ballena' },
    { common: 'Águila', infiltrator: 'Halcón' }
  ],
  'Países': [
    { common: 'España', infiltrator: 'Portugal' },
    { common: 'México', infiltrator: 'Colombia' },
    { common: 'Japón', infiltrator: 'China' },
    { common: 'Francia', infiltrator: 'Italia' },
    { common: 'Argentina', infiltrator: 'Uruguay' }
  ],
  'Profesiones': [
    { common: 'Médico', infiltrator: 'Enfermero' },
    { common: 'Arquitecto', infiltrator: 'Ingeniero' },
    { common: 'Bombero', infiltrator: 'Policía' },
    { common: 'Chef', infiltrator: 'Panadero' },
    { common: 'Piloto', infiltrator: 'Astronauta' }
  ],
  'Películas': [
    { common: 'Titanic', infiltrator: 'Avatar' },
    { common: 'Star Wars', infiltrator: 'Star Trek' },
    { common: 'El Padrino', infiltrator: 'Scarface' },
    { common: 'Toy Story', infiltrator: 'Shrek' },
    { common: 'Batman', infiltrator: 'Superman' }
  ],
  'Objetos': [
    { common: 'Lámpara', infiltrator: 'Linterna' },
    { common: 'Reloj', infiltrator: 'Cronómetro' },
    { common: 'Espejo', infiltrator: 'Ventana' },
    { common: 'Silla', infiltrator: 'Sofá' },
    { common: 'Cuchara', infiltrator: 'Tenedor' }
  ],
  'Deportes': [
    { common: 'Fútbol', infiltrator: 'Rugby' },
    { common: 'Tenis', infiltrator: 'Pádel' },
    { common: 'Baloncesto', infiltrator: 'Voleibol' },
    { common: 'Natación', infiltrator: 'Waterpolo' },
    { common: 'Boxeo', infiltrator: 'UFC' }
  ],
  'Videojuegos': [
    { common: 'Minecraft', infiltrator: 'Roblox' },
    { common: 'Mario Bros', infiltrator: 'Sonic' },
    { common: 'Fortnite', infiltrator: 'PUBG' },
    { common: 'FIFA', infiltrator: 'PES' },
    { common: 'Zelda', infiltrator: 'Elden Ring' }
  ],
  'Música': [
    { common: 'Guitarra', infiltrator: 'Bajo' },
    { common: 'Piano', infiltrator: 'Teclado' },
    { common: 'Batería', infiltrator: 'Percusión' },
    { common: 'Violín', infiltrator: 'Chelo' },
    { common: 'Trompeta', infiltrator: 'Saxofón' }
  ],
  'Tecnología': [
    { common: 'iPhone', infiltrator: 'Android' },
    { common: 'Laptop', infiltrator: 'Tablet' },
    { common: 'WhatsApp', infiltrator: 'Telegram' },
    { common: 'Netflix', infiltrator: 'Disney+' },
    { common: 'Google', infiltrator: 'ChatGPT' }
  ],
  'Bíblico': [
    { common: 'Moisés', infiltrator: 'Noé' },
    { common: 'David', infiltrator: 'Goliat' },
    { common: 'Pedro', infiltrator: 'Pablo' },
    { common: 'Jerusalén', infiltrator: 'Belén' },
    { common: 'Maná', infiltrator: 'Pan' }
  ],
  'Absurdo': [
    { common: 'Calcetín con hueco', infiltrator: 'Guante sin dedos' },
    { common: 'Unicornio triste', infiltrator: 'Dragón con frío' },
    { common: 'Cuchara de palo', infiltrator: 'Tenedor de plástico' },
    { common: 'Nube de algodón', infiltrator: 'Almohada de plumas' },
    { common: 'Internet lento', infiltrator: 'Batería al 1%' }
  ]
};

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const message: ClientMessage = JSON.parse(data.toString());
    
    switch (message.type) {
      case 'JOIN_ROOM': {
        const { name, roomId } = message;
        let state = rooms.get(roomId);
        
        if (!state) {
          state = {
            roomId,
            players: [],
            status: 'LOBBY',
            mode: 'NORMAL',
            round: 1,
            currentTurn: 0
          };
          rooms.set(roomId, state);
        }

        const playerId = Math.random().toString(36).substring(7);
        const player: Player = {
          id: playerId,
          name,
          isOrganizer: state.players.length === 0,
          isInfiltrator: false,
          isEliminated: false
        };

        state.players.push(player);
        clients.set(ws, { roomId, playerId });
        broadcast(roomId);
        break;
      }

      case 'START_GAME': {
        const info = clients.get(ws);
        if (!info) return;
        const state = rooms.get(info.roomId);
        if (!state || state.status !== 'LOBBY') return;

        if (state.players.length < 4) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Se necesitan al menos 4 jugadores.' }));
          return;
        }

        const { category, mode } = message;
        let selectedCategory = category;
        
        // Mode specific category overrides
        if (mode === 'BIBLICAL') selectedCategory = 'Bíblico';
        if (mode === 'CHAOTIC') selectedCategory = 'Absurdo';

        const pairs = CATEGORIES[selectedCategory] || CATEGORIES['Comida'];
        const pair = pairs[Math.floor(Math.random() * pairs.length)];
        
        const infiltratorIndex = Math.floor(Math.random() * state.players.length);
        
        state.status = 'PLAYING';
        state.mode = mode;
        state.category = selectedCategory;
        state.commonWord = pair.common;
        state.infiltratorWord = pair.infiltrator;
        state.round = 1;
        state.currentTurn = 0;

        state.players.forEach((p, i) => {
          p.isInfiltrator = i === infiltratorIndex;
          p.word = p.isInfiltrator ? state.infiltratorWord : state.commonWord;
          p.isEliminated = false;
          p.votedFor = undefined;
        });

        broadcast(info.roomId);
        break;
      }

      case 'NEXT_TURN': {
        const info = clients.get(ws);
        if (!info) return;
        const state = rooms.get(info.roomId);
        if (!state || state.status !== 'PLAYING') return;

        const activePlayers = state.players.filter(p => !p.isEliminated);
        state.currentTurn = (state.currentTurn + 1) % activePlayers.length;
        
        broadcast(info.roomId);
        break;
      }

      case 'START_VOTING': {
        const info = clients.get(ws);
        if (!info) return;
        const state = rooms.get(info.roomId);
        if (!state || state.status !== 'PLAYING') return;

        state.status = 'VOTING';
        broadcast(info.roomId);
        break;
      }

      case 'VOTE': {
        const info = clients.get(ws);
        if (!info) return;
        const state = rooms.get(info.roomId);
        if (!state) return;

        const player = state.players.find(p => p.id === info.playerId);
        if (!player || player.isEliminated) return;

        player.votedFor = message.targetId;
        
        // Check if everyone has voted
        const activePlayers = state.players.filter(p => !p.isEliminated);
        const allVoted = activePlayers.every(p => p.votedFor);

        if (allVoted) {
          // Count votes
          const votes: Record<string, number> = {};
          activePlayers.forEach(p => {
            if (p.votedFor) votes[p.votedFor] = (votes[p.votedFor] || 0) + 1;
          });

          let maxVotes = 0;
          let targetId = '';
          Object.entries(votes).forEach(([id, count]) => {
            if (count > maxVotes) {
              maxVotes = count;
              targetId = id;
            }
          });

          const eliminated = state.players.find(p => p.id === targetId);
          if (eliminated) {
            eliminated.isEliminated = true;
            if (eliminated.isInfiltrator) {
              state.status = 'REVEAL';
            } else if (state.round >= 2) {
              state.status = 'REVEAL';
            } else {
              state.round++;
              state.status = 'PLAYING';
              state.currentTurn = 0;
              state.players.forEach(p => p.votedFor = undefined);
            }
          }
        }

        broadcast(info.roomId);
        break;
      }

      case 'RESET_GAME': {
        const info = clients.get(ws);
        if (!info) return;
        const state = rooms.get(info.roomId);
        if (!state) return;

        state.status = 'LOBBY';
        state.round = 1;
        state.players.forEach(p => {
          p.isEliminated = false;
          p.votedFor = undefined;
          p.word = undefined;
          p.isInfiltrator = false;
        });

        broadcast(info.roomId);
        break;
      }
    }
  });

  ws.on('close', () => {
    const info = clients.get(ws);
    if (info) {
      const state = rooms.get(info.roomId);
      if (state) {
        state.players = state.players.filter(p => p.id !== info.playerId);
        if (state.players.length === 0) {
          rooms.delete(info.roomId);
        } else {
          // Reassign organizer if needed
          if (!state.players.some(p => p.isOrganizer)) {
            state.players[0].isOrganizer = true;
          }
          broadcast(info.roomId);
        }
      }
      clients.delete(ws);
    }
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
