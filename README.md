# Visual SQL Builder

A full-stack MERN application for visually building SQL queries with drag-and-drop tables, JOIN connections, filters, aggregations, and real-time SQL generation.

## Features

- **Drag & Drop Interface** - Drag tables from sidebar onto React Flow canvas
- **Visual JOIN Connections** - Connect columns between tables with visual edges
- **Multiple JOIN Types** - INNER, LEFT, RIGHT, FULL, CROSS joins with dropdown selector
- **Column Selection** - Checkbox-based column selection on each table node
- **WHERE Filters** - Multiple filter conditions with various operators (=, !=, >, <, LIKE, IN, IS NULL, etc.)
- **Aggregations** - COUNT, SUM, AVG, MIN, MAX with custom aliases
- **GROUP BY & HAVING** - Group results and filter aggregated data
- **ORDER BY & LIMIT** - Sort results and limit output rows
- **Real-time SQL Generation** - Syntax-highlighted SQL output with copy button
- **Simulated Query Results** - Preview results using mock data
- **Real DB Execution** - Execute generated SQL against actual MySQL/PostgreSQL databases
- **User Authentication** - JWT-based login/signup with protected routes
- **Custom Schemas** - Create and manage your own database schemas
- **Save/Load Queries** - Save query history and reload previous queries
- **Database Connections** - Connect to external MySQL/PostgreSQL databases

## Tech Stack

### Frontend
- **React 19** with Vite 8
- **@xyflow/react** (React Flow v12) for node-based canvas
- **Zustand** for state management
- **Tailwind CSS 4** with custom dark theme
- **Framer Motion** for animations
- **React Router DOM** for routing
- **Axios** for API calls
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express 5
- **MongoDB** with Mongoose 9
- **JWT** for authentication
- **bcryptjs** for password hashing
- **crypto-js** for encrypting DB passwords
- **mysql2** for MySQL connections
- **pg** for PostgreSQL connections

## Project Structure

```
visual-sql-builder/
├── server/                     # Express.js backend
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # MongoDB connection
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT authentication middleware
│   │   ├── models/
│   │   │   ├── User.js         # User model
│   │   │   ├── Schema.js       # Custom schema model
│   │   │   ├── MockData.js     # Mock data model
│   │   │   ├── SavedQuery.js   # Saved query model
│   │   │   ├── Database.js     # DB connection model
│   │   │   └── BuiltInSchema.js # Built-in schema model
│   │   ├── routes/
│   │   │   ├── auth.js         # Authentication routes
│   │   │   ├── schemas.js      # Schema CRUD routes
│   │   │   ├── mockData.js     # Mock data routes
│   │   │   ├── queries.js      # Saved query routes
│   │   │   ├── databases.js    # DB connection routes
│   │   │   └── builtInSchemas.js # Built-in schema routes
│   │   ├── seed/
│   │   │   └── seedSchemas.js  # Database seeder
│   │   └── index.js            # Server entry point
│   ├── .env                    # Environment variables
│   └── package.json
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Canvas/
│   │   │   │   └── Canvas.jsx  # React Flow canvas
│   │   │   ├── Nodes/
│   │   │   │   └── TableNode.jsx # Table node component
│   │   │   ├── Edges/
│   │   │   │   └── JoinEdge.jsx # Join edge with type selector
│   │   │   ├── Sidebar/
│   │   │   │   └── Sidebar.jsx # Schema picker & table list
│   │   │   ├── SchemaManager/
│   │   │   │   └── SchemaManager.jsx # Custom schema CRUD
│   │   │   ├── DatabaseManager/
│   │   │   │   └── DatabaseManager.jsx # DB connection UI
│   │   │   ├── FilterPanel/
│   │   │   │   └── FilterPanel.jsx # Filters, aggregations, etc.
│   │   │   ├── QueryOutput/
│   │   │   │   └── QueryOutput.jsx # SQL output with save/load
│   │   │   ├── ResultsTable/
│   │   │   │   └── ResultsTable.jsx # Query results (simulated/real)
│   │   │   └── ProtectedRoute.jsx # Auth route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx # Authentication context
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx   # Login page
│   │   │   └── RegisterPage.jsx # Register page
│   │   ├── services/
│   │   │   ├── api.js          # Axios instance
│   │   │   ├── authService.js  # Auth API calls
│   │   │   ├── schemaService.js # Schema API calls
│   │   │   ├── mockDataService.js # Mock data API calls
│   │   │   ├── queryService.js # Query API calls
│   │   │   └── dbService.js    # Database API calls
│   │   ├── store/
│   │   │   └── queryStore.js   # Zustand store
│   │   ├── data/
│   │   │   ├── schema.js       # Built-in schema definitions
│   │   │   └── mockData.js     # Mock data & simulation
│   │   ├── utils/
│   │   │   └── sqlGenerator.js # SQL generation logic
│   │   ├── App.jsx             # Root component
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── .env                    # Client env vars
│   └── package.json
└── package.json                # Root with concurrently
```

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (running locally or MongoDB Atlas)
- **MySQL** or **PostgreSQL** (optional, for real DB execution)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd visual-sql-builder
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Install server dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
MONGODB_URI=mongodb://localhost:27017/visual-sql-builder
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
NODE_ENV=development
```

### Database Setup

1. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

2. **Seed the database with demo schemas**
   ```bash
   npm run seed
   ```

This will create 5 built-in schemas:
- E-Commerce (6 tables)
- HR / Employee (5 tables)
- Social Media (5 tables)
- School / University (5 tables)
- Blog / CMS (5 tables)

### Running the Application

**Development mode (both client and server):**
```bash
npm run dev
```

This starts:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

**Running separately:**
```bash
# Terminal 1 - Server
npm run dev:server

# Terminal 2 - Client
npm run dev:client
```

**Production build:**
```bash
npm run build
npm start
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user profile |

### Built-in Schemas
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/builtin-schemas` | Get all built-in schemas |
| GET | `/api/builtin-schemas/:id` | Get a single built-in schema |
| GET | `/api/builtin-schemas/:id/mockdata` | Get mock data for a schema |

### Custom Schemas (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/schemas` | Get user's custom schemas |
| POST | `/api/schemas` | Create a custom schema |
| PUT | `/api/schemas/:id` | Update a schema |
| DELETE | `/api/schemas/:id` | Delete a schema |
| POST | `/api/schemas/:id/tables` | Add a table to schema |
| PUT | `/api/schemas/:id/tables/:tableId` | Update a table |
| DELETE | `/api/schemas/:id/tables/:tableId` | Delete a table |

### Mock Data (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/mockdata/:tableId` | Get mock data for a table |
| GET | `/api/mockdata/batch/:schemaId` | Get batch mock data |
| PUT | `/api/mockdata/:tableId` | Upsert mock data |
| DELETE | `/api/mockdata/:tableId` | Delete mock data |

### Saved Queries (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queries` | Get all saved queries |
| GET | `/api/queries/:id` | Get a single query with state |
| POST | `/api/queries` | Save a query |
| PUT | `/api/queries/:id` | Update a saved query |
| DELETE | `/api/queries/:id` | Delete a saved query |

### Database Connections (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/databases` | Get all DB connections |
| POST | `/api/databases` | Add a DB connection |
| DELETE | `/api/databases/:id` | Remove a connection |
| POST | `/api/databases/:id/test` | Test a connection |
| POST | `/api/databases/:id/execute` | Execute SQL query |

## Usage Guide

### 1. Authentication
- Navigate to `/register` to create a new account
- Login with your credentials at `/login`
- JWT token is stored in localStorage for session persistence

### 2. Selecting a Schema
- Use the schema dropdown in the sidebar to select a database schema
- 5 built-in schemas are available (E-Commerce, HR, Social, School, Blog)
- Create custom schemas via "Create / Manage Databases"

### 3. Building Queries
- **Drag tables** from the sidebar onto the canvas
- **Connect tables** by dragging from one column handle to another
- **Select columns** using checkboxes on each table node
- **Change JOIN type** by clicking the badge on the connection edge

### 4. Adding Filters & Conditions
- Click "Filters" in the right panel to open FilterPanel
- Add WHERE conditions with various operators
- Add aggregations (COUNT, SUM, AVG, MIN, MAX)
- Configure GROUP BY and HAVING clauses
- Set ORDER BY and LIMIT

### 5. Viewing Results
- Toggle the results panel using the "Show/Hide Results" button
- **Simulated mode**: Preview results using mock data
- **Real DB mode**: Execute against a connected database

### 6. Saving Queries
- Click the "Save" button in the SQL output panel
- Enter a name for your query
- Load saved queries using the "Load" dropdown

### 7. Database Connections
- Click the "DB" button in the top-right corner
- Add MySQL or PostgreSQL connections
- Test connections before executing queries
- Execute generated SQL against real databases

## Built-in Schemas

### E-Commerce
- users, products, orders, order_items, categories, reviews

### HR / Employee
- employees, departments, salaries, projects, project_assignments

### Social Media
- profiles, posts, comments, follows, messages

### School / University
- students, courses, enrollments, instructors, school_departments

### Blog / CMS
- authors, articles, tags, article_tags, blog_comments

## Custom Schema Creation

1. Click "Create / Manage Databases" in the schema dropdown
2. Click "Create New Database"
3. Enter database name, select icon, add description
4. Add tables with columns (name, type, primary key, nullable)
5. Add mock data for each table

## Security Features

- Passwords hashed with bcrypt
- JWT tokens for authentication
- Database passwords encrypted with AES-256
- Protected API routes require valid token
- SQL execution timeout limits (30s)
- Result size limits (1000 rows)

## License

MIT
