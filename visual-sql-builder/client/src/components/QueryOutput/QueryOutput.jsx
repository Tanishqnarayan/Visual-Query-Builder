import { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';
import { generateSQL } from '../../utils/sqlGenerator';
import queryService from '../../services/queryService';
import toast from 'react-hot-toast';

// Simple syntax highlighting for SQL
function highlightSQL(sql) {
  if (!sql) return '';

  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL',
    'CROSS', 'ON', 'AND', 'OR', 'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT',
    'GROUP', 'HAVING', 'AS', 'IN', 'LIKE', 'IS', 'NULL', 'NOT', 'BETWEEN',
    'EXISTS', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
  ];

  const lines = sql.split('\n');
  return lines
    .map((line) => {
      if (line.trim().startsWith('--')) {
        return `<span class="text-text-muted italic">${escapeHtml(line)}</span>`;
      }

      let result = escapeHtml(line);

      keywords.forEach((kw) => {
        const regex = new RegExp(`\\b(${kw})\\b`, 'gi');
        result = result.replace(
          regex,
          `<span class="text-neon-blue font-semibold">$1</span>`
        );
      });

      result = result.replace(
        /&#39;([^&#39;]*)&#39;/g,
        `<span class="text-neon-emerald">&#39;$1&#39;</span>`
      );

      result = result.replace(
        /\b(\d+)\b/g,
        `<span class="text-neon-amber">$1</span>`
      );

      result = result.replace(
        /\b(\w+)\.(\w+|\*)\b/g,
        (match, table, col) => {
          if (match.includes('</span>')) return match;
          return `<span class="text-neon-purple">${table}</span>.<span class="text-text-primary">${col}</span>`;
        }
      );

      return result;
    })
    .join('\n');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const QueryOutput = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadDropdown, setShowLoadDropdown] = useState(false);
  const [queryName, setQueryName] = useState('');
  const [savedQueries, setSavedQueries] = useState([]);
  const [loadingQueries, setLoadingQueries] = useState(false);
  const codeRef = useRef(null);
  const loadDropdownRef = useRef(null);

  const state = useQueryStore();
  const activeSchema = useQueryStore((s) => s.activeSchema);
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

  const highlighted = useMemo(() => highlightSQL(sql), [sql]);
  const lineCount = sql.split('\n').length;

  // Fetch saved queries on mount
  useEffect(() => {
    fetchSavedQueries();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (loadDropdownRef.current && !loadDropdownRef.current.contains(event.target)) {
        setShowLoadDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSavedQueries = async () => {
    setLoadingQueries(true);
    try {
      const queries = await queryService.getSavedQueries();
      setSavedQueries(queries);
    } catch (error) {
      console.error('Failed to fetch queries:', error);
    } finally {
      setLoadingQueries(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = sql;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveQuery = async () => {
    if (!queryName.trim()) {
      toast.error('Please enter a query name');
      return;
    }

    try {
      await queryService.saveQuery({
        name: queryName.trim(),
        sql,
        state: {
          nodes: state.nodes,
          edges: state.edges,
          selectedColumns: state.selectedColumns,
          filters: state.filters,
          joinTypes: state.joinTypes,
          orderBy: state.orderBy,
          limit: state.limit,
          aggregations: state.aggregations,
          groupBy: state.groupBy,
          having: state.having,
        },
        schemaId: activeSchema,
      });
      toast.success('Query saved successfully!');
      setShowSaveModal(false);
      setQueryName('');
      fetchSavedQueries();
    } catch (error) {
      toast.error('Failed to save query');
      console.error(error);
    }
  };

  const handleLoadQuery = async (queryId) => {
    try {
      const query = await queryService.getSavedQuery(queryId);
      if (query.state) {
        // Restore the state
        const store = useQueryStore.getState();
        if (query.state.nodes) store.onNodesChange(query.state.nodes.map((n, i) => ({ ...n, type: 'reset' })));
        // Direct state update
        useQueryStore.setState({
          nodes: query.state.nodes || [],
          edges: query.state.edges || [],
          selectedColumns: query.state.selectedColumns || {},
          filters: query.state.filters || [],
          joinTypes: query.state.joinTypes || {},
          orderBy: query.state.orderBy || null,
          limit: query.state.limit || '',
          aggregations: query.state.aggregations || [],
          groupBy: query.state.groupBy || [],
          having: query.state.having || [],
        });
        if (query.schemaId) {
          useQueryStore.setState({ activeSchema: query.schemaId });
        }
        toast.success(`Loaded query: ${query.name}`);
      }
      setShowLoadDropdown(false);
    } catch (error) {
      toast.error('Failed to load query');
      console.error(error);
    }
  };

  const handleDeleteQuery = async (queryId, e) => {
    e.stopPropagation();
    if (!confirm('Delete this saved query?')) return;

    try {
      await queryService.deleteQuery(queryId);
      toast.success('Query deleted');
      fetchSavedQueries();
    } catch (error) {
      toast.error('Failed to delete query');
      console.error(error);
    }
  };

  return (
    <motion.div
      className="absolute bottom-4 left-1/2 z-50"
      style={{ transform: 'translateX(-50%)' }}
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
    >
      <div
        className="rounded-xl overflow-hidden backdrop-blur-xl"
        style={{
          background: 'rgba(11, 17, 33, 0.92)',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          boxShadow: '0 0 40px rgba(59, 130, 246, 0.1), 0 20px 60px rgba(0,0,0,0.5)',
          width: isExpanded ? '700px' : '320px',
          transition: 'width 0.3s ease',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-2.5 cursor-pointer select-none"
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(139, 92, 246, 0.05))',
            borderBottom: '1px solid rgba(59, 130, 246, 0.15)',
          }}
        >
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-neon-rose/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-neon-amber/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-neon-emerald/80" />
            </div>
            <span className="text-xs font-semibold text-text-secondary ml-1.5">
              Generated SQL
            </span>
            <span className="text-[10px] text-text-muted px-1.5 py-0.5 rounded-full bg-white/5">
              {lineCount} lines
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Load Query Button */}
            <div className="relative" ref={loadDropdownRef}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowLoadDropdown(!showLoadDropdown);
                }}
                className="text-[10px] px-2.5 py-1 rounded-md font-medium bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary transition-all cursor-pointer"
              >
                📂 Load
              </motion.button>

              <AnimatePresence>
                {showLoadDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 4, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    className="absolute right-0 bottom-full mb-2 w-64 rounded-lg overflow-hidden z-50"
                    style={{
                      background: 'rgba(11, 17, 33, 0.97)',
                      border: '1px solid rgba(148, 163, 184, 0.15)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
                    }}
                  >
                    <div className="px-3 py-2 border-b border-glass-border">
                      <span className="text-[11px] font-semibold text-text-secondary">Saved Queries</span>
                    </div>
                    <div className="max-h-[200px] overflow-y-auto">
                      {loadingQueries ? (
                        <div className="px-3 py-4 text-center text-text-muted text-[11px]">Loading...</div>
                      ) : savedQueries.length === 0 ? (
                        <div className="px-3 py-4 text-center text-text-muted text-[11px]">No saved queries yet</div>
                      ) : (
                        savedQueries.map((query) => (
                          <div
                            key={query._id}
                            onClick={() => handleLoadQuery(query._id)}
                            className="flex items-center justify-between px-3 py-2 hover:bg-white/5 cursor-pointer group"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-[11px] font-medium text-text-primary truncate">{query.name}</div>
                              <div className="text-[9px] text-text-muted">{new Date(query.createdAt).toLocaleDateString()}</div>
                            </div>
                            <button
                              onClick={(e) => handleDeleteQuery(query._id, e)}
                              className="text-text-muted hover:text-neon-rose opacity-0 group-hover:opacity-100 transition-all text-[10px] px-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Save Query Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                setShowSaveModal(true);
              }}
              className="text-[10px] px-2.5 py-1 rounded-md font-medium bg-neon-blue/20 text-neon-blue hover:bg-neon-blue/30 transition-all cursor-pointer"
            >
              💾 Save
            </motion.button>

            <AnimatePresence mode="wait">
              <motion.button
                key={copied ? 'copied' : 'copy'}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopy();
                }}
                className={`text-[10px] px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                  copied
                    ? 'bg-neon-emerald/20 text-neon-emerald'
                    : 'bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary'
                }`}
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </motion.button>
            </AnimatePresence>

            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              className="text-text-muted text-xs"
            >
              ▼
            </motion.span>
          </div>
        </div>

        {/* Code area */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="p-4 max-h-[250px] overflow-y-auto">
                <div className="flex">
                  <div className="pr-4 select-none border-r border-glass-border mr-4">
                    {sql.split('\n').map((_, i) => (
                      <div
                        key={i}
                        className="text-[11px] text-text-muted/40 font-mono leading-5 text-right"
                        style={{ minWidth: '20px' }}
                      >
                        {i + 1}
                      </div>
                    ))}
                  </div>

                  <pre
                    ref={codeRef}
                    className="text-[12px] font-mono leading-5 whitespace-pre flex-1"
                    dangerouslySetInnerHTML={{ __html: highlighted }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Save Query Modal */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSaveModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md p-6 rounded-xl"
              style={{
                background: 'rgba(11, 17, 33, 0.97)',
                border: '1px solid rgba(148, 163, 184, 0.15)',
                boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
              }}
            >
              <h3 className="text-sm font-bold text-text-primary mb-4">Save Query</h3>
              <div className="mb-4">
                <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                  Query Name
                </label>
                <input
                  type="text"
                  value={queryName}
                  onChange={(e) => setQueryName(e.target.value)}
                  placeholder="e.g. Active users with orders"
                  className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveQuery()}
                />
              </div>
              <div className="mb-4 p-3 rounded-lg bg-white/[0.02] border border-glass-border">
                <div className="text-[10px] text-text-muted mb-1">Preview:</div>
                <pre className="text-[10px] font-mono text-text-secondary max-h-[80px] overflow-y-auto whitespace-pre-wrap">
                  {sql.substring(0, 200)}{sql.length > 200 ? '...' : ''}
                </pre>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="flex-1 py-2 rounded-lg text-xs font-medium text-text-secondary border border-glass-border hover:bg-white/5 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveQuery}
                  className="flex-1 py-2 rounded-lg text-xs font-medium bg-neon-blue text-white hover:bg-neon-blue/80 transition-all cursor-pointer"
                >
                  Save Query
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default QueryOutput;