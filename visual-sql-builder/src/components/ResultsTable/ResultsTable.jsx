import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';
import { simulateQueryResult } from '../../data/mockData';
import { getTablesForSchema } from '../../data/schema';

const ResultsTable = () => {
  const [isOpen, setIsOpen] = useState(true);
  const state = useQueryStore();
  const activeSchema = useQueryStore((s) => s.activeSchema);
  const customSchemas = useQueryStore((s) => s.customSchemas);
  const tables = useMemo(() => getTablesForSchema(activeSchema, customSchemas), [activeSchema, customSchemas]);

  const { columns, rows } = useMemo(
    () => simulateQueryResult(state, tables),
    [state.nodes, state.edges, state.selectedColumns, state.filters, state.joinTypes, state.orderBy, state.limit, state.customMockData, tables]
  );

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
                          <span className="text-neon-purple">{parts[0]}</span>
                          <span className="text-text-muted">.</span>
                          <span className="text-text-primary">{parts[1]}</span>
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
                          const val = row[col];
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
          <span>Simulated preview based on mock data</span>
          <span className="text-neon-emerald">
            {rows.length} result{rows.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;
