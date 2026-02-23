import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Person } from '../lib/destiny-engine';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

function getRandomBazi() {
  const stem = STEMS[Math.floor(Math.random() * STEMS.length)];
  const branch = BRANCHES[Math.floor(Math.random() * BRANCHES.length)];
  return stem + branch;
}

export default function LoadingAnimation({ personA, personB }: { personA: Person, personB: Person }) {
  const [particles, setParticles] = useState<{ id: number; char: string; side: 'left' | 'right' }[]>([]);

  useEffect(() => {
    let idCounter = 0;
    const interval = setInterval(() => {
      setParticles(prev => [
        ...prev.slice(-30), // Keep max 30 particles
        { id: idCounter++, char: getRandomBazi(), side: 'left' },
        { id: idCounter++, char: getRandomBazi(), side: 'right' }
      ]);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center overflow-hidden z-50 font-sans">
      {/* Heartbeat Center */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-40 h-40 rounded-full bg-indigo-500 blur-2xl"
      />
      
      <div className="relative z-10 text-center">
        <motion.h2 
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-2xl font-bold tracking-widest text-indigo-600"
        >
          缘分测算中...
        </motion.h2>
      </div>

      {/* Flowing Particles */}
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ 
            opacity: 0, 
            x: p.side === 'left' ? -300 : 300, 
            y: (Math.random() - 0.5) * 400,
            scale: 0.5
          }}
          animate={{ 
            opacity: [0, 1, 0], 
            x: 0, 
            y: 0,
            scale: [0.5, 1.5, 0]
          }}
          transition={{ duration: 2, ease: "circIn" }}
          className="absolute text-3xl font-bold text-indigo-400/40"
          style={{ 
            left: '50%',
            top: '50%',
            marginLeft: '-1rem',
            marginTop: '-1rem'
          }}
        >
          {p.char}
        </motion.div>
      ))}
    </div>
  );
}
