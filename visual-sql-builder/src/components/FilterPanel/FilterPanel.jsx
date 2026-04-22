import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTablesForSchema } from '../../data/schema';
import useQueryStore from '../../store/queryStore';

const OPERATORS = ['=', '!=', '>', '<', '>=', '<=', 'LIKE', 'IN', 'IS NULL', 'IS NOT NULL'];
const AGG_FUNCS = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];
const HAVING_OPERATORS = ['>', '<', '>=', '<=', '=', '!='];

const FilterPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const nodes = useQueryStore((s) => s.nodes);
  const filters = useQueryStore((s) => s.filters);
  const orderBy = useQueryStore((s) => s.orderBy);
  const limit = useQueryStore((s) => s.limit);
  const addFilter = useQueryStore((s) => s.addFilter);
  const updateFilter = useQueryStore((s) => s.updateFilter);
  const removeFilter = useQueryStore((s) => s.removeFilter);
  const setOrderBy = useQueryStore((s) => s.setOrderBy);
  const setLimit = useQueryStore((s) => s.setLimit);
  const activeSchema = useQueryStore((s) => s.activeSchema);
  const customSchemas = useQueryStore((s) => s.customSchemas);

  // Aggregation state
  const aggregations = useQueryStore((s) => s.aggregations);
  const addAggregation = useQueryStore((s) => s.addAggregation);
  const updateAggregation = useQueryStore((s) => s.updateAggregation);
  const removeAggregation = useQueryStore((s) => s.removeAggregation);
  const groupBy = useQueryStore((s) => s.groupBy);
  const toggleGroupBy = useQueryStore((s) => s.toggleGroupBy);
  const clearGroupBy = useQueryStore((s) => s.clearGroupBy);
  const having = useQueryStore((s) => s.having);
  const addHaving = useQueryStore((s) => s.addHaving);
  const updateHaving = useQueryStore((s) => s.updateHaving);
  const removeHaving = useQueryStore((s) => s.removeHaving);

  const schemaTables = useMemo(() => getTablesForSchema(activeSchema, customSchemas), [activeSchema, customSchemas]);

  const availableTables = nodes
    .map((n) => schemaTables.find((t) => t.id === n.id))
    .filter(Boolean);

  const getColumnsForTable = (tableId) => {
    const table = schemaTables.find((t) => t.id === tableId);
    return table ? table.columns : [];
  };

  const isGroupByActive = (table, column) => {
    return groupBy.some((g) => g.table === table && g.column === column);
  };

  if (nodes.length === 0) return null;

  const activeFilterCount = filters.length + aggregations.length + groupBy.length + having.length;

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-all"
        style={{
          background: 'rgba(17, 24, 39, 0.9)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          color: '#8B5CF6',
          boxShadow: '0 0 20px rgba(139, 92, 246, 0.1)',
        }}
      >
        <span>⚙️</span>
        <span>Query Config</span>
        {activeFilterCount > 0 && (
          <span className="bg-neon-purple/20 text-[10px] px-1.5 py-0.5 rounded-full">
            {activeFilterCount}
          </span>
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ x: 320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 320, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 z-50 h-full w-[340px] overflow-y-auto"
              style={{
                background: 'rgba(11, 17, 33, 0.95)',
                backdropFilter: 'blur(20px)',
                borderLeft: '1px solid rgba(148, 163, 184, 0.1)',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.4)',
              }}
            >
              {/* Header */}
              <div className="p-4 border-b border-glass-border flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-text-primary">Query Configuration</h2>
                  <p className="text-[10px] text-text-muted mt-0.5">Filters, Aggregations & Ordering</p>
                </div>
                <button onClick={() => setIsOpen(false)}
                  className="text-text-muted hover:text-text-primary transition-colors cursor-pointer text-lg">✕</button>
              </div>

              {/* Join info */}
              <div className="p-4 border-b border-glass-border">
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neon-blue/5 border border-neon-blue/20">
                  <span className="text-xs">💡</span>
                  <p className="text-[10px] text-neon-blue/80">
                    Click the join badge on any connection line to change the join type
                  </p>
                </div>
              </div>

              {/* ===== AGGREGATIONS ===== */}
              <div className="p-4 border-b border-glass-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                    <span className="text-neon-amber">Σ</span> Aggregations
                  </h3>
                  <button onClick={addAggregation}
                    className="text-[10px] px-2 py-1 rounded-md bg-neon-amber/10 text-neon-amber hover:bg-neon-amber/20 transition-colors cursor-pointer font-medium"
                  >+ Add</button>
                </div>

                <AnimatePresence>
                  {aggregations.length === 0 ? (
                    <p className="text-[10px] text-text-muted italic">No aggregations — add COUNT, SUM, AVG, etc.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {aggregations.map((agg) => (
                        <motion.div key={agg.id}
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="p-2.5 rounded-lg bg-white/[0.03] border border-glass-border"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] text-neon-amber uppercase tracking-wider font-semibold">Aggregate</span>
                            <button onClick={() => removeAggregation(agg.id)}
                              className="text-text-muted hover:text-neon-rose transition-colors text-xs cursor-pointer">✕</button>
                          </div>

                          <div className="flex gap-1.5 mb-1.5">
                            <select value={agg.func} onChange={(e) => updateAggregation(agg.id, { func: e.target.value })}
                              className="w-20 text-[11px] bg-slate-dark border border-glass-border rounded px-1.5 py-1.5 text-neon-amber outline-none cursor-pointer font-semibold shrink-0">
                              {AGG_FUNCS.map((f) => <option key={f} value={f}>{f}</option>)}
                            </select>
                            <select value={agg.table} onChange={(e) => updateAggregation(agg.id, { table: e.target.value, column: '' })}
                              className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none cursor-pointer">
                              <option value="">Table...</option>
                              {availableTables.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
                            </select>
                          </div>

                          <div className="flex gap-1.5">
                            <select value={agg.column} onChange={(e) => updateAggregation(agg.id, { column: e.target.value })}
                              className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none cursor-pointer"
                              disabled={!agg.table}>
                              <option value="">Column...</option>
                              <option value="*">* (all rows)</option>
                              {getColumnsForTable(agg.table).map((col) => (
                                <option key={col.name} value={col.name}>{col.name}</option>
                              ))}
                            </select>
                            <input value={agg.alias} onChange={(e) => updateAggregation(agg.id, { alias: e.target.value })}
                              placeholder="alias"
                              className="w-20 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-amber/50 placeholder:text-text-muted/40 shrink-0" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* ===== GROUP BY ===== */}
              <div className="p-4 border-b border-glass-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                    <span className="text-neon-cyan">⊞</span> Group By
                  </h3>
                  {groupBy.length > 0 && (
                    <button onClick={clearGroupBy}
                      className="text-[10px] px-2 py-1 rounded-md bg-neon-rose/10 text-neon-rose hover:bg-neon-rose/20 transition-colors cursor-pointer font-medium"
                    >Clear</button>
                  )}
                </div>

                {availableTables.length === 0 ? (
                  <p className="text-[10px] text-text-muted italic">Add tables to canvas first</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {availableTables.map((table) => (
                      <div key={table.id}>
                        <div className="text-[10px] text-text-muted font-medium mb-1 flex items-center gap-1">
                          <span>{table.icon}</span> {table.name}
                        </div>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {table.columns.map((col) => {
                            const active = isGroupByActive(table.id, col.name);
                            return (
                              <button key={col.name}
                                onClick={() => toggleGroupBy(table.id, col.name)}
                                className={`text-[10px] px-2 py-1 rounded-md cursor-pointer transition-all font-medium ${
                                  active
                                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40'
                                    : 'bg-white/[0.03] text-text-muted border border-glass-border hover:bg-white/[0.06]'
                                }`}
                              >{col.name}</button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ===== HAVING ===== */}
              <div className="p-4 border-b border-glass-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                    <span className="text-neon-purple">⊳</span> Having
                  </h3>
                  <button onClick={addHaving}
                    className="text-[10px] px-2 py-1 rounded-md bg-neon-purple/10 text-neon-purple hover:bg-neon-purple/20 transition-colors cursor-pointer font-medium"
                  >+ Add</button>
                </div>

                <AnimatePresence>
                  {having.length === 0 ? (
                    <p className="text-[10px] text-text-muted italic">No HAVING conditions</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {having.map((h) => (
                        <motion.div key={h.id}
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="p-2.5 rounded-lg bg-white/[0.03] border border-glass-border"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] text-neon-purple uppercase tracking-wider font-semibold">Condition</span>
                            <button onClick={() => removeHaving(h.id)}
                              className="text-text-muted hover:text-neon-rose transition-colors text-xs cursor-pointer">✕</button>
                          </div>
                          <div className="flex gap-1.5 mb-1.5">
                            <select value={h.func} onChange={(e) => updateHaving(h.id, { func: e.target.value })}
                              className="w-20 text-[11px] bg-slate-dark border border-glass-border rounded px-1.5 py-1.5 text-neon-purple outline-none cursor-pointer font-semibold shrink-0">
                              {AGG_FUNCS.map((f) => <option key={f} value={f}>{f}</option>)}
                            </select>
                            <select value={h.column || '*'} onChange={(e) => updateHaving(h.id, { column: e.target.value })}
                              className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none cursor-pointer">
                              <option value="*">*</option>
                              {availableTables.flatMap((t) => t.columns.map((c) => (
                                <option key={`${t.id}-${c.name}`} value={c.name}>{t.name}.{c.name}</option>
                              )))}
                            </select>
                          </div>
                          <div className="flex gap-1.5">
                            <select value={h.operator} onChange={(e) => updateHaving(h.id, { operator: e.target.value })}
                              className="w-14 text-[11px] bg-slate-dark border border-glass-border rounded px-1.5 py-1.5 text-text-primary outline-none cursor-pointer shrink-0">
                              {HAVING_OPERATORS.map((op) => <option key={op} value={op}>{op}</option>)}
                            </select>
                            <input value={h.value} onChange={(e) => updateHaving(h.id, { value: e.target.value })}
                              placeholder="Value..."
                              className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-purple/50 placeholder:text-text-muted/40" />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* ===== WHERE FILTERS ===== */}
              <div className="p-4 border-b border-glass-border">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
                    Where Clauses
                  </h3>
                  <button onClick={addFilter}
                    className="text-[10px] px-2 py-1 rounded-md bg-neon-blue/10 text-neon-blue hover:bg-neon-blue/20 transition-colors cursor-pointer font-medium"
                  >+ Add Filter</button>
                </div>

                <AnimatePresence>
                  {filters.length === 0 ? (
                    <p className="text-[10px] text-text-muted italic">No filters added</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {filters.map((filter) => (
                        <motion.div key={filter.id}
                          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                          className="p-2.5 rounded-lg bg-white/[0.03] border border-glass-border"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] text-text-muted uppercase tracking-wider">Condition</span>
                            <button onClick={() => removeFilter(filter.id)}
                              className="text-text-muted hover:text-neon-rose transition-colors text-xs cursor-pointer">✕</button>
                          </div>
                          <select value={filter.table} onChange={(e) => updateFilter(filter.id, { table: e.target.value, column: '' })}
                            className="w-full text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 mb-1.5 cursor-pointer">
                            <option value="">Select table...</option>
                            {availableTables.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
                          </select>
                          <select value={filter.column} onChange={(e) => updateFilter(filter.id, { column: e.target.value })}
                            className="w-full text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 mb-1.5 cursor-pointer"
                            disabled={!filter.table}>
                            <option value="">Select column...</option>
                            {getColumnsForTable(filter.table).map((col) => (
                              <option key={col.name} value={col.name}>{col.name} ({col.type})</option>
                            ))}
                          </select>
                          <div className="flex gap-1.5">
                            <select value={filter.operator} onChange={(e) => updateFilter(filter.id, { operator: e.target.value })}
                              className="w-24 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 cursor-pointer shrink-0">
                              {OPERATORS.map((op) => <option key={op} value={op}>{op}</option>)}
                            </select>
                            {filter.operator !== 'IS NULL' && filter.operator !== 'IS NOT NULL' && (
                              <input type="text" value={filter.value} onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                                placeholder="Value..."
                                className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/50" />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* ORDER BY */}
              <div className="p-4 border-b border-glass-border">
                <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-3">Order By</h3>
                <div className="flex gap-1.5">
                  <select value={orderBy ? `${orderBy.table}.${orderBy.column}` : ''}
                    onChange={(e) => {
                      if (!e.target.value) { setOrderBy(null); return; }
                      const [table, column] = e.target.value.split('.');
                      setOrderBy({ table, column, direction: orderBy?.direction || 'ASC' });
                    }}
                    className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 cursor-pointer">
                    <option value="">None</option>
                    {availableTables.map((t) => t.columns.map((col) => (
                      <option key={`${t.id}.${col.name}`} value={`${t.id}.${col.name}`}>{t.name}.{col.name}</option>
                    )))}
                  </select>
                  <select value={orderBy?.direction || 'ASC'}
                    onChange={(e) => orderBy && setOrderBy({ ...orderBy, direction: e.target.value })}
                    disabled={!orderBy}
                    className="w-16 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 cursor-pointer">
                    <option value="ASC">ASC</option>
                    <option value="DESC">DESC</option>
                  </select>
                </div>
              </div>

              {/* LIMIT */}
              <div className="p-4">
                <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-3">Limit</h3>
                <input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="No limit" min="0"
                  className="w-full text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1.5 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/50" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default FilterPanel;
