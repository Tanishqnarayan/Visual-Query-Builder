import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dbService from '../../services/dbService';
import toast from 'react-hot-toast';

const DB_TYPES = [
  { value: 'mysql', label: 'MySQL', icon: '🐬' },
  { value: 'postgresql', label: 'PostgreSQL', icon: '🐘' },
];

const DatabaseManager = ({ isOpen, onClose }) => {
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [testingId, setTestingId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    database: '',
    username: '',
    password: '',
  });

  useEffect(() => {
    if (isOpen) {
      fetchConnections();
    }
  }, [isOpen]);

  const fetchConnections = async () => {
    setLoading(true);
    try {
      const data = await dbService.getConnections();
      setConnections(data);
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Auto-set port based on type
      if (name === 'type') {
        updated.port = value === 'mysql' ? 3306 : 5432;
      }
      return updated;
    });
  };

  const handleAddConnection = async () => {
    if (!formData.name.trim() || !formData.database.trim() || !formData.username.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      await dbService.addConnection({
        ...formData,
        port: parseInt(formData.port),
      });
      toast.success('Database connection added!');
      setShowAddForm(false);
      resetForm();
      fetchConnections();
    } catch (error) {
      toast.error('Failed to add connection');
      console.error(error);
    }
  };

  const handleTestConnection = async (id) => {
    setTestingId(id);
    try {
      await dbService.testConnection(id);
      toast.success('Connection successful!');
    } catch (error) {
      toast.error(`Connection failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setTestingId(null);
    }
  };

  const handleDeleteConnection = async (id) => {
    if (!confirm('Remove this database connection?')) return;

    try {
      await dbService.deleteConnection(id);
      toast.success('Connection removed');
      fetchConnections();
    } catch (error) {
      toast.error('Failed to remove connection');
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      database: '',
      username: '',
      password: '',
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed inset-0 z-[61] flex items-center justify-center p-6 pointer-events-none"
      >
        <div
          className="w-full max-w-[600px] max-h-[80vh] overflow-hidden rounded-2xl pointer-events-auto flex flex-col"
          style={{
            background: 'rgba(11, 17, 33, 0.97)',
            border: '1px solid rgba(148, 163, 184, 0.15)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 40px rgba(59, 130, 246, 0.08)',
          }}
        >
          {/* Header */}
          <div
            className="px-5 py-4 border-b border-glass-border flex items-center justify-between shrink-0"
            style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.05))' }}
          >
            <div className="flex items-center gap-3">
              {showAddForm && (
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-text-muted hover:text-text-primary transition-colors cursor-pointer text-sm"
                >
                  ← Back
                </button>
              )}
              <h2 className="text-sm font-bold text-text-primary">
                {showAddForm ? 'Add Database Connection' : 'Database Connections'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-primary transition-colors cursor-pointer text-lg"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            <AnimatePresence mode="wait">
              {!showAddForm ? (
                <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-neon-blue/30 text-neon-blue hover:bg-neon-blue/5 hover:border-neon-blue/50 transition-all cursor-pointer mb-4 text-sm font-medium"
                  >
                    <span className="text-lg">＋</span> Add Database Connection
                  </button>

                  {loading ? (
                    <div className="text-center py-8 text-text-muted text-xs">Loading...</div>
                  ) : connections.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3 opacity-30">🗄️</div>
                      <p className="text-text-muted text-xs">No database connections yet</p>
                      <p className="text-text-muted/60 text-[10px] mt-1">
                        Add a MySQL or PostgreSQL connection to execute real queries
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {connections.map((conn) => {
                        const dbType = DB_TYPES.find((t) => t.value === conn.type);
                        return (
                          <div
                            key={conn._id}
                            className="rounded-xl border border-glass-border bg-white/[0.02] overflow-hidden"
                          >
                            <div className="px-4 py-3 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <span className="text-2xl">{dbType?.icon || '📦'}</span>
                                <div>
                                  <div className="text-xs font-semibold text-text-primary">{conn.name}</div>
                                  <div className="text-[10px] text-text-muted">
                                    {conn.type.toUpperCase()} • {conn.host}:{conn.port}/{conn.database}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleTestConnection(conn._id)}
                                  disabled={testingId === conn._id}
                                  className="text-[10px] px-2 py-1 rounded-md bg-neon-emerald/10 text-neon-emerald hover:bg-neon-emerald/20 transition-colors cursor-pointer font-medium disabled:opacity-50"
                                >
                                  {testingId === conn._id ? 'Testing...' : 'Test'}
                                </button>
                                <button
                                  onClick={() => handleDeleteConnection(conn._id)}
                                  className="text-[10px] px-2 py-1 rounded-md bg-neon-rose/10 text-neon-rose hover:bg-neon-rose/20 transition-colors cursor-pointer font-medium"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="flex flex-col gap-4">
                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                        Connection Name *
                      </label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. Production DB"
                        className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                        Database Type *
                      </label>
                      <div className="flex gap-2">
                        {DB_TYPES.map((dbType) => (
                          <button
                            key={dbType.value}
                            onClick={() => handleInputChange({ target: { name: 'type', value: dbType.value } })}
                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all cursor-pointer ${
                              formData.type === dbType.value
                                ? 'bg-neon-blue/10 border-neon-blue/50 text-neon-blue'
                                : 'bg-white/[0.02] border-glass-border text-text-secondary hover:bg-white/[0.04]'
                            }`}
                          >
                            <span className="text-lg">{dbType.icon}</span>
                            <span className="text-xs font-medium">{dbType.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                          Host *
                        </label>
                        <input
                          name="host"
                          value={formData.host}
                          onChange={handleInputChange}
                          placeholder="localhost"
                          className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                        />
                      </div>
                      <div className="w-24">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                          Port
                        </label>
                        <input
                          name="port"
                          type="number"
                          value={formData.port}
                          onChange={handleInputChange}
                          className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                        Database Name *
                      </label>
                      <input
                        name="database"
                        value={formData.database}
                        onChange={handleInputChange}
                        placeholder="my_database"
                        className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                      />
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-1">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                          Username *
                        </label>
                        <input
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          placeholder="root"
                          className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-[10px] text-text-secondary uppercase tracking-wider font-semibold mb-1.5 block">
                          Password
                        </label>
                        <input
                          name="password"
                          type="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder="••••••••"
                          className="w-full text-sm bg-slate-dark border border-glass-border rounded-lg px-3 py-2 text-text-primary outline-none focus:border-neon-blue/50 placeholder:text-text-muted/40"
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-neon-amber/5 border border-neon-amber/20">
                      <p className="text-[10px] text-neon-amber">
                        ⚠️ For security, use a read-only database user. The password will be encrypted at rest.
                      </p>
                    </div>

                    <button
                      onClick={handleAddConnection}
                      disabled={!formData.name.trim() || !formData.database.trim() || !formData.username.trim()}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold bg-gradient-to-r from-neon-blue to-neon-purple text-white cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-neon-blue/20 transition-all"
                    >
                      Add Connection
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </>
  );
};

export default DatabaseManager;