import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { builtInSchemas as builtInSchemasData, getTablesForSchema } from '../../data/schema';
import useQueryStore from '../../store/queryStore';
import SchemaManager from '../SchemaManager/SchemaManager';

const Sidebar = () => {
  const activeSchema = useQueryStore((s) => s.activeSchema);
  const setActiveSchema = useQueryStore((s) => s.setActiveSchema);
  const tablesOnCanvas = useQueryStore((s) => s.tablesOnCanvas);
  const addTableToCanvas = useQueryStore((s) => s.addTableToCanvas);
  const clearCanvas = useQueryStore((s) => s.clearCanvas);
  const customSchemas = useQueryStore((s) => s.customSchemas);
  const builtInSchemas = useQueryStore((s) => s.builtInSchemas);
  const fetchBuiltInSchemas = useQueryStore((s) => s.fetchBuiltInSchemas);
  const fetchCustomSchemas = useQueryStore((s) => s.fetchCustomSchemas);
  const fetchMockData = useQueryStore((s) => s.fetchMockData);
  const [showSchemaPicker, setShowSchemaPicker] = useState(false);
  const [showSchemaManager, setShowSchemaManager] = useState(false);

  // Fetch schemas on mount
  useEffect(() => {
    fetchBuiltInSchemas();
    fetchCustomSchemas();
  }, [fetchBuiltInSchemas, fetchCustomSchemas]);

  // Use built-in schemas from API, fallback to local data
  const allBuiltInSchemas = Object.keys(builtInSchemas).length > 0 ? builtInSchemas : builtInSchemasData;
  const allSchemas = { ...allBuiltInSchemas, ...customSchemas };
  const currentSchema = allSchemas[activeSchema];
  const currentTables = getTablesForSchema(activeSchema, customSchemas);

  // Fetch mock data when schema changes
  useEffect(() => {
    if (activeSchema && !customSchemas[activeSchema]) {
      fetchMockData(activeSchema);
    }
  }, [activeSchema, customSchemas, fetchMockData]);

  const onDragStart = (event, table) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify(table));
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDoubleClick = (table) => {
    if (tablesOnCanvas[table.id]) return;
    const position = {
      x: 100 + Math.random() * 300,
      y: 50 + Math.random() * 300,
    };
    addTableToCanvas(table, position);
  };

  const tablesOnCanvasCount = Object.keys(tablesOnCanvas).length;
  const isCustomSchema = currentSchema && !currentSchema.isBuiltIn;

  return (
    <>
      <div className="w-[260px] h-full flex flex-col bg-deep-navy/80 backdrop-blur-xl border-r border-glass-border shrink-0">
        {/* Header */}
        <div className="p-4 border-b border-glass-border">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center">
              <span className="text-white text-sm font-bold">⚡</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-text-primary tracking-tight">
                SQL Builder
              </h1>
              <p className="text-[10px] text-text-muted">Visual Query Engine</p>
            </div>
          </div>

          {/* Schema Selector */}
          <div className="relative">
            <button
              onClick={() => setShowSchemaPicker(!showSchemaPicker)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-glass-border bg-white/[0.03] hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{currentSchema?.icon || '📁'}</span>
                <div className="text-left">
                  <div className="text-[11px] font-semibold text-text-primary">{currentSchema?.name || 'Select Schema'}</div>
                  <div className="text-[9px] text-text-muted">{currentSchema?.description || ''}</div>
                </div>
              </div>
              <motion.span
                animate={{ rotate: showSchemaPicker ? 180 : 0 }}
                className="text-text-muted text-[10px]"
              >
                ▼
              </motion.span>
            </button>

            <AnimatePresence>
              {showSchemaPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 4, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 z-50 rounded-lg overflow-hidden mt-1"
                  style={{
                    background: 'rgba(11, 17, 33, 0.97)',
                    border: '1px solid rgba(148, 163, 184, 0.15)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
                  }}
                >
                  {Object.values(allSchemas).map((schema) => (
                    <button
                      key={schema.id || schema._id}
                      onClick={() => {
                        setActiveSchema(schema.id || schema._id);
                        setShowSchemaPicker(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-all cursor-pointer ${
                        activeSchema === (schema.id || schema._id) ? 'bg-neon-blue/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <span className="text-base">{schema.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className={`text-[11px] font-semibold ${
                          activeSchema === (schema.id || schema._id) ? 'text-neon-blue' : 'text-text-primary'
                        }`}>
                          {schema.name}
                          {!schema.isBuiltIn && (
                            <span className="ml-1.5 text-[8px] px-1 py-0.5 rounded bg-neon-purple/20 text-neon-purple align-middle">CUSTOM</span>
                          )}
                        </div>
                        <div className="text-[9px] text-text-muted truncate">{schema.description}</div>
                      </div>
                      <span className="text-[9px] text-text-muted">{(schema.tables || []).length} tables</span>
                      {activeSchema === (schema.id || schema._id) && (
                        <span className="text-neon-blue text-xs">✓</span>
                      )}
                    </button>
                  ))}

                  {/* Create Database Button */}
                  <button
                    onClick={() => {
                      setShowSchemaPicker(false);
                      setShowSchemaManager(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-all cursor-pointer border-t border-glass-border hover:bg-neon-blue/5"
                  >
                    <span className="text-base">＋</span>
                    <span className="text-[11px] font-semibold text-neon-blue">Create / Manage Databases</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Tables List */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
              Tables
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-text-muted px-1.5 py-0.5 rounded-full bg-white/5">
                {currentTables.length}
              </span>
              {isCustomSchema && (
                <button
                  onClick={() => setShowSchemaManager(true)}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-neon-emerald/10 text-neon-emerald hover:bg-neon-emerald/20 transition-colors cursor-pointer font-medium"
                >+ Add</button>
              )}
            </div>
          </div>

          {currentTables.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-text-muted text-[11px]">No tables in this database</p>
              {isCustomSchema && (
                <button
                  onClick={() => setShowSchemaManager(true)}
                  className="mt-2 text-[10px] px-3 py-1.5 rounded-lg border border-dashed border-neon-blue/30 text-neon-blue hover:bg-neon-blue/5 transition-all cursor-pointer"
                >Create a table</button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {currentTables.map((table, index) => {
                const isOnCanvas = tablesOnCanvas[table.id];
                return (
                  <motion.div
                    key={table.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    draggable={!isOnCanvas}
                    onDragStart={(e) => onDragStart(e, table)}
                    onDoubleClick={() => handleDoubleClick(table)}
                    className={`
                      group relative flex items-center gap-2.5 px-3 py-2.5 rounded-lg
                      transition-all duration-200 cursor-grab active:cursor-grabbing
                      ${
                        isOnCanvas
                          ? 'opacity-40 cursor-default'
                          : 'hover:bg-white/5'
                      }
                    `}
                    style={{ border: '1px solid transparent' }}
                  >
                    {/* Color accent */}
                    <div
                      className="w-1 h-8 rounded-full shrink-0"
                      style={{ background: table.color }}
                    />

                    {/* Table icon and name */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{table.icon}</span>
                        <span className="text-xs font-medium text-text-primary truncate">
                          {table.name}
                        </span>
                      </div>
                      <div className="text-[10px] text-text-muted mt-0.5">
                        {table.columns.length} columns
                      </div>
                    </div>

                    {/* Status indicator */}
                    {isOnCanvas ? (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-neon-emerald/20 text-neon-emerald">
                        Added
                      </span>
                    ) : (
                      <span className="text-[9px] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                        Drag →
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer / Actions */}
        <div className="p-3 border-t border-glass-border">
          {tablesOnCanvasCount > 0 && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={clearCanvas}
              className="w-full py-2 rounded-lg text-xs font-medium text-neon-rose border border-neon-rose/30 bg-neon-rose/5 hover:bg-neon-rose/10 transition-all cursor-pointer"
            >
              Clear Canvas ({tablesOnCanvasCount} tables)
            </motion.button>
          )}

          <button
            onClick={() => setShowSchemaManager(true)}
            className="w-full mt-2 py-2 rounded-lg text-xs font-medium text-neon-purple border border-neon-purple/30 bg-neon-purple/5 hover:bg-neon-purple/10 transition-all cursor-pointer"
          >
            🗄️ Schema Manager
          </button>

          <div className="mt-2 text-center text-[10px] text-text-muted">
            Drag tables or double-click to add
          </div>
        </div>
      </div>

      {/* Schema Manager Modal */}
      <AnimatePresence>
        {showSchemaManager && (
          <SchemaManager isOpen={showSchemaManager} onClose={() => setShowSchemaManager(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;