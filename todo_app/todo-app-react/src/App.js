import { useEffect, useRef, useState } from 'react';
import { BrowserProvider } from 'ethers';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from './api';

const STORAGE_KEY = 'todo-app-data';
const THEME_KEY = 'todo-app-theme';

const seedTodos = [
  {
    id: 1,
    title: 'Learn React Hooks',
    description: 'Master useState, useEffect, and custom hooks',
    completed: false,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: 2,
    title: 'Build a Todo App',
    description: 'Create a fully functional todo application',
    completed: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: 3,
    title: 'Design the UI',
    description: 'Make it beautiful and responsive',
    completed: false,
    createdAt: new Date(),
  },
];

const themeVars = {
  light: {
    '--bg': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    '--card-bg': 'rgba(255, 255, 255, 0.95)',
    '--card-bg-alt': 'rgba(255, 255, 255, 0.8)',
    '--todo-bg': 'rgba(255, 255, 255, 0.95)',
    '--text': '#222',
    '--text-secondary': '#666',
    '--text-muted': '#888',
    '--text-light': '#aaa',
    '--border': '#e0e0e0',
    '--progress-bg': '#e0e0e0',
    '--accent': '#667eea',
    '--accent-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    '--shadow': '0 20px 60px rgba(0, 0, 0, 0.15)',
    '--shadow-light': '0 10px 30px rgba(0, 0, 0, 0.1)',
    '--shadow-hover': '0 20px 40px rgba(0, 0, 0, 0.15)',
    '--input-bg': 'white',
    '--filter-bg': 'rgba(255, 255, 255, 0.8)',
    '--filter-active-bg': 'white',
    '--filter-active-shadow': 'rgba(102, 126, 234, 0.2)',
    '--empty-bg': 'rgba(255, 255, 255, 0.5)',
    '--wallet-bg': '#f0fdf4',
    '--wallet-border': '#86efac',
    '--wallet-text': '#166534',
    '--error-bg': '#fef2f2',
    '--error-border': '#fecaca',
    '--error-text': '#dc2626',
    '--delete-bg': '#ffe0e0',
    '--delete-text': '#ff6b6b',
    '--checkbox-border': '#ddd',
    '--checkbox-bg': 'white',
    '--title-completed': '#999',
    '--desc-completed': '#aaa',
    '--date-color': '#aaa',
    '--focus-ring': 'rgba(102, 126, 234, 0.1)',
    '--toggle-bg': 'rgba(0, 0, 0, 0.05)',
    '--toggle-hover': 'rgba(0, 0, 0, 0.1)',
  },
  dark: {
    '--bg': 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #16213e 100%)',
    '--card-bg': 'rgba(25, 25, 50, 0.96)',
    '--card-bg-alt': 'rgba(25, 25, 50, 0.85)',
    '--todo-bg': 'rgba(25, 25, 50, 0.96)',
    '--text': '#e0e0f0',
    '--text-secondary': '#a0a0c0',
    '--text-muted': '#8080a0',
    '--text-light': '#606080',
    '--border': '#2a2a4a',
    '--progress-bg': '#2a2a4a',
    '--accent': '#818cf8',
    '--accent-gradient': 'linear-gradient(135deg, #818cf8 0%, #a78bfa 100%)',
    '--shadow': '0 20px 60px rgba(0, 0, 0, 0.5)',
    '--shadow-light': '0 10px 30px rgba(0, 0, 0, 0.4)',
    '--shadow-hover': '0 20px 40px rgba(0, 0, 0, 0.5)',
    '--input-bg': '#16163a',
    '--filter-bg': 'rgba(25, 25, 50, 0.85)',
    '--filter-active-bg': '#16163a',
    '--filter-active-shadow': 'rgba(129, 140, 248, 0.2)',
    '--empty-bg': 'rgba(25, 25, 50, 0.5)',
    '--wallet-bg': '#052e16',
    '--wallet-border': '#166534',
    '--wallet-text': '#86efac',
    '--error-bg': '#450a0a',
    '--error-border': '#991b1b',
    '--error-text': '#fca5a5',
    '--delete-bg': '#450a0a',
    '--delete-text': '#f87171',
    '--checkbox-border': '#3a3a5a',
    '--checkbox-bg': '#16163a',
    '--title-completed': '#606080',
    '--desc-completed': '#505070',
    '--date-color': '#505070',
    '--focus-ring': 'rgba(129, 140, 248, 0.15)',
    '--toggle-bg': 'rgba(255, 255, 255, 0.08)',
    '--toggle-hover': 'rgba(255, 255, 255, 0.15)',
  },
};

const TodoApp = () => {
  const [todos, setTodos] = useState(seedTodos);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState('all');
  const inputRef = useRef(null);

  const [account, setAccount] = useState(null);
  const [walletError, setWalletError] = useState(null);
  const [connecting, setConnecting] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  const saveToLocal = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const loadFromLocal = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return null;
  };

  useEffect(() => {
    const init = async () => {
      try {
        const data = await fetchTodos();
        if (Array.isArray(data)) {
          setTodos(data.length ? data : seedTodos);
          saveToLocal(data);
          return;
        }
      } catch {}

      const local = loadFromLocal();
      if (local) {
        setTodos(local);
      }
    };
    init();
  }, []);

  const addTodo = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTodo = {
      id: Date.now(),
      title,
      description,
      completed: false,
      createdAt: new Date(),
    };

    const updated = [newTodo, ...todos];
    setTodos(updated);
    saveToLocal(updated);
    createTodo(newTodo).catch(() => saveToLocal(updated));

    setTitle('');
    setDescription('');
    inputRef.current?.focus();
  };

  const toggleTodo = (id) => {
    const updated = todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updated);
    saveToLocal(updated);
    updateTodo(id, { completed: !todos.find(t => t.id === id).completed })
      .catch(() => saveToLocal(updated));
  };

  const deleteTodoItem = (id) => {
    const updated = todos.filter(todo => todo.id !== id);
    setTodos(updated);
    saveToLocal(updated);
    deleteTodo(id).catch(() => saveToLocal(updated));
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setWalletError('MetaMask is not installed. Please install it from metamask.io');
      return;
    }
    setConnecting(true);
    setWalletError(null);
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      setAccount(accounts[0]);
    } catch (err) {
      if (err.code === 4001) {
        setWalletError('Connection rejected. Please approve the connection in MetaMask.');
      } else if (err.code === -32002) {
        setWalletError('MetaMask is already processing a request. Please check the extension.');
      } else {
        setWalletError('Failed to connect to MetaMask. Make sure it is unlocked and try again.');
      }
    } finally {
      setConnecting(false);
    }
  };

  useEffect(() => {
    if (typeof window.ethereum === 'undefined') return;
    const handleAccountsChanged = (accounts) => {
      setAccount(accounts[0] || null);
    };
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    return () => window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
  }, []);

  const truncateAddress = (addr) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const completedCount = todos.filter(t => t.completed).length;
  const progress = todos.length > 0 ? (completedCount / todos.length) * 100 : 0;

  const s = styles;
  const tv = themeVars[theme];

  return (
    <div style={{ ...tv, ...s.container, background: 'var(--bg)' }}>
      <style>{globalStyles}</style>

      <header style={s.header}>
        <div style={s.headerContent}>
          <div style={s.headerTop}>
            <div style={s.headerTitle}>
              <h1 style={s.title}>Task Master</h1>
              <p style={s.subtitle}>
                {completedCount} of {todos.length} tasks completed
              </p>
            </div>
            <div style={s.headerActions}>
              <button onClick={toggleTheme} style={s.themeToggle} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
                {theme === 'light' ? '🌙' : '☀️'}
              </button>
              <div style={s.walletSection}>
                {account ? (
                  <div style={s.walletConnected}>
                    <span style={s.walletDot} />
                    <span style={s.walletAddress}>{truncateAddress(account)}</span>
                  </div>
                ) : (
                  <button
                    onClick={connectWallet}
                    disabled={connecting}
                    style={s.walletButton}
                  >
                    {connecting ? 'Connecting...' : 'Connect MetaMask'}
                  </button>
                )}
              </div>
            </div>
          </div>
          {walletError && (
            <div style={s.walletError}>{walletError}</div>
          )}
          <div style={s.progressContainer}>
            <div style={s.progressBar}>
              <div
                style={{
                  ...s.progressFill,
                  width: `${progress}%`,
                }}
              />
            </div>
            <span style={s.progressText}>{Math.round(progress)}%</span>
          </div>
        </div>
      </header>

      <main style={s.main}>
        <form onSubmit={addTodo} style={s.formContainer}>
          <div style={s.inputGroup}>
            <div style={s.inputWrapper}>
              <input
                ref={inputRef}
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={s.input}
              />
              <span style={s.inputIcon}>✎</span>
            </div>
            <textarea
              placeholder="Add description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={s.textarea}
              rows="2"
            />
          </div>
          <button type="submit" style={s.submitButton}>
            <span style={s.buttonIcon}>+</span>
            Add Task
          </button>
        </form>

        <div style={s.filterContainer}>
          {['all', 'active', 'completed'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...s.filterButton,
                ...(filter === f ? s.filterButtonActive : {}),
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div style={s.todoList}>
          {filteredTodos.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIcon}>📭</div>
              <p style={s.emptyText}>
                {filter === 'completed'
                  ? 'No completed tasks yet'
                  : filter === 'active'
                  ? 'All caught up!'
                  : 'No tasks yet. Create one to get started!'}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo, index) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                index={index}
                onToggle={() => toggleTodo(todo.id)}
                onDelete={() => deleteTodoItem(todo.id)}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

const TodoItem = ({ todo, index, onToggle, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);

  const formatDate = (date) => {
    const now = new Date();
    const d = new Date(date);
    const diffTime = Math.abs(now - d);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  const s = styles;

  return (
    <div
      style={{
        ...s.todoItem,
        ...{
          animation: `slideIn 0.3s ease-out ${index * 0.05}s both`,
        },
        ...(isHovered ? s.todoItemHover : {}),
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        onClick={onToggle}
        style={{
          ...s.checkbox,
          ...(todo.completed ? s.checkboxChecked : {}),
        }}
      >
        {todo.completed && <span style={s.checkmark}>✓</span>}
      </button>

      <div style={s.todoContent}>
        <h3
          style={{
            ...s.todoTitle,
            ...(todo.completed ? s.todoTitleCompleted : {}),
          }}
        >
          {todo.title}
        </h3>
        {todo.description && (
          <p
            style={{
              ...s.todoDescription,
              ...(todo.completed ? s.todoDescriptionCompleted : {}),
            }}
          >
            {todo.description}
          </p>
        )}
        <span style={s.todoDate}>{formatDate(todo.createdAt)}</span>
      </div>

      <button
        onClick={onDelete}
        style={{
          ...s.deleteButton,
          ...(isHovered ? s.deleteButtonVisible : {}),
        }}
      >
        ✕
      </button>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    padding: '20px',
    fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
    transition: 'background 0.3s ease',
  },
  header: {
    background: 'var(--card-bg)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '32px',
    marginBottom: '32px',
    boxShadow: 'var(--shadow)',
    transition: 'background 0.3s ease, box-shadow 0.3s ease',
  },
  headerContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  headerTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    gap: '16px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
  },
  headerTitle: {
    flex: 1,
  },
  title: {
    fontSize: '36px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    background: 'var(--accent-gradient)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  subtitle: {
    fontSize: '15px',
    color: 'var(--text-muted)',
    margin: 0,
    fontWeight: '500',
  },
  themeToggle: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    border: 'none',
    background: 'var(--toggle-bg)',
    color: 'var(--text)',
    fontSize: '18px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  walletSection: {
    flexShrink: 0,
  },
  walletButton: {
    padding: '8px 16px',
    background: 'linear-gradient(135deg, #f6851b 0%, #e2761b 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    whiteSpace: 'nowrap',
  },
  walletConnected: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 14px',
    background: 'var(--wallet-bg)',
    border: '1px solid var(--wallet-border)',
    borderRadius: '10px',
    transition: 'background 0.3s ease, border-color 0.3s ease',
  },
  walletDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#22c55e',
  },
  walletAddress: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--wallet-text)',
    fontFamily: 'monospace',
    transition: 'color 0.3s ease',
  },
  walletError: {
    marginTop: '-12px',
    marginBottom: '16px',
    padding: '10px 14px',
    background: 'var(--error-bg)',
    border: '1px solid var(--error-border)',
    borderRadius: '10px',
    color: 'var(--error-text)',
    fontSize: '13px',
    fontWeight: '500',
    transition: 'background 0.3s ease, border-color 0.3s ease, color 0.3s ease',
  },
  progressContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  progressBar: {
    flex: 1,
    height: '8px',
    background: 'var(--progress-bg)',
    borderRadius: '10px',
    overflow: 'hidden',
    transition: 'background 0.3s ease',
  },
  progressFill: {
    height: '100%',
    background: 'var(--accent-gradient)',
    borderRadius: '10px',
    transition: 'width 0.3s ease, background 0.3s ease',
  },
  progressText: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--accent)',
    minWidth: '45px',
    transition: 'color 0.3s ease',
  },
  main: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  formContainer: {
    background: 'var(--card-bg)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '28px',
    marginBottom: '24px',
    boxShadow: 'var(--shadow)',
    transition: 'background 0.3s ease, box-shadow 0.3s ease',
  },
  inputGroup: {
    marginBottom: '16px',
  },
  inputWrapper: {
    position: 'relative',
    marginBottom: '12px',
  },
  input: {
    width: '100%',
    padding: '14px 16px 14px 44px',
    fontSize: '16px',
    border: '2px solid var(--border)',
    borderRadius: '12px',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    background: 'var(--input-bg)',
    color: 'var(--text)',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '18px',
    color: 'var(--accent)',
    transition: 'color 0.3s ease',
  },
  textarea: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    border: '2px solid var(--border)',
    borderRadius: '12px',
    resize: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    transition: 'all 0.3s ease',
    background: 'var(--input-bg)',
    color: 'var(--text)',
  },
  submitButton: {
    width: '100%',
    padding: '12px 20px',
    background: 'var(--accent-gradient)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
  },
  buttonIcon: {
    fontSize: '20px',
    fontWeight: 'bold',
  },
  filterContainer: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    justifyContent: 'center',
  },
  filterButton: {
    padding: '10px 20px',
    background: 'var(--filter-bg)',
    border: '2px solid transparent',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: 'var(--text-muted)',
  },
  filterButtonActive: {
    background: 'var(--filter-active-bg)',
    color: 'var(--accent)',
    border: '2px solid var(--accent)',
    boxShadow: '0 8px 24px var(--filter-active-shadow)',
  },
  todoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  todoItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    background: 'var(--todo-bg)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: '16px',
    boxShadow: 'var(--shadow-light)',
    transition: 'all 0.3s ease',
    borderLeft: '4px solid transparent',
  },
  todoItemHover: {
    boxShadow: 'var(--shadow-hover)',
    transform: 'translateY(-2px)',
  },
  checkbox: {
    width: '28px',
    height: '28px',
    minWidth: '28px',
    border: '2px solid var(--checkbox-border)',
    borderRadius: '50%',
    background: 'var(--checkbox-bg)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
    marginTop: '2px',
  },
  checkboxChecked: {
    background: 'var(--accent-gradient)',
    borderColor: 'var(--accent)',
  },
  checkmark: {
    color: 'white',
    fontSize: '16px',
    fontWeight: 'bold',
  },
  todoContent: {
    flex: 1,
    minWidth: 0,
  },
  todoTitle: {
    fontSize: '16px',
    fontWeight: '600',
    margin: '0 0 6px 0',
    color: 'var(--text)',
    wordBreak: 'break-word',
    transition: 'color 0.3s ease',
  },
  todoTitleCompleted: {
    textDecoration: 'line-through',
    color: 'var(--title-completed)',
  },
  todoDescription: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    margin: '0 0 8px 0',
    wordBreak: 'break-word',
    transition: 'color 0.3s ease',
  },
  todoDescriptionCompleted: {
    color: 'var(--desc-completed)',
  },
  todoDate: {
    fontSize: '12px',
    color: 'var(--date-color)',
    fontWeight: '500',
    transition: 'color 0.3s ease',
  },
  deleteButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-light)',
    fontSize: '20px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    opacity: 0,
    padding: 0,
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
  },
  deleteButtonVisible: {
    opacity: 1,
    color: 'var(--delete-text)',
    background: 'var(--delete-bg)',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    background: 'var(--empty-bg)',
    borderRadius: '16px',
    transition: 'background 0.3s ease',
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
  },
  emptyText: {
    fontSize: '16px',
    color: 'var(--text-muted)',
    margin: 0,
    transition: 'color 0.3s ease',
  },
};

const globalStyles = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  input:focus,
  textarea:focus {
    outline: none;
    border-color: var(--accent) !important;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }

  button {
    font-family: inherit;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  button:hover:not(:disabled) {
    transform: translateY(-2px);
  }

  button:active:not(:disabled) {
    transform: translateY(0);
  }

  button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

export default TodoApp;
