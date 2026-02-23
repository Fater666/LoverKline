import { useState } from 'react';
import { Person, DestinyReport, generateReport } from './lib/destiny-engine';
import { loadSettings } from './lib/settings';
import InputForm from './components/InputForm';
import LoadingAnimation from './components/LoadingAnimation';
import Report from './components/Report';

type AppState = 'input' | 'loading' | 'report';

export default function App() {
  const [appState, setAppState] = useState<AppState>('input');
  const [personA, setPersonA] = useState<Person | null>(null);
  const [personB, setPersonB] = useState<Person | null>(null);
  const [reportData, setReportData] = useState<DestinyReport | null>(null);

  const handleStart = async (a: Person, b: Person) => {
    setPersonA(a);
    setPersonB(b);
    setAppState('loading');
    
    const settings = loadSettings();
    
    try {
      const report = await generateReport(a, b, settings);
      setReportData(report);
      setAppState('report');
    } catch (error) {
      console.error(error);
      alert("生成报告失败，请检查API设置或网络连接");
      setAppState('input');
    }
  };

  const handleReset = () => {
    setAppState('input');
    setPersonA(null);
    setPersonB(null);
    setReportData(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden relative">
      {/* Global Header / Contact Info */}
      <div className="absolute top-4 right-4 z-50 flex flex-col md:flex-row items-end md:items-center gap-2">
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 shadow-sm text-xs text-slate-600 font-medium">
          <span className="text-red-500 font-bold">📕 小红书</span>
          <span>法特尔</span>
        </div>
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 shadow-sm text-xs text-slate-600 font-medium cursor-pointer hover:bg-slate-50 transition-colors">
          <span className="text-indigo-500 font-bold">📢 招商</span>
          <span>广告位出租</span>
        </div>
      </div>

      {appState === 'input' && <InputForm onStart={handleStart} />}
      {appState === 'loading' && personA && personB && (
        <LoadingAnimation personA={personA} personB={personB} />
      )}
      {appState === 'report' && reportData && (
        <Report data={reportData} onReset={handleReset} />
      )}
    </div>
  );
}
