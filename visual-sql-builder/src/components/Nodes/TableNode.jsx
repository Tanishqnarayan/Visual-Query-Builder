import { memo, useMemo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import useQueryStore from '../../store/queryStore';

const TableNode = memo(({ id, data }) => {
  const selectedColumns = useQueryStore((s) => s.selectedColumns[id] || {});
  const toggleColumn = useQueryStore((s) => s.toggleColumn);
  const toggleAllColumns = useQueryStore((s) => s.toggleAllColumns);
  const removeTableFromCanvas = useQueryStore((s) => s.removeTableFromCanvas);

  const allSelected = useMemo(
    () => data.columns.every((col) => selectedColumns[col.name]),
    [data.columns, selectedColumns]
  );

  const selectedCount = useMemo(
    () => Object.values(selectedColumns).filter(Boolean).length,
    [selectedColumns]
  );

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="min-w-[240px] rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17, 24, 39, 0.85)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${data.color}33`,
        boxShadow: `0 0 20px ${data.color}15, 0 8px 32px rgba(0,0,0,0.4)`,
      }}
    >
      {/* Header */}
      <div
        className="px-3 py-2.5 flex items-center justify-between"
        style={{
          background: `linear-gradient(135deg, ${data.color}20, ${data.color}08)`,
          borderBottom: `1px solid ${data.color}30`,
        }}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">{data.icon}</span>
          <span
            className="font-semibold text-sm tracking-wide"
            style={{ color: data.color }}
          >
            {data.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 text-text-secondary">
            {selectedCount}/{data.columns.length}
          </span>
          <button
            onClick={() => removeTableFromCanvas(id)}
            className="text-text-muted hover:text-neon-rose transition-colors text-sm leading-none cursor-pointer"
            title="Remove table"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Select All Toggle */}
      <div
        className="px-3 py-1.5 flex items-center gap-2 cursor-pointer hover:bg-white/5 transition-colors border-b border-glass-border"
        onClick={() => toggleAllColumns(id, data.columns, !allSelected)}
      >
        <div
          className="w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] transition-all"
          style={{
            borderColor: allSelected ? data.color : 'rgba(148, 163, 184, 0.3)',
            background: allSelected ? data.color : 'transparent',
            color: allSelected ? '#fff' : 'transparent',
          }}
        >
          ✓
        </div>
        <span className="text-[11px] text-text-secondary italic">
          {allSelected ? 'Deselect all' : 'Select all'}
        </span>
      </div>

      {/* Columns */}
      <div className="max-h-[200px] overflow-y-auto">
        {data.columns.map((col) => {
          const isSelected = selectedColumns[col.name];
          return (
            <div
              key={col.name}
              className="group relative flex items-center px-3 py-1.5 hover:bg-white/5 transition-colors"
            >
              {/* Source handle (left) */}
              <Handle
                type="target"
                position={Position.Left}
                id={`${id}-${col.name}-target`}
                className="!w-2.5 !h-2.5"
                style={{
                  top: '50%',
                  background: data.color,
                  border: '2px solid #0B1121',
                }}
              />

              {/* Checkbox */}
              <div
                className="w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] cursor-pointer transition-all mr-2 shrink-0"
                style={{
                  borderColor: isSelected ? data.color : 'rgba(148, 163, 184, 0.3)',
                  background: isSelected ? data.color : 'transparent',
                  color: isSelected ? '#fff' : 'transparent',
                }}
                onClick={() => toggleColumn(id, col.name)}
              >
                ✓
              </div>

              {/* Column info */}
              <div className="flex-1 flex items-center justify-between min-w-0">
                <div className="flex items-center gap-1.5">
                  {col.isPrimary && (
                    <span className="text-[9px] text-neon-amber" title="Primary Key">
                      🔑
                    </span>
                  )}
                  <span
                    className="text-xs font-medium truncate"
                    style={{ color: isSelected ? '#F1F5F9' : '#94A3B8' }}
                  >
                    {col.name}
                  </span>
                </div>
                <span className="text-[10px] text-text-muted font-mono ml-2 shrink-0">
                  {col.type}
                </span>
              </div>

              {/* Target handle (right) */}
              <Handle
                type="source"
                position={Position.Right}
                id={`${id}-${col.name}-source`}
                className="!w-2.5 !h-2.5"
                style={{
                  top: '50%',
                  background: data.color,
                  border: '2px solid #0B1121',
                }}
              />
            </div>
          );
        })}
      </div>
    </motion.div>
  );
});

TableNode.displayName = 'TableNode';

export default TableNode;
