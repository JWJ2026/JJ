import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ExecutionModule, PhaseStatus } from '../types';
import { 
  CheckCircle, 
  Circle, 
  Clock, 
  Target, 
  CalendarDays 
} from 'lucide-react';

interface ModuleDetailProps {
  module: ExecutionModule;
}

const ModuleDetail: React.FC<ModuleDetailProps> = ({ module }) => {
  const getStatusColor = (status: PhaseStatus) => {
    switch (status) {
      case PhaseStatus.Completed: return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case PhaseStatus.InProgress: return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-500 bg-gray-50 border-gray-200';
    }
  };

  const getStatusLabel = (status: PhaseStatus) => {
    switch (status) {
      case PhaseStatus.Completed: return '已完成';
      case PhaseStatus.InProgress: return '执行中';
      default: return '待启动';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-8 bg-white">
      {/* Header */}
      <div className="border-b border-gray-100 pb-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${getStatusColor(module.status)}`}>
            {getStatusLabel(module.status)}
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <CalendarDays size={16} className="mr-1.5" />
            <span>执行周期: {module.timeline}</span>
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{module.title}</h1>
        <p className="text-lg text-gray-500">{module.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Left Col) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Detailed Plan (Markdown) */}
          <section className="prose prose-slate max-w-none">
             <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                <ReactMarkdown>{module.details}</ReactMarkdown>
             </div>
          </section>

          {/* Task List */}
          <section>
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="w-1.5 h-6 bg-primary rounded-full mr-3"></span>
              核心任务清单
            </h3>
            <div className="space-y-3">
              {module.tasks.map((task) => (
                <div key={task.id} className="flex items-start p-4 border border-gray-100 rounded-lg hover:shadow-md transition-shadow bg-white">
                  <div className="mt-1 mr-4 text-gray-400">
                    {task.status === 'done' ? (
                      <CheckCircle className="text-emerald-500" size={20} />
                    ) : task.status === 'doing' ? (
                      <Clock className="text-amber-500" size={20} />
                    ) : (
                      <Circle size={20} />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className={`font-medium ${task.status === 'done' ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                        {task.title}
                      </h4>
                      <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {task.assignee}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Info (Right Col) */}
        <div className="space-y-6">
          {/* KPIs */}
          <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
            <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center">
              <Target size={20} className="mr-2" />
              考核指标 (KPIs)
            </h3>
            <ul className="space-y-3">
              {module.kpis.map((kpi, idx) => (
                <li key={idx} className="flex items-start text-indigo-800 text-sm">
                  <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full flex-shrink-0"></span>
                  {kpi}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleDetail;
