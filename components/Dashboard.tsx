import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { ExecutionModule } from '../types';
import { CheckCircle2, CircleDashed, Clock } from 'lucide-react';

interface DashboardProps {
  modules: ExecutionModule[];
}

const dataRevenue = [
  { name: '1月', 实际: 40, 目标: 45 },
  { name: '2月', 实际: 35, 目标: 45 },
  { name: '3月', 实际: 55, 目标: 50 },
  { name: '4月', 实际: 78, 目标: 60 },
  { name: '5月', 实际: 82, 目标: 70 },
  { name: '6月', 实际: 95, 目标: 85 },
];

const dataChannel = [
  { name: '自然进店', value: 30 },
  { name: '转介绍', value: 45 },
  { name: '美团/点评', value: 15 },
  { name: '抖音', value: 10 },
];

const Dashboard: React.FC<DashboardProps> = ({ modules }) => {
  const completed = modules.filter(m => m.status === 'Completed').length;
  const inProgress = modules.filter(m => m.status === 'InProgress').length;
  const pending = modules.filter(m => m.status === 'Pending').length;

  return (
    <div className="p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">落地执行驾驶舱</h1>
        <p className="text-gray-500 mt-2">韩春梅口腔数字化转型实时监控面板</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">已完成模块</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{completed}</p>
          </div>
          <div className="p-3 bg-emerald-100 rounded-full">
            <CheckCircle2 className="text-emerald-600" size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">执行中模块</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">{inProgress}</p>
          </div>
          <div className="p-3 bg-blue-100 rounded-full">
            <Clock className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">待启动模块</p>
            <p className="text-3xl font-bold text-gray-600 mt-1">{pending}</p>
          </div>
          <div className="p-3 bg-gray-100 rounded-full">
            <CircleDashed className="text-gray-600" size={24} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4">营收增长趋势 (万元)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataRevenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="目标" stroke="#94a3b8" strokeDasharray="5 5" />
                <Line type="monotone" dataKey="实际" stroke="#0e7490" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4">本月执行重点任务</h3>
          <div className="space-y-4">
            {modules
              .filter(m => m.status === 'InProgress')
              .flatMap(m => m.tasks)
              .filter(t => t.status !== 'done')
              .slice(0, 5)
              .map(task => (
                <div key={task.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`w-2 h-2 mt-2 rounded-full ${task.status === 'doing' ? 'bg-amber-500' : 'bg-gray-400'}`} />
                  <div>
                    <h4 className="font-medium text-gray-800 text-sm">{task.title}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{task.description}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-[10px] uppercase bg-white border border-gray-200 px-2 py-0.5 rounded text-gray-500">
                        {task.assignee}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-indigo-900 rounded-xl p-6 text-white flex justify-between items-center">
         <div>
            <h3 className="text-xl font-bold">需要专业的执行建议？</h3>
            <p className="text-indigo-200 mt-1">中梁AI顾问已就绪，随时为您生成营销话术与管理制度。</p>
         </div>
         {/* Button handled by parent via Sidebar, visually just a hint */}
         <div className="bg-white/10 p-3 rounded-full backdrop-blur-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
