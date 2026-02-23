import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { DestinyReport } from '../lib/destiny-engine';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import CandlestickChart from './CandlestickChart';
import { Share2, RotateCcw, Download, MessageCircle, Image as ImageIcon } from 'lucide-react';
import html2canvas from 'html2canvas';

export default function Report({ data, onReset }: { data: DestinyReport, onReset: () => void }) {
  const reportRef = useRef<HTMLDivElement>(null);

  // Find peak year
  const peakYear = data.chartData.reduce((prev, current) => (prev.high > current.high) ? prev : current);

  const handleDownloadImage = async () => {
    if (!reportRef.current) return;
    
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#f8fafc',
        logging: false,
        useCORS: true
      });
      
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `爱情K线_${data.stockName}.png`;
      link.click();
    } catch (err) {
      console.error('Failed to generate image:', err);
      alert('生成图片失败，请稍后再试');
    }
  };

  const handleShare = (platform: string) => {
    const text = encodeURIComponent(data.shareText);
    const url = encodeURIComponent(window.location.href);
    
    switch (platform) {
      case 'wechat':
        alert('请点击"生成长图"后，将图片保存并分享到微信朋友圈');
        break;
      case 'qzone':
        window.open(`https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=${url}&summary=${text}&title=爱情K线图`, '_blank');
        break;
      case 'xiaohongshu':
        alert('请点击"生成长图"后，将图片保存并发布到小红书');
        break;
      default:
        navigator.clipboard.writeText(data.shareText);
        alert('文案已复制到剪贴板！');
    }
  };

  const renderText = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return null;
      
      // Handle bold text **text**
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const formattedLine = parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      // If line starts with a number or dash, give it some left padding
      const isListItem = /^[0-9]+[\.\,、]\s/.test(line.trim()) || line.trim().startsWith('-');
      
      return (
        <p key={i} className={`mb-3 last:mb-0 leading-relaxed ${isListItem ? 'pl-4' : ''}`}>
          {formattedLine}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8 overflow-y-auto font-sans">
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        
        {/* Report Content to be captured */}
        <div ref={reportRef} className="space-y-8 bg-slate-50 p-4 md:p-8 rounded-3xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 pb-8"
        >
          <div className="inline-flex items-center justify-center gap-3 mb-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-200">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              爱情走势分析报告
            </h1>
          </div>
          <div className="flex items-center justify-center gap-4 text-sm font-medium text-slate-500">
            <span>档案号: {data.stockCode}</span>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
              类型: [{data.stockName}]
            </span>
          </div>
        </motion.div>

        {/* Peak Year Highlight */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-amber-800 shadow-sm"
        >
          <span className="text-xl">🏆</span>
          <span className="font-medium">
            感情巅峰年份: <span className="font-bold text-amber-600">{peakYear.year}年</span>，
            最高运势分: <span className="font-bold text-amber-600 text-lg">{peakYear.high.toFixed(0)}</span>
          </span>
        </motion.div>

        {/* K-Line Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm"
        >
          <CandlestickChart data={data.chartData} />
        </motion.div>

        {/* Grid Layout for Radar and Verdict */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Radar & Share */}
          <div className="flex flex-col gap-6 lg:col-span-1">
            {/* Radar Chart */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-6 border border-slate-200 flex flex-col items-center shadow-sm"
            >
              <h3 className="text-slate-800 text-base font-bold mb-4 w-full text-left">
                六维契合度分析
              </h3>
              <div className="w-full h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data.radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="契合度" dataKey="A" stroke="#6366f1" fill="#818cf8" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Share Text & Actions */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-slate-100 rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col gap-4"
            >
              <div>
                <h3 className="text-slate-800 text-sm font-bold mb-3">
                  一句话总结
                </h3>
                <div className="flex items-start gap-4">
                  <p className="text-slate-600 italic flex-1 leading-relaxed text-sm">
                    "{data.shareText}"
                  </p>
                  <button 
                    onClick={() => handleShare('copy')}
                    className="p-2 bg-white hover:bg-indigo-50 rounded-lg transition-colors text-slate-400 hover:text-indigo-600 shadow-sm border border-slate-200 flex-shrink-0"
                    title="复制文案"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-px w-full bg-slate-200 my-2" />

              <div>
                <h3 className="text-slate-800 text-sm font-bold mb-3">
                  分享到
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => handleShare('wechat')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#07C160]/10 text-[#07C160] hover:bg-[#07C160]/20 rounded-lg transition-colors text-xs font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    朋友圈
                  </button>
                  <button 
                    onClick={() => handleShare('xiaohongshu')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FF2442]/10 text-[#FF2442] hover:bg-[#FF2442]/20 rounded-lg transition-colors text-xs font-medium"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    小红书
                  </button>
                  <button 
                    onClick={() => handleShare('qzone')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6C844]/10 text-[#F6C844] hover:bg-[#F6C844]/20 rounded-lg transition-colors text-xs font-medium"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    QQ空间
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Analysis Sections */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {/* Bazi Analysis */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 relative overflow-hidden shadow-sm h-full">
                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                <h3 className="text-indigo-600 text-sm font-bold mb-3 flex items-center gap-2">
                  <span>🔮</span> 命理推算过程
                </h3>
                <div className="text-sm leading-relaxed text-slate-700">
                  {renderText(data.analysis.bazi)}
                </div>
              </div>

              {/* Compatibility */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 relative overflow-hidden shadow-sm h-full">
                <div className="absolute top-0 left-0 w-1 h-full bg-rose-500" />
                <h3 className="text-rose-600 text-sm font-bold mb-3 flex items-center gap-2">
                  <span>❤️</span> 缘分基础
                </h3>
                <div className="text-sm leading-relaxed text-slate-700">
                  {renderText(data.analysis.compatibility)}
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col gap-6"
            >
              {/* Trend */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 relative overflow-hidden shadow-sm">
                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                <h3 className="text-emerald-600 text-sm font-bold mb-3 flex items-center gap-2">
                  <span>📈</span> 感情走势
                </h3>
                <div className="text-sm leading-relaxed text-slate-700">
                  {renderText(data.analysis.trend)}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 relative overflow-hidden shadow-sm">
                <div className="absolute top-0 left-0 w-1 h-full bg-amber-500" />
                <h3 className="text-amber-600 text-sm font-bold mb-3 flex items-center gap-2">
                  <span>💌</span> 最终寄语
                </h3>
                <div className="text-sm leading-relaxed text-slate-700">
                  {renderText(data.analysis.summary)}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Easter Egg */}
        {data.isEasterEgg && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="text-center mt-12 p-6 border border-pink-200 rounded-2xl bg-pink-50 shadow-sm"
          >
            <p className="text-sm md:text-base text-pink-700 tracking-wide leading-relaxed">
              注：虽然走势图有波动，但你们才是这段关系的真正主导者。<br className="hidden md:block" />
              用“爱”与“包容”去经营，就能创造属于你们的完美结局。
            </p>
          </motion.div>
        )}
        
        </div> {/* End of reportRef container */}

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center mt-12 gap-4"
        >
          <button 
            onClick={handleDownloadImage}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md font-medium"
          >
            <Download className="w-4 h-4" />
            <span>生成长图</span>
          </button>
          <button 
            onClick={onReset}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-200 transition-all text-slate-600 hover:text-indigo-600 shadow-sm font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重新测算</span>
          </button>
        </motion.div>

      </div>
    </div>
  );
}
