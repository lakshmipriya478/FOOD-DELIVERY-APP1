import {
  Check,
  Copy,
  Gamepad2,
  Gift,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';

type GameKind =
  | 'car-racing'
  | 'temple-run'
  | 'arrow-shooting'
  | 'bike-racing'
  | 'tic-tac-toe'
  | 'fight'
  | 'maze'
  | 'memory'
  | 'reaction'
  | 'dodge'
  | 'target'
  | 'puzzle';

interface GameDefinition {
  id: string;
  title: string;
  emoji: string;
  description: string;
  kind: GameKind;
  accent: string;
  soft: string;
}

const GAMES: GameDefinition[] = [
  {
    id: 'car-racing',
    title: 'Rainbow Rocket Race',
    emoji: '🏎️',
    description: 'Switch lanes, dodge the silly rival, and race to the rainbow!',
    kind: 'car-racing',
    accent: '#E84A27',
    soft: '#FFF1EC',
  },
  {
    id: 'target',
    title: 'Wacky Target Blast',
    emoji: '🎯',
    description: 'Pop five bouncing targets before the cheeky AI catches you.',
    kind: 'target',
    accent: '#7C3AED',
    soft: '#F3EEFF',
  },
  {
    id: 'memory',
    title: 'Funny Food Memory',
    emoji: '🍕',
    description: 'Match playful food pairs and unlock a tasty bonus.',
    kind: 'memory',
    accent: '#15803D',
    soft: '#ECF7EF',
  },
];

const LIVE_RIVAL_NAMES = [
  'Aarav',
  'Meera',
  'Rohan',
  'Nisha',
  'Kiran',
  'Zoya',
];

interface PostOrderFunZoneProps {
  orderCode: string;
  customerName: string;
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

function getWinner(board: (string | null)[]) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function findBestAiMove(board: (string | null)[]) {
  const minimax = (nextBoard: (string | null)[], maximizing: boolean): number => {
    const winner = getWinner(nextBoard);
    if (winner === 'O') return 10;
    if (winner === 'X') return -10;
    if (nextBoard.every(Boolean)) return 0;

    let best = maximizing ? -Infinity : Infinity;
    nextBoard.forEach((cell, index) => {
      if (cell) return;
      const candidate = [...nextBoard];
      candidate[index] = maximizing ? 'O' : 'X';
      const score = minimax(candidate, !maximizing);
      best = maximizing ? Math.max(best, score) : Math.min(best, score);
    });
    return best;
  };

  let bestScore = -Infinity;
  let bestMove = -1;
  board.forEach((cell, index) => {
    if (cell) return;
    const candidate = [...board];
    candidate[index] = 'O';
    const score = minimax(candidate, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  });
  return bestMove;
}

function playTone(frequency: number, duration = 0.09) {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'triangle';
    gain.gain.setValueAtTime(0.12, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
    oscillator.addEventListener('ended', () => void context.close());
  } catch {
    // Silent fallback for browsers without Web Audio.
  }
}

function GameArena({
  game,
  soundOn,
  onPoints,
}: {
  game: GameDefinition;
  soundOn: boolean;
  onPoints: (points: number) => void;
}) {
  const [status, setStatus] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState('Press start to play');
  const [lane, setLane] = useState(1);
  const [roadTick, setRoadTick] = useState(0);
  const [runnerJump, setRunnerJump] = useState(false);
  const [arrowTarget, setArrowTarget] = useState(50);
  const [ticBoard, setTicBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [fightHealth, setFightHealth] = useState(100);
  const [enemyHealth, setEnemyHealth] = useState(100);
  const [mazePosition, setMazePosition] = useState(0);
  const [memoryCards, setMemoryCards] = useState<string[]>([]);
  const [memoryOpen, setMemoryOpen] = useState<number[]>([]);
  const [memoryMatched, setMemoryMatched] = useState<number[]>([]);
  const [reactionReady, setReactionReady] = useState(false);
  const [reactionStart, setReactionStart] = useState(0);
  const [reactionResult, setReactionResult] = useState('');
  const [dodgeLane, setDodgeLane] = useState(1);
  const [dodgeBlock, setDodgeBlock] = useState(0);
  const [targetPosition, setTargetPosition] = useState({ left: 50, top: 50 });
  const [targetHits, setTargetHits] = useState(0);
  const [puzzle, setPuzzle] = useState([1, 2, 3, 0]);
  const [timeLeft, setTimeLeft] = useState(25);
  const [playerProgress, setPlayerProgress] = useState(0);
  const [aiProgress, setAiProgress] = useState(0);
  const [livePlayers, setLivePlayers] = useState(248);
  const opponentName =
    LIVE_RIVAL_NAMES[
      game.id.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) %
        LIVE_RIVAL_NAMES.length
    ];

  useEffect(() => {
    setStatus('ready');
    setScore(0);
    setMessage('Press start to play');
    setLane(1);
    setRoadTick(0);
    setRunnerJump(false);
    setArrowTarget(50);
    setTicBoard(Array(9).fill(null));
    setFightHealth(100);
    setEnemyHealth(100);
    setMazePosition(0);
    setMemoryCards(['⚡', '🔥', '⭐', '⚡', '🔥', '⭐'].sort(() => Math.random() - 0.5));
    setMemoryOpen([]);
    setMemoryMatched([]);
    setReactionReady(false);
    setReactionResult('');
    setDodgeLane(1);
    setDodgeBlock(0);
    setTargetHits(0);
    setPuzzle([1, 2, 3, 0]);
    setTimeLeft(25);
    setPlayerProgress(0);
    setAiProgress(0);
    setLivePlayers(248);
  }, [game.id]);

  const beep = (frequency: number) => {
    if (soundOn) playTone(frequency);
  };

  const finish = (points: number, text: string) => {
    setStatus('ended');
    setMessage(text);
    setScore((current) => current + points);
    onPoints(points);
    beep(760);
  };

  const start = () => {
    setStatus('playing');
    setScore(0);
    setMessage('Game started — good luck!');
    setTimeLeft(25);
    setPlayerProgress(0);
    setAiProgress(0);
    beep(430);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      setRoadTick((current) => current + 1);
      setTimeLeft((current) => {
        const next = Math.max(0, current - 1);
        if (next === 0) {
          setStatus('ended');
          setMessage('Time up! You completed the live challenge.');
          onPoints(Math.max(5, Math.round(playerProgress)));
        }
        return next;
      });
      setAiProgress((current) =>
        Math.min(100, current + 2 + Math.floor(Math.random() * 6))
      );
      setLivePlayers((current) =>
        Math.max(120, current + (Math.random() > 0.45 ? 1 : -1))
      );
      if (game.kind === 'dodge') {
        setDodgeBlock((current) => (current + 1) % 3);
      }
      if (game.kind === 'fight') {
        setFightHealth((current) => {
          const next = Math.max(0, current - (4 + Math.floor(Math.random() * 7)));
          if (next === 0) {
            setStatus('ended');
            setMessage('AI opponent won this round!');
            onPoints(5);
          }
          return next;
        });
      }
    }, 650);
    return () => clearInterval(timer);
  }, [status, game.kind, playerProgress, onPoints]);

  useEffect(() => {
    if (
      status === 'playing' &&
      playerProgress >= 100 &&
      game.kind !== 'tic-tac-toe'
    ) {
      finish(35, 'Live race complete — you beat the AI opponent!');
    }
  }, [playerProgress, status, game.kind]);

  useEffect(() => {
    if (status === 'playing' && aiProgress >= 100) {
      setStatus('ended');
      setMessage(`${opponentName} reached the finish first!`);
      onPoints(8);
      beep(220);
    }
  }, [aiProgress, status, opponentName]);

  const moveLane = (direction: -1 | 1) => {
    setLane((current) => Math.max(0, Math.min(2, current + direction)));
    setScore((current) => current + 2);
    setPlayerProgress((current) => Math.min(100, current + 7));
    beep(520);
  };

  const handleRunner = () => {
    setRunnerJump(true);
    setScore((current) => current + 5);
    setPlayerProgress((current) => Math.min(100, current + 9));
    setMessage('Nice jump!');
    beep(620);
    setTimeout(() => setRunnerJump(false), 450);
  };

  const handleArrow = () => {
    const distance = Math.abs(arrowTarget - 50);
    const points = Math.max(5, 25 - Math.round(distance));
    setScore((current) => current + points);
    setPlayerProgress((current) => Math.min(100, current + 8));
    setMessage(distance < 8 ? 'Bullseye!' : 'Good shot!');
    setArrowTarget(10 + Math.floor(Math.random() * 80));
    beep(560 + points * 5);
  };

  const handleTic = (index: number) => {
    if (ticBoard[index] || status !== 'playing') return;
    const next = [...ticBoard];
    next[index] = 'X';
    if (getWinner(next) === 'X') {
      setTicBoard(next);
      finish(30, 'You won Tic-Tac-Toe!');
      return;
    }
    const open = next.map((value, cell) => value ? -1 : cell).filter((cell) => cell >= 0);
    if (open.length === 0) {
      setTicBoard(next);
      finish(10, 'Draw — great match!');
      return;
    }
    const computerChoice = findBestAiMove(next);
    if (computerChoice < 0) {
      setTicBoard(next);
      finish(10, 'Draw — great match!');
      return;
    }
    next[computerChoice] = 'O';
    setTicBoard(next);
    if (getWinner(next) === 'O') finish(5, 'AI won — try again!');
  };

  const handleFight = (damage: number) => {
    const nextEnemy = Math.max(0, enemyHealth - damage);
    setEnemyHealth(nextEnemy);
    setFightHealth((current) => Math.max(0, current - 8));
    setScore((current) => current + damage);
    setPlayerProgress((current) => Math.min(100, current + damage));
    beep(260);
    if (nextEnemy === 0) finish(35, 'Knockout! You are the champion!');
  };

  const handleMaze = (direction: number) => {
    const path = [0, 1, 2, 5, 8, 7, 6, 9, 10, 11, 14, 15];
    const currentIndex = path.indexOf(mazePosition);
    const next = currentIndex + direction;
    if (next >= 0 && next < path.length) {
      setMazePosition(path[next]);
      setScore((current) => current + 3);
      if (next === path.length - 1) finish(30, 'Maze escaped!');
    }
  };

  const handleMemory = (index: number) => {
    if (memoryOpen.length === 2 || memoryOpen.includes(index) || memoryMatched.includes(index)) return;
    const nextOpen = [...memoryOpen, index];
    setMemoryOpen(nextOpen);
    if (nextOpen.length === 2) {
      if (memoryCards[nextOpen[0]] === memoryCards[nextOpen[1]]) {
        const nextMatched = [...memoryMatched, ...nextOpen];
        setMemoryMatched(nextMatched);
        setMemoryOpen([]);
        setScore((current) => current + 10);
        if (nextMatched.length === memoryCards.length) finish(30, 'Every pair matched!');
      } else {
        setTimeout(() => setMemoryOpen([]), 650);
      }
    }
  };

  const handleReaction = () => {
    if (!reactionReady) {
      setMessage('Wait for green...');
      setReactionReady(false);
      setTimeout(() => {
        setReactionReady(true);
        setReactionStart(performance.now());
        setMessage('TAP NOW!');
        beep(720);
      }, 900 + Math.random() * 1400);
    } else {
      const milliseconds = Math.round(performance.now() - reactionStart);
      setReactionResult(`${milliseconds} ms`);
      setReactionReady(false);
      finish(Math.max(5, 30 - Math.floor(milliseconds / 50)), `Reaction: ${milliseconds} ms`);
    }
  };

  const handleDodge = (laneChoice: number) => {
    setDodgeLane(laneChoice);
    if (laneChoice === dodgeBlock) {
      setFightHealth((current) => Math.max(0, current - 20));
      setMessage('Hit! Dodge faster!');
      beep(180);
    } else {
      setScore((current) => current + 8);
      setMessage('Clean dodge!');
      beep(620);
    }
  };

  const handleTarget = () => {
    const nextHits = targetHits + 1;
    setTargetHits(nextHits);
    setScore((current) => current + 8);
    setPlayerProgress((current) => Math.min(100, current + 20));
    setTargetPosition({ left: 12 + Math.floor(Math.random() * 76), top: 18 + Math.floor(Math.random() * 64) });
    beep(620);
    if (nextHits >= 5) finish(30, 'Target master!');
  };

  const handlePuzzle = (index: number) => {
    const next = [...puzzle];
    const empty = next.indexOf(0);
    if (Math.abs(empty - index) === 1 && Math.floor(empty / 2) === Math.floor(index / 2)) {
      [next[empty], next[index]] = [next[index], next[empty]];
      setPuzzle(next);
      setScore((current) => current + 5);
      if (next.join('') === '1230') finish(35, 'Puzzle solved!');
    }
  };

  const gameControls = () => {
    if (game.kind === 'car-racing' || game.kind === 'bike-racing') {
      return (
        <div className="arcade-road">
          <div className="arcade-lane-lines" style={{ '--road-tick': roadTick } as CSSProperties} />
          <div className="arcade-player" style={{ left: `${lane * 50}%` }}>{game.kind === 'car-racing' ? '🏎️' : '🏍️'}</div>
          <div className="arcade-rival" style={{ left: `${((roadTick + 1) % 3) * 50}%` }}>🚙</div>
          <div className="arcade-controls">
            <button type="button" onClick={() => moveLane(-1)}>←</button>
            <button type="button" onClick={() => moveLane(1)}>→</button>
          </div>
        </div>
      );
    }
    if (game.kind === 'temple-run') {
      return (
        <div className="temple-run">
          <div className={`temple-player ${runnerJump ? 'is-jumping' : ''}`}>🏃</div>
          <div className="temple-obstacle">🪨</div>
          <button type="button" onClick={handleRunner}>JUMP</button>
        </div>
      );
    }
    if (game.kind === 'arrow-shooting') {
      return (
        <div className="arrow-field">
          <div className="arrow-target" style={{ left: `${arrowTarget}%` }}>🎯</div>
          <button type="button" onClick={handleArrow}>SHOOT</button>
        </div>
      );
    }
    if (game.kind === 'tic-tac-toe') {
      return (
        <div className="tic-grid">
          {ticBoard.map((cell, index) => (
            <button key={index} type="button" onClick={() => handleTic(index)}>{cell}</button>
          ))}
        </div>
      );
    }
    if (game.kind === 'fight') {
      return (
        <div className="fight-arena">
          <div className="fight-health"><span style={{ width: `${enemyHealth}%` }} /></div>
          <div className="fight-fighters"><span>🥊</span><span>🥷</span></div>
          <div className="fight-actions">
            <button type="button" onClick={() => handleFight(12)}>PUNCH</button>
            <button type="button" onClick={() => handleFight(18)}>KICK</button>
          </div>
        </div>
      );
    }
    if (game.kind === 'maze') {
      return (
        <div className="maze-grid">
          {Array.from({ length: 16 }).map((_, index) => (
            <span key={index} className={mazePosition === index ? 'maze-player' : ''}>{mazePosition === index ? '🏃' : index === 15 ? '🏁' : ''}</span>
          ))}
          <div className="maze-controls">
            <button type="button" onClick={() => handleMaze(-1)}>←</button>
            <button type="button" onClick={() => handleMaze(1)}>→</button>
          </div>
        </div>
      );
    }
    if (game.kind === 'memory') {
      return (
        <div className="memory-grid">
          {memoryCards.map((card, index) => (
            <button key={index} type="button" onClick={() => handleMemory(index)}>
              {memoryOpen.includes(index) || memoryMatched.includes(index) ? card : '❓'}
            </button>
          ))}
        </div>
      );
    }
    if (game.kind === 'reaction') {
      return (
        <button type="button" onClick={handleReaction} className={`reaction-button ${reactionReady ? 'is-ready' : ''}`}>
          {reactionReady ? 'TAP!' : reactionResult || 'START'}
        </button>
      );
    }
    if (game.kind === 'dodge') {
      return (
        <div className="dodge-field">
          <div className="dodge-block" style={{ left: `${dodgeBlock * 50}%` }}>⬛</div>
          <div className="dodge-player" style={{ left: `${dodgeLane * 50}%` }}>🛡️</div>
          <div className="dodge-controls">
            <button type="button" onClick={() => handleDodge(0)}>LEFT</button>
            <button type="button" onClick={() => handleDodge(1)}>RIGHT</button>
          </div>
        </div>
      );
    }
    if (game.kind === 'target') {
      return (
        <div className="target-field">
          <button type="button" onClick={handleTarget} style={{ left: `${targetPosition.left}%`, top: `${targetPosition.top}%` }}>🎯</button>
          <p>{targetHits}/5 hits</p>
        </div>
      );
    }
    return (
      <div className="puzzle-grid">
        {puzzle.map((cell, index) => (
          <button key={index} type="button" onClick={() => handlePuzzle(index)}>{cell || ''}</button>
        ))}
      </div>
    );
  };

  return (
    <div className="game-arena">
      <div className="game-score-row">
        <span>{message}</span>
        <strong>{score} points</strong>
      </div>
      <div className="live-match-strip">
        <div>
          <span className="live-dot" />
          <strong>{livePlayers.toLocaleString()} playing live</strong>
        </div>
        <span>AI rival: {opponentName}</span>
      </div>
      <div className="live-race-progress">
        <div>
          <span>You</span>
          <div><i style={{ width: `${playerProgress}%` }} /></div>
        </div>
        <div>
          <span>{opponentName}</span>
          <div><i style={{ width: `${aiProgress}%` }} /></div>
        </div>
      </div>
      <div className="game-time-row">
        <span>Live match</span>
        <strong>{timeLeft}s</strong>
      </div>
      {status === 'ready' ? (
        <button type="button" onClick={start} className="game-start-button"><Play className="h-5 w-5" /> Start game</button>
      ) : status === 'ended' ? (
        <div className="game-ended">
          <p>Game complete!</p>
          <button type="button" onClick={start}><RotateCcw className="h-4 w-4" /> Play again</button>
        </div>
      ) : (
        gameControls()
      )}
    </div>
  );
}

export function PostOrderFunZone({ orderCode, customerName }: PostOrderFunZoneProps) {
  const [selectedGame, setSelectedGame] = useState<GameDefinition | null>(null);
  const [points, setPoints] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [copyStatus, setCopyStatus] = useState('');
  const gameCouponCode = useMemo(
    () =>
      `GAME${points}-${orderCode.replace(/[^A-Z0-9]/gi, '').slice(-5)}`,
    [orderCode, points]
  );

  const copyGift = async () => {
    try {
      await navigator.clipboard.writeText(gameCouponCode);
      setCopyStatus('Game coupon code copied!');
    } catch {
      setCopyStatus('Copy failed — select the code.');
    }
  };

  return (
    <section className="fun-zone relative overflow-hidden rounded-[28px] border border-stone-200 bg-white p-5 sm:p-7">
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF1EC] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#E84A27]">
            <Sparkles className="h-3.5 w-3.5" /> Thank you, {customerName || 'food lover'}
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold text-[#171614]">Your order is in — play the real AI game!</h2>
          <p className="mt-1 text-sm text-[#6B6661]">Win, draw, or lose against the AI. Your result points become a coupon code.</p>
        </div>
        <button type="button" onClick={() => setSoundOn((current) => !current)} className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-[#171614] cursor-pointer">
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />} {soundOn ? 'Music on' : 'Music off'}
        </button>
      </div>

      <div className="relative mt-6 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <div className="gift-card-3d rounded-3xl p-6 text-white">
          <div className="flex items-center justify-between"><Gift className="h-8 w-8" /><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">AI GAME REWARD</span></div>
          <p className="mt-8 text-sm font-medium text-white/80">Points earned from this match</p>
          <p className="mt-1 text-4xl font-black">₹{points} OFF</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <code className="rounded-lg bg-black/25 px-3 py-2 text-sm font-bold tracking-wider">{gameCouponCode}</code>
            <button type="button" onClick={copyGift} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#171614] cursor-pointer">
              {copyStatus === 'Game coupon code copied!' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} Copy
            </button>
          </div>
          {copyStatus && <p className="mt-2 text-xs text-white/90">{copyStatus}</p>}
        </div>
        <div className="rounded-3xl bg-[#171614] p-6 text-white">
          <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-white/60">Coupon points</p><p className="mt-1 text-4xl font-black tabular-nums">{points}</p></div><Trophy className="h-10 w-10 text-[#FBBF24]" /></div>
          <p className="mt-5 text-sm text-white/75">Win 30 points, draw 10 points, or lose 5 points. The code uses your earned points.</p>
          <div className="mt-5 flex flex-wrap gap-2">{['Win = 30 pts', 'Draw = 10 pts', 'Loss = 5 pts'].map((reward) => <span key={reward} className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold">{reward}</span>)}</div>
        </div>
      </div>

      <div className="relative mt-6 flex items-center justify-between"><h3 className="font-display text-xl font-bold text-[#171614]">Challenge the AI</h3><span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B6661]"><Gamepad2 className="h-4 w-4" />Real AI game</span></div>
      <div className="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {GAMES.map((game) => (
          <button key={game.id} type="button" onClick={() => setSelectedGame(game)} style={{ '--game-accent': game.accent, '--game-soft': game.soft } as CSSProperties} className="game-card text-left">
            <span className="text-3xl">{game.emoji}</span><span className="mt-3 block text-sm font-bold text-[#171614]">{game.title}</span><span className="mt-1 block text-[11px] leading-relaxed text-[#6B6661]">{game.description}</span>
          </button>
        ))}
      </div>

      {selectedGame && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selectedGame.title}>
          <div className="game-modal w-full max-w-lg rounded-[28px] bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3"><span className="text-4xl">{selectedGame.emoji}</span><div><h3 className="font-display text-xl font-bold text-[#171614]">{selectedGame.title}</h3><p className="text-xs text-[#6B6661]">{selectedGame.description}</p></div></div>
              <button type="button" onClick={() => setSelectedGame(null)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F1ED] cursor-pointer" aria-label="Close game"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5"><GameArena game={selectedGame} soundOn={soundOn} onPoints={(value) => setPoints((current) => current + value)} /></div>
          </div>
        </div>
      )}
    </section>
  );
}
