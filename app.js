(function () {
  'use strict';

  // ── State ──────────────────────────────────────────────────────────────────

  const STORAGE_KEY = 'todos-v1';

  const state = {
    todos: load(),
    filter: 'all'
  };

  // ── Persistence ────────────────────────────────────────────────────────────

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
  }

  // ── Mutations ──────────────────────────────────────────────────────────────

  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    state.todos.push({
      id: Date.now(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString()
    });
    save();
    render();
  }

  function toggleTodo(id) {
    const todo = state.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      save();
      render();
    }
  }

  function deleteTodo(id) {
    state.todos = state.todos.filter(t => t.id !== id);
    save();
    render();
  }

  function clearCompleted() {
    state.todos = state.todos.filter(t => !t.completed);
    save();
    render();
  }

  function setFilter(f) {
    state.filter = f;
    render();
  }

  // ── Derived data ───────────────────────────────────────────────────────────

  function visibleTodos() {
    if (state.filter === 'active')    return state.todos.filter(t => !t.completed);
    if (state.filter === 'completed') return state.todos.filter(t =>  t.completed);
    return state.todos;
  }

  // ── Security helper ────────────────────────────────────────────────────────

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── DOM refs ───────────────────────────────────────────────────────────────

  const input      = document.getElementById('new-todo');
  const list       = document.getElementById('todo-list');
  const mainCard   = document.getElementById('main-card');
  const itemsLeft  = document.getElementById('items-left');
  const clearBtn   = document.getElementById('clear-completed');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // ── Render ─────────────────────────────────────────────────────────────────

  function render() {
    const visible = visibleTodos();

    // Show/hide card
    mainCard.hidden = state.todos.length === 0;

    // Build list
    if (visible.length === 0 && state.todos.length > 0) {
      list.innerHTML = '<li class="empty-state">該当するタスクはありません</li>';
    } else {
      list.innerHTML = visible.map(todo => `
        <li class="todo-item${todo.completed ? ' completed' : ''}" data-id="${todo.id}">
          <button class="check" aria-label="完了を切り替える" data-action="toggle"></button>
          <span class="todo-text">${escapeHtml(todo.text)}</span>
          <button class="delete-btn" aria-label="削除" data-action="delete">&#x2715;</button>
        </li>
      `).join('');
    }

    // Item count
    const activeCount = state.todos.filter(t => !t.completed).length;
    itemsLeft.textContent = `${activeCount} 件残り`;

    // Filter buttons
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === state.filter);
    });

    // Clear completed button
    const hasCompleted = state.todos.some(t => t.completed);
    clearBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
  }

  // ── Event listeners ────────────────────────────────────────────────────────

  // Add todo on Enter
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      addTodo(input.value);
      input.value = '';
    }
  });

  // Delegated click: toggle + delete
  list.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const li = btn.closest('[data-id]');
    if (!li) return;
    const id = Number(li.dataset.id);
    if (btn.dataset.action === 'toggle') toggleTodo(id);
    if (btn.dataset.action === 'delete') deleteTodo(id);
  });

  // Filter selection
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  // Clear completed
  clearBtn.addEventListener('click', clearCompleted);

  // ── Initial render ─────────────────────────────────────────────────────────

  render();
  input.focus();

})();
