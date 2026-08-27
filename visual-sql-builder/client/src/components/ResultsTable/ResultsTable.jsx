import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';
import { simulateQueryResult } from '../../data/mockData';
import { getTablesForSchema } from '../../data/schema';
import { generateSQL } from '../../utils/sqlGenerator';
import dbService from '../../services/dbService';
import toast from 'react-hot-toast';

const ResultsTable = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [executionMode, setExecutionMode] = useState('simulated'); // 'simulated' | 'real'
  const [connections, setConnections] = useState([]);
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [realResults, setRealResults] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const state = useQueryStore();
  const activeSchema = useQueryStore((s) => s.activeSchema);
  const customSchemas = useQueryStore((s) => s.customSchemas);
  const tables = useMemo(() => getTablesForSchema(activeSchema, customSchemas), [activeSchema, customSchemas]);

  const sql = useMemo(() => generateSQL(state), [
    state.nodes,
    state.edges,
    state.selectedColumns,
    state.filters,
    state.joinTypes,
    state.orderBy,
    state.limit,
    state.aggregations,
    state.groupBy,
    state.having,
    state.customSchemas,
  ]);

  const { columns: simulatedColumns, rows: simulatedRows } = useMemo(
    () => simulateQueryResult(state, tables),
    [state.nodes, state.edges, state.selectedColumns, state.filters, state.joinTypes, state.orderBy, state.limit, state.customMockData, tables]
  );

  // Fetch database connections
  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const data = await dbService.getConnections();
      setConnections(data);
      if (data.length > 0 && !selectedConnection) {
        setSelectedConnection(data[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    }
  };

  const executeRealQuery = async () => {
    if (!selectedConnection) {
      toast.error('Please select a database connection');
      return;
    }

    setIsExecuting(true);
    try {
      const result = await dbService.executeQuery(selectedConnection, sql);
      setRealResults(result);
      toast.success(`Query executed: ${result.rows.length} rows returned`);
    } catch (error) {
      toast.error(`Execution failed: ${error.response?.data?.message || error.message}`);
      setRealResults(null);
    } finally {
      setIsExecuting(false);
    }
  };

  // Use real results if in real mode, otherwise simulated
  const columns = executionMode === 'real' && realResults
    ? realResults.columns.map((col) => col)
    : simulatedColumns;
  const rows = executionMode === 'real' && realResults
    ? realResults.rows
    : simulatedRows;

  if (state.nodes.length === 0) return null;

  return (
    <div className="h-full flex flex-col bg-deep-navy/90 backdrop-blur-xl border-l border-glass-border">
      {/* Header */}
      <div
        className="px-4 py-3 border-b border-glass-border flex items-center justify-between cursor-pointer shrink-0"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-neon-emerald to-neon-cyan flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">📊</span>
          </div>
          <div>
            <h2 className="text-xs font-bold text-text-primary">Query Results</h2>
            <p className="text-[9px] text-text-muted">
              {rows.length} row{rows.length !== 1 ? 's' : ''} × {columns.length} col{columns.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <motion.span
          animate={{ rotate: isOpen ? 0 : -90 }}
          className="text-text-muted text-xs"
        >
          ▼
        </motion.span>
      </div>

      {/* Execution Mode Toggle */}
      {isOpen && (
        <div className="px-3 py-2 border-b border-glass-border flex items-center gap-2 shrink-0">
          <div className="flex rounded-lg overflow-hidden border border-glass-border">
            <button
              onClick={() => setExecutionMode('simulated')}
              className={`px-3 py-1.5 text-[10px] font-medium transition-all cursor-pointer ${
                executionMode === 'simulated'
                  ? 'bg-neon-emerald/20 text-neon-emerald'
                  : 'bg-white/[0.02] text-text-muted hover:bg-white/[0.04]'
              }`}
            >
              Simulated
            </button>
            <button
              onClick={() => setExecutionMode('real')}
              className={`px-3 py-1.5 text-[10px] font-medium transition-all cursor-pointer border-l border-glass-border ${
                executionMode === 'real'
                  ? 'bg-neon-blue/20 text-neon-blue'
                  : 'bg-white/[0.02] text-text-muted hover:bg-white/[0.04]'
              }`}
            >
              Real DB
            </button>
          </div>

          {executionMode === 'real' && (
            <div className="flex items-center gap-2 flex-1">
              <select
                value={selectedConnection || ''}
                onChange={(e) => setSelectedConnection(e.target.value)}
                className="flex-1 text-[10px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none cursor-pointer"
              >
                <option value="">Select connection...</option>
                {connections.map((conn) => (
                  <option key={conn._id} value={conn._id}>
                    {conn.name} ({conn.type})
                  </option>
                ))}
              </select>
              <button
                onClick={executeRealQuery}
                disabled={!selectedConnection || isExecuting}
                className="px-3 py-1.5 text-[10px] font-medium bg-neon-blue/20 text-neon-blue rounded hover:bg-neon-blue/30 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExecuting ? 'Running...' : '▶ Execute'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 overflow-auto min-h-0"
          >
            {columns.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-text-muted text-xs italic">Select columns to see results</p>
              </div>
            ) : (
              <table className="w-full text-[11px] border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr>
                    <th className="px-2 py-2 text-left font-semibold text-text-muted border-b border-glass-border bg-deep-navy/95 backdrop-blur-sm w-8">
                      #
                    </th>
                    {columns.map((col) => {
                      const parts = col.split('.');
                      return (
                        <th
                          key={col}
                          className="px-2 py-2 text-left font-semibold border-b border-glass-border bg-deep-navy/95 backdrop-blur-sm whitespace-nowrap"
                        >
                          {executionMode === 'real' && !col.includes('.') ? (
                            <span className="text-text-primary">{col}</span>
                          ) : (
                            <>
                              <span className="text-neon-purple">{parts[0]}</span>
                              <span className="text-text-muted">.</span>
                              <span className="text-text-primary">{parts[1]}</span>
                            </>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length + 1}
                        className="px-3 py-8 text-center text-text-muted italic"
                      >
                        No matching rows found
                      </td>
                    </tr>
                  ) : (
                    rows.map((row, i) => (
                      <motion.tr
                        key={i}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.02 }}
                        className="hover:bg-white/[0.03] transition-colors border-b border-glass-border/50"
                      >
                        <td className="px-2 py-1.5 text-text-muted/50 font-mono">
                          {i + 1}
                        </td>
                        {columns.map((col) => {
                          const val = executionMode === 'real' ? row[col] : row[col];
                          const isNull = val === null || val === undefined || val === 'NULL';
                          const isBool = val === true || val === false;
                          const isNum = typeof val === 'number';
                          return (
                            <td
                              key={col}
                              className={`px-2 py-1.5 font-mono whitespace-nowrap ${
                                isNull
                                  ? 'text-text-muted/40 italic'
                                  : isBool
                                  ? val
                                    ? 'text-neon-emerald'
                                    : 'text-neon-rose'
                                  : isNum
                                  ? 'text-neon-amber'
                                  : 'text-text-primary'
                              }`}
                            >
                              {isNull ? 'NULL' : isBool ? String(val) : String(val)}
                            </td>
                          );
                        })}
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      {isOpen && rows.length > 0 && (
        <div className="px-3 py-2 border-t border-glass-border text-[9px] text-text-muted flex items-center justify-between shrink-0">
          <span>
            {executionMode === 'real'
              ? `Executed on ${connections.find(c => c._id === selectedConnection)?.name || 'database'}`
              : 'Simulated preview based on mock data'
            }
          </span>
          <span className="text-neon-emerald">
            {rows.length} result{rows.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;