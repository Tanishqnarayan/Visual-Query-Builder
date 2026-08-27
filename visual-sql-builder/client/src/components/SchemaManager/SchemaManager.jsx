import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';

const COLUMN_TYPES = [
  'INT', 'VARCHAR(50)', 'VARCHAR(100)', 'VARCHAR(255)',
  'TEXT', 'DECIMAL(10,2)', 'DATE', 'TIMESTAMP', 'BOOLEAN',
];

const ICON_OPTIONS = ['📁', '🗄️', '📊', '🔧', '💼', '🏪', '🎮', '🏥', '📡', '🎵', '🏠', '📝'];
const COLOR_OPTIONS = [
  '#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B',
  '#F43F5E', '#EC4899', '#14B8A6', '#6366F1', '#EF4444',
];

const SchemaManager = ({ isOpen, onClose }) => {
  const addCustomSchema = useQueryStore((s) => s.addCustomSchema);
  const addCustomTable = useQueryStore((s) => s.addCustomTable);
  const deleteCustomSchema = useQueryStore((s) => s.deleteCustomSchema);
  const deleteCustomTable = useQueryStore((s) => s.deleteCustomTable);
  const setCustomMockData = useQueryStore((s) => s.setCustomMockData);
  const customSchemas = useQueryStore((s) => s.customSchemas);
  const setActiveSchema = useQueryStore((s) => s.setActiveSchema);

  const [view, setView] = useState('main'); // 'main' | 'createDb' | 'createTable' | 'addData'
  const [selectedSchemaId, setSelectedSchemaId] = useState(null);
  const [selectedTableId, setSelectedTableId] = useState(null);

  // Create DB form
  const [dbName, setDbName] = useState('');
  const [dbIcon, setDbIcon] = useState('📁');
  const [dbDesc, setDbDesc] = useState('');

  // Create Table form
  const [tableName, setTableName] = useState('');
  const [tableIcon, setTableIcon] = useState('📊');
  const [tableColor, setTableColor] = useState('#3B82F6');
  const [columns, setColumns] = useState([
    { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
  ]);

  // Mock data form
  const [mockRows, setMockRows] = useState([]);

  const resetCreateDb = () => { setDbName(''); setDbIcon('📁'); setDbDesc(''); };
  const resetCreateTable = () => {
    setTableName(''); setTableIcon('📊'); setTableColor('#3B82F6');
    setColumns([{ name: 'id', type: 'INT', isPrimary: true, isNullable: false }]);
  };

  const handleCreateDb = () => {
    if (!dbName.trim()) return;
    const id = `custom_${dbName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    addCustomSchema({
      id, name: dbName.trim(), icon: dbIcon,
      description: dbDesc.trim() || `Custom database: ${dbName}`,
      tables: [], isBuiltIn: false,
    });
    setActiveSchema(id);
    resetCreateDb();
    setView('main');
  };

  const handleCreateTable = () => {
    if (!tableName.trim() || !selectedSchemaId || columns.length === 0) return;
    const validCols = columns.filter((c) => c.name.trim());
    if (validCols.length === 0) return;
    const tableId = `${selectedSchemaId}_${tableName.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;
    addCustomTable(selectedSchemaId, {
      id: tableId, name: tableName.trim().toLowerCase().replace(/\s+/g, '_'),
      icon: tableIcon, color: tableColor,
      columns: validCols.map((c) => ({
        name: c.name.trim().toLowerCase().replace(/\s+/g, '_'),
        type: c.type, isPrimary: c.isPrimary, isNullable: c.isNullable,
      })),
    });
    resetCreateTable();
    setView('main');
  };

  const addColumn = () => {
    setColumns([...columns, { name: '', type: 'VARCHAR(50)', isPrimary: false, isNullable: true }]);
  };

  const updateColumn = (index, updates) => {
    setColumns(columns.map((c, i) => (i === index ? { ...c, ...updates } : c)));
  };

  const removeColumn = (index) => {
    if (columns.length <= 1) return;
    setColumns(columns.filter((_, i) => i !== index));
  };

  const openAddData = (schemaId, tableId) => {
    setSelectedSchemaId(schemaId);
    setSelectedTableId(tableId);
    const schema = customSchemas[schemaId];
    const table = schema?.tables?.find((t) => t.id === tableId);
    if (!table) return;
    const existing = useQueryStore.getState().customMockData[tableId] || [];
    if (existing.length > 0) {
      setMockRows(existing.map((r) => ({ ...r })));
    } else {
      const emptyRow = {};
      table.columns.forEach((c) => { emptyRow[c.name] = ''; });
      setMockRows([emptyRow]);
    }
    setView('addData');
  };

  const handleSaveMockData = () => {
    const cleaned = mockRows.filter((row) => Object.values(row).some((v) => v !== ''));
    setCustomMockData(selectedTableId, cleaned);
    setView('main');
  };

  const addMockRow = () => {
    const schema = customSchemas[selectedSchemaId];
    const table = schema?.tables?.find((t) => t.id === selectedTableId);
    if (!table) return;
    const emptyRow = {};
    table.columns.forEach((c) => { emptyRow[c.name] = ''; });
    setMockRows([...mockRows, emptyRow]);
  };

  const customSchemaList = Object.values(customSchemas);

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm" onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed inset-0 z-[61] flex items-center justify-center p-6 pointer-events-none"
      >
        <div
          className="w-full max-w-[600px] max-h-[80vh] overflow-hidden rounded-2xl pointer-events-auto flex flex-col"
          style={{
            background: 'rgba(11, 17, 33, 0.97)',
            border: '1px solid rgba(148, 163, 184, 0.15)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 40px rgba(59, 130, 246, 0.08)',
          }}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-glass-border flex items-center justify-between shrink-0"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.05))' }}
          >
            <div className="flex items-center gap-3">
              {view !== 'main' && (
                <button onClick={() => setView('main')}
                  className="text-text-muted hover:text-text-primary transition-colors cursor-pointer text-sm">← Back</button>
              )}
              <h2 className="text-sm font-bold text-text-primary">
                {view === 'main' ? 'Schema Manager' : view === 'createDb' ? 'Create Database' : view === 'createTable' ? 'Create Table' : 'Add Mock Data'}
              </h2>
            </div>
            <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors cursor-pointer text-lg">✕</button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            <AnimatePresence mode="wait">
              {/* ---- MAIN VIEW ---- */}
              {view === 'main' && (
                <motion.div key="main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <button onClick={() => setView('createDb')}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-neon-blue/30 text-neon-blue hover:bg-neon-blue/5 hover:border-neon-blue/50 transition-all cursor-pointer mb-4 text-sm font-medium"
                  >
                    <span className="text-lg">＋</span> Create New Database
                  </button>

                  {customSchemaList.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3 opacity-30">🗄️</div>
                      <p className="text-text-muted text-xs">No custom databases yet</p>
                      <p className="text-text-muted/60 text-[10px] mt-1">Create one to start building your own schema</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {customSchemaList.map((schema) => (
                        <div key={schema.id} className="rounded-xl border border-glass-border bg-white/[0.02] overflow-hidden">
                          <div className="px-4 py-3 flex items-center justify-between"
                            style={{ background: 'rgba(255,255,255,0.02)' }}>
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{schema.icon}</span>
                              <div>
                                <div className="text-xs font-semibold text-text-primary">{schema.name}</div>
                                <div className="text-[10px] text-text-muted">{schema.description}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={() => { setSelectedSchemaId(schema.id); setView('createTable'); }}
                                className="text-[10px] px-2 py-1 rounded-md bg-neon-emerald/10 text-neon-emerald hover:bg-neon-emerald/20 transition-colors cursor-pointer font-medium"
                              >+ Table</button>
                              <button onClick={() => { if (confirm('Delete this database and all its tables?')) deleteCustomSchema(schema.id); }}
                                className="text-[10px] px-2 py-1 rounded-md bg-neon-rose/10 text-neon-rose hover:bg-neon-rose/20 transition-colors cursor-pointer font-medium"
                              >Delete</button>
                            </div>
                          </div>
                          {(schema.tables || []).length > 0 && (
                            <div className="border-t border-glass-border">
                              {schema.tables.map((table) => (
                                <div key={table.id} className="px-4 py-2 flex items-center justify-between border-b border-glass-border/50 last:border-0 hover:bg-white/[0.02]">
                                  <div className="flex items-center gap-2">
                                    <div className="w-1.5 h-5 rounded-full" style={{ background: table.color }} />
                                    <span className="text-sm">{table.icon}</span>
                                    <span className="text-[11px] text-text-primary font-medium">{table.name}</span>
                                    <span className="text-[9px] text-text-muted">{table.columns.length} cols</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button onClick={() => openAddData(schema.id, table.id)}
                                      className="text-[9px] px-1.5 py-0.5 rounded bg-neon-blue/10 text-neon-blue hover:bg-neon-blue/20 transition-colors cursor-pointer"
                                    >Data</button>
                                    <button onClick={() => deleteCustomTable(schema.id, table.id)}
                                      className="text-[9px] px-1.5 py-0.5 rounded bg-neon-rose/10 text-neon-rose hover:bg-neon-rose/20 transition-colors cursor-pointer"
                                    >✕</button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ---- CREATE DB VIEW ---- */}
              {view === 'createDb' && (
                <motion.div key="createDb" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Database Name *</label>
                      <input value={dbName} onChange={(e) => setDbName(e.target.value)} placeholder="e.g. Inventory System"
                        className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40" />
                    </div>
                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Icon</label>
                      <div className="flex flex-wrap gap-1.5">
                        {ICON_OPTIONS.map((icon) => (
                          <button key={icon} onClick={() => setDbIcon(icon)}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg cursor-pointer transition-all ${dbIcon === icon ? 'bg-neon-blue/20 border border-neon-blue/50 scale-110' : 'bg-white/[0.03] border border-glass-border hover:bg-white/[0.06]'}`}
                          >{icon}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Description</label>
                      <input value={dbDesc} onChange={(e) => setDbDesc(e.target.value)} placeholder="Brief description..."
                        className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40" />
                    </div>
                    <button onClick={handleCreateDb} disabled={!dbName.trim()}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-neon-blue to-neon-purple text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-neon-blue/20 transition-all"
                    >Create Database</button>
                  </div>
                </motion.div>
              )}

              {/* ---- CREATE TABLE VIEW ---- */}
              {view === 'createTable' && (
                <motion.div key="createTable" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Table Name *</label>
                        <input value={tableName} onChange={(e) => setTableName(e.target.value)} placeholder="e.g. products"
                          className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40" />
                      </div>
                      <div className="w-20">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Icon</label>
                        <div className="flex flex-wrap gap-1">
                          {ICON_OPTIONS.slice(0, 6).map((icon) => (
                            <button key={icon} onClick={() => setTableIcon(icon)}
                              className={`w-6 h-6 rounded text-xs flex items-center justify-center cursor-pointer ${tableIcon === icon ? 'bg-neon-blue/20 border border-neon-blue/50' : 'bg-white/[0.03] border border-transparent hover:bg-white/[0.06]'}`}
                            >{icon}</button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">Color</label>
                      <div className="flex gap-1.5">
                        {COLOR_OPTIONS.map((color) => (
                          <button key={color} onClick={() => setTableColor(color)}
                            className="w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110"
                            style={{ background: color, border: tableColor === color ? '2px solid white' : '2px solid transparent', boxShadow: tableColor === color ? `0 0 8px ${color}` : 'none' }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold">Columns</label>
                        <button onClick={addColumn}
                          className="text-[10px] px-2 py-0.5 rounded bg-neon-blue/10 text-neon-blue hover:bg-neon-blue/20 transition-colors cursor-pointer font-medium"
                        >+ Column</button>
                      </div>
                      <div className="flex flex-col gap-1.5 max-h-[240px] overflow-y-auto">
                        {columns.map((col, i) => (
                          <div key={i} className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.02] border border-glass-border">
                            <input value={col.name} onChange={(e) => updateColumn(i, { name: e.target.value })} placeholder="column_name"
                              className="flex-1 text-[11px] bg-slate-dark border border-glass-border rounded px-2 py-1 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40 min-w-0" />
                            <select value={col.type} onChange={(e) => updateColumn(i, { type: e.target.value })}
                              className="w-[120px] text-[11px] bg-slate-dark border border-glass-border rounded px-1.5 py-1 text-text-primary outline-none cursor-pointer shrink-0">
                              {COLUMN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                            </select>
                            <button onClick={() => updateColumn(i, { isPrimary: !col.isPrimary })} title="Primary Key"
                              className={`text-[10px] px-1.5 py-1 rounded cursor-pointer shrink-0 ${col.isPrimary ? 'bg-neon-amber/20 text-neon-amber' : 'bg-white/[0.03] text-text-muted'}`}
                            >🔑</button>
                            <button onClick={() => updateColumn(i, { isNullable: !col.isNullable })} title="Nullable"
                              className={`text-[9px] px-1.5 py-1 rounded cursor-pointer shrink-0 font-mono ${col.isNullable ? 'bg-neon-purple/20 text-neon-purple' : 'bg-white/[0.03] text-text-muted'}`}
                            >N?</button>
                            <button onClick={() => removeColumn(i)}
                              className="text-text-muted hover:text-neon-rose transition-colors cursor-pointer text-xs shrink-0">✕</button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button onClick={handleCreateTable} disabled={!tableName.trim() || columns.filter((c) => c.name.trim()).length === 0}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-neon-emerald to-neon-cyan text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-neon-emerald/20 transition-all"
                    >Create Table</button>
                  </div>
                </motion.div>
              )}

              {/* ---- ADD MOCK DATA VIEW ---- */}
              {view === 'addData' && (
                <motion.div key="addData" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  {(() => {
                    const schema = customSchemas[selectedSchemaId];
                    const table = schema?.tables?.find((t) => t.id === selectedTableId);
                    if (!table) return <p className="text-text-muted text-xs">Table not found</p>;
                    return (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span>{table.icon}</span>
                          <span className="text-xs font-semibold text-text-primary">{table.name}</span>
                          <span className="text-[9px] text-text-muted">— Add sample data for preview</span>
                        </div>
                        <div className="overflow-x-auto rounded-lg border border-glass-border">
                          <table className="w-full text-[11px] border-collapse">
                            <thead>
                              <tr>
                                {table.columns.map((col) => (
                                  <th key={col.name} className="px-2 py-1.5 text-left font-semibold text-text-muted border-b border-glass-border bg-white/[0.03] whitespace-nowrap">
                                    {col.name} <span className="text-[9px] opacity-50">({col.type})</span>
                                  </th>
                                ))}
                                <th className="w-6 border-b border-glass-border bg-white/[0.03]" />
                              </tr>
                            </thead>
                            <tbody>
                              {mockRows.map((row, ri) => (
                                <tr key={ri} className="border-b border-glass-border/50">
                                  {table.columns.map((col) => (
                                    <td key={col.name} className="px-1 py-0.5">
                                      <input value={row[col.name] ?? ''} onChange={(e) => {
                                        const updated = [...mockRows];
                                        updated[ri] = { ...updated[ri], [col.name]: e.target.value };
                                        setMockRows(updated);
                                      }}
                                        className="w-full text-[11px] bg-transparent border-none outline-none text-text-primary px-1 py-0.5 focus:bg-white/[0.03] rounded" />
                                    </td>
                                  ))}
                                  <td className="px-1">
                                    <button onClick={() => setMockRows(mockRows.filter((_, i) => i !== ri))}
                                      className="text-text-muted hover:text-neon-rose text-[10px] cursor-pointer">✕</button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <button onClick={addMockRow}
                          className="text-[11px] px-3 py-1.5 rounded-lg border border-dashed border-glass-border text-text-muted hover:text-text-primary hover:border-neon-blue/30 transition-all cursor-pointer"
                        >+ Add Row</button>
                        <button onClick={handleSaveMockData}
                          className="w-full py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-neon-blue to-neon-purple text-white cursor-pointer hover:shadow-lg hover:shadow-neon-blue/20 transition-all"
                        >Save Mock Data</button>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default SchemaManager;
