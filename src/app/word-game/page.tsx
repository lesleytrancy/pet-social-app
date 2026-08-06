'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, Volume2, RotateCcw, ArrowLeft, BookOpen, Sparkles, Trophy } from 'lucide-react';
import {
  wordLibraries,
  mockStats,
  getScoreBucket,
  type LibraryId,
  type Word,
} from '@/mocks/wordGame';

type Phase = 'select' | 'playing' | 'over';
type Answer = 'new' | 'seen';

interface Card {
  word: Word;
  /** 本局内是否首次出现（决定正误） */
  isNew: boolean;
}

const INITIAL_LIVES = 5;
const WRONG_HOLD_MS = 2000;
const CORRECT_HOLD_MS = 650;
const BEST_KEY = (id: LibraryId) => `wordgame:${id}:best`;

/** 随机选下一张卡片：新词按顺序进池，已见词随机复现 */
function pickNextCard(
  words: Word[],
  nextNewIndex: number,
  pool: Word[],
  appeared: Set<string>,
): { card: Card; nextNewIndex: number; pool: Word[] } {
  const hasNew = nextNewIndex < words.length;
  const canRepeat = pool.length > 0;
  // 池子非空时 ~45% 概率复现，否则出新词；无新词则强制复现
  const wantRepeat = canRepeat && (!hasNew || Math.random() < 0.45);

  if (!wantRepeat) {
    const word = words[nextNewIndex];
    const isNew = !appeared.has(word.id);
    appeared.add(word.id);
    pool.push(word);
    return { card: { word, isNew }, nextNewIndex: nextNewIndex + 1, pool };
  }

  // 从池中随机复现
  const word = pool[Math.floor(Math.random() * pool.length)];
  const isNew = !appeared.has(word.id);
  if (isNew) appeared.add(word.id);
  return { card: { word, isNew }, nextNewIndex, pool };
}

function speak(text: string) {
  if (typeof window === 'undefined') return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  u.rate = 0.9;
  const voices = synth.getVoices();
  const gb =
    voices.find((v) => /en-GB/i.test(v.lang)) ||
    voices.find((v) => /en[-_]?GB/i.test(v.name));
  if (gb) u.voice = gb;
  synth.speak(u);
}

export default function WordGamePage() {
  const [phase, setPhase] = useState<Phase>('select');
  const [libraryId, setLibraryId] = useState<LibraryId | null>(null);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [card, setCard] = useState<Card | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [flipUsed, setFlipUsed] = useState(false);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<null | 'correct' | 'wrong'>(null);
  const [finalScore, setFinalScore] = useState(0);
  const [best, setBest] = useState(0);
  const [newRecord, setNewRecord] = useState(false);

  const nextNewIndexRef = useRef(0);
  const poolRef = useRef<Word[]>([]);
  const appearedRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lib = libraryId ? wordLibraries[libraryId] : null;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
    };
  }, []);

  const drawCard = useCallback(
    (opts: { reset?: boolean } = {}) => {
      if (!libraryId) return;
      const words = wordLibraries[libraryId].words;
      if (opts.reset) {
        nextNewIndexRef.current = 0;
        poolRef.current = [];
        appearedRef.current = new Set();
      }
      const { card: next, nextNewIndex, pool } = pickNextCard(
        words,
        nextNewIndexRef.current,
        poolRef.current,
        appearedRef.current,
      );
      nextNewIndexRef.current = nextNewIndex;
      poolRef.current = pool;

      setCard(next);
      setFlipped(false);
      setFlipUsed(false);
      setFeedback(null);
      setLocked(false);
      setRound((r) => r + 1);
    },
    [libraryId],
  );

  const startGame = (id: LibraryId) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setLibraryId(id);
    setLives(INITIAL_LIVES);
    setScore(0);
    setRound(0);
    setFinalScore(0);
    setNewRecord(false);
    setPhase('playing');
    setTimeout(() => {
      nextNewIndexRef.current = 0;
      poolRef.current = [];
      appearedRef.current = new Set();
      const words = wordLibraries[id].words;
      const { card: next, nextNewIndex, pool } = pickNextCard(
        words,
        0,
        [],
        new Set(),
      );
      nextNewIndexRef.current = nextNewIndex;
      poolRef.current = pool;
      setCard(next);
      setFlipped(false);
      setFlipUsed(false);
      setFeedback(null);
      setLocked(false);
      setRound(1);
    }, 0);
  };

  const endGame = (finalS: number) => {
    setFinalScore(finalS);
    setPhase('over');
    if (libraryId) {
      try {
        const prevBest = Number(localStorage.getItem(BEST_KEY(libraryId)) || 0);
        if (finalS > prevBest) {
          localStorage.setItem(BEST_KEY(libraryId), String(finalS));
          setBest(finalS);
          setNewRecord(true);
        } else {
          setBest(prevBest);
        }
      } catch {
        setBest(finalS);
      }
    }
  };

  const handleAnswer = (answer: Answer) => {
    if (!card || locked) return;
    const correct =
      (answer === 'new' && card.isNew) || (answer === 'seen' && !card.isNew);

    setLocked(true);

    if (correct) {
      const newScore = score + 1;
      setScore(newScore);
      setFeedback('correct');
      timerRef.current = setTimeout(() => drawCard(), CORRECT_HOLD_MS);
    } else {
      const newLives = lives - 1;
      setLives(newLives);
      setFeedback('wrong');
      setFlipped(true); // 强制翻面展示背面
      timerRef.current = setTimeout(() => {
        if (newLives <= 0) {
          endGame(score); // 本回合未得分
        } else {
          drawCard();
        }
      }, WRONG_HOLD_MS);
    }
  };

  const handleFlip = () => {
    if (locked || flipUsed || !card) return;
    setFlipped((f) => !f);
    setFlipUsed(true);
  };

  // ----------------------- Screens -----------------------
  if (phase === 'select') {
    return <SelectScreen onPick={startGame} />;
  }

  if (phase === 'over' && lib) {
    return (
      <ResultScreen
        score={finalScore}
        libraryId={lib.id}
        best={best}
        newRecord={newRecord}
        onRetry={() => startGame(lib.id)}
        onChange={() => {
          setPhase('select');
          setLibraryId(null);
        }}
      />
    );
  }

  if (!lib || !card) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-[#FFF8F0]/95 backdrop-blur border-b-[3px] border-[#E8D5C4] px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              if (timerRef.current) clearTimeout(timerRef.current);
              setPhase('select');
            }}
            className="w-9 h-9 bg-[#FFF0E4] pixel-border-sm flex items-center justify-center text-[#4A3B32]"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            <span className="text-base">{lib.emoji}</span>
            <span className="font-bold text-[#4A3B32] text-sm">{lib.name}词库</span>
          </div>
          <div className="flex items-center gap-0.5">
            {Array.from({ length: INITIAL_LIVES }).map((_, i) => (
              <Heart
                key={i}
                size={18}
                className={i < lives ? 'text-[#FF8FA3]' : 'text-[#E8D5C4]'}
                fill={i < lives ? '#FF8FA3' : '#E8D5C4'}
                strokeWidth={2}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mt-2.5 px-1">
          <span className="text-[0.7rem] text-[#9E8E82]">
            第 {Math.max(round, 1)} 回合
          </span>
          <div className="flex items-center gap-1">
            <Sparkles size={13} className="text-[#FF8FA3]" />
            <span className="text-sm font-bold text-[#FF8FA3]">{score}</span>
            <span className="text-[0.65rem] text-[#9E8E82]">正确</span>
          </div>
        </div>
      </header>

      {/* Card stage */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 relative">
        <div
          className={`absolute inset-x-0 top-0 bottom-0 pointer-events-none ${
            feedback === 'wrong'
              ? 'animate-flashRed'
              : feedback === 'correct'
                ? 'animate-flashGreen'
                : ''
          }`}
        />

        <div className="w-full max-w-[320px] aspect-[3/4] flip-3d">
          <div
            className={`flip-inner ${flipped ? 'is-flipped' : ''} ${
              feedback === 'wrong' ? 'animate-shake' : ''
            }`}
            onClick={handleFlip}
            role="button"
            aria-label="点击翻转卡片"
          >
            {/* Front: 英文单词 */}
            <div className="flip-face cursor-pointer">
              <div className="w-full h-full bg-white pixel-border rounded-2xl flex flex-col items-center justify-center p-6 select-none">
                <div
                  className="w-12 h-1 rounded-full mb-5"
                  style={{ background: lib.accent }}
                />
                <span className="text-4xl font-extrabold text-[#4A3B32] tracking-tight break-all text-center">
                  {card.word.en}
                </span>
                <div className="mt-6 flex items-center gap-1.5 text-[#9E8E82] text-[0.7rem]">
                  <BookOpen size={13} />
                  <span>认得吗？点击卡片看释义</span>
                </div>
                <div
                  className="mt-4 px-3 py-1 rounded-full text-[0.6rem] font-bold text-white"
                  style={{ background: lib.accent }}
                >
                  NEW / SEEN ?
                </div>
              </div>
            </div>

            {/* Back: 单词 + 释义 + 读音 */}
            <div className="flip-face flip-back">
              <div
                className="w-full h-full pixel-border rounded-2xl flex flex-col items-center justify-center p-6 select-none"
                style={{ background: lib.accent }}
              >
                <span className="text-2xl font-extrabold text-white break-all text-center">
                  {card.word.en}
                </span>
                <span className="text-sm text-white/80 mt-1">
                  {card.word.phonetic}
                </span>
                <div className="w-10 h-px bg-white/40 my-4" />
                <span className="text-lg font-bold text-white text-center break-all px-2">
                  {card.word.zh}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(card.word.en);
                  }}
                  className="mt-5 w-12 h-12 bg-white rounded-full pixel-border-sm flex items-center justify-center text-[#4A3B32] active:translate-x-0.5 active:translate-y-0.5 transition-transform"
                  aria-label="播放读音"
                >
                  <Volume2 size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="h-7 mt-3 flex items-center">
          {feedback === 'correct' && (
            <span className="text-[#7FD8BE] font-bold text-sm animate-popIn">
              ✓ 答对啦！
            </span>
          )}
          {feedback === 'wrong' && (
            <span className="text-[#FF8FA3] font-bold text-sm animate-popIn">
              ✗ 答错了，记忆一下 · 2s 后继续
            </span>
          )}
        </div>
      </main>

      {/* Answer buttons */}
      <footer className="px-4 pb-6 pt-2">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleAnswer('new')}
            disabled={locked}
            className="py-4 bg-white pixel-border rounded-xl font-bold text-[#4A3B32] active:translate-x-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60 flex flex-col items-center gap-0.5"
          >
            <span className="text-base">NEW</span>
            <span className="text-[0.65rem] text-[#9E8E82] font-normal">没见过</span>
          </button>
          <button
            onClick={() => handleAnswer('seen')}
            disabled={locked}
            className="py-4 bg-[#4A3B32] pixel-border rounded-xl font-bold text-white active:translate-x-0.5 active:translate-y-0.5 transition-transform disabled:opacity-60 flex flex-col items-center gap-0.5"
          >
            <span className="text-base">SEEN</span>
            <span className="text-[0.65rem] text-white/70 font-normal">见过</span>
          </button>
        </div>
        <p className="text-center text-[0.65rem] text-[#9E8E82] mt-3">
          判断本局内是否第一次见到该单词 · 每轮仅可翻卡 1 次
        </p>
      </footer>
    </div>
  );
}

/* ----------------------- Library Select ----------------------- */
function SelectScreen({ onPick }: { onPick: (id: LibraryId) => void }) {
  const list = Object.values(wordLibraries);
  return (
    <div className="min-h-screen flex flex-col px-4 py-6 animate-fadeInUp">
      <Link
        href="/front/home"
        className="w-9 h-9 bg-[#FFF0E4] pixel-border-sm flex items-center justify-center text-[#4A3B32] mb-4"
      >
        <ArrowLeft size={18} />
      </Link>

      <div className="text-center mb-1">
        <div className="text-5xl mb-2">🃏</div>
        <h1 className="text-2xl font-extrabold text-[#4A3B32]">单词卡片</h1>
        <p className="text-sm text-[#9E8E82] mt-1">
          还记得见过它吗？考验你的短时记忆
        </p>
      </div>

      <div className="bg-[#FFF0E4] pixel-border rounded-xl p-3 my-5 text-[0.72rem] text-[#9E8E82] leading-relaxed">
        <div className="flex items-center gap-1.5 font-bold text-[#4A3B32] mb-1">
          <Sparkles size={14} className="text-[#FF8FA3]" /> 玩法
        </div>
        初始生命 <b className="text-[#FF8FA3]">5</b> 点 · 见过就选 SEEN，没见过选 NEW ·
        答错扣 1 血并强制翻卡记忆 · 生命归零结束。
      </div>

      <div className="space-y-3">
        {list.map((l) => (
          <button
            key={l.id}
            onClick={() => onPick(l.id)}
            className="w-full bg-white pixel-border rounded-xl p-4 flex items-center gap-3 active:translate-x-0.5 active:translate-y-0.5 transition-transform text-left"
          >
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl pixel-border-sm shrink-0"
              style={{ background: l.accent }}
            >
              {l.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-[#4A3B32]">{l.name}</div>
              <div className="text-[0.7rem] text-[#9E8E82]">{l.desc}</div>
              <div className="text-[0.65rem] text-[#9E8E82] mt-0.5">
                {l.words.length} 词 · 社区均分 {mockStats[l.id].avg} / 最高{' '}
                {mockStats[l.id].max}
              </div>
            </div>
            <span className="text-[#9E8E82]">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ----------------------- Result ----------------------- */
function ResultScreen({
  score,
  libraryId,
  best,
  newRecord,
  onRetry,
  onChange,
}: {
  score: number;
  libraryId: LibraryId;
  best: number;
  newRecord: boolean;
  onRetry: () => void;
  onChange: () => void;
}) {
  const stats = mockStats[libraryId];
  const lib = wordLibraries[libraryId];
  const myBucket = getScoreBucket(score);
  const maxCount = Math.max(...stats.distribution.map((d) => d.count));
  const beatAvg = score >= stats.avg;
  const beatMax = score >= stats.max;
  const totalPlayers = stats.distribution.reduce((s, d) => s + d.count, 0);

  const comparison = [
    { label: '我的分数', value: score, color: '#FF8FA3', highlight: true },
    { label: '社区平均', value: stats.avg, color: '#7FD8BE' },
    { label: '社区最高', value: stats.max, color: '#C9A0DC' },
  ];
  const maxCmp = Math.max(score, stats.max, stats.avg, 1);

  const beatRate = Math.round(
    ((stats.distribution
      .slice(0, myBucket)
      .reduce((s, d) => s + d.count, 0) +
      (stats.distribution[myBucket]?.count || 0) / 2) /
      totalPlayers) *
      100,
  );

  return (
    <div className="min-h-screen flex flex-col px-4 py-6 animate-fadeInUp">
      <div className="text-center mt-2">
        <div className="text-5xl mb-2">{newRecord ? '🏆' : beatAvg ? '🎉' : '💪'}</div>
        <h1 className="text-xl font-extrabold text-[#4A3B32]">游戏结束</h1>
        <p className="text-xs text-[#9E8E82] mt-1">
          {lib.emoji} {lib.name}词库
        </p>
      </div>

      <div className="bg-[#FFF0E4] pixel-border rounded-xl p-5 mt-4 text-center relative">
        {newRecord && (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF8FA3] text-white text-[0.6rem] font-bold px-2 py-0.5 pixel-border-sm rounded-full whitespace-nowrap">
            NEW RECORD
          </span>
        )}
        <div className="text-[0.7rem] text-[#9E8E82]">本轮正确回合数</div>
        <div className="text-5xl font-extrabold text-[#FF8FA3] my-1">{score}</div>
        <div className="flex items-center justify-center gap-3 text-[0.7rem] text-[#9E8E82]">
          <span className="flex items-center gap-1">
            <Trophy size={12} className="text-[#C9A0DC]" /> 最佳 {best}
          </span>
          <span className="w-px h-3 bg-[#E8D5C4]" />
          <span>
            {beatAvg ? '已超越平均 🎯' : `距平均还差 ${stats.avg - score}`}
          </span>
        </div>
      </div>

      {/* comparison bar chart */}
      <section className="mt-5">
        <h3 className="text-sm font-bold text-[#4A3B32] mb-3 flex items-center gap-1.5">
          📊 分数对比
        </h3>
        <div className="bg-white pixel-border rounded-xl p-4">
          <div className="flex items-end justify-around gap-3 h-36">
            {comparison.map((c) => {
              const h = Math.max((c.value / maxCmp) * 100, 6);
              return (
                <div
                  key={c.label}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-xs font-bold" style={{ color: c.color }}>
                    {c.value}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-md pixel-border-sm transition-all"
                    style={{
                      height: `${h}%`,
                      background: c.color,
                      boxShadow: c.highlight
                        ? '3px 3px 0 #4A3B32'
                        : '2px 2px 0 rgba(74,59,50,0.2)',
                    }}
                  />
                  <span className="text-[0.62rem] text-[#9E8E82] text-center leading-tight">
                    {c.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* distribution histogram */}
      <section className="mt-5">
        <h3 className="text-sm font-bold text-[#4A3B32] mb-3 flex items-center gap-1.5">
          📈 社区分数分布
        </h3>
        <div className="bg-white pixel-border rounded-xl p-4">
          <div className="flex items-end justify-between gap-2 h-32">
            {stats.distribution.map((d, i) => {
              const h = Math.max((d.count / maxCount) * 100, 6);
              const mine = i === myBucket;
              return (
                <div
                  key={d.label}
                  className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                >
                  <span className="text-[0.6rem] text-[#9E8E82]">{d.count}</span>
                  <div
                    className="w-full rounded-t-sm transition-all relative"
                    style={{
                      height: `${h}%`,
                      background: mine ? '#FF8FA3' : '#E8D5C4',
                      boxShadow: mine ? '2px 2px 0 #4A3B32' : 'none',
                    }}
                  >
                    {mine && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[0.55rem] whitespace-nowrap bg-[#4A3B32] text-white px-1 rounded">
                        你在这
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[0.58rem] text-center ${
                      mine ? 'font-bold text-[#FF8FA3]' : 'text-[#9E8E82]'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[0.62rem] text-[#9E8E82] mt-3 text-center">
            {beatMax
              ? '你已登顶本词库最高分，太强了！'
              : beatAvg
                ? `高于社区平均，击败约 ${beatRate}% 的玩家`
                : '继续努力，多记几轮就能超过平均分啦'}
          </p>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          onClick={onChange}
          className="py-3.5 bg-white pixel-border rounded-xl font-bold text-[#4A3B32] active:translate-x-0.5 active:translate-y-0.5 transition-transform flex items-center justify-center gap-1.5"
        >
          <BookOpen size={16} /> 换词库
        </button>
        <button
          onClick={onRetry}
          className="py-3.5 bg-[#FF8FA3] pixel-border rounded-xl font-bold text-white active:translate-x-0.5 active:translate-y-0.5 transition-transform flex items-center justify-center gap-1.5"
        >
          <RotateCcw size={16} /> 再来一局
        </button>
      </div>
    </div>
  );
}
