import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import { DEFAULT_SCHEMA } from '../data/schema';
import schemaService from '../services/schemaService';
import mockDataService from '../services/mockDataService';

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

  // ---- Custom Schemas (fetched from API) ----
  customSchemas: {},
  customMockData: {},
  builtInSchemas: {},

  // ---- Aggregation State ----
  aggregations: [],
  groupBy: [],
  having: [],

  // ---- Loading states ----
  isLoadingSchemas: false,
  isLoadingMockData: false,

  // ==============================
  // DATA FETCHING ACTIONS
  // ==============================
  fetchBuiltInSchemas: async () => {
    try {
      const schemas = await schemaService.getBuiltInSchemas();
      const schemasMap = {};
      schemas.forEach(s => { schemasMap[s.id] = s; });
      set({ builtInSchemas: schemasMap });
      return schemasMap;
    } catch (error) {
      console.error('Failed to fetch built-in schemas:', error);
      return {};
    }
  },

  fetchCustomSchemas: async () => {
    set({ isLoadingSchemas: true });
    try {
      const schemas = await schemaService.getCustomSchemas();
      const schemasMap = {};
      schemas.forEach(s => { schemasMap[s._id] = s; });
      set({ customSchemas: schemasMap, isLoadingSchemas: false });
      return schemasMap;
    } catch (error) {
      console.error('Failed to fetch custom schemas:', error);
      set({ isLoadingSchemas: false });
      return {};
    }
  },

  fetchMockData: async (schemaId) => {
    set({ isLoadingMockData: true });
    try {
      const mockData = await schemaService.getBuiltInMockData(schemaId);
      set((state) => ({
        customMockData: { ...state.customMockData, ...mockData },
        isLoadingMockData: false
      }));
      return mockData;
    } catch (error) {
      console.error('Failed to fetch mock data:', error);
      set({ isLoadingMockData: false });
      return {};
    }
  },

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
    if (state.tablesOnCanvas[table.id]) return;

    const newNode = {
      id: table.id,
      type: 'tableNode',
      position,
      data: { ...table },
    };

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

      const newFilters = state.filters.filter((f) => f.table !== tableId);
      const newOrderBy = state.orderBy && state.orderBy.table === tableId ? null : state.orderBy;
      const newAggregations = state.aggregations.filter((a) => a.table !== tableId);
      const newGroupBy = state.groupBy.filter((g) => g.table !== tableId);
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
  // CUSTOM SCHEMA ACTIONS (API-based)
  // ==============================
  addCustomSchema: async (schema) => {
    try {
      const created = await schemaService.createCustomSchema(schema);
      set((state) => ({
        customSchemas: { ...state.customSchemas, [created._id]: created }
      }));
      return created;
    } catch (error) {
      console.error('Failed to create schema:', error);
      throw error;
    }
  },

  updateCustomSchema: async (schemaId, updates) => {
    try {
      const updated = await schemaService.updateCustomSchema(schemaId, updates);
      set((state) => ({
        customSchemas: { ...state.customSchemas, [schemaId]: updated }
      }));
      return updated;
    } catch (error) {
      console.error('Failed to update schema:', error);
      throw error;
    }
  },

  deleteCustomSchema: async (schemaId) => {
    try {
      await schemaService.deleteCustomSchema(schemaId);
      set((state) => {
        const updated = { ...state.customSchemas };
        delete updated[schemaId];

        const activeUpdate = state.activeSchema === schemaId ? { activeSchema: DEFAULT_SCHEMA } : {};
        return { customSchemas: updated, ...activeUpdate };
      });
    } catch (error) {
      console.error('Failed to delete schema:', error);
      throw error;
    }
  },

  addCustomTable: async (schemaId, table) => {
    try {
      const schema = get().customSchemas[schemaId];
      const colorIndex = (schema?.tables || []).length % TABLE_COLORS.length;
      const newTable = { ...table, color: table.color || TABLE_COLORS[colorIndex] };

      const updated = await schemaService.addTable(schemaId, newTable);
      set((state) => ({
        customSchemas: { ...state.customSchemas, [schemaId]: updated }
      }));
      return updated;
    } catch (error) {
      console.error('Failed to add table:', error);
      throw error;
    }
  },

  updateCustomTable: async (schemaId, tableId, updates) => {
    try {
      const updated = await schemaService.updateTable(schemaId, tableId, updates);
      set((state) => ({
        customSchemas: { ...state.customSchemas, [schemaId]: updated }
      }));
      return updated;
    } catch (error) {
      console.error('Failed to update table:', error);
      throw error;
    }
  },

  deleteCustomTable: async (schemaId, tableId) => {
    try {
      const updated = await schemaService.deleteTable(schemaId, tableId);
      set((state) => ({
        customSchemas: { ...state.customSchemas, [schemaId]: updated }
      }));
    } catch (error) {
      console.error('Failed to delete table:', error);
      throw error;
    }
  },

  setCustomMockData: async (tableId, rows) => {
    try {
      await mockDataService.setMockData(tableId, rows);
      set((state) => ({
        customMockData: { ...state.customMockData, [tableId]: rows }
      }));
    } catch (error) {
      console.error('Failed to set mock data:', error);
      throw error;
    }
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