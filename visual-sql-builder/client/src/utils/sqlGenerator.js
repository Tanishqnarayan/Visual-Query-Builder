import { getTablesForSchema } from '../data/schema';

/**
 * Generates a SQL query from the visual query builder state.
 */
export function generateSQL(state) {
  const {
    nodes, edges, selectedColumns, filters, joinTypes,
    orderBy, limit, activeSchema, customSchemas = {},
    aggregations = [], groupBy = [], having = [],
  } = state;

  const schemaTables = getTablesForSchema(activeSchema, customSchemas);

  if (nodes.length === 0) return '-- Drag tables onto the canvas to start building your query';

  // Build SELECT clause
  const selectParts = [];

  // Regular column selections
  const hasAggregations = aggregations.some((a) => a.func && a.table && (a.column || a.column === '*'));

  nodes.forEach((node) => {
    const tableId = node.id;
    const tableCols = selectedColumns[tableId] || {};
    const table = schemaTables.find((t) => t.id === tableId);
    if (!table) return;

    const selected = Object.entries(tableCols)
      .filter(([, isSelected]) => isSelected)
      .map(([colName]) => colName);

    // If we have aggregations, don't use table.* shorthand — list columns explicitly
    if (!hasAggregations && selected.length === table.columns.length) {
      selectParts.push(`${table.name}.*`);
    } else {
      selected.forEach((colName) => {
        selectParts.push(`${table.name}.${colName}`);
      });
    }
  });

  // Add aggregation expressions
  aggregations.forEach((agg) => {
    if (!agg.func || !agg.table) return;
    const table = schemaTables.find((t) => t.id === agg.table);
    if (!table) return;

    let expr;
    if (agg.column === '*' || !agg.column) {
      expr = `${agg.func}(*)`;
    } else {
      expr = `${agg.func}(${table.name}.${agg.column})`;
    }

    if (agg.alias) {
      expr += ` AS ${agg.alias}`;
    } else {
      // Auto-generate alias
      const colPart = agg.column === '*' || !agg.column ? 'all' : agg.column;
      expr += ` AS ${agg.func.toLowerCase()}_${colPart}`;
    }

    selectParts.push(expr);
  });

  if (selectParts.length === 0) {
    return '-- Select at least one column to generate a query';
  }

  // Determine the primary (first) table
  const primaryTable = schemaTables.find((t) => t.id === nodes[0].id);
  if (!primaryTable) return '-- Error: primary table not found';

  // Build FROM + JOIN clauses
  let fromClause = `FROM ${primaryTable.name}`;
  const joinedTableIds = new Set([primaryTable.id]);
  const joinClauses = [];

  // Process edges to build JOINs
  edges.forEach((edge) => {
    const sourceTable = schemaTables.find((t) => t.id === edge.source);
    const targetTable = schemaTables.find((t) => t.id === edge.target);
    if (!sourceTable || !targetTable) return;

    // Determine which table is already joined and which is new
    let baseTable, joinTable, baseCol, joinCol;

    // The handle IDs encode the column name (e.g., "users-id-source")
    const sourceCol = parseHandleColumn(edge.sourceHandle);
    const targetCol = parseHandleColumn(edge.targetHandle);

    if (joinedTableIds.has(sourceTable.id) && !joinedTableIds.has(targetTable.id)) {
      baseTable = sourceTable;
      joinTable = targetTable;
      baseCol = sourceCol;
      joinCol = targetCol;
    } else if (joinedTableIds.has(targetTable.id) && !joinedTableIds.has(sourceTable.id)) {
      baseTable = targetTable;
      joinTable = sourceTable;
      baseCol = targetCol;
      joinCol = sourceCol;
    } else if (!joinedTableIds.has(sourceTable.id) && !joinedTableIds.has(targetTable.id)) {
      baseTable = sourceTable;
      joinTable = targetTable;
      baseCol = sourceCol;
      joinCol = targetCol;
    } else {
      // Both already joined
      return;
    }

    const joinType = joinTypes[edge.id] || 'INNER';
    joinedTableIds.add(joinTable.id);

    if (joinType === 'CROSS') {
      joinClauses.push(`CROSS JOIN ${joinTable.name}`);
    } else {
      joinClauses.push(
        `${joinType} JOIN ${joinTable.name}\n  ON ${baseTable.name}.${baseCol} = ${joinTable.name}.${joinCol}`
      );
    }
  });

  // Handle tables on canvas but not connected via edges
  nodes.forEach((node) => {
    if (!joinedTableIds.has(node.id)) {
      const table = schemaTables.find((t) => t.id === node.id);
      if (table) {
        joinClauses.push(`CROSS JOIN ${table.name}`);
        joinedTableIds.add(node.id);
      }
    }
  });

  // Build WHERE clause
  const whereParts = [];
  filters.forEach((filter) => {
    if (filter.table && filter.column && filter.value !== '') {
      const table = schemaTables.find((t) => t.id === filter.table);
      if (!table) return;

      let valueStr;
      const col = table.columns.find((c) => c.name === filter.column);
      const isNumeric = col && (col.type.includes('INT') || col.type.includes('DECIMAL'));

      if (filter.operator === 'IS NULL' || filter.operator === 'IS NOT NULL') {
        whereParts.push(`${table.name}.${filter.column} ${filter.operator}`);
        return;
      } else if (filter.operator === 'IN') {
        valueStr = `(${filter.value})`;
      } else if (filter.operator === 'LIKE') {
        valueStr = `'%${escapeSQL(filter.value)}%'`;
      } else if (isNumeric) {
        valueStr = filter.value;
      } else {
        valueStr = `'${escapeSQL(filter.value)}'`;
      }

      whereParts.push(`${table.name}.${filter.column} ${filter.operator} ${valueStr}`);
    }
  });

  // Build GROUP BY clause
  let groupByClause = '';
  if (groupBy.length > 0) {
    const groupParts = groupBy
      .map((g) => {
        const table = schemaTables.find((t) => t.id === g.table);
        return table ? `${table.name}.${g.column}` : null;
      })
      .filter(Boolean);
    if (groupParts.length > 0) {
      groupByClause = `GROUP BY ${groupParts.join(', ')}`;
    }
  }

  // Build HAVING clause
  let havingClause = '';
  if (having.length > 0) {
    const havingParts = [];
    having.forEach((h) => {
      if (!h.func || h.value === '') return;
      let expr;
      if (h.column === '*' || !h.column) {
        expr = `${h.func}(*)`;
      } else {
        const table = schemaTables.find((t) => t.id === h.table);
        if (!table && h.column !== '*') return;
        expr = table ? `${h.func}(${table.name}.${h.column})` : `${h.func}(*)`;
      }
      havingParts.push(`${expr} ${h.operator} ${h.value}`);
    });
    if (havingParts.length > 0) {
      havingClause = `HAVING ${havingParts.join('\n  AND ')}`;
    }
  }

  // Build ORDER BY clause
  let orderByClause = '';
  if (orderBy && orderBy.table && orderBy.column) {
    const table = schemaTables.find((t) => t.id === orderBy.table);
    if (table) {
      orderByClause = `ORDER BY ${table.name}.${orderBy.column} ${orderBy.direction || 'ASC'}`;
    }
  }

  // Build LIMIT clause
  let limitClause = '';
  if (limit && parseInt(limit) > 0) {
    limitClause = `LIMIT ${parseInt(limit)}`;
  }

  // Assemble the full query — correct SQL ordering
  const parts = [
    `SELECT\n  ${selectParts.join(',\n  ')}`,
    fromClause,
    ...joinClauses,
    whereParts.length > 0 ? `WHERE ${whereParts.join('\n  AND ')}` : '',
    groupByClause,
    havingClause,
    orderByClause,
    limitClause,
  ].filter(Boolean);

  return parts.join('\n') + ';';
}

function parseHandleColumn(handleId) {
  if (!handleId) return 'id';
  // Handle format: "tableName-columnName-source" or "tableName-columnName-target"
  const parts = handleId.split('-');
  if (parts.length >= 3) {
    return parts.slice(1, -1).join('-');
  }
  return parts[1] || 'id';
}

function escapeSQL(str) {
  return String(str).replace(/'/g, "''");
}
