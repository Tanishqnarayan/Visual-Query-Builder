import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await register(username, email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-midnight">
      <div className="w-full max-w-md p-8 bg-deep-navy rounded-xl border border-glass-border">
        <h1 className="text-2xl font-bold text-text-primary text-center mb-6">
          Create Account
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-neon-rose/10 border border-neon-rose/30 rounded-lg text-neon-rose text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-text-secondary text-sm mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              className="w-full px-4 py-2 bg-slate-dark border border-glass-border rounded-lg text-text-primary focus:outline-none focus:border-neon-blue"
              placeholder="johndoe"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 bg-slate-dark border border-glass-border rounded-lg text-text-primary focus:outline-none focus:border-neon-blue"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2 bg-slate-dark border border-glass-border rounded-lg text-text-primary focus:outline-none focus:border-neon-blue"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-text-secondary text-sm mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-2 bg-slate-dark border border-glass-border rounded-lg text-text-primary focus:outline-none focus:border-neon-blue"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-neon-blue hover:bg-neon-blue/80 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-text-secondary text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-neon-blue hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}