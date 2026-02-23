import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Person } from '../lib/destiny-engine';
import { Calendar, Clock, User, Settings, Dices, X } from 'lucide-react';
import { cn } from '../lib/utils';
import SettingsModal from './SettingsModal';

interface InputFormProps {
  onStart: (a: Person, b: Person) => void;
}

export default function InputForm({ onStart }: InputFormProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showTestOptions, setShowTestOptions] = useState(false);
  const [personA, setPersonA] = useState<Person>({
    name: '',
    birthDate: '',
    birthTime: '',
    calendarType: 'solar',
  });

  const [personB, setPersonB] = useState<Person>({
    name: '',
    birthDate: '',
    birthTime: '',
    calendarType: 'solar',
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '~' || e.key === '`') {
        setShowTestOptions(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTestOption = (option: number) => {
    if (option === 1) {
      setPersonA({ name: '竺子越', birthDate: '1999-03-23', birthTime: '03:05', calendarType: 'solar' });
      setPersonB({ name: '何佳雯', birthDate: '1997-11-14', birthTime: '08:57', calendarType: 'solar' });
    } else if (option === 2) {
      setPersonA({ name: '冯与同', birthDate: '1996-12-17', birthTime: '04:00', calendarType: 'solar' });
      setPersonB({ name: '张思琪', birthDate: '1998-01-05', birthTime: '04:00', calendarType: 'solar' });
    }
    setShowTestOptions(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personA.name || !personB.name || !personA.birthDate || !personB.birthDate) {
      alert('请填写完整的姓名和出生日期');
      return;
    }
    onStart(personA, personB);
  };

  const handleRandom = () => {
    const surnames = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '张', '陈', '林', '刘'];
    const names = ['伟', '芳', '娜', '敏', '静', '强', '磊', '洋', '艳', '勇', '军', '杰', '娟', '涛', '明', '宇', '雪', '婷'];
    
    const randomName = () => surnames[Math.floor(Math.random() * surnames.length)] + names[Math.floor(Math.random() * names.length)];
    const randomDate = () => `199${Math.floor(Math.random() * 10)}-0${Math.floor(Math.random() * 8) + 1}-1${Math.floor(Math.random() * 9)}`;
    
    setPersonA({
      name: randomName(),
      birthDate: randomDate(),
      birthTime: '12:00',
      calendarType: 'solar'
    });
    setPersonB({
      name: randomName(),
      birthDate: randomDate(),
      birthTime: '14:00',
      calendarType: 'solar'
    });
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-50 overflow-hidden font-sans">
      {/* Top Left Actions */}
      <div className="absolute top-4 left-4 z-20 flex gap-3">
        <button 
          type="button"
          onClick={handleRandom}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all shadow-sm font-medium text-sm"
          title="随机测试数据"
        >
          <Dices className="w-4 h-4" />
          <span>随机测试</span>
        </button>
        <button 
          type="button"
          onClick={() => setShowSettings(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-all shadow-sm font-medium text-sm"
          title="引擎设置"
        >
          <Settings className="w-4 h-4" />
          <span>AI 模型设置</span>
        </button>
      </div>
      
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}

      {/* Test Options Modal */}
      {showTestOptions && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">测试数据选项</h2>
              <button onClick={() => setShowTestOptions(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <button 
                onClick={() => handleTestOption(1)}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="font-medium text-slate-800 group-hover:text-indigo-700">选项 1</div>
                <div className="text-sm text-slate-500 mt-1">
                  甲方: 竺子越 (1999.3.23 3:05)<br/>
                  乙方: 何佳雯 (1997.11.14 8:57)
                </div>
              </button>
              <button 
                onClick={() => handleTestOption(2)}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
              >
                <div className="font-medium text-slate-800 group-hover:text-indigo-700">选项 2</div>
                <div className="text-sm text-slate-500 mt-1">
                  甲方: 冯与同 (1996.12.17 04:00)<br/>
                  乙方: 张思琪 (1998.01.05 04:00)
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Container */}
      <div className="relative z-10 w-full max-w-5xl px-6 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              爱情K线
            </h1>
          </div>
          <p className="text-slate-500 text-sm tracking-widest uppercase">LOVE DESTINY K-LINE</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6 md:gap-12 items-center justify-center">
          {/* Person A */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 w-full max-w-sm">
            <PersonInput 
              title="甲方 (你)" 
              person={personA} 
              onChange={setPersonA} 
            />
          </div>

          {/* Center Button */}
          <div className="flex-shrink-0 my-4 md:my-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-200 flex items-center justify-center text-center p-4 transition-colors"
            >
              <span className="font-bold text-base md:text-lg tracking-wider">
                开始<br/>预测
              </span>
            </motion.button>
          </div>

          {/* Person B */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 w-full max-w-sm">
            <PersonInput 
              title="乙方 (TA)" 
              person={personB} 
              onChange={setPersonB} 
            />
          </div>
        </form>
      </div>
    </div>
  );
}

function PersonInput({ 
  title, 
  person, 
  onChange
}: { 
  title: string; 
  person: Person; 
  onChange: (p: Person) => void;
}) {
  const updateField = (field: keyof Person, value: string) => {
    onChange({ ...person, [field]: value });
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      
      <div className="w-full space-y-5">
        {/* Name */}
        <div className="relative group">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="姓名"
            value={person.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            required
          />
        </div>

        {/* Calendar Type */}
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button
            type="button"
            onClick={() => updateField('calendarType', 'solar')}
            className={cn(
              "flex-1 py-1.5 text-sm rounded-md transition-all font-medium",
              person.calendarType === 'solar' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            公历
          </button>
          <button
            type="button"
            onClick={() => updateField('calendarType', 'lunar')}
            className={cn(
              "flex-1 py-1.5 text-sm rounded-md transition-all font-medium",
              person.calendarType === 'lunar' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
            )}
          >
            农历
          </button>
        </div>

        {/* Date */}
        <div className="relative group">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="date"
            value={person.birthDate}
            onChange={(e) => updateField('birthDate', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            required
          />
        </div>

        {/* Time */}
        <div className="relative group">
          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="time"
            value={person.birthTime}
            onChange={(e) => updateField('birthTime', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </div>
      </div>
    </div>
  );
}
