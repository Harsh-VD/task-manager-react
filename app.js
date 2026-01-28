import React, { useState, useEffect } from 'react';

/**

 * This project demonstrates:
 * 1. Functional Components & Hooks (useState, useEffect)
 * 2. Lifting State Up
 * 3. Derived State (calculating stats on the fly)
 * 4. LocalStorage Persistence
 */

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [category, setCategory] = useState('Work');
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // LOAD DATA: Initial load from LocalStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('taskfocus_data');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
  }, []);

  // SAVE DATA: Sync with LocalStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem('taskfocus_data', JSON.stringify(tasks));
  }, [tasks]);

  // LOGIC: Add Task
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask = {
      id: Date.now(),
      text: inputValue,
      category: category,
      completed: false,
      createdAt: new Date().toLocaleDateString(),
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  // LOGIC: Toggle Completion
  const toggleComplete = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  // LOGIC: Delete Task
  const deleteTask = (id) => {
    if (window.confirm("Delete this task?")) {
      setTasks(tasks.filter(task => task.id !== id));
    }
  };

  // DERIVED STATE: Statistics
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.length - tasks.filter(t => t.completed).length
  };

  // FILTERED LIST
  const filteredTasks = tasks.filter(task => {
    const matchesFilter = filter === 'All' || (filter === 'Completed' ? task.completed : !task.completed);
    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>TaskFocus Dashboard</h1>
        <p>Project Engineering Intern Assignment</p>
      </header>

      {/* Stats Section */}
      <section style={styles.statsGrid}>
        <div style={styles.statCard}><h3>{stats.total}</h3><p>Total Tasks</p></div>
        <div style={styles.statCard}><h3>{stats.completed}</h3><p>Completed</p></div>
        <div style={styles.statCard}><h3>{stats.pending}</h3><p>Pending</p></div>
      </section>

      {/* Input Section */}
      <form onSubmit={handleAddTask} style={styles.form}>
        <input 
          style={styles.input}
          placeholder="What needs to be done?"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <select style={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Work</option>
          <option>Personal</option>
          <option>Urgent</option>
        </select>
        <button style={styles.addButton}>Add Task</button>
      </form>

      {/* Filters & Search */}
      <div style={styles.toolbar}>
        <input 
          style={styles.search}
          placeholder="Search tasks..." 
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div style={styles.filterGroup}>
          {['All', 'Pending', 'Completed'].map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              style={{...styles.filterBtn, backgroundColor: filter === f ? '#007bff' : '#6c757d'}}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div style={styles.list}>
        {filteredTasks.length > 0 ? filteredTasks.map(task => (
          <div key={task.id} style={styles.taskItem}>
            <div style={styles.taskInfo}>
              <input 
                type="checkbox" 
                checked={task.completed} 
                onChange={() => toggleComplete(task.id)} 
              />
              <span style={{
                ...styles.taskText, 
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? '#888' : '#333'
              }}>
                {task.text}
                <small style={styles.tag}>{task.category}</small>
              </span>
            </div>
            <button onClick={() => deleteTask(task.id)} style={styles.deleteBtn}>Delete</button>
          </div>
        )) : <p style={{textAlign: 'center', color: '#999'}}>No tasks found.</p>}
      </div>
    </div>
  );
};

// CSS-in-JS for easy setup
const styles = {
  container: { maxWidth: '700px', margin: '40px auto', padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f8f9fa', borderRadius: '12px' },
  header: { textAlign: 'center', marginBottom: '30px' },
  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '30px' },
  statCard: { backgroundColor: '#fff', padding: '15px', textAlign: 'center', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  form: { display: 'flex', gap: '10px', marginBottom: '20px' },
  input: { flex: 3, padding: '12px', borderRadius: '6px', border: '1px solid #ddd' },
  select: { flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #ddd' },
  addButton: { flex: 1, backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  toolbar: { display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' },
  search: { padding: '8px', borderRadius: '6px', border: '1px solid #ddd', width: '200px' },
  filterGroup: { display: 'flex', gap: '5px' },
  filterBtn: { padding: '6px 12px', border: 'none', borderRadius: '4px', color: '#fff', cursor: 'pointer', fontSize: '12px' },
  list: { backgroundColor: '#fff', borderRadius: '8px', padding: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  taskItem: { display: 'flex', justifyContent: 'space-between', padding: '12px', borderBottom: '1px solid #eee', alignItems: 'center' },
  taskInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  taskText: { display: 'flex', flexDirection: 'column', fontWeight: '500' },
  tag: { fontSize: '10px', color: '#007bff', textTransform: 'uppercase' },
  deleteBtn: { backgroundColor: 'transparent', color: '#dc3545', border: 'none', cursor: 'pointer', fontSize: '12px' }
};

export default App;