import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import { DEFAULT_SCHEMA } from '../data/schema';

// ---- localStorage helpers ----
const STORAGE_KEY = 'vsb-custom-schemas';
const MOCK_STORAGE_KEY = 'vsb-custom-mock-data';

function loadCustomSchemas() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCustomSchemas(schemas) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schemas));
  } catch {
    // quota exceeded — ignore
  }
}

function loadCustomMockData() {
  try {
    const raw = localStorage.getItem(MOCK_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCustomMockData(data) {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded — ignore
  }
}

// Color palette for auto-assigning table colors
const TABLE_COLORS = [
  '#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B',
  '#F43F5E', '#EC4899', '#14B8A6', '#6366F1', '#EF4444',
];

const useQueryStore = create((set, get) => ({
  // Active schema
  activeSchema: DEFAULT_SCHEMA,

  // React Flow state
  nodes: [],
  edges: [],

  // Selected columns per table: { tableId: { columnName: true/false } }
  selectedColumns: {},

  // Filters: [{ id, table, column, operator, value }]
  filters: [],

  // Join type overrides: { edgeId: 'INNER' | 'LEFT' | 'RIGHT' | 'FULL' | 'CROSS' }
  joinTypes: {},

  // ORDER BY: { table, column, direction }
  orderBy: null,

  // LIMIT
  limit: '',

  // Track which tables are on canvas
  tablesOnCanvas: {},

  // ---- Custom Schemas (persisted) ----
  customSchemas: loadCustomSchemas(),
  customMockData: loadCustomMockData(),

  // ---- Aggregation State ----
  // Aggregations: [{ id, table, column, func, alias }]
  aggregations: [],
  // GROUP BY: [{ table, column }]
  groupBy: [],
  // HAVING: [{ id, func, table, column, operator, value }]
  having: [],

  // ---- Schema Switching ----
  setActiveSchema: (schemaKey) => {
    set({
      activeSchema: schemaKey,
      nodes: [],
      edges: [],
      selectedColumns: {},
      filters: [],
      joinTypes: {},
      orderBy: null,
      limit: '',
      tablesOnCanvas: {},
      aggregations: [],
      groupBy: [],
      having: [],
    });
  },

  // ---- React Flow handlers ----
  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    }));
  },

  onConnect: (connection) => {
    const edgeId = `e-${connection.source}-${connection.sourceHandle}-${connection.target}-${connection.targetHandle}`;
    const newEdge = {
      id: edgeId,
      ...connection,
      type: 'joinEdge',
      animated: true,
      style: { stroke: '#3B82F6', strokeWidth: 2 },
    };
    set((state) => ({
      edges: [...state.edges, newEdge],
      joinTypes: { ...state.joinTypes, [edgeId]: 'INNER' },
    }));
  },

  // ---- Table Management ----
  addTableToCanvas: (table, position) => {
    const state = get();
    if (state.tablesOnCanvas[table.id]) return; // Already on canvas

    const newNode = {
      id: table.id,
      type: 'tableNode',
      position,
      data: { ...table },
    };

    // Auto-select all columns
    const colState = {};
    table.columns.forEach((col) => {
      colState[col.name] = true;
    });

    set((state) => ({
      nodes: [...state.nodes, newNode],
      tablesOnCanvas: { ...state.tablesOnCanvas, [table.id]: true },
      selectedColumns: { ...state.selectedColumns, [table.id]: colState },
    }));
  },

  removeTableFromCanvas: (tableId) => {
    set((state) => {
      const newEdges = state.edges.filter(
        (e) => e.source !== tableId && e.target !== tableId
      );
      const newJoinTypes = { ...state.joinTypes };
      state.edges.forEach((e) => {
        if (e.source === tableId || e.target === tableId) {
          delete newJoinTypes[e.id];
        }
      });
      const newSelectedColumns = { ...state.selectedColumns };
      delete newSelectedColumns[tableId];
      const newTablesOnCanvas = { ...state.tablesOnCanvas };
      delete newTablesOnCanvas[tableId];

      // Clean up filters for this table
      const newFilters = state.filters.filter((f) => f.table !== tableId);

      // Clean up orderBy
      const newOrderBy =
        state.orderBy && state.orderBy.table === tableId ? null : state.orderBy;

      // Clean up aggregations
      const newAggregations = state.aggregations.filter((a) => a.table !== tableId);

      // Clean up groupBy
      const newGroupBy = state.groupBy.filter((g) => g.table !== tableId);

      // Clean up having
      const newHaving = state.having.filter((h) => h.table !== tableId);

      return {
        nodes: state.nodes.filter((n) => n.id !== tableId),
        edges: newEdges,
        joinTypes: newJoinTypes,
        selectedColumns: newSelectedColumns,
        tablesOnCanvas: newTablesOnCanvas,
        filters: newFilters,
        orderBy: newOrderBy,
        aggregations: newAggregations,
        groupBy: newGroupBy,
        having: newHaving,
      };
    });
  },

  // ---- Column Selection ----
  toggleColumn: (tableId, columnName) => {
    set((state) => {
      const tableCols = state.selectedColumns[tableId] || {};
      return {
        selectedColumns: {
          ...state.selectedColumns,
          [tableId]: {
            ...tableCols,
            [columnName]: !tableCols[columnName],
          },
        },
      };
    });
  },

  toggleAllColumns: (tableId, columns, selectAll) => {
    set((state) => {
      const colState = {};
      columns.forEach((col) => {
        colState[col.name] = selectAll;
      });
      return {
        selectedColumns: {
          ...state.selectedColumns,
          [tableId]: colState,
        },
      };
    });
  },

  // ---- Join Types ----
  setJoinType: (edgeId, type) => {
    set((state) => ({
      joinTypes: { ...state.joinTypes, [edgeId]: type },
    }));
  },

  // ---- Filters ----
  addFilter: () => {
    const id = `filter-${Date.now()}`;
    set((state) => ({
      filters: [
        ...state.filters,
        { id, table: '', column: '', operator: '=', value: '' },
      ],
    }));
  },

  updateFilter: (id, updates) => {
    set((state) => ({
      filters: state.filters.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    }));
  },

  removeFilter: (id) => {
    set((state) => ({
      filters: state.filters.filter((f) => f.id !== id),
    }));
  },

  // ---- Order By ----
  setOrderBy: (orderBy) => set({ orderBy }),

  // ---- Limit ----
  setLimit: (limit) => set({ limit }),

  // ==============================
  // AGGREGATION ACTIONS
  // ==============================
  addAggregation: () => {
    const id = `agg-${Date.now()}`;
    set((state) => ({
      aggregations: [
        ...state.aggregations,
        { id, table: '', column: '', func: 'COUNT', alias: '' },
      ],
    }));
  },

  updateAggregation: (id, updates) => {
    set((state) => ({
      aggregations: state.aggregations.map((a) =>
        a.id === id ? { ...a, ...updates } : a
      ),
    }));
  },

  removeAggregation: (id) => {
    set((state) => ({
      aggregations: state.aggregations.filter((a) => a.id !== id),
    }));
  },

  toggleGroupBy: (table, column) => {
    set((state) => {
      const exists = state.groupBy.find(
        (g) => g.table === table && g.column === column
      );
      if (exists) {
        return {
          groupBy: state.groupBy.filter(
            (g) => !(g.table === table && g.column === column)
          ),
        };
      }
      return { groupBy: [...state.groupBy, { table, column }] };
    });
  },

  clearGroupBy: () => set({ groupBy: [] }),

  addHaving: () => {
    const id = `having-${Date.now()}`;
    set((state) => ({
      having: [
        ...state.having,
        { id, func: 'COUNT', table: '', column: '*', operator: '>', value: '' },
      ],
    }));
  },

  updateHaving: (id, updates) => {
    set((state) => ({
      having: state.having.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    }));
  },

  removeHaving: (id) => {
    set((state) => ({
      having: state.having.filter((h) => h.id !== id),
    }));
  },

  // ==============================
  // CUSTOM SCHEMA ACTIONS
  // ==============================
  addCustomSchema: (schema) => {
    set((state) => {
      const updated = {
        ...state.customSchemas,
        [schema.id]: schema,
      };
      saveCustomSchemas(updated);
      return { customSchemas: updated };
    });
  },

  updateCustomSchema: (schemaId, updates) => {
    set((state) => {
      const schema = state.customSchemas[schemaId];
      if (!schema) return {};
      const updated = {
        ...state.customSchemas,
        [schemaId]: { ...schema, ...updates },
      };
      saveCustomSchemas(updated);
      return { customSchemas: updated };
    });
  },

  deleteCustomSchema: (schemaId) => {
    set((state) => {
      const updated = { ...state.customSchemas };
      delete updated[schemaId];
      saveCustomSchemas(updated);

      // Also clean up mock data for all tables in this schema
      const schema = state.customSchemas[schemaId];
      const updatedMock = { ...state.customMockData };
      if (schema) {
        (schema.tables || []).forEach((t) => {
          delete updatedMock[t.id];
        });
      }
      saveCustomMockData(updatedMock);

      // Switch away if currently viewing this schema
      const activeUpdate =
        state.activeSchema === schemaId ? { activeSchema: DEFAULT_SCHEMA } : {};

      return {
        customSchemas: updated,
        customMockData: updatedMock,
        ...activeUpdate,
      };
    });
  },

  addCustomTable: (schemaId, table) => {
    set((state) => {
      const schema = state.customSchemas[schemaId];
      if (!schema) return {};
      const colorIndex = (schema.tables || []).length % TABLE_COLORS.length;
      const newTable = {
        ...table,
        color: table.color || TABLE_COLORS[colorIndex],
      };
      const updated = {
        ...state.customSchemas,
        [schemaId]: {
          ...schema,
          tables: [...(schema.tables || []), newTable],
        },
      };
      saveCustomSchemas(updated);
      return { customSchemas: updated };
    });
  },

  updateCustomTable: (schemaId, tableId, updates) => {
    set((state) => {
      const schema = state.customSchemas[schemaId];
      if (!schema) return {};
      const updated = {
        ...state.customSchemas,
        [schemaId]: {
          ...schema,
          tables: (schema.tables || []).map((t) =>
            t.id === tableId ? { ...t, ...updates } : t
          ),
        },
      };
      saveCustomSchemas(updated);
      return { customSchemas: updated };
    });
  },

  deleteCustomTable: (schemaId, tableId) => {
    set((state) => {
      const schema = state.customSchemas[schemaId];
      if (!schema) return {};
      const updated = {
        ...state.customSchemas,
        [schemaId]: {
          ...schema,
          tables: (schema.tables || []).filter((t) => t.id !== tableId),
        },
      };
      saveCustomSchemas(updated);

      // Clean up mock data
      const updatedMock = { ...state.customMockData };
      delete updatedMock[tableId];
      saveCustomMockData(updatedMock);

      return { customSchemas: updated, customMockData: updatedMock };
    });
  },

  setCustomMockData: (tableId, rows) => {
    set((state) => {
      const updated = { ...state.customMockData, [tableId]: rows };
      saveCustomMockData(updated);
      return { customMockData: updated };
    });
  },

  // ---- Clear All ----
  clearCanvas: () =>
    set({
      nodes: [],
      edges: [],
      selectedColumns: {},
      filters: [],
      joinTypes: {},
      orderBy: null,
      limit: '',
      tablesOnCanvas: {},
      aggregations: [],
      groupBy: [],
      having: [],
    }),
}));

export default useQueryStore;
