import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar/Sidebar';
import Canvas from './components/Canvas/Canvas';
import QueryOutput from './components/QueryOutput/QueryOutput';
import FilterPanel from './components/FilterPanel/FilterPanel';
import ResultsTable from './components/ResultsTable/ResultsTable';
import DatabaseManager from './components/DatabaseManager/DatabaseManager';
import useQueryStore from './store/queryStore';
import { useAuth } from './context/AuthContext';

function App() {
  const [showResults, setShowResults] = useState(true);
  const [showDbManager, setShowDbManager] = useState(false);
  const nodes = useQueryStore((s) => s.nodes);
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-midnight">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Main Canvas Area */}
      <div className="flex-1 relative flex flex-col min-w-0">
        {/* Top bar with results toggle and user info */}
        <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
          {nodes.length > 0 && (
            <motion.button
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setShowResults(!showResults)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all"
              style={{
                background: 'rgba(17, 24, 39, 0.9)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${showResults ? 'rgba(16, 185, 129, 0.3)' : 'rgba(148, 163, 184, 0.2)'}`,
                color: showResults ? '#10B981' : '#94A3B8',
                boxShadow: showResults ? '0 0 20px rgba(16, 185, 129, 0.1)' : 'none',
              }}
            >
              <span>📊</span>
              <span>{showResults ? 'Hide Results' : 'Show Results'}</span>
            </motion.button>
          )}
        </div>

        {/* User menu + DB Connection */}
        <div className="absolute top-4 right-4 z-30">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(17, 24, 39, 0.9)', backdropFilter: 'blur(12px)', border: '1px solid rgba(148, 163, 184, 0.2)' }}>
            <button
              onClick={() => setShowDbManager(true)}
              className="text-text-muted hover:text-neon-blue text-xs transition-colors flex items-center gap-1"
              title="Database Connections"
            >
              <span>🗄️</span>
              <span className="hidden sm:inline">DB</span>
            </button>
            <div className="w-px h-4 bg-glass-border" />
            <span className="text-text-secondary text-xs">{user?.username}</span>
            <button
              onClick={logout}
              className="text-text-muted hover:text-neon-rose text-xs transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Canvas + Results split view */}
        <div className="flex-1 flex min-h-0">
          {/* Canvas */}
          <div className="flex-1 relative min-w-0">
            <Canvas />
            {/* SQL Output Panel (floating at bottom center) */}
            <QueryOutput />
            {/* Filter/Config Panel */}
            <FilterPanel />
          </div>

          {/* Results Table - Side Panel */}
          <AnimatePresence>
            {showResults && nodes.length > 0 && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 380, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="h-full shrink-0 overflow-hidden"
              >
                <ResultsTable />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Database Manager Modal */}
      <AnimatePresence>
        {showDbManager && (
          <DatabaseManager isOpen={showDbManager} onClose={() => setShowDbManager(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;