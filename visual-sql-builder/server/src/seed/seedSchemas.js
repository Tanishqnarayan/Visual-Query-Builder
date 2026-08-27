const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

// ============================================
// Built-in Schema Definitions
// ============================================

const ecommerceTables = [
  {
    id: 'users', name: 'users', icon: '👤', color: '#3B82F6',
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
    id: 'products', name: 'products', icon: '📦', color: '#8B5CF6',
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
    id: 'orders', name: 'orders', icon: '🛒', color: '#06B6D4',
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
    id: 'order_items', name: 'order_items', icon: '📋', color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'order_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'product_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'quantity', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'unit_price', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'categories', name: 'categories', icon: '🏷️', color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'description', type: 'TEXT', isPrimary: false, isNullable: true },
      { name: 'parent_id', type: 'INT', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'reviews', name: 'reviews', icon: '⭐', color: '#F43F5E',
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

const hrTables = [
  {
    id: 'employees', name: 'employees', icon: '🧑‍💼', color: '#3B82F6',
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
    id: 'departments', name: 'departments', icon: '🏢', color: '#8B5CF6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'location', type: 'VARCHAR(100)', isPrimary: false, isNullable: true },
      { name: 'budget', type: 'DECIMAL(12,2)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'salaries', name: 'salaries', icon: '💰', color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'employee_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'amount', type: 'DECIMAL(10,2)', isPrimary: false, isNullable: false },
      { name: 'from_date', type: 'DATE', isPrimary: false, isNullable: false },
      { name: 'to_date', type: 'DATE', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'projects', name: 'projects', icon: '📊', color: '#06B6D4',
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
    id: 'project_assignments', name: 'project_assignments', icon: '📌', color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'employee_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'project_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'role', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
      { name: 'assigned_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

const socialTables = [
  {
    id: 'profiles', name: 'profiles', icon: '👤', color: '#3B82F6',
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
    id: 'posts', name: 'posts', icon: '📝', color: '#8B5CF6',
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
    id: 'comments', name: 'comments', icon: '💬', color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'post_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'author_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'body', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'follows', name: 'follows', icon: '🤝', color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'follower_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'following_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'messages', name: 'messages', icon: '✉️', color: '#F43F5E',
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

const schoolTables = [
  {
    id: 'students', name: 'students', icon: '🎓', color: '#3B82F6',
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
    id: 'courses', name: 'courses', icon: '📚', color: '#8B5CF6',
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
    id: 'enrollments', name: 'enrollments', icon: '📝', color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'student_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'course_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'semester', type: 'VARCHAR(20)', isPrimary: false, isNullable: false },
      { name: 'grade', type: 'VARCHAR(2)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'instructors', name: 'instructors', icon: '👨‍🏫', color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'department_id', type: 'INT', isPrimary: false, isNullable: true },
      { name: 'office', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
    ],
  },
  {
    id: 'school_departments', name: 'departments', icon: '🏫', color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'building', type: 'VARCHAR(50)', isPrimary: false, isNullable: true },
      { name: 'dean', type: 'VARCHAR(100)', isPrimary: false, isNullable: true },
    ],
  },
];

const blogTables = [
  {
    id: 'authors', name: 'authors', icon: '✍️', color: '#3B82F6',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'email', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'avatar_url', type: 'VARCHAR(255)', isPrimary: false, isNullable: true },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'articles', name: 'articles', icon: '📰', color: '#8B5CF6',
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
    id: 'tags', name: 'tags', icon: '🏷️', color: '#F59E0B',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'name', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
      { name: 'slug', type: 'VARCHAR(50)', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'article_tags', name: 'article_tags', icon: '🔗', color: '#10B981',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'article_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'tag_id', type: 'INT', isPrimary: false, isNullable: false },
    ],
  },
  {
    id: 'blog_comments', name: 'comments', icon: '💬', color: '#06B6D4',
    columns: [
      { name: 'id', type: 'INT', isPrimary: true, isNullable: false },
      { name: 'article_id', type: 'INT', isPrimary: false, isNullable: false },
      { name: 'author_name', type: 'VARCHAR(100)', isPrimary: false, isNullable: false },
      { name: 'body', type: 'TEXT', isPrimary: false, isNullable: false },
      { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isNullable: false },
    ],
  },
];

const builtInSchemas = [
  { id: 'ecommerce', name: 'E-Commerce', icon: '🛍️', description: 'Users, products, orders, categories, and reviews', tables: ecommerceTables, isBuiltIn: true },
  { id: 'hr', name: 'HR / Employee', icon: '🏢', description: 'Employees, departments, salaries, and projects', tables: hrTables, isBuiltIn: true },
  { id: 'social', name: 'Social Media', icon: '📱', description: 'Profiles, posts, comments, follows, and messages', tables: socialTables, isBuiltIn: true },
  { id: 'school', name: 'School / University', icon: '🎓', description: 'Students, courses, enrollments, and instructors', tables: schoolTables, isBuiltIn: true },
  { id: 'blog', name: 'Blog / CMS', icon: '📰', description: 'Authors, articles, tags, and comments', tables: blogTables, isBuiltIn: true },
];

// ============================================
// Mock Data
// ============================================

const mockRows = {
  users: [
    { id: 1, username: 'alice_w', email: 'alice@example.com', password_hash: '$2b$...a1', created_at: '2024-01-15 09:30:00', is_active: true },
    { id: 2, username: 'bob_dev', email: 'bob@example.com', password_hash: '$2b$...b2', created_at: '2024-02-20 14:15:00', is_active: true },
    { id: 3, username: 'carol_m', email: 'carol@example.com', password_hash: '$2b$...c3', created_at: '2024-03-10 11:00:00', is_active: false },
    { id: 4, username: 'dave_j', email: 'dave@example.com', password_hash: '$2b$...d4', created_at: '2024-04-05 16:45:00', is_active: true },
    { id: 5, username: 'eve_x', email: 'eve@example.com', password_hash: '$2b$...e5', created_at: '2024-05-22 08:20:00', is_active: true },
  ],
  products: [
    { id: 1, name: 'Wireless Mouse', description: 'Ergonomic wireless mouse', price: 29.99, stock: 150, category_id: 1, created_at: '2024-01-10' },
    { id: 2, name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard', price: 89.99, stock: 75, category_id: 1, created_at: '2024-01-12' },
    { id: 3, name: 'USB-C Hub', description: '7-in-1 USB-C hub', price: 49.99, stock: 200, category_id: 1, created_at: '2024-02-01' },
    { id: 4, name: 'Laptop Stand', description: 'Adjustable aluminum stand', price: 39.99, stock: 120, category_id: 2, created_at: '2024-02-15' },
    { id: 5, name: 'Webcam HD', description: '1080p webcam with mic', price: 59.99, stock: 90, category_id: 1, created_at: '2024-03-01' },
  ],
  orders: [
    { id: 1, user_id: 1, total_amount: 119.98, status: 'completed', created_at: '2024-03-01 10:00:00', shipping_address: '123 Main St' },
    { id: 2, user_id: 2, total_amount: 89.99, status: 'shipped', created_at: '2024-03-05 14:30:00', shipping_address: '456 Oak Ave' },
    { id: 3, user_id: 1, total_amount: 49.99, status: 'pending', created_at: '2024-03-10 09:20:00', shipping_address: '123 Main St' },
    { id: 4, user_id: 4, total_amount: 169.97, status: 'completed', created_at: '2024-03-15 16:00:00', shipping_address: '789 Elm Blvd' },
    { id: 5, user_id: 3, total_amount: 59.99, status: 'cancelled', created_at: '2024-03-20 11:45:00', shipping_address: '321 Pine Rd' },
  ],
  order_items: [
    { id: 1, order_id: 1, product_id: 1, quantity: 2, unit_price: 29.99 },
    { id: 2, order_id: 1, product_id: 3, quantity: 1, unit_price: 49.99 },
    { id: 3, order_id: 2, product_id: 2, quantity: 1, unit_price: 89.99 },
    { id: 4, order_id: 4, product_id: 2, quantity: 1, unit_price: 89.99 },
    { id: 5, order_id: 4, product_id: 4, quantity: 2, unit_price: 39.99 },
  ],
  categories: [
    { id: 1, name: 'Electronics', description: 'Electronic devices and accessories', parent_id: null },
    { id: 2, name: 'Office', description: 'Office furniture and supplies', parent_id: null },
    { id: 3, name: 'Audio', description: 'Headphones, speakers', parent_id: 1 },
    { id: 4, name: 'Peripherals', description: 'Mouse, keyboard, etc.', parent_id: 1 },
  ],
  reviews: [
    { id: 1, user_id: 1, product_id: 1, rating: 5, comment: 'Great mouse!', created_at: '2024-03-05' },
    { id: 2, user_id: 2, product_id: 2, rating: 4, comment: 'Nice build quality', created_at: '2024-03-12' },
    { id: 3, user_id: 3, product_id: 1, rating: 3, comment: 'Average', created_at: '2024-03-18' },
    { id: 4, user_id: 4, product_id: 5, rating: 5, comment: 'Crystal clear video', created_at: '2024-03-25' },
    { id: 5, user_id: 1, product_id: 3, rating: 4, comment: 'Works perfectly', created_at: '2024-04-01' },
  ],
  employees: [
    { id: 1, first_name: 'John', last_name: 'Smith', email: 'john@corp.com', hire_date: '2020-01-15', salary: 85000, department_id: 1, manager_id: null },
    { id: 2, first_name: 'Sarah', last_name: 'Johnson', email: 'sarah@corp.com', hire_date: '2020-06-01', salary: 92000, department_id: 1, manager_id: 1 },
    { id: 3, first_name: 'Mike', last_name: 'Williams', email: 'mike@corp.com', hire_date: '2021-03-10', salary: 78000, department_id: 2, manager_id: 1 },
    { id: 4, first_name: 'Emily', last_name: 'Brown', email: 'emily@corp.com', hire_date: '2021-09-20', salary: 95000, department_id: 3, manager_id: null },
    { id: 5, first_name: 'Alex', last_name: 'Davis', email: 'alex@corp.com', hire_date: '2022-02-14', salary: 72000, department_id: 2, manager_id: 3 },
  ],
  departments: [
    { id: 1, name: 'Engineering', location: 'Building A', budget: 500000 },
    { id: 2, name: 'Marketing', location: 'Building B', budget: 300000 },
    { id: 3, name: 'Finance', location: 'Building A', budget: 400000 },
    { id: 4, name: 'HR', location: 'Building C', budget: 200000 },
  ],
  salaries: [
    { id: 1, employee_id: 1, amount: 85000, from_date: '2020-01-15', to_date: '2021-01-15' },
    { id: 2, employee_id: 1, amount: 90000, from_date: '2021-01-15', to_date: null },
    { id: 3, employee_id: 2, amount: 92000, from_date: '2020-06-01', to_date: null },
    { id: 4, employee_id: 3, amount: 78000, from_date: '2021-03-10', to_date: null },
    { id: 5, employee_id: 4, amount: 95000, from_date: '2021-09-20', to_date: null },
  ],
  projects: [
    { id: 1, name: 'Website Redesign', start_date: '2024-01-01', end_date: '2024-06-30', department_id: 1, status: 'active' },
    { id: 2, name: 'Mobile App', start_date: '2024-03-01', end_date: null, department_id: 1, status: 'active' },
    { id: 3, name: 'Q2 Campaign', start_date: '2024-04-01', end_date: '2024-06-30', department_id: 2, status: 'planning' },
    { id: 4, name: 'Budget Review', start_date: '2024-01-15', end_date: '2024-02-28', department_id: 3, status: 'completed' },
  ],
  project_assignments: [
    { id: 1, employee_id: 1, project_id: 1, role: 'Lead', assigned_at: '2024-01-01' },
    { id: 2, employee_id: 2, project_id: 1, role: 'Developer', assigned_at: '2024-01-05' },
    { id: 3, employee_id: 2, project_id: 2, role: 'Lead', assigned_at: '2024-03-01' },
    { id: 4, employee_id: 3, project_id: 3, role: 'Manager', assigned_at: '2024-04-01' },
    { id: 5, employee_id: 4, project_id: 4, role: 'Analyst', assigned_at: '2024-01-15' },
  ],
  profiles: [
    { id: 1, username: 'techguru', display_name: 'Tech Guru', bio: 'Full-stack developer', avatar_url: '/avatars/1.jpg', joined_at: '2023-01-01' },
    { id: 2, username: 'designqn', display_name: 'Design Queen', bio: 'UI/UX Designer', avatar_url: '/avatars/2.jpg', joined_at: '2023-02-15' },
    { id: 3, username: 'datanerd', display_name: 'Data Nerd', bio: 'Data scientist', avatar_url: '/avatars/3.jpg', joined_at: '2023-03-20' },
    { id: 4, username: 'photopro', display_name: 'Photo Pro', bio: 'Photographer', avatar_url: null, joined_at: '2023-05-10' },
  ],
  posts: [
    { id: 1, author_id: 1, content: 'Just deployed my new app!', media_url: '/media/1.png', likes_count: 42, created_at: '2024-01-10' },
    { id: 2, author_id: 2, content: 'New design system is live', media_url: '/media/2.png', likes_count: 88, created_at: '2024-01-15' },
    { id: 3, author_id: 1, content: 'React 19 is amazing', media_url: null, likes_count: 156, created_at: '2024-02-01' },
    { id: 4, author_id: 3, content: 'Interesting ML paper', media_url: '/media/4.pdf', likes_count: 27, created_at: '2024-02-10' },
    { id: 5, author_id: 4, content: 'Sunset photography tips', media_url: '/media/5.jpg', likes_count: 203, created_at: '2024-02-20' },
  ],
  comments: [
    { id: 1, post_id: 1, author_id: 2, body: 'Congrats!', created_at: '2024-01-10' },
    { id: 2, post_id: 1, author_id: 3, body: 'Looks great!', created_at: '2024-01-11' },
    { id: 3, post_id: 2, author_id: 1, body: 'Love the colors', created_at: '2024-01-15' },
    { id: 4, post_id: 3, author_id: 2, body: 'Totally agree', created_at: '2024-02-01' },
    { id: 5, post_id: 5, author_id: 1, body: 'Amazing shot!', created_at: '2024-02-20' },
  ],
  follows: [
    { id: 1, follower_id: 1, following_id: 2, created_at: '2023-03-01' },
    { id: 2, follower_id: 1, following_id: 3, created_at: '2023-04-15' },
    { id: 3, follower_id: 2, following_id: 1, created_at: '2023-03-05' },
    { id: 4, follower_id: 3, following_id: 1, created_at: '2023-06-01' },
    { id: 5, follower_id: 4, following_id: 2, created_at: '2023-07-10' },
  ],
  messages: [
    { id: 1, sender_id: 1, receiver_id: 2, content: 'Hey, great work!', is_read: true, sent_at: '2024-01-10' },
    { id: 2, sender_id: 2, receiver_id: 1, content: 'Thanks!', is_read: true, sent_at: '2024-01-10' },
    { id: 3, sender_id: 3, receiver_id: 1, content: 'Can we collaborate?', is_read: false, sent_at: '2024-02-05' },
    { id: 4, sender_id: 1, receiver_id: 4, content: 'Love your photos', is_read: true, sent_at: '2024-02-21' },
  ],
  students: [
    { id: 1, first_name: 'Emma', last_name: 'Wilson', email: 'emma@uni.edu', enrollment_date: '2022-09-01', gpa: 3.85 },
    { id: 2, first_name: 'Liam', last_name: 'Garcia', email: 'liam@uni.edu', enrollment_date: '2022-09-01', gpa: 3.42 },
    { id: 3, first_name: 'Olivia', last_name: 'Chen', email: 'olivia@uni.edu', enrollment_date: '2023-09-01', gpa: 3.91 },
    { id: 4, first_name: 'Noah', last_name: 'Kim', email: 'noah@uni.edu', enrollment_date: '2023-09-01', gpa: 3.15 },
    { id: 5, first_name: 'Ava', last_name: 'Patel', email: 'ava@uni.edu', enrollment_date: '2024-01-15', gpa: null },
  ],
  courses: [
    { id: 1, title: 'Intro to CS', code: 'CS101', credits: 3, department_id: 1, instructor_id: 1 },
    { id: 2, title: 'Data Structures', code: 'CS201', credits: 4, department_id: 1, instructor_id: 1 },
    { id: 3, title: 'Calculus I', code: 'MATH101', credits: 4, department_id: 2, instructor_id: 2 },
    { id: 4, title: 'English Comp', code: 'ENG101', credits: 3, department_id: 3, instructor_id: 3 },
    { id: 5, title: 'Physics I', code: 'PHY101', credits: 4, department_id: 4, instructor_id: 4 },
  ],
  enrollments: [
    { id: 1, student_id: 1, course_id: 1, semester: 'Fall 2022', grade: 'A' },
    { id: 2, student_id: 1, course_id: 3, semester: 'Fall 2022', grade: 'A-' },
    { id: 3, student_id: 2, course_id: 1, semester: 'Fall 2022', grade: 'B+' },
    { id: 4, student_id: 2, course_id: 2, semester: 'Spring 2023', grade: 'B' },
    { id: 5, student_id: 3, course_id: 2, semester: 'Fall 2023', grade: 'A' },
  ],
  instructors: [
    { id: 1, name: 'Dr. Alan Turing', email: 'turing@uni.edu', department_id: 1, office: 'CS-301' },
    { id: 2, name: 'Dr. Ada Lovelace', email: 'lovelace@uni.edu', department_id: 2, office: 'MATH-205' },
    { id: 3, name: 'Prof. Shakespeare', email: 'shakespeare@uni.edu', department_id: 3, office: 'ENG-102' },
    { id: 4, name: 'Dr. Newton', email: 'newton@uni.edu', department_id: 4, office: 'PHY-401' },
  ],
  school_departments: [
    { id: 1, name: 'Computer Science', building: 'Science Hall', dean: 'Dr. Grace Hopper' },
    { id: 2, name: 'Mathematics', building: 'Science Hall', dean: 'Dr. Euler' },
    { id: 3, name: 'English', building: 'Arts Hall', dean: 'Prof. Austen' },
    { id: 4, name: 'Physics', building: 'Science Hall', dean: 'Dr. Feynman' },
  ],
  authors: [
    { id: 1, name: 'Jane Doe', email: 'jane@blog.com', avatar_url: '/authors/jane.jpg', created_at: '2023-01-01' },
    { id: 2, name: 'John Writer', email: 'john@blog.com', avatar_url: '/authors/john.jpg', created_at: '2023-02-15' },
    { id: 3, name: 'Tech Editor', email: 'editor@blog.com', avatar_url: null, created_at: '2023-03-01' },
  ],
  articles: [
    { id: 1, title: 'Getting Started with React', slug: 'getting-started-react', body: 'React is ...', author_id: 1, status: 'published', published_at: '2024-01-10' },
    { id: 2, title: 'CSS Grid Deep Dive', slug: 'css-grid-deep-dive', body: 'CSS Grid ...', author_id: 1, status: 'published', published_at: '2024-01-20' },
    { id: 3, title: 'Node.js Best Practices', slug: 'nodejs-best-practices', body: 'Node.js ...', author_id: 2, status: 'draft', published_at: null },
    { id: 4, title: 'TypeScript Tips', slug: 'typescript-tips', body: 'TypeScript ...', author_id: 3, status: 'published', published_at: '2024-02-15' },
  ],
  tags: [
    { id: 1, name: 'JavaScript', slug: 'javascript' },
    { id: 2, name: 'CSS', slug: 'css' },
    { id: 3, name: 'React', slug: 'react' },
    { id: 4, name: 'Node.js', slug: 'nodejs' },
    { id: 5, name: 'TypeScript', slug: 'typescript' },
  ],
  article_tags: [
    { id: 1, article_id: 1, tag_id: 1 },
    { id: 2, article_id: 1, tag_id: 3 },
    { id: 3, article_id: 2, tag_id: 2 },
    { id: 4, article_id: 3, tag_id: 4 },
    { id: 5, article_id: 4, tag_id: 5 },
  ],
  blog_comments: [
    { id: 1, article_id: 1, author_name: 'Reader1', body: 'Great intro!', created_at: '2024-01-11' },
    { id: 2, article_id: 1, author_name: 'DevFan', body: 'Very helpful', created_at: '2024-01-12' },
    { id: 3, article_id: 2, author_name: 'CSSLover', body: 'Finally understood grid!', created_at: '2024-01-21' },
    { id: 4, article_id: 4, author_name: 'TSUser', body: 'Nice tips!', created_at: '2024-02-16' },
  ],
};

// ============================================
// Seed function
// ============================================

const BuiltInSchema = require('../models/BuiltInSchema');
const MockData = require('../models/MockData');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing built-in schemas
    await BuiltInSchema.deleteMany({});
    console.log('Cleared existing built-in schemas');

    // Seed built-in schemas
    for (const schema of builtInSchemas) {
      await BuiltInSchema.create(schema);
      console.log(`Seeded schema: ${schema.name}`);
    }

    // Clear existing built-in mock data
    await MockData.deleteMany({ isBuiltIn: true });
    console.log('Cleared existing built-in mock data');

    // Seed mock data
    for (const [tableId, rows] of Object.entries(mockRows)) {
      await MockData.create({ tableId, rows, isBuiltIn: true });
      console.log(`Seeded mock data for: ${tableId}`);
    }

    console.log('\nSeeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();