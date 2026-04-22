import { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';
import { generateSQL } from '../../utils/sqlGenerator';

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
      // Highlight comments
      if (line.trim().startsWith('--')) {
        return `<span class="text-text-muted italic">${escapeHtml(line)}</span>`;
      }

      let result = escapeHtml(line);

      // Highlight keywords
      keywords.forEach((kw) => {
        const regex = new RegExp(`\\b(${kw})\\b`, 'gi');
        result = result.replace(
          regex,
          `<span class="text-neon-blue font-semibold">$1</span>`
        );
      });

      // Highlight strings (single quotes)
      result = result.replace(
        /&#39;([^&#39;]*)&#39;/g,
        `<span class="text-neon-emerald">&#39;$1&#39;</span>`
      );

      // Highlight numbers
      result = result.replace(
        /\b(\d+)\b/g,
        `<span class="text-neon-amber">$1</span>`
      );

      // Highlight table.column patterns
      result = result.replace(
        /\b(\w+)\.(\w+|\*)\b/g,
        (match, table, col) => {
          // Don't re-highlight if already wrapped in span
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
  const codeRef = useRef(null);

  const state = useQueryStore();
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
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
            {/* Terminal dots */}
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
                  {/* Line numbers */}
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

                  {/* SQL code */}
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
    </motion.div>
  );
};

export default QueryOutput;
