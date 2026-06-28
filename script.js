// State Management Engine Object
let state = {
  todos: JSON.parse(localStorage.getItem('intern_todos')) || [],
  currentFilter: 'all'
};

// Application Global DOM Selector Array
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const itemsLeftCounter = document.getElementById('items-left');

// Helper function to update storage and sync UI
function syncAppState() {
  localStorage.setItem('intern_todos', JSON.stringify(state.todos));
  renderTodos();
}

// CREATE Operation Handler
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const taskText = todoInput.value.trim();
  
  if (!taskText) return;

  const newTodo = {
    id: Date.now().toString(), // Generates clean random node unique identification mapping key
    text: taskText,
    completed: false
  };

  state.todos.push(newTodo);
  todoInput.value = '';
  syncAppState();
});

// READ & FILTER Component Layout Generator Engine
function renderTodos() {
  todoList.innerHTML = '';
  
  // Filter items matching the criteria
  const filteredTodos = state.todos.filter(todo => {
    if (state.currentFilter === 'active') return !todo.completed;
    if (state.currentFilter === 'completed') return todo.completed;
    return true; // Match 'all' cases
  });

  // Dynamically map item objects into browser DOM tree nodes
  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
      <div class="todo-content-wrapper">
        <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
        <span class="todo-text">${escapeHTML(todo.text)}</span>
      </div>
      <div class="todo-actions">
        <button class="action-btn btn-edit">Edit</button>
        <button class="action-btn btn-delete">Delete</button>
      </div>
    `;
    todoList.appendChild(li);
  });

  // Calculate and update tasks counter
  const activeCount = state.todos.filter(t => !t.completed).length;
  itemsLeftCounter.textContent = `${activeCount} task${activeCount === 1 ? '' : 's'} remaining`;
}

// DELEGATED EVENT LISTENERS (Handles Updates, Toggles, and Deletions)
todoList.addEventListener('click', (e) => {
  const target = e.target;
  const todoItemNode = target.closest('.todo-item');
  if (!todoItemNode) return;
  
  const todoId = todoItemNode.dataset.id;
  const todoIndex = state.todos.findIndex(t => t.id === todoId);

  // UPDATE: Toggle completion status
  if (target.classList.contains('todo-checkbox')) {
    state.todos[todoIndex].completed = target.checked;
    syncAppState();
    return;
  }

  // DELETE: Remove item completely
  if (target.classList.contains('btn-delete')) {
    state.todos.splice(todoIndex, 1);
    syncAppState();
    return;
  }

  // UPDATE: Enter inline edit text mode
  if (target.classList.contains('btn-edit')) {
    enterEditMode(todoItemNode, todoIndex);
    return;
  }
});

// Inline Editing Handler Configuration Subroutines
function enterEditMode(itemNode, index) {
  const textSpan = itemNode.querySelector('.todo-text');
  const editBtn = itemNode.querySelector('.btn-edit');
  const currentText = state.todos[index].text;

  // Swap clean text wrapper into editable live DOM text layout
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = currentText;
  
  itemNode.querySelector('.todo-content-wrapper').replaceChild(input, textSpan);
  editBtn.textContent = 'Save';
  editBtn.className = 'action-btn btn-save';
  input.focus();

  // Save changes on input confirmation blur or enter key press
  function saveChanges() {
    const updatedText = input.value.trim();
    if (updatedText) {
      state.todos[index].text = updatedText;
      syncAppState();
    } else {
      renderTodos(); // Cancel mutation loop and reset
    }
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveChanges();
    if (e.key === 'Escape') renderTodos();
  });

  // Fallback structural override to handle execution bounds click events safely
  editBtn.onclick = (e) => {
    e.stopPropagation();
    saveChanges();
  };
}

// FILTER CONTROLLER Strategy Switch Hook Setup
document.querySelector('.filter-buttons').addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-btn')) return;

  filterButtons.forEach(btn => btn.classList.remove('active'));
  e.target.classList.add('active');

  state.currentFilter = e.target.dataset.filter;
  renderTodos();
});

// XSS Prevention Utility Subroutine
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

// Initial Bootstrapping Run Engine
document.addEventListener('DOMContentLoaded', renderTodos);
