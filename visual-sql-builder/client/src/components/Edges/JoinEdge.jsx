import { useState, useRef, useEffect } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
} from '@xyflow/react';
import { motion, AnimatePresence } from 'framer-motion';
import useQueryStore from '../../store/queryStore';

const JOIN_OPTIONS = [
  { value: 'INNER', label: 'INNER JOIN', icon: '⊗', color: '#3B82F6', desc: 'Only matching rows' },
  { value: 'LEFT', label: 'LEFT JOIN', icon: '⊂', color: '#10B981', desc: 'All left + matching right' },
  { value: 'RIGHT', label: 'RIGHT JOIN', icon: '⊃', color: '#F59E0B', desc: 'All right + matching left' },
  { value: 'FULL', label: 'FULL JOIN', icon: '⊎', color: '#8B5CF6', desc: 'All rows from both' },
  { value: 'CROSS', label: 'CROSS JOIN', icon: '✕', color: '#F43F5E', desc: 'Cartesian product' },
];

const JoinEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const joinTypes = useQueryStore((s) => s.joinTypes);
  const setJoinType = useQueryStore((s) => s.setJoinType);

  const currentJoin = joinTypes[id] || 'INNER';
  const currentOption = JOIN_OPTIONS.find((o) => o.value === currentJoin) || JOIN_OPTIONS[0];

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
  });

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: currentOption.color,
          strokeWidth: 2,
          filter: `drop-shadow(0 0 4px ${currentOption.color}60)`,
        }}
      />

      <EdgeLabelRenderer>
        <div
          ref={dropdownRef}
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
            zIndex: 1000,
          }}
          className="nodrag nopan"
        >
          {/* Join Badge */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer border transition-all"
            style={{
              background: `${currentOption.color}18`,
              borderColor: `${currentOption.color}50`,
              color: currentOption.color,
              boxShadow: `0 0 12px ${currentOption.color}20`,
              backdropFilter: 'blur(8px)',
            }}
          >
            <span className="text-xs">{currentOption.icon}</span>
            <span>{currentOption.value}</span>
            <span className="text-[8px] opacity-60 ml-0.5">▼</span>
          </motion.button>

          {/* Dropdown */}
          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 4, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute left-1/2 -translate-x-1/2 mt-1 rounded-lg overflow-hidden"
                style={{
                  background: 'rgba(11, 17, 33, 0.96)',
                  border: '1px solid rgba(148, 163, 184, 0.15)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
                  backdropFilter: 'blur(16px)',
                  width: '180px',
                  zIndex: 9999,
                }}
              >
                {JOIN_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setJoinType(id, opt.value);
                      setShowDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-left transition-all cursor-pointer ${
                      currentJoin === opt.value ? 'bg-white/10' : 'hover:bg-white/5'
                    }`}
                  >
                    <span
                      className="text-sm w-5 text-center"
                      style={{ color: opt.color }}
                    >
                      {opt.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className="text-[11px] font-semibold"
                        style={{ color: currentJoin === opt.value ? opt.color : '#F1F5F9' }}
                      >
                        {opt.label}
                      </div>
                      <div className="text-[9px] text-[#64748B]">{opt.desc}</div>
                    </div>
                    {currentJoin === opt.value && (
                      <span style={{ color: opt.color }} className="text-xs">✓</span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default JoinEdge;
