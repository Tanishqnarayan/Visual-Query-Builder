// ============================================
// Multiple Demo Database Schemas
// ============================================

// --- E-Commerce ---
const ecommerceTables = [
  {
    id: 'users',
    name: 'users',
    icon: '👤',
    color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'username', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'password_hash', type: 'VARCHAR(255)', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
      { name: 'is_active', type: 'BOOLEAN', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'products',
    name: 'products',
    icon: '📦',
    color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'description', type: 'TEXT', isPrimary: false, isNullable: true },
      { name: 'price', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
      { name: 'stock', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'category_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'orders',
    name: 'orders',
    icon: '🛒',
    color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'user_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'total_amount', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
      { name: 'status', type: 'VARCHAR(20)', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
      { name: 'shipping_address', type: 'TEXT', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'order_items',
    name: 'order_items',
    icon: '📋',
    color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'order_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'product_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'quantity', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'unit_price', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'categories',
    name: 'categories',
    icon: '🏷️',
    color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'description', type: 'TEXT', isPrimary: false, isNullable: true },
      { name: 'parent_id', type: 'INT', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'reviews',
    name: 'reviews',
    icon: '⭐',
    color: '#F43F5E',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'user_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'product_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'rating', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'comment', type: 'TEXT', isPrimary: false, isNullable: true },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

// --- HR / Employee Management ---
const hrTables = [
  {
    id: 'employees',
    name: 'employees',
    icon: '🧑‍💼',
    color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'first_name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'last_name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'hire_date', type: 'DATE', isPrimary: false, isNullable: false },
      { name: 'salary', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
      { name: 'department_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'manager_id', type: 'INT', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'departments',
    name: 'departments',
    icon: '🏢',
    color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'location', type: 'VARCHAR(100)', isPrimary: false, isNullable: true },
      { name: 'budget', type: 'DECIMAL(12,2)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'salaries',
    name: 'salaries',
    icon: '💰',
    color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'employee_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'amount', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
      { name: 'from_date', type: 'DATE', isPrimary: false, isNullable: false },
      { name: 'to_date', type: 'DATE', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'projects',
    name: 'projects',
    icon: '📊',
    color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'start_date', type: 'DATE', isPrimary: false, isNullable: false },
      { name: 'end_date', type: 'DATE', isPrimary: false, isNullable: true },
      { name: 'department_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'status', type: 'VARCHAR(20)', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'project_assignments',
    name: 'project_assignments',
    icon: '📌',
    color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'employee_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'project_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'role', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
      { name: 'assigned_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

// --- Social Media ---
const socialTables = [
  {
    id: 'profiles',
    name: 'profiles',
    icon: '👤',
    color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'username', type: 'VARCHAR(30)', isPrimary: false, isNullable: false },
      { name: 'display_name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'bio', type: 'TEXT', isPrimary: false, isNullable: true },
      { name: 'avatar_url', type: 'VARCHAR(255)', isPrimary: false, isNullable: true },
      { name: 'joined_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'posts',
    name: 'posts',
    icon: '📝',
    color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'author_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'content', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'media_url', type: 'VARCHAR(255)', isPrimary: false, isNullable: true },
      { name: 'likes_count', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'comments',
    name: 'comments',
    icon: '💬',
    color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'post_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'author_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'body', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'follows',
    name: 'follows',
    icon: '🤝',
    color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'follower_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'following_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'messages',
    name: 'messages',
    icon: '✉️',
    color: '#F43F5E',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'sender_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'receiver_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'content', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'is_read', type: 'BOOLEAN', isPrimary: false, isNullable: false },
      { name: 'sent_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

// --- School / University ---
const schoolTables = [
  {
    id: 'students',
    name: 'students',
    icon: '🎓',
    color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'first_name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'last_name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'enrollment_date', type: 'DATE', isPrimary: false, isNullable: false },
      { name: 'gpa', type: 'DECIMAL(3,2)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'courses',
    name: 'courses',
    icon: '📚',
    color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'title', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'code', type: 'VARCHAR(10)', isPrimary: false, isNullable: false },
      { name: 'credits', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'department_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'instructor_id', type: 'INT', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'enrollments',
    name: 'enrollments',
    icon: '📝',
    color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'student_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'course_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'semester', type: 'VARCHAR(20)', isPrimary: false, isNullable: false },
      { name: 'grade', type: 'VARCHAR(2)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'instructors',
    name: 'instructors',
    icon: '👨‍🏫',
    color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'department_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'office', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'school_departments',
    name: 'departments',
    icon: '🏫',
    color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'building', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
      { name: 'dean', type: 'VARCHAR(100)', isPrimary: false, isNullable: true },
    ],
  },
];

// --- Blog / CMS ---
const blogTables = [
  {
    id: 'authors',
    name: 'authors',
    icon: '✍️',
    color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'avatar_url', type: 'VARCHAR(255)', isPrimary: false, isNullable: true },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'articles',
    name: 'articles',
    icon: '📰',
    color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'title', type: 'VARCHAR(200)', isPrimary: false, isNullable: false },
      { name: 'slug', type: 'VARCHAR(200)', isPrimary: false, isNullable: false },
      { name: 'body', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'author_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'status', type: 'VARCHAR(20)', isPrimary: false, isNullable: false },
      { name: 'published_at', type: 'TIMESTAMP', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'tags',
    name: 'tags',
    icon: '🏷️',
    color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'slug', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'article_tags',
    name: 'article_tags',
    icon: '🔗',
    color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'article_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'tag_id', type: 'INT', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'blog_comments',
    name: 'comments',
    icon: '💬',
    color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'article_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'author_name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'body', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

// ============================================
// All built-in schemas
// ============================================
export const builtInSchemas = {
  ecommerce: {
    id: 'ecommerce',
    name: 'E-Commerce',
    icon: '🛍️',
    description: 'Users, products, orders, categories, and reviews',
    tables: ecommerceTables,
    isBuiltIn: true,
  },
  hr: {
    id: 'hr',
    name: 'HR / Employee',
    icon: '🏢',
    description: 'Employees, departments, salaries, and projects',
    tables: hrTables,
    isBuiltIn: true,
  },
  social: {
    id: 'social',
    name: 'Social Media',
    icon: '📱',
    description: 'Profiles, posts, comments, follows, and messages',
    tables: socialTables,
    isBuiltIn: true,
  },
  school: {
    id: 'school',
    name: 'School / University',
    icon: '🎓',
    description: 'Students, courses, enrollments, and instructors',
    tables: schoolTables,
    isBuiltIn: true,
  },
  blog: {
    id: 'blog',
    name: 'Blog / CMS',
    icon: '📰',
    description: 'Authors, articles, tags, and comments',
    tables: blogTables,
    isBuiltIn: true,
  },
};

// For backward compatibility — this is a getter that merges built-in + custom
// The `schemas` export now needs to be used through getAllSchemas() for custom schemas
export const schemas = builtInSchemas;

export const DEFAULT_SCHEMA = 'ecommerce';

/**
 * Get all schemas (built-in + custom).
 * Accepts customSchemas from the store.
 */
export function getAllSchemas(customSchemas = {}) {
  return { ...builtInSchemas, ...customSchemas };
}

/**
 * Helper to get tables for a given schema key.
 * Accepts optional customSchemas to check custom schemas too.
 */
export function getTablesForSchema(schemaKey, customSchemas = {}) {
  const all = getAllSchemas(customSchemas);
  return all[schemaKey]?.tables || [];
}
