import React from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Megaphone, 
  Users, 
  Award, 
  Bot,
  Stethoscope,
  Banknote,
  X
} from 'lucide-react';
import { ExecutionModule } from '../types';

interface SidebarProps {
  activeModuleId: string | 'dashboard' | 'ai' | 'ksf';
  modules: ExecutionModule[];
  onSelect: (id: string | 'dashboard' | 'ai' | 'ksf') => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeModuleId, modules, onSelect, isOpen, onClose }) => {
  // Mobile overlay click handler
  const handleOverlayClick = () => {
    onClose();
  };

  // Sidebar content class - logic for mobile slide-in vs desktop static
  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out shadow-xl
    md:translate-x-0 md:static md:h-full
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={handleOverlayClick}
        ></div>
      )}

      <div className={sidebarClasses}>
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-primary p-2 rounded-lg">
               <Stethoscope size={24} className="text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">中梁咨询</h1>
              <p className="text-xs text-slate-400">韩春梅口腔落地系统</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button onClick={onClose} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-4 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            总览
          </div>
          <button
            onClick={() => { onSelect('dashboard'); onClose(); }}
            className={`w-full flex items-center space-x-3 px-6 py-3 text-sm font-medium transition-colors ${
              activeModuleId === 'dashboard'
                ? 'bg-primary text-white border-r-4 border-accent'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard size={18} />
            <span>执行驾驶舱</span>
          </button>

          <button
            onClick={() => { onSelect('ksf'); onClose(); }}
            className={`w-full flex items-center space-x-3 px-6 py-3 text-sm font-medium transition-colors mt-1 ${
              activeModuleId === 'ksf'
                ? 'bg-amber-600 text-white border-r-4 border-white'
                : 'text-amber-200 hover:bg-slate-800 hover:text-amber-100'
            }`}
          >
            <Banknote size={18} />
            <span>KSF 绩效系统</span>
          </button>

          <button
            onClick={() => { onSelect('ai'); onClose(); }}
            className={`w-full flex items-center space-x-3 px-6 py-3 text-sm font-medium transition-colors mt-1 ${
              activeModuleId === 'ai'
                ? 'bg-indigo-600 text-white border-r-4 border-purple-400'
                : 'text-indigo-300 hover:bg-slate-800 hover:text-indigo-200'
            }`}
          >
            <Bot size={18} />
            <span>AI 咨询顾问</span>
          </button>

          <div className="px-4 mt-6 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            落地执行模块
          </div>
          
          {modules.map((module) => {
            const IconComponent = {
              ClipboardList,
              LayoutDashboard,
              Megaphone,
              Users,
              Award
            }[module.icon] || ClipboardList;

            return (
              <button
                key={module.id}
                onClick={() => { onSelect(module.id); onClose(); }}
                className={`w-full flex items-center space-x-3 px-6 py-3 text-sm font-medium transition-colors ${
                  activeModuleId === module.id
                    ? 'bg-slate-800 text-white border-r-4 border-primary'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <IconComponent size={18} />
                <span className="truncate">{module.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="bg-slate-800 rounded-lg p-3 text-xs text-slate-400">
            <p>项目负责人: 王总监</p>
            <p className="mt-1">执行周期: 2024 H1</p>
            <div className="mt-2 w-full bg-slate-700 rounded-full h-1.5">
              <div className="bg-accent h-1.5 rounded-full" style={{ width: '35%' }}></div>
            </div>
            <p className="mt-1 text-right text-accent">进度 35%</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;