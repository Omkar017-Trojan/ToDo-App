import React, { useState, useEffect } from 'react';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import { getTasks, createTask, deleteTask, toggleTaskComplete, updateTask, getTaskSummary, getTags } from '../api/taskService';
import { useAuth } from '../context/AuthContext';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({});
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('');
  const [tag, setTag] = useState('');
  const [tags, setTags] = useState([]);
  const [sort, setSort] = useState('dueDate');
  const [order, setOrder] = useState('asc');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchTasks();
    fetchSummary();
  }, [activeTab, search, priority, tag, sort, order, from, to]);

  useEffect(() => {
    getTags().then(response => setTags(response.data || [])).catch(() => setTags([]));
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const params = { view: activeTab };
      if (search) params.search = search;
      if (priority) params.priority = priority;
      if (tag) params.tag = tag;
      if (sort) params.sort = sort;
      if (order) params.order = order;
      if (from) params.from = from;
      if (to) params.to = to;
      const response = await getTasks(params);
      setTasks(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setError(error.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await getTaskSummary();
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await createTask(taskData);
      setTasks([response.data, ...tasks]);
      setShowForm(false);
      fetchSummary();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      const response = await updateTask(id, taskData);
      setTasks(tasks.map(task => task._id === id ? response.data : task));
      setShowForm(false);
      setEditingTask(null);
      fetchSummary();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(id);
        setTasks(tasks.filter(task => task._id !== id));
        fetchSummary();
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const handleToggleComplete = async (id) => {
    try {
      await toggleTaskComplete(id);
      await fetchTasks();
      fetchSummary();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  return (
    <div className="container" style={{ padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h1 style={{ margin: 0 }}>Tasks</h1>
        {user && <span style={{ color: 'var(--text-secondary)'}}>Welcome, {user.name}!</span>}
      </div>

      {/* Stats Summary */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
        {['pending', 'completed', 'overdue', 'upcoming'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="card"
            style={{ 
              padding: '16px', 
              minWidth: '100px',
              textAlign: 'center',
              backgroundColor: activeTab === tab ? 'var(--accent)' : 'var(--bg-secondary)',
              color: activeTab === tab ? 'white' : 'var(--text-primary)',
              cursor: 'pointer',
              border: 'none'
            }}
          >
            <div style={{ fontSize: '24px', fontWeight: 600 }}>{summary[tab] || 0}</div>
            <div style={{ fontSize: '12px', textTransform: 'capitalize' }}>{tab}</div>
          </button>
        ))}
      </div>

      {/* Search bar */}
      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="card"
          style={{ 
            width: '100%', 
            padding: '12px', 
            border: '1px solid var(--border-color)',
            borderRadius: '10px'
          }}
        />
      </div>

      {error && (
        <div className="alert alert-danger" style={{ padding: '12px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '16px' }}>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by tag">
          <option value="">All tags</option>
          {tags.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
          <option value="createdAt">Created date</option>
          <option value="title">Title</option>
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value)} aria-label="Sort direction">
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Due from" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Due to" />
      </div>

      {/* Create task button */}
      <div style={{ marginBottom: '16px' }}>
        <button onClick={() => setShowForm(true)} className="btn">
          Add New Task
        </button>
      </div>

      {/* Tasks list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
      ) : tasks.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          <p>No tasks found</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {tasks.map(task => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onEdit={(t) => { setEditingTask(t); setShowForm(true); }}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onClose={() => { setShowForm(false); setEditingTask(null); }}
          onSubmit={editingTask ? (data) => handleUpdateTask(editingTask._id, data) : handleCreateTask}
        />
      )}
    </div>
  );
};

export default Tasks;