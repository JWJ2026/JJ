
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Wallet, 
  Users, 
  AlertCircle,
  ArrowRight,
  UserCheck,
  Building2,
  BarChart3,
  Activity,
  Edit2,
  Save,
  X,
  History,
  AlertTriangle,
  Calculator,
  Sparkles,
  Loader2,
  Zap,
  ClipboardList,
  CheckCircle2,
  AlertOctagon,
  MoreHorizontal,
  RotateCcw,
  CalendarDays,
  CheckSquare,
  Clock,
  HelpCircle
} from 'lucide-react';
import { MOCK_EMPLOYEES_KSF, MOCK_CLINIC_TARGETS } from '../constants';
import { EmployeeKSF, KSFWeightHistory, KSFTrackingLog } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

const KSFSystem: React.FC = () => {
  const [role, setRole] = useState<'employee' | 'dean'>('employee');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(MOCK_EMPLOYEES_KSF[0].id);
  
  // State for managing employees data locally to allow edits
  const [employees, setEmployees] = useState<EmployeeKSF[]>(MOCK_EMPLOYEES_KSF);
  
  // Edit mode states
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(null);
  const [tempWeights, setTempWeights] = useState<{ [indicatorId: string]: number }>({});
  
  // History modal state
  const [viewHistoryId, setViewHistoryId] = useState<string | null>(null);

  // Tracking (Follow-up) states
  const [trackingModalOpen, setTrackingModalOpen] = useState<boolean>(false);
  const [trackingEmployeeId, setTrackingEmployeeId] = useState<string | null>(null);
  const [newLog, setNewLog] = useState<{ 
    date: string; 
    indicatorId: string; 
    status: 'on_track' | 'risk' | 'off_track'; 
    followUpStatus: 'pending' | 'processing' | 'resolved';
    content: string; 
    actionPlan: string 
  }>({
    date: '',
    indicatorId: 'general',
    status: 'on_track',
    followUpStatus: 'processing',
    content: '',
    actionPlan: ''
  });

  // Simulator State
  const [targetScore, setTargetScore] = useState<number>(100);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<{total: number, explanation: string} | null>(null);

  // Helper to calculate score (Max cap usually 120% or 130% in KSF)
  const calculateScore = (actual: number, target: number) => {
    const ratio = actual / target;
    return Math.min(Math.round(ratio * 100), 120); 
  };

  const calculateTotalIncome = (employee: EmployeeKSF) => {
    let totalBaseWeightedScore = 0;   // Score up to 100
    let totalExcessWeightedScore = 0; // Score above 100 (Bonus)

    employee.indicators.forEach(ind => {
      // Use temp weight if editing, else actual weight
      const weight = (editingEmployeeId === employee.id && tempWeights[ind.id] !== undefined) 
        ? tempWeights[ind.id] 
        : ind.weight;
      
      const rawScore = calculateScore(ind.actual, ind.target);
      
      // Split score into Base (max 100) and Excess (max 20 if cap is 120)
      const baseScorePart = Math.min(rawScore, 100);
      const excessScorePart = Math.max(rawScore - 100, 0);

      totalBaseWeightedScore += baseScorePart * (weight / 100);
      totalExcessWeightedScore += excessScorePart * (weight / 100);
    });
    
    const ksfBasePayout = employee.ksfSalaryPackage * (totalBaseWeightedScore / 100);
    const ksfExcessBonus = employee.ksfSalaryPackage * (totalExcessWeightedScore / 100);
    
    return {
      base: employee.baseSalary,
      ksfBase: Math.floor(ksfBasePayout),
      ksfBonus: Math.floor(ksfExcessBonus),
      commission: employee.commissionAccumulated,
      total: Math.floor(employee.baseSalary + ksfBasePayout + ksfExcessBonus + employee.commissionAccumulated),
      totalScore: Math.floor(totalBaseWeightedScore + totalExcessWeightedScore),
      excessScore: Math.floor(totalExcessWeightedScore)
    };
  };

  // --- Handlers for Weight Adjustment ---

  const startEditing = (emp: EmployeeKSF) => {
    const weights: { [key: string]: number } = {};
    emp.indicators.forEach(ind => weights[ind.id] = ind.weight);
    setTempWeights(weights);
    setEditingEmployeeId(emp.id);
  };

  const cancelEditing = () => {
    setEditingEmployeeId(null);
    setTempWeights({});
  };

  const handleWeightChange = (indicatorId: string, value: string) => {
    const val = parseInt(value) || 0;
    setTempWeights(prev => ({ ...prev, [indicatorId]: val }));
  };

  const saveWeights = (empId: string) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id !== empId) return emp;

      const newHistory: KSFWeightHistory[] = [];
      const newIndicators = emp.indicators.map(ind => {
        const newWeight = tempWeights[ind.id];
        if (newWeight !== ind.weight) {
          // Record history
          newHistory.push({
            id: Date.now().toString() + Math.random().toString(),
            date: new Date().toISOString().split('T')[0],
            indicatorName: ind.name,
            oldWeight: ind.weight,
            newWeight: newWeight,
            reason: '管理层动态调整',
            operator: '院长'
          });
          return { ...ind, weight: newWeight };
        }
        return ind;
      });

      return {
        ...emp,
        indicators: newIndicators,
        weightHistory: [...(emp.weightHistory || []), ...newHistory]
      };
    }));
    
    setEditingEmployeeId(null);
  };

  // --- Tracking Handlers ---
  const openTrackingModal = (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (emp) {
      setTrackingEmployeeId(empId);
      setNewLog({
        date: new Date().toISOString().split('T')[0], // Default to today
        indicatorId: 'general',
        status: 'on_track',
        followUpStatus: 'processing',
        content: '',
        actionPlan: ''
      });
      setTrackingModalOpen(true);
    }
  };

  const saveTrackingLog = () => {
    if (!trackingEmployeeId || !newLog.content) return;

    setEmployees(prev => prev.map(emp => {
      if (emp.id !== trackingEmployeeId) return emp;

      const log: KSFTrackingLog = {
        id: Date.now().toString(),
        date: newLog.date,
        indicatorId: newLog.indicatorId,
        status: newLog.status,
        followUpStatus: newLog.followUpStatus,
        content: newLog.content,
        actionPlan: newLog.actionPlan,
        manager: '院长'
      };

      // Add to trackingLogs, handling undefined
      const currentLogs = emp.trackingLogs || [];

      return {
        ...emp,
        trackingLogs: [...currentLogs, log]
      };
    }));
    setTrackingModalOpen(false);
  };

  // --- AI Simulation Handler ---
  const resetSimulation = () => {
    setTargetScore(100);
    setSimulationResult(null);
  };

  const handleSimulation = async (emp: EmployeeKSF) => {
    setIsSimulating(true);
    setSimulationResult(null);

    // 1. Local Calculation for precision
    // Split target score into base and excess for simulation
    const simScore = targetScore;
    const simBaseScore = Math.min(simScore, 100);
    const simExcessScore = Math.max(simScore - 100, 0);

    const projectedBaseKSF = Math.floor(emp.ksfSalaryPackage * (simBaseScore / 100));
    const projectedExcessBonus = Math.floor(emp.ksfSalaryPackage * (simExcessScore / 100));
    
    const projectedTotal = emp.baseSalary + projectedBaseKSF + projectedExcessBonus + emp.commissionAccumulated;

    // 2. AI Explanation Generation
    try {
      const prompt = `
        角色：你是一个专业的薪酬绩效顾问AI。
        任务：为员工 ${emp.name} (职位: ${emp.role}) 解释薪资计算逻辑，特别是超额奖励部分。
        
        数据：
        - 固定底薪: ${emp.baseSalary}元
        - KSF绩效包: ${emp.ksfSalaryPackage}元
        - 模拟绩效总分: ${simScore}分
        - 其中基础得分: ${simBaseScore}分 (对应薪资: ${projectedBaseKSF}元)
        - 其中超额得分: ${simExcessScore}分 (对应超额奖金: ${projectedExcessBonus}元)
        - 累计提成: ${emp.commissionAccumulated}元
        - 模拟总薪资: ${projectedTotal}元

        要求：
        1. 清晰列出计算公式：总薪资 = 底薪 + 基础绩效 + 超额奖金 + 提成。
        2. 重点解释"超额奖金"：当KSF得分超过100分时，超出的部分作为"超额贡献"，给予额外奖金激励。
        3. 语气亲切、专业，使用Markdown格式，并给予正面鼓励。
      `;

      const aiResponse = await sendMessageToGemini(prompt);
      
      setSimulationResult({
        total: projectedTotal,
        explanation: aiResponse
      });
    } catch (error) {
      setSimulationResult({
        total: projectedTotal,
        explanation: "AI 服务暂时不可用，但上方计算结果准确无误。"
      });
    } finally {
      setIsSimulating(false);
    }
  };

  const currentEmployee = employees.find(e => e.id === selectedEmployeeId) || employees[0];
  const trackingEmployee = employees.find(e => e.id === trackingEmployeeId);
  const incomeData = calculateTotalIncome(currentEmployee);

  const getFollowUpStatusBadge = (status?: string) => {
    switch(status) {
      case 'resolved':
        return <span className="flex items-center text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded"><CheckSquare size={10} className="mr-1" />已解决</span>;
      case 'processing':
        return <span className="flex items-center text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 px-1.5 py-0.5 rounded"><Clock size={10} className="mr-1" />处理中</span>;
      case 'pending':
        return <span className="flex items-center text-[10px] font-bold bg-orange-50 text-orange-600 border border-orange-200 px-1.5 py-0.5 rounded"><HelpCircle size={10} className="mr-1" />待跟进</span>;
      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col overflow-hidden relative">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6 flex items-center justify-between shadow-sm z-10 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            <Trophy className="text-amber-500 mr-2" />
            KSF 落地执行系统
          </h1>
          <p className="text-sm text-gray-500 mt-1">中梁咨询 · 薪酬绩效数字化解决方案</p>
        </div>
        
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setRole('employee')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              role === 'employee' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            员工视图 (我的收益)
          </button>
          <button
            onClick={() => setRole('dean')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
              role === 'dean' 
                ? 'bg-white text-primary shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            院长视图 (全院监控)
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {role === 'employee' ? (
          // --- EMPLOYEE VIEW (Read Only) ---
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center space-x-2 mb-4 overflow-x-auto pb-2">
               <span className="text-xs text-gray-400 whitespace-nowrap">模拟登录:</span>
               {employees.map(emp => (
                 <button
                   key={emp.id}
                   onClick={() => {
                     setSelectedEmployeeId(emp.id);
                     setSimulationResult(null); // Reset simulation on switch
                   }}
                   className={`px-3 py-1 rounded-full text-xs border ${
                     selectedEmployeeId === emp.id 
                      ? 'bg-primary text-white border-primary' 
                      : 'bg-white text-gray-600 border-gray-200'
                   }`}
                 >
                   {emp.name} ({emp.role})
                 </button>
               ))}
            </div>

            {/* Income Card */}
            <div className="bg-gradient-to-r from-secondary to-primary rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16"></div>
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-5 gap-6 text-center md:text-left">
                <div className="col-span-1 md:col-span-1 md:border-r md:border-white/20">
                  <p className="text-cyan-100 text-sm mb-1">本月预计总收入</p>
                  <div className="text-4xl font-bold flex items-baseline justify-center md:justify-start">
                    <span className="text-2xl mr-1">¥</span>
                    {incomeData.total.toLocaleString()}
                  </div>
                  <div className="mt-2 inline-flex items-center bg-white/20 px-2 py-0.5 rounded text-xs text-cyan-50">
                    <TrendingUp size={12} className="mr-1" />
                    同比上月 +12%
                  </div>
                </div>
                
                <div className="md:col-span-4 flex flex-wrap md:flex-nowrap justify-around items-center gap-4">
                  <div className="text-center w-1/3 md:w-auto">
                    <p className="text-cyan-200 text-xs mb-1">固定底薪</p>
                    <p className="text-xl font-semibold">¥{incomeData.base}</p>
                  </div>
                  
                  <div className="text-center relative w-1/3 md:w-auto">
                    <p className="text-cyan-200 text-xs mb-1">KSF基础绩效</p>
                    <p className="text-xl font-semibold text-amber-300">¥{incomeData.ksfBase}</p>
                    <p className="text-[10px] text-cyan-200 opacity-70">100%达成部分</p>
                  </div>

                  <div className="text-center w-1/3 md:w-auto">
                     <div className="flex flex-col items-center">
                        <div className="flex items-center space-x-1 text-pink-300 mb-1">
                           <Zap size={12} className="fill-current" />
                           <p className="text-xs font-bold">超额奖金</p>
                        </div>
                        <p className="text-xl font-bold text-white drop-shadow-md">¥{incomeData.ksfBonus}</p>
                        <p className="text-[10px] text-pink-200 opacity-90">{incomeData.excessScore > 0 ? `加成 +${incomeData.excessScore}%` : '暂未触发'}</p>
                     </div>
                  </div>

                  <div className="text-center w-1/3 md:w-auto">
                    <p className="text-cyan-200 text-xs mb-1">已累积提成</p>
                    <p className="text-xl font-semibold">¥{incomeData.commission}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Salary Simulator */}
            <div className="bg-indigo-50 rounded-xl border border-indigo-100 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-indigo-600 p-2 rounded-lg">
                  <Calculator className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">AI 薪资模拟器</h3>
                  <p className="text-xs text-gray-500">输入期望的绩效得分（支持超额），查看预计月收入</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row gap-8">
                {/* Controls */}
                <div className="w-full md:w-1/3 space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">期望 KSF 绩效得分</label>
                      <span className={`text-sm font-bold ${targetScore > 100 ? 'text-pink-600' : 'text-indigo-600'}`}>
                        {targetScore} 分 
                        {targetScore > 100 && <span className="text-xs ml-1">(含超额)</span>}
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="120" 
                      step="5"
                      value={targetScore} 
                      onChange={(e) => setTargetScore(parseInt(e.target.value))}
                      className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer ${targetScore > 100 ? 'accent-pink-500' : 'accent-indigo-600'}`}
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>0分</span>
                      <span>100分</span>
                      <span>120分(封顶)</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleSimulation(currentEmployee)}
                      disabled={isSimulating}
                      className={`flex-1 flex items-center justify-center space-x-2 text-white py-2.5 rounded-lg transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed ${targetScore > 100 ? 'bg-pink-600 hover:bg-pink-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    >
                      {isSimulating ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>AI 正在计算...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={18} />
                          <span>开始模拟计算</span>
                        </>
                      )}
                    </button>
                    <button
                       onClick={resetSimulation}
                       className="px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors shadow-sm flex items-center justify-center"
                       title="重置模拟器"
                    >
                       <RotateCcw size={18} />
                    </button>
                  </div>
                </div>

                {/* Results */}
                <div className="w-full md:w-2/3 bg-white rounded-lg p-5 border border-indigo-50 min-h-[140px]">
                  {simulationResult ? (
                    <div className="animate-in fade-in duration-500">
                      <div className="flex items-baseline mb-3 pb-3 border-b border-gray-100">
                        <span className="text-sm text-gray-500 mr-2">模拟预计总收入:</span>
                        <span className="text-2xl font-bold text-gray-800">¥ {simulationResult.total.toLocaleString()}</span>
                        <span className="ml-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                          KSF系数 {targetScore / 100}
                        </span>
                      </div>
                      <div className="prose prose-sm prose-indigo max-w-none text-gray-600">
                        <ReactMarkdown>{simulationResult.explanation}</ReactMarkdown>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
                      <Calculator size={32} className="opacity-20" />
                      <p className="text-sm">调整左侧滑块并点击按钮，查看收入预测</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* KSF Indicators Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center">
                  <Target className="text-primary mr-2" size={20} />
                  本月 KSF 考核指标详情
                </h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-semibold text-primary bg-cyan-50 px-3 py-1 rounded-full">
                    当前综合得分: {incomeData.totalScore} 分
                  </span>
                  {incomeData.excessScore > 0 && (
                     <span className="text-sm font-semibold text-white bg-pink-500 px-3 py-1 rounded-full flex items-center animate-pulse">
                        <Zap size={12} className="mr-1 fill-white" />
                        超额奖励生效中
                     </span>
                  )}
                </div>
              </div>
              
              <div className="divide-y divide-gray-100">
                {currentEmployee.indicators.map((ind) => {
                   const ratio = ind.actual / ind.target;
                   const percent = Math.min(ratio * 100, 120); // Cap for bar width only
                   
                   const isLagging = ratio < 0.8;
                   const isCompleted = ratio >= 1;
                   const isExcess = ratio > 1;
                   
                   return (
                     <div key={ind.id} className={`p-5 hover:bg-gray-50 transition-colors ${isExcess ? 'bg-pink-50/30' : ''}`}>
                       <div className="flex justify-between items-start mb-2">
                         <div>
                           <div className="flex items-center space-x-2">
                             <h4 className="font-bold text-gray-800">{ind.name}</h4>
                             <span className="text-xs bg-gray-100 text-gray-500 px-1.5 rounded">权重 {ind.weight}%</span>
                             {isExcess && (
                                <span className="text-[10px] bg-pink-100 text-pink-600 border border-pink-200 px-1.5 rounded-full font-bold flex items-center">
                                   <Zap size={8} className="mr-0.5 fill-pink-600" />
                                   超额达成
                                </span>
                             )}
                           </div>
                           <p className="text-xs text-gray-400 mt-1">{ind.description}</p>
                         </div>
                         <div className="text-right">
                           <p className="text-sm font-medium text-gray-600">目标: {ind.target.toLocaleString()} {ind.unit}</p>
                           <p className={`text-lg font-bold ${isExcess ? 'text-pink-600' : isCompleted ? 'text-emerald-600' : isLagging ? 'text-red-500' : 'text-amber-500'}`}>
                             {ind.actual.toLocaleString()} <span className="text-xs font-normal text-gray-400">{ind.unit}</span>
                           </p>
                         </div>
                       </div>
                       <div className="relative pt-2">
                         <div className="flex mb-2 items-center justify-between">
                           <div className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary bg-primary/10">
                             达成率 {Math.round((ind.actual / ind.target) * 100)}%
                           </div>
                         </div>
                         <div className="overflow-hidden h-2.5 mb-2 text-xs flex rounded bg-gray-200">
                           <div 
                              style={{ width: `${percent}%` }} 
                              className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                                isExcess ? 'bg-pink-500' : isCompleted ? 'bg-emerald-500' : isLagging ? 'bg-red-400' : 'bg-amber-400'
                              } transition-all duration-500`}
                           ></div>
                         </div>
                       </div>
                     </div>
                   );
                })}
              </div>
            </div>
          </div>
        ) : (
          // --- DEAN VIEW (Admin with Edit) ---
          <div className="max-w-6xl mx-auto space-y-8 pb-12">
            
            {/* Section 1: Clinic Level */}
            <div>
               <div className="flex items-center mb-4">
                  <Building2 className="text-primary mr-2" size={24} />
                  <h2 className="text-xl font-bold text-gray-800">🏥 单位级 KSF 指标实时监控</h2>
                  <span className="ml-3 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center">
                    <Activity size={12} className="mr-1 animate-pulse" />
                    数据实时更新中
                  </span>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {MOCK_CLINIC_TARGETS.map((target) => {
                     const percent = Math.min((target.actual / target.target) * 100, 100);
                     return (
                       <div key={target.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
                          {percent >= 100 && (
                            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] px-2 py-1 rounded-bl-lg font-bold">
                              达标
                            </div>
                          )}
                          <div className="flex justify-between items-start mb-4">
                             <div>
                                <p className="text-gray-500 text-sm">{target.name}</p>
                                <h3 className="text-2xl font-bold text-gray-800 mt-1">
                                  {target.actual.toLocaleString()} 
                                  <span className="text-sm font-normal text-gray-400 ml-1">/ {target.target.toLocaleString()} {target.unit}</span>
                                </h3>
                             </div>
                             <div className={`p-2 rounded-full ${
                               target.type === 'revenue' ? 'bg-blue-50 text-blue-600' :
                               target.type === 'volume' ? 'bg-purple-50 text-purple-600' : 'bg-amber-50 text-amber-600'
                             }`}>
                                {target.type === 'revenue' ? <Wallet size={20} /> : 
                                 target.type === 'volume' ? <Users size={20} /> : <Target size={20} />}
                             </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                               <span className="font-semibold text-gray-600">进度 {Math.round(percent)}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                               <div 
                                  className={`h-2 rounded-full transition-all duration-1000 ${
                                    percent >= 100 ? 'bg-emerald-500' : 
                                    percent >= 80 ? 'bg-blue-500' : 'bg-amber-500'
                                  }`} 
                                  style={{ width: `${percent}%` }}
                               ></div>
                            </div>
                          </div>
                       </div>
                     );
                  })}
               </div>
            </div>

            {/* Section 2: Employee Detailed Tracking & Editing */}
            <div>
               <div className="flex items-center mb-4">
                  <UserCheck className="text-primary mr-2" size={24} />
                  <h2 className="text-xl font-bold text-gray-800">👥 员工 KSF 指标管控</h2>
               </div>

               <div className="grid grid-cols-1 gap-6">
                  {employees.map((emp) => {
                     const isEditing = editingEmployeeId === emp.id;
                     const data = calculateTotalIncome(emp);
                     
                     // Calculate total weight for validation
                     const totalWeight = isEditing 
                        ? Object.values(tempWeights).reduce((a, b) => a + b, 0)
                        : emp.indicators.reduce((a, b) => a + b.weight, 0);

                     const hasRisk = emp.trackingLogs?.some(log => log.status !== 'on_track');

                     // Get latest log for summary display
                     const latestLog = emp.trackingLogs && emp.trackingLogs.length > 0 
                        ? emp.trackingLogs[emp.trackingLogs.length - 1] 
                        : null;

                     return (
                        <div key={emp.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all ${isEditing ? 'border-primary ring-2 ring-primary/20' : 'border-gray-200'}`}>
                           <div className="bg-gray-50 px-6 py-4 flex flex-wrap items-center justify-between border-b border-gray-100">
                              <div className="flex items-center space-x-3">
                                 <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold relative">
                                    {emp.name.charAt(0)}
                                    {hasRisk && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>}
                                 </div>
                                 <div>
                                    <h3 className="font-bold text-gray-800">{emp.name} <span className="text-xs font-normal text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded ml-2">{emp.role}</span></h3>
                                    <p className="text-xs text-gray-500">绩效评分: <span className="font-bold text-primary">{data.totalScore}分</span></p>
                                 </div>
                              </div>
                              <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                                 {!isEditing ? (
                                    <>
                                       <button 
                                          onClick={() => openTrackingModal(emp.id)}
                                          className="flex items-center px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                                       >
                                          <ClipboardList size={14} className="mr-1.5" /> 
                                          过程跟盯
                                          {hasRisk && <span className="ml-1.5 w-2 h-2 bg-red-500 rounded-full"></span>}
                                       </button>
                                       <button 
                                          onClick={() => setViewHistoryId(emp.id)}
                                          className="flex items-center px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors"
                                       >
                                          <History size={14} className="mr-1.5" /> 调整历史
                                       </button>
                                       <button 
                                          onClick={() => startEditing(emp)}
                                          className="flex items-center px-3 py-1.5 text-xs font-medium text-white bg-slate-800 rounded hover:bg-slate-700 transition-colors shadow-sm"
                                       >
                                          <Edit2 size={14} className="mr-1.5" /> 调整权重
                                       </button>
                                    </>
                                 ) : (
                                    <>
                                       <button 
                                          onClick={cancelEditing}
                                          className="flex items-center px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded hover:bg-gray-50"
                                       >
                                          <X size={14} className="mr-1.5" /> 取消
                                       </button>
                                       <button 
                                          onClick={() => saveWeights(emp.id)}
                                          disabled={totalWeight !== 100}
                                          className={`flex items-center px-3 py-1.5 text-xs font-medium text-white rounded transition-colors shadow-sm ${totalWeight === 100 ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gray-400 cursor-not-allowed'}`}
                                       >
                                          <Save size={14} className="mr-1.5" /> 保存配置
                                       </button>
                                    </>
                                 )}
                              </div>
                           </div>

                           <div className="p-6">
                              {/* Salary Breakdown Details */}
                              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
                                 <div>
                                    <span className="text-xs text-slate-500 block mb-1">固定底薪</span>
                                    <span className="font-bold text-slate-700">¥ {data.base.toLocaleString()}</span>
                                 </div>
                                 <div>
                                    <span className="text-xs text-slate-500 block mb-1">KSF基础绩效</span>
                                    <div className="flex items-baseline">
                                       <span className="font-bold text-amber-600">¥ {data.ksfBase.toLocaleString()}</span>
                                    </div>
                                 </div>
                                 <div className="relative">
                                    <span className="text-xs text-slate-500 block mb-1">超额奖金</span>
                                    <div className="flex items-baseline">
                                       <span className={`font-bold ${data.ksfBonus > 0 ? 'text-pink-600' : 'text-gray-400'}`}>¥ {data.ksfBonus.toLocaleString()}</span>
                                       {data.ksfBonus > 0 && <Zap size={10} className="ml-1 text-pink-500 fill-pink-500" />}
                                    </div>
                                 </div>
                                 <div>
                                    <span className="text-xs text-slate-500 block mb-1">累计提成</span>
                                    <span className="font-bold text-blue-600">¥ {data.commission.toLocaleString()}</span>
                                 </div>
                                 <div className="border-l border-slate-200 pl-4">
                                    <span className="text-xs text-slate-500 block mb-1">本月预计总收</span>
                                    <span className="font-bold text-lg text-primary">¥ {data.total.toLocaleString()}</span>
                                 </div>
                              </div>

                              {/* Latest Tracking Summary Block (NEW) */}
                              {latestLog && !isEditing && (
                                <div className={`mb-6 p-4 rounded-lg border border-l-4 ${
                                  latestLog.status === 'on_track' ? 'bg-emerald-50 border-emerald-100 border-l-emerald-500' : 
                                  latestLog.status === 'risk' ? 'bg-amber-50 border-amber-100 border-l-amber-500' : 
                                  'bg-red-50 border-red-100 border-l-red-500'
                                }`}>
                                  <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                          <div className="flex items-center space-x-2 mb-1">
                                              <h4 className={`text-sm font-bold flex items-center ${
                                                latestLog.status === 'on_track' ? 'text-emerald-800' : 
                                                latestLog.status === 'risk' ? 'text-amber-800' : 'text-red-800'
                                              }`}>
                                                <ClipboardList size={16} className="mr-2" />
                                                最新跟盯反馈
                                              </h4>
                                              <span className="text-xs text-gray-400">| {latestLog.date} | {latestLog.manager}</span>
                                              {getFollowUpStatusBadge(latestLog.followUpStatus)}
                                          </div>
                                          <div className="text-sm text-gray-600 mt-1">
                                              <span className="font-semibold text-gray-700">
                                                [{emp.indicators.find(i => i.id === latestLog.indicatorId)?.name || (latestLog.indicatorId === 'general' ? '综合表现' : '未知指标')}]
                                              </span>
                                              <span className="mx-2 text-gray-300">|</span>
                                              {latestLog.content}
                                          </div>
                                          {latestLog.actionPlan && (
                                              <div className="mt-2 text-xs flex items-start">
                                                <span className={`font-bold mr-1 flex-shrink-0 ${
                                                    latestLog.status === 'on_track' ? 'text-emerald-600' : 
                                                    latestLog.status === 'risk' ? 'text-amber-600' : 'text-red-600'
                                                }`}>改进:</span>
                                                <span className="text-gray-500">{latestLog.actionPlan}</span>
                                              </div>
                                          )}
                                      </div>
                                      <button 
                                          onClick={() => openTrackingModal(emp.id)}
                                          className="text-xs bg-white border border-gray-200 px-2 py-1 rounded text-gray-500 hover:text-primary hover:border-primary transition-colors ml-4 whitespace-nowrap"
                                      >
                                          查看详情
                                      </button>
                                  </div>
                                </div>
                              )}

                              {/* Validation Message during Edit */}
                              {isEditing && (
                                 <div className={`mb-4 p-3 rounded-lg border text-sm flex items-center justify-between ${totalWeight === 100 ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
                                    <div className="flex items-center">
                                       {totalWeight !== 100 ? <AlertTriangle size={18} className="mr-2" /> : <UserCheck size={18} className="mr-2" />}
                                       <span>当前总权重: <strong>{totalWeight}%</strong> {totalWeight !== 100 && "(必须等于100%)"}</span>
                                    </div>
                                    <span className="text-xs opacity-75">根据员工表现动态调整，激发潜能</span>
                                 </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                 {emp.indicators.map(ind => {
                                    const ratio = ind.actual / ind.target;
                                    const percent = Math.min(ratio * 100, 100); // Visual cap for bar if we don't want it to overflow UI too much, but color changes
                                    
                                    const isRed = ratio < 0.6;
                                    const isYellow = ratio >= 0.6 && ratio < 1;
                                    const isExcess = ratio > 1;
                                    const isCompleted = ratio >= 1 && !isExcess;
                                    
                                    // Get current display weight (temp or saved)
                                    const displayWeight = isEditing ? tempWeights[ind.id] : ind.weight;

                                    return (
                                       <div key={ind.id} className={`border rounded-lg p-3 transition-colors ${isEditing ? 'bg-slate-50 border-slate-200' : isExcess ? 'bg-pink-50 border-pink-100' : 'border-gray-100 hover:bg-slate-50'}`}>
                                          <div className="flex justify-between items-start mb-2">
                                             <span className="text-sm font-medium text-gray-700 truncate pr-2" title={ind.name}>{ind.name}</span>
                                             
                                             {isEditing ? (
                                                <div className="flex items-center bg-white rounded border border-gray-300 px-1">
                                                   <input 
                                                      type="number"
                                                      value={displayWeight}
                                                      onChange={(e) => handleWeightChange(ind.id, e.target.value)}
                                                      className="w-10 text-right text-xs font-bold text-gray-800 outline-none border-none p-0.5"
                                                   />
                                                   <span className="text-[10px] text-gray-500 ml-0.5">%</span>
                                                </div>
                                             ) : (
                                                <span className={`text-xs px-1.5 py-0.5 rounded ${
                                                   isExcess ? 'bg-pink-100 text-pink-600' :
                                                   isRed ? 'bg-red-100 text-red-600' : 
                                                   isYellow ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                                                }`}>
                                                   {isExcess ? '超额奖励' : `权重 ${displayWeight}%`}
                                                </span>
                                             )}
                                          </div>
                                          
                                          <div className="flex items-end justify-between mt-2">
                                             <div>
                                                <div className="text-lg font-bold text-gray-800">
                                                   {ind.actual.toLocaleString()}
                                                   <span className="text-xs text-gray-400 font-normal ml-1">/ {ind.target.toLocaleString()}</span>
                                                </div>
                                                <div className="text-xs text-gray-400">{ind.unit}</div>
                                             </div>
                                             <div className="text-right">
                                                 <div className={`text-sm font-bold ${isExcess ? 'text-pink-600' : isYellow ? 'text-amber-600' : isRed ? 'text-red-600' : 'text-emerald-600'}`}>
                                                     {Math.round((ind.actual / ind.target) * 100)}%
                                                 </div>
                                                 <div className="text-[10px] text-gray-400">达成率</div>
                                             </div>
                                          </div>
                                          
                                          {!isEditing && (
                                             <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2 overflow-hidden">
                                                <div 
                                                   className={`h-1.5 rounded-full ${
                                                      isExcess ? 'bg-pink-500' :
                                                      isRed ? 'bg-red-500' : 
                                                      isYellow ? 'bg-amber-500' : 'bg-emerald-500'
                                                   }`} 
                                                   style={{ width: `${Math.min((ind.actual / ind.target) * 100, 100)}%` }}
                                                ></div>
                                             </div>
                                          )}
                                       </div>
                                    );
                                 })}
                              </div>
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
          </div>
        )}
      </div>

      {/* History Modal (Existing) */}
      {viewHistoryId && (
         <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
               <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="font-bold text-gray-800 flex items-center">
                     <History size={18} className="mr-2 text-primary" />
                     权重调整历史记录
                  </h3>
                  <button onClick={() => setViewHistoryId(null)} className="text-gray-400 hover:text-gray-600">
                     <X size={20} />
                  </button>
               </div>
               <div className="p-0 max-h-96 overflow-y-auto">
                  {employees.find(e => e.id === viewHistoryId)?.weightHistory?.length === 0 ? (
                     <div className="p-8 text-center text-gray-500 text-sm">暂无调整记录</div>
                  ) : (
                     <div className="divide-y divide-gray-100">
                        {employees.find(e => e.id === viewHistoryId)?.weightHistory?.sort((a,b) => b.date.localeCompare(a.date)).map(history => (
                           <div key={history.id} className="p-4 hover:bg-gray-50">
                              <div className="flex justify-between items-start mb-1">
                                 <span className="font-bold text-sm text-gray-800">{history.indicatorName}</span>
                                 <span className="text-xs text-gray-400">{history.date}</span>
                              </div>
                              <div className="flex items-center text-sm mb-2">
                                 <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-xs line-through mr-2">{history.oldWeight}%</span>
                                 <ArrowRight size={12} className="text-gray-400 mr-2" />
                                 <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-xs font-bold">{history.newWeight}%</span>
                              </div>
                              <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                                 <span className="font-semibold text-gray-600 mr-1">{history.operator}:</span>
                                 {history.reason}
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            </div>
         </div>
      )}

      {/* Tracking Modal (New) */}
      {trackingModalOpen && trackingEmployee && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
               <div>
                  <h3 className="font-bold text-gray-800 text-lg flex items-center">
                     <ClipboardList size={20} className="mr-2 text-primary" />
                     过程跟盯 - {trackingEmployee.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">记录月度面谈与改进措施，确保KPI达成</p>
               </div>
               <button onClick={() => setTrackingModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
               </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
               {/* Left: History List */}
               <div className="w-full md:w-1/2 p-6 overflow-y-auto border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50">
                  <h4 className="text-sm font-bold text-gray-600 mb-4 flex items-center">
                     <History size={16} className="mr-2" /> 历史跟盯记录
                  </h4>
                  {(!trackingEmployee.trackingLogs || trackingEmployee.trackingLogs.length === 0) ? (
                     <div className="text-center py-10 text-gray-400 text-sm">暂无记录，请在右侧添加</div>
                  ) : (
                     <div className="space-y-4">
                        {[...(trackingEmployee.trackingLogs || [])].reverse().map(log => (
                           <div key={log.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                              <div className="flex justify-between items-start mb-2">
                                 <div className="flex items-center space-x-2">
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                       log.status === 'on_track' ? 'bg-emerald-100 text-emerald-700' :
                                       log.status === 'risk' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                    }`}>
                                       {log.status === 'on_track' ? '正常推进' : log.status === 'risk' ? '存在风险' : '严重滞后'}
                                    </span>
                                    {getFollowUpStatusBadge(log.followUpStatus)}
                                 </div>
                                 <span className="text-xs text-gray-400">{log.date}</span>
                              </div>
                              <div className="mb-2">
                                 <span className="text-xs font-bold text-gray-700 block mb-1">指标关联:</span>
                                 <span className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-600">
                                    {trackingEmployee.indicators.find(i => i.id === log.indicatorId)?.name || (log.indicatorId === 'general' ? '综合表现' : '通用综合')}
                                 </span>
                              </div>
                              <div className="mb-2">
                                 <span className="text-xs font-bold text-gray-700 block mb-1">沟通内容:</span>
                                 <p className="text-sm text-gray-600">{log.content}</p>
                              </div>
                              <div className="bg-blue-50 p-2 rounded text-xs text-blue-800">
                                 <span className="font-bold mr-1">改进动作:</span>
                                 {log.actionPlan}
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>

               {/* Right: New Entry Form */}
               <div className="w-full md:w-1/2 p-6 overflow-y-auto">
                  <h4 className="text-sm font-bold text-gray-600 mb-4 flex items-center">
                     <Edit2 size={16} className="mr-2" /> 新增跟盯记录
                  </h4>
                  
                  <div className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">跟盯日期</label>
                        <input 
                           type="date"
                           value={newLog.date}
                           onChange={(e) => setNewLog({...newLog, date: e.target.value})}
                           className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">关联考核指标</label>
                        <select 
                           value={newLog.indicatorId}
                           onChange={(e) => setNewLog({...newLog, indicatorId: e.target.value})}
                           className="w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                        >
                           <option value="general">综合表现 (Overall)</option>
                           {trackingEmployee.indicators.map(ind => (
                              <option key={ind.id} value={ind.id}>{ind.name} (当前: {ind.actual}{ind.unit})</option>
                           ))}
                        </select>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">KPI执行状态评估</label>
                        <div className="flex gap-2">
                           {[
                              { id: 'on_track', label: '正常推进', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
                              { id: 'risk', label: '存在风险', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: AlertOctagon },
                              { id: 'off_track', label: '严重滞后', color: 'bg-red-100 text-red-700 border-red-200', icon: AlertTriangle },
                           ].map(opt => (
                              <button
                                 key={opt.id}
                                 onClick={() => setNewLog({...newLog, status: opt.id as any})}
                                 className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium flex items-center justify-center transition-all ${
                                    newLog.status === opt.id ? `ring-2 ring-offset-1 ${opt.color}` : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                 }`}
                              >
                                 <opt.icon size={16} className="mr-1.5" />
                                 {opt.label}
                              </button>
                           ))}
                        </div>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">问题当前跟进状态</label>
                        <div className="flex gap-2">
                           {[
                              { id: 'pending', label: '待跟进', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: HelpCircle },
                              { id: 'processing', label: '处理中', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: Clock },
                              { id: 'resolved', label: '已解决', color: 'bg-slate-200 text-slate-700 border-slate-300', icon: CheckSquare },
                           ].map(opt => (
                              <button
                                 key={opt.id}
                                 onClick={() => setNewLog({...newLog, followUpStatus: opt.id as any})}
                                 className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium flex items-center justify-center transition-all ${
                                    newLog.followUpStatus === opt.id ? `ring-2 ring-offset-1 ${opt.color}` : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                 }`}
                              >
                                 <opt.icon size={16} className="mr-1.5" />
                                 {opt.label}
                              </button>
                           ))}
                        </div>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">沟通/观察内容</label>
                        <textarea
                           value={newLog.content}
                           onChange={(e) => setNewLog({...newLog, content: e.target.value})}
                           placeholder="记录面谈核心要点、存在的问题或数据异常原因..."
                           className="w-full p-3 bg-white border border-gray-300 rounded-lg h-24 focus:ring-2 focus:ring-primary focus:border-primary text-sm resize-none"
                        />
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">下一步改进动作 (Action Plan)</label>
                        <textarea
                           value={newLog.actionPlan}
                           onChange={(e) => setNewLog({...newLog, actionPlan: e.target.value})}
                           placeholder="具体的行动计划、责任人及完成时间..."
                           className="w-full p-3 bg-white border border-gray-300 rounded-lg h-24 focus:ring-2 focus:ring-primary focus:border-primary text-sm resize-none"
                        />
                     </div>

                     <div className="pt-4">
                        <button
                           onClick={saveTrackingLog}
                           disabled={!newLog.content}
                           className={`w-full py-3 rounded-lg text-white font-medium shadow-sm transition-all ${
                              !newLog.content 
                                 ? 'bg-gray-300 cursor-not-allowed' 
                                 : 'bg-primary hover:bg-secondary'
                           }`}
                        >
                           保存跟盯记录
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KSFSystem;
