import React, { useState, useMemo, useEffect } from 'react';
import { TrendingUp, DollarSign, Target, Settings, PieChart, Activity, Wallet, Trophy, Percent, ShieldCheck, ShoppingCart, Tag, CheckCircle2, Save, FolderHeart, PlaySquare, Trash2, X, FileText } from 'lucide-react';

// Custom synthesized WitsPer Lab Logo rendering as SVG
const WitsPerLogo = () => (

  <svg width="84" height="84" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0 drop-shadow-sm">
    <path d="M 20 63 C 35 55 45 68 60 60 C 75 52 82 68 87 63 A 33 33 0 0 1 13 63 Z" fill="#7EB8F1" />
    <path d="M 42 20 L 42 40 L 22 68 A 30 30 0 1 0 78 68 L 58 40 L 58 20" fill="none" stroke="#0B1B3D" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    <line x1="34" y1="20" x2="66" y2="20" stroke="#0B1B3D" strokeWidth="6" strokeLinecap="round"/>
    <path d="M 31 58 L 41 78 L 50 64 L 59 78 L 69 58" fill="none" stroke="#0B1B3D" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="30" cy="16" r="4" fill="#0B1B3D"/>
    <circle cx="40" cy="6" r="2.5" fill="#0B1B3D"/>
    <circle cx="20" cy="28" r="2" fill="#0B1B3D"/>
  </svg>
);

export default function App() {
  // --- 1. 固定費用設定 (Fixed Costs) ---
  const [videoCost, setVideoCost] = useState(150000);
  const [photoCost, setPhotoCost] = useState(60000);
  const [kolCost, setKolCost] = useState(120000);
  const [personnelCost, setPersonnelCost] = useState(240000);
  
  const totalFixedCost = videoCost + photoCost + kolCost + personnelCost;

  // --- 2. 變動費用佔比設定 (Variable Costs %) ---
  const [productCostRate, setProductCostRate] = useState(32);
  const [platformFeeRate, setPlatformFeeRate] = useState(8);
  const [shippingRate, setShippingRate] = useState(5);
  const [taxRate, setTaxRate] = useState(5);
  
  const totalVariableRate = productCostRate + platformFeeRate + shippingRate + taxRate;

  // --- 3. 廣告測試基礎模型 (Ad Performance Baseline) ---
  const [baseBudget, setBaseBudget] = useState(510000);
  const [baseROAS, setBaseROAS] = useState(5.27);
  const [decayRate, setDecayRate] = useState(28); // 每50萬衰退率 (%)

  // --- 4. 使用者當前模擬目標花費 ---
  const [simulatedSpend, setSimulatedSpend] = useState(1000000);

  // --- 5. 客單價設定 (AOV) ---
  const [aov, setAov] = useState(3000);

  // --- 6. 專案儲存狀態 (Saved Projects via LocalStorage) ---
  const [savedProjects, setSavedProjects] = useState<any[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('witsper_projects');
      if (stored) {
        setSavedProjects(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Local storage read error", e);
    }
  }, []);

  const handleSetSavedProjects = (projects: any[]) => {
    setSavedProjects(projects);
    try {
      localStorage.setItem('witsper_projects', JSON.stringify(projects));
    } catch (e) {
      console.error("Error saving to local storage", e);
    }
  };

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectNote, setProjectNote] = useState('');

  // === 微積分累進式運算邏輯 (Progressive Marginal Decay) ===
  const calculateProgressiveMetrics = (totalSpend, roasAdjustment = 0) => {
    const chunkSize = 10000;
    let accumulatedRevenue = 0;
    const adjustedBaseROAS = baseROAS + roasAdjustment;
    let finalMarginalROAS = adjustedBaseROAS;

    for (let currentSpend = 0; currentSpend < totalSpend; currentSpend += chunkSize) {
      const steps = currentSpend / 500000; 
      const currentMarginalROAS = adjustedBaseROAS * Math.pow(1 - (decayRate / 100), steps);
      
      const spendInThisChunk = Math.min(chunkSize, totalSpend - currentSpend);
      accumulatedRevenue += spendInThisChunk * currentMarginalROAS;
      
      if (currentSpend + chunkSize >= totalSpend) {
        finalMarginalROAS = currentMarginalROAS;
      }
    }

    const averageROAS = totalSpend > 0 ? accumulatedRevenue / totalSpend : 0;
    const variableCost = accumulatedRevenue * (totalVariableRate / 100);
    const profit = accumulatedRevenue - variableCost - totalSpend - totalFixedCost;
    const profitMargin = accumulatedRevenue > 0 ? (profit / accumulatedRevenue) * 100 : 0;
    
    return { 
      averageROAS,          
      marginalROAS: finalMarginalROAS, 
      revenue: accumulatedRevenue, 
      profit, 
      profitMargin 
    };
  };

  const expectedMetrics = calculateProgressiveMetrics(simulatedSpend, 0);
  const optimisticMetrics = calculateProgressiveMetrics(simulatedSpend, 0.5);
  const conservativeMetrics = calculateProgressiveMetrics(simulatedSpend, -0.5);

  // --- 主儀表板數據計算 (損益平衡點 & 訂單數) ---
  const grossMarginRate = 1 - (totalVariableRate / 100);
  const breakEvenRevenue = grossMarginRate > 0 ? (totalFixedCost + simulatedSpend) / grossMarginRate : 0;
  const expectedOrderCount = aov > 0 ? Math.floor(expectedMetrics.revenue / aov) : 0;

  // --- 儲存與讀取功能 ---
  const saveCurrentProject = () => {
    if (!projectName.trim()) return;
    const newProject = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      name: projectName,
      note: projectNote,
      date: new Date().toLocaleDateString('zh-TW'),
      createdAt: Date.now(),
      params: { videoCost, photoCost, kolCost, personnelCost, productCostRate, platformFeeRate, shippingRate, taxRate, baseBudget, baseROAS, decayRate, simulatedSpend, aov },
      metrics: {
        profit: expectedMetrics.profit,
        roas: expectedMetrics.averageROAS,
        revenue: expectedMetrics.revenue,
        spend: simulatedSpend
      }
    };
    try {
      handleSetSavedProjects([newProject, ...savedProjects]);
      setProjectName('');
      setProjectNote('');
      setIsSaveModalOpen(false);
    } catch (error) {
      console.error("Error saving project:", error);
      alert("儲存失敗");
    }
  };

  const loadProject = (project: any) => {
    setVideoCost(project.params.videoCost);
    setPhotoCost(project.params.photoCost);
    setKolCost(project.params.kolCost);
    setPersonnelCost(project.params.personnelCost);
    setProductCostRate(project.params.productCostRate);
    setPlatformFeeRate(project.params.platformFeeRate);
    setShippingRate(project.params.shippingRate);
    setTaxRate(project.params.taxRate);
    setBaseBudget(project.params.baseBudget);
    setBaseROAS(project.params.baseROAS);
    setDecayRate(project.params.decayRate);
    setSimulatedSpend(project.params.simulatedSpend);
    setAov(project.params.aov);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteProject = (id: string) => {
    if(window.confirm('確定要刪除這個試算方案嗎？')) {
      try {
        handleSetSavedProjects(savedProjects.filter(p => p.id !== id));
      } catch (error) {
        console.error("Error deleting project:", error);
      }
    }
  };

  // 產生圖表拋物線數據 (範圍: 10萬 ~ 400萬)
  const chartData = useMemo(() => {
    const points = [];
    let maxExpectedProfit = -Infinity;
    let sweetSpotSpend = 0;

    for (let i = 1; i <= 40; i++) {
      const spend = i * 100000;
      const expected = calculateProgressiveMetrics(spend, 0).profit;
      const optimistic = calculateProgressiveMetrics(spend, 0.5).profit;
      const conservative = calculateProgressiveMetrics(spend, -0.5).profit;
      
      points.push({ spend, expected, optimistic, conservative });
      
      if (expected > maxExpectedProfit) {
        maxExpectedProfit = expected;
        sweetSpotSpend = spend;
      }
    }
    return { points, maxExpectedProfit, sweetSpotSpend };
  }, [totalFixedCost, totalVariableRate, baseBudget, baseROAS, decayRate]);

  // === 圖表繪製輔助工具 ===
  const chartHeight = 280;
  const chartWidth = 1000; 
  const maxProfitChart = Math.max(...chartData.points.map(p => p.optimistic), 0) * 1.1; 
  const minProfitChart = Math.min(...chartData.points.map(p => p.conservative), -1000000); 
  
  const getY = (profit) => {
    const range = maxProfitChart - minProfitChart;
    const ratio = (profit - minProfitChart) / range;
    return chartHeight - (ratio * chartHeight);
  };
  const getX = (index) => (index / (chartData.points.length - 1)) * chartWidth;

  const formatCurrency = (val) => new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 }).format(val);
  const formatPercent = (val) => `${val.toFixed(1)}%`;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 text-slate-800 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* WitsPer Lab Brand Header */}
        <header className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-[6px] border-t-[#0B1B3D] border-x border-b border-slate-200 flex flex-col md:flex-row items-start md:items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-[#7EB8F1]/10 to-transparent rounded-bl-full pointer-events-none"></div>
          
          <div className="flex items-center gap-6 md:border-r border-slate-200 md:pr-8 relative">
            <div className="bg-[#F4F7FB] p-3 rounded-2xl border border-slate-100 shadow-inner">
              <WitsPerLogo />
            </div>
            <div className="flex flex-col">
              <h1 className="text-[2.2rem] font-black text-[#0B1B3D] tracking-tight leading-none mb-2">WitsPer Lab</h1>
              <p className="text-sm font-bold text-slate-500 tracking-wider">Waiting Wu吳韋霆</p>
            </div>
          </div>

          <div className="flex-1 relative">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-6 h-6 text-[#7EB8F1]" />
              <h2 className="text-2xl font-black text-[#0B1B3D] tracking-wide">
                智選家的新品成長引擎
              </h2>
            </div>
            <p className="text-lg font-bold text-[#0B1B3D] mb-4 tracking-wide opacity-90">CrowdFunding Team</p>
            <div className="w-16 h-1.5 bg-[#7EB8F1] rounded-full mb-4"></div>
            <p className="text-sm font-medium text-slate-600 leading-relaxed md:max-w-xl">
              透過市場洞察、產品驗證、KOL/KOC、廣告放大與 LINE OA 私域沉澱，讓每一檔新品都能從 <span className="font-bold text-[#0B1B3D]">「上市前驗證」</span> 到 <span className="font-bold text-[#0B1B3D]">「上市後放大」</span>，形成可複製、可累積、可獲利的成長模型。
            </p>
          </div>

          <div className="hidden lg:flex bg-[#F4F7FB] px-6 py-4 rounded-xl border border-slate-200 flex-col items-end shadow-sm relative">
            <span className="text-xs text-slate-500 font-bold tracking-wider mb-1">極限廣告甜蜜點預測</span>
            <span className="text-2xl font-black text-[#0B1B3D]">{formatCurrency(chartData.sweetSpotSpend)}</span>
          </div>
        </header>

        {/* --- 六大核心 KPI 主儀表板 --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#0B1B3D] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <Wallet className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><Wallet className="w-4 h-4 text-[#7EB8F1]" /> 專案最終總營收</span>
            <span className="text-3xl font-black text-[#0B1B3D] relative z-10">{formatCurrency(expectedMetrics.revenue)}</span>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#7EB8F1] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <Tag className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><Tag className="w-4 h-4 text-[#7EB8F1]" /> 平均客單價 (可點擊修改)</span>
            <div className="relative z-10 flex items-center gap-1 mt-1">
              <span className="text-xl font-bold text-slate-400">$</span>
              <input 
                type="number" 
                value={aov} 
                onChange={(e) => setAov(Number(e.target.value))} 
                className="text-3xl font-black text-[#0B1B3D] bg-transparent outline-none w-full border-b-2 border-dashed border-[#7EB8F1] focus:border-[#0B1B3D] transition-colors"
               />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#0B1B3D] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <ShoppingCart className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><ShoppingCart className="w-4 h-4 text-[#7EB8F1]" /> 預估目標訂單數</span>
            <span className="text-3xl font-black text-[#0B1B3D] relative z-10">{expectedOrderCount.toLocaleString()} <span className="text-lg font-medium text-slate-500">單</span></span>
          </div>
          
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#7EB8F1] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <Trophy className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><Trophy className="w-4 h-4 text-[#0B1B3D]" /> 預估專案總純利</span>
            <span className={`text-3xl font-black relative z-10 ${expectedMetrics.profit >= 0 ? 'text-[#0B1B3D]' : 'text-red-500'}`}>
              {formatCurrency(expectedMetrics.profit)}
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#0B1B3D] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <Percent className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><Percent className="w-4 h-4 text-[#7EB8F1]" /> 利潤佔營收比例</span>
            <span className={`text-3xl font-black relative z-10 ${expectedMetrics.profitMargin >= 0 ? 'text-[#0B1B3D]' : 'text-red-500'}`}>
              {formatPercent(expectedMetrics.profitMargin)}
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 border-t-4 border-t-[#7EB8F1] flex flex-col justify-center relative overflow-hidden group hover:shadow-md transition">
            <ShieldCheck className="absolute right-[-10px] bottom-[-10px] w-20 h-20 text-[#F4F7FB] group-hover:scale-110 transition-transform" />
            <span className="text-slate-500 text-sm font-bold mb-2 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#0B1B3D]" /> 損益平衡安全底線</span>
            <span className="text-3xl font-black text-[#0B1B3D] relative z-10">{formatCurrency(breakEvenRevenue)}</span>
            <span className="text-xs text-slate-400 mt-1 relative z-10">（含當前廣告費與固定投資）</span>
          </div>
        </div>

        {/* 控制面板區塊 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. 固定費用卡片 */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-md font-bold flex items-center gap-2 text-[#0B1B3D]">
                <Settings className="w-4 h-4 text-[#7EB8F1]" /> 固定費用 (投資)
              </h2>
              <span className="font-bold text-[#0B1B3D]">{formatCurrency(totalFixedCost)}</span>
            </div>
            <div className="space-y-4">
              {[
                { label: '影片製作', val: videoCost, setter: setVideoCost, max: 500000 },
                { label: '平面攝影', val: photoCost, setter: setPhotoCost, max: 200000 },
                { label: 'KOL業配', val: kolCost, setter: setKolCost, max: 500000 },
                { label: '人事費用', val: personnelCost, setter: setPersonnelCost, max: 500000 }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 font-medium">
                    <span>{item.label}</span>
                    <span>{formatCurrency(item.val)}</span>
                  </div>
                  <input type="range" min="0" max={item.max} step="10000" value={item.val} onChange={(e) => item.setter(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0B1B3D]" />
                </div>
              ))}
            </div>
          </div>

          {/* 2. 變動費用卡片 */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-md font-bold flex items-center gap-2 text-[#0B1B3D]">
                <PieChart className="w-4 h-4 text-[#7EB8F1]" /> 變動費用 (佔比)
              </h2>
              <span className="font-bold text-[#0B1B3D]">{totalVariableRate}%</span>
            </div>
            <div className="space-y-4">
              {[
                { label: '商品成本', val: productCostRate, setter: setProductCostRate, max: 60 },
                { label: '募資平台服務費', val: platformFeeRate, setter: setPlatformFeeRate, max: 15 },
                { label: '運費 & 包材費', val: shippingRate, setter: setShippingRate, max: 15 },
                { label: '營業稅', val: taxRate, setter: setTaxRate, max: 10 }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 font-medium">
                    <span>{item.label}</span>
                    <span>{item.val}%</span>
                  </div>
                  <input type="range" min="0" max={item.max} step="0.5" value={item.val} onChange={(e) => item.setter(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#7EB8F1]" />
                </div>
              ))}
            </div>
          </div>

          {/* 3. 廣告遞減效應卡片 */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <h2 className="text-md font-bold flex items-center gap-2 text-[#0B1B3D]">
                <Target className="w-4 h-4 text-[#7EB8F1]" /> 漸進式衰退模型
              </h2>
            </div>
            <div className="space-y-5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 font-medium">
                  <span>首期強勢 ROAS (基準)</span>
                  <span>{baseROAS}</span>
                </div>
                <input type="range" min="2" max="30" step="0.1" value={baseROAS} onChange={(e) => setBaseROAS(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0B1B3D]" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 font-medium">
                  <span className="text-slate-400">實測基準花費 (鎖定)</span>
                  <span className="text-slate-400">{formatCurrency(baseBudget)}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-lg mt-2 w-full"></div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 font-medium">
                  <span>每推進50萬，疲乏衰退率</span>
                  <span className="font-bold text-[#0B1B3D]">{decayRate}%</span>
                </div>
                <input type="range" min="5" max="50" step="1" value={decayRate} onChange={(e) => setDecayRate(Number(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#7EB8F1]" />
              </div>
            </div>
          </div>

        </div>

        {/* 動態試算與圖表區塊 */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          
          {/* 目標花費滑桿 */}
          <div className="mb-8 bg-[#F4F7FB] p-6 rounded-2xl border border-slate-200">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <label className="text-sm font-bold text-[#0B1B3D] flex items-center gap-2 tracking-wide">
                <DollarSign className="w-5 h-5 text-[#7EB8F1]"/> 模擬目標廣告總預算
                <span className="text-2xl text-[#0B1B3D] bg-white px-4 py-1.5 rounded-lg border border-slate-200 shadow-sm ml-2">{formatCurrency(simulatedSpend)}</span>
              </label>
              <button 
                onClick={() => setIsSaveModalOpen(!isSaveModalOpen)}
                className="flex items-center gap-2 bg-white text-[#0B1B3D] border border-slate-200 hover:border-[#0B1B3D] px-4 py-2 text-sm font-bold rounded-xl transition shadow-sm"
              >
                <Save className="w-4 h-4 text-[#7EB8F1]" />
                儲存此試算結果
              </button>
            </div>
            
            {isSaveModalOpen && (
              <div className="bg-white border-2 border-[#7EB8F1] rounded-xl p-5 mb-6 shadow-sm transform transition-all">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[#0B1B3D] font-black flex items-center gap-2"><FolderHeart className="w-5 h-5 text-[#7EB8F1]"/> 儲存至專案庫</h4>
                  <button onClick={() => setIsSaveModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1"><X className="w-5 h-5"/></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">專案命名 <span className="text-red-500">*</span></label>
                    <input type="text" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="例: Q3 募資早鳥期測試" className="w-full bg-[#F4F7FB] border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#7EB8F1]"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">試算結果備註 (選填)</label>
                    <input type="text" value={projectNote} onChange={e => setProjectNote(e.target.value)} placeholder="例: ROAS 需維持至少 3.5 才達標" className="w-full bg-[#F4F7FB] border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#7EB8F1]"/>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setIsSaveModalOpen(false)} className="px-4 py-2 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 transition">取消</button>
                  <button onClick={saveCurrentProject} disabled={!projectName.trim()} className="bg-[#0B1B3D] text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-[#1a2c5a] disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2">
                    <Save className="w-4 h-4"/> 確認儲存
                  </button>
                </div>
              </div>
            )}

            <input 
              type="range" 
              min="100000" 
              max="4000000" 
              step="50000" 
              value={simulatedSpend} 
              onChange={(e) => setSimulatedSpend(Number(e.target.value))}
              className="w-full accent-[#0B1B3D] h-2.5 bg-slate-300 rounded-full appearance-none cursor-pointer transition-all"
            />
            <div className="flex justify-between text-xs font-bold text-slate-400 mt-3 px-1">
              <span>10萬 (首週爆發)</span>
              <span>200萬 (中後期)</span>
              <span>400萬 (疲乏極限)</span>
            </div>
          </div>

          {/* 三軌情境結果 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* 預期情境 */}
            <div className="bg-[#0B1B3D] text-white rounded-xl p-5 relative overflow-hidden transform transition shadow-lg border border-[#0B1B3D]">
              <div className="absolute top-0 right-0 bg-[#7EB8F1] text-[#0B1B3D] text-[10px] font-black px-3 py-1 rounded-bl-lg flex items-center gap-1 uppercase tracking-widest">
                <CheckCircle2 className="w-3 h-3"/> 主標的情境
              </div>
              <h3 className="text-[#7EB8F1] text-xs font-bold mb-4 uppercase tracking-widest opacity-90">Expected Scenario</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-sm text-white/80 flex flex-col">
                    專案累計平均 ROAS
                    <span className="text-[10px] text-[#7EB8F1] mt-0.5">最後加碼邊際 ROAS: {expectedMetrics.marginalROAS.toFixed(2)}</span>
                  </span>
                  <span className="text-2xl font-black">{expectedMetrics.averageROAS.toFixed(2)}</span>
                </div>
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold opacity-90">專案總淨利</span>
                  <div className="text-right">
                    <div className={`text-2xl font-black ${expectedMetrics.profit >= 0 ? 'text-[#7EB8F1]' : 'text-red-400'}`}>
                      {formatCurrency(expectedMetrics.profit)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 樂觀情境 */}
            <div className="bg-[#F4F7FB] border border-[#7EB8F1]/40 rounded-xl p-5 relative hover:border-[#7EB8F1] transition">
              <div className="absolute top-0 right-0 bg-white text-[#7EB8F1] border-b border-l border-[#7EB8F1]/30 text-[10px] font-bold px-3 py-1 rounded-bl-lg tracking-wider">樂觀指標 (+0.5)</div>
              <h3 className="text-slate-500 text-xs font-bold mb-4 uppercase tracking-widest">Optimistic</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-sm text-slate-600 font-medium">專案累計平均 ROAS</span>
                  <span className="text-xl font-bold text-[#0B1B3D]">{optimisticMetrics.averageROAS.toFixed(2)}</span>
                </div>
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-800">專案總淨利</span>
                  <div className={`text-xl font-black ${optimisticMetrics.profit >= 0 ? 'text-[#0B1B3D]' : 'text-red-500'}`}>
                    {formatCurrency(optimisticMetrics.profit)}
                  </div>
                </div>
              </div>
            </div>

            {/* 保守情境 */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 relative hover:border-slate-300 transition">
              <div className="absolute top-0 right-0 bg-slate-100 text-slate-500 text-[10px] font-bold px-3 py-1 rounded-bl-lg tracking-wider">保守避險 (-0.5)</div>
              <h3 className="text-slate-400 text-xs font-bold mb-4 uppercase tracking-widest">Conservative</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-sm text-slate-500 font-medium">專案累計平均 ROAS</span>
                  <span className="text-xl font-bold text-slate-800">{conservativeMetrics.averageROAS.toFixed(2)}</span>
                </div>
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600">專案總淨利</span>
                  <div className={`text-xl font-black ${conservativeMetrics.profit >= 0 ? 'text-slate-800' : 'text-red-500'}`}>
                    {formatCurrency(conservativeMetrics.profit)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 拋物線圖表 */}
          <div className="mt-8 border-t border-slate-100 pt-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-black text-[#0B1B3D] flex items-center gap-2 tracking-wide">
                <Activity className="w-5 h-5 text-[#7EB8F1]" /> 
                累加型預算與淨利拋物線
              </h2>
            </div>

            <div className="relative w-full overflow-hidden bg-white rounded-2xl border border-slate-200 pt-8 pb-4 px-2 shadow-sm">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`} preserveAspectRatio="none" className="w-full h-[320px] overflow-visible">
                
                {/* 背景網格線 */}
                {[0.25, 0.5, 0.75, 1].map(ratio => {
                  const y = chartHeight * ratio;
                  return <line key={ratio} x1="0" y1={y} x2={chartWidth} y2={y} stroke="#f1f5f9" strokeWidth="1" />;
                })}

                {/* 0 軸線 (損益平衡線) */}
                <line x1="0" y1={getY(0)} x2={chartWidth} y2={getY(0)} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="6,4" opacity="0.7"/>
                <rect x="0" y={getY(0) - 12} width="120" height="24" fill="#fef2f2" rx="4" />
                <text x="60" y={getY(0) + 4} fill="#ef4444" fontSize="12" fontWeight="bold" textAnchor="middle">損益平衡線 (利潤=0)</text>

                {/* 預期情境的漸層填充 (Area under curve) */}
                <defs>
                  <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7EB8F1" stopOpacity={0.15}/>
                    <stop offset="100%" stopColor="#7EB8F1" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <path 
                  d={`M 0 ${getY(0)} ${chartData.points.map((p, i) => `L ${getX(i)} ${getY(p.expected)}`).join(' ')} L ${chartWidth} ${getY(0)} Z`}
                  fill="url(#colorExpected)"
                />

                {/* 繪製三條曲線 */}
                {['conservative', 'optimistic', 'expected'].map((type) => {
                  const colors = { expected: '#0B1B3D', optimistic: '#7EB8F1', conservative: '#cbd5e1' };
                  const strokeWidth = type === 'expected' ? 4 : 2.5;
                  const opacity = type === 'expected' ? 1 : 0.8;
                  
                  const pathData = chartData.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p[type])}`).join(' ');

                  return (
                    <path 
                      key={type}
                      d={pathData} 
                      fill="none" 
                      stroke={colors[type]} 
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={opacity}
                    />
                  );
                })}

                {/* 標示甜蜜點 (最高點) */}
                {(() => {
                  const sweetIndex = chartData.points.findIndex(p => p.spend === chartData.sweetSpotSpend);
                  const xPos = getX(sweetIndex);
                  const yPos = getY(chartData.maxExpectedProfit);
                  return (
                    <g>
                      <line x1={xPos} y1={yPos} x2={xPos} y2={chartHeight + 20} stroke="#7EB8F1" strokeWidth="2" strokeDasharray="4,4" opacity="0.8" />
                      <circle cx={xPos} cy={yPos} r="7" fill="#ffffff" stroke="#7EB8F1" strokeWidth="3" className="animate-pulse" />
                      <rect x={xPos - 50} y={yPos - 40} width="100" height="28" rx="14" fill="#0B1B3D" shadow="lg" />
                      <text x={xPos} y={yPos - 21} fill="white" fontSize="11" textAnchor="middle" fontWeight="bold" letterSpacing="1">甜蜜點</text>
                    </g>
                  )
                })()}

                {/* 當前模擬游標 (Slider位置) */}
                {(() => {
                  const simIndex = Math.max(0, Math.min(chartData.points.length - 1, (simulatedSpend - 100000) / 100000));
                  const xPos = getX(simIndex);
                  const yPos = getY(expectedMetrics.profit);
                  return (
                    <g className="transition-all duration-300">
                      <line x1={xPos} y1="0" x2={xPos} y2={chartHeight + 20} stroke="#94a3b8" strokeWidth="1.5" />
                      <circle cx={xPos} cy={yPos} r="6" fill="#0B1B3D" stroke="#ffffff" strokeWidth="2" />
                      <rect x={xPos - 45} y={chartHeight + 15} width="90" height="24" rx="6" fill="#0B1B3D" />
                      <text x={xPos} y={chartHeight + 31} fill="white" fontSize="11" textAnchor="middle" fontWeight="bold">{simulatedSpend / 10000}萬預算</text>
                    </g>
                  )
                })()}
              </svg>
            </div>
            
            {/* 圖例說明 */}
            <div className="flex justify-center gap-8 mt-6">
              <div className="flex items-center gap-2">
                <div className="w-6 h-1.5 bg-[#7EB8F1] rounded-full"></div>
                <span className="text-xs text-slate-500 font-bold tracking-wider">樂觀走勢</span>
              </div>
              <div className="flex items-center gap-2 bg-[#F4F7FB] px-3 py-1 rounded-full">
                <div className="w-6 h-1.5 bg-[#0B1B3D] rounded-full shadow-sm"></div>
                <span className="text-xs font-black text-[#0B1B3D] tracking-wider">預期走勢 (主標的)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-1 bg-slate-300 rounded-full"></div>
                <span className="text-xs text-slate-400 font-bold tracking-wider">保守走勢</span>
              </div>
            </div>

          </div>

        </div>

        {/* === 儲存的試算紀錄專區 === */}
        {savedProjects.length > 0 && (
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border-t-[6px] border-t-[#7EB8F1] border-x border-b border-slate-200 relative overflow-hidden mt-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#F4F7FB] p-2.5 rounded-xl text-[#0B1B3D]">
                <FolderHeart className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-[#0B1B3D] tracking-wide">我的試算專案庫</h2>
                <p className="text-sm font-medium text-slate-500 mt-1">點擊載入以往的試算參數，或進行比較管理</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedProjects.map((project) => (
                <div key={project.id} className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 hover:border-[#7EB8F1] transition group flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-[#0B1B3D] text-lg leading-tight w-4/5 line-clamp-2">{project.name}</h3>
                      <span className="text-xs font-bold text-slate-400 bg-white px-2 py-1 rounded-md border border-slate-100">{project.date}</span>
                    </div>
                    {project.note && (
                      <p className="text-sm text-slate-500 mb-4 flex items-start gap-1.5 bg-white p-2 rounded-lg border border-slate-100">
                        <FileText className="w-4 h-4 mt-0.5 text-[#7EB8F1] flex-shrink-0"/>
                        <span className="line-clamp-2">{project.note}</span>
                      </p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">廣告預算</div>
                        <div className="text-sm font-black text-[#0B1B3D]">{formatCurrency(project.metrics.spend)}</div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">預估淨利</div>
                        <div className={`text-sm font-black ${project.metrics.profit >= 0 ? 'text-[#0B1B3D]' : 'text-red-500'}`}>
                          {formatCurrency(project.metrics.profit)}
                        </div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">最終營收</div>
                        <div className="text-sm font-bold text-slate-700">{formatCurrency(project.metrics.revenue)}</div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">平均 ROAS</div>
                        <div className="text-sm font-bold text-[#7EB8F1]">{project.metrics.roas.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-5 pt-4 border-t border-slate-200/60">
                    <button 
                      onClick={() => loadProject(project)}
                      className="flex-1 bg-[#0B1B3D] text-white py-2 rounded-lg text-sm font-bold hover:bg-[#1a2c5a] transition flex items-center justify-center gap-1.5"
                    >
                      <PlaySquare className="w-4 h-4"/> 載入參數
                    </button>
                    <button 
                      onClick={() => deleteProject(project.id)}
                      className="px-3 py-2 rounded-lg text-slate-400 bg-white border border-slate-200 hover:text-red-500 hover:border-red-200 transition"
                      title="刪除紀錄"
                    >
                      <Trash2 className="w-4 h-4"/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
