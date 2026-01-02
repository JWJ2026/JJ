import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ModuleDetail from './components/ModuleDetail';
import AiConsultant from './components/AiConsultant';
import KSFSystem from './components/KSFSystem';
import { INITIAL_MODULES } from './constants';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<string | 'dashboard' | 'ai' | 'ksf'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderContent = () => {
    if (activeView === 'dashboard') {
      return <Dashboard modules={INITIAL_MODULES} />;
    }
    
    if (activeView === 'ai') {
      return <AiConsultant />;
    }

    if (activeView === 'ksf') {
      return <KSFSystem />;
    }

    const activeModule = INITIAL_MODULES.find(m => m.id === activeView);
    if (activeModule) {
      return <ModuleDetail module={activeModule} />;
    }

    return <Dashboard modules={INITIAL_MODULES} />;
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans relative">
      <Sidebar 
        activeModuleId={activeView} 
        modules={INITIAL_MODULES} 
        onSelect={setActiveView}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 h-full overflow-hidden flex flex-col relative w-full">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0 z-30">
           <button 
             onClick={() => setIsSidebarOpen(true)}
             className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-md"
           >
             <Menu size={24} />
           </button>
           <span className="font-bold text-gray-800 text-sm">韩春梅口腔落地系统</span>
           <div className="w-8"></div> {/* Spacer for alignment */}
        </div>

        <div className="flex-1 overflow-hidden relative">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;