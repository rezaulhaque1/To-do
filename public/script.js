// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Global state
let currentUser = null;
let authToken = localStorage.getItem('authToken');
let tasks = [];
let currentFilter = 'all';
let currentPriorityFilter = '';
let currentSortBy = 'createdAt';

// DOM Elements
const authForms = document.getElementById('authForms');
const mainApp = document.getElementById('mainApp');
const userInfo = document.getElementById('userInfo');
const username = document.getElementById('username');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const taskForm = document.getElementById('taskForm');
const tasksList = document.getElementById('tasksList');
const loading = document.getElementById('loading');
const toast = document.getElementById('toast');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    if (authToken) {
        checkAuthStatus();
    } else {
        showAuthForms();
    }
}

function setupEventListeners() {
    // Auth tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.dataset.tab;
            switchTab(tab);
        });
    });

    // Auth forms
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);
    logoutBtn.addEventListener('click', handleLogout);

    // Task form
    taskForm.addEventListener('submit', handleCreateTask);

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            currentFilter = e.target.dataset.filter;
            updateFilterButtons();
            renderTasks();
        });
    });

    document.getElementById('priorityFilter').addEventListener('change', (e) => {
        currentPriorityFilter = e.target.value;
        renderTasks();
    });

    document.getElementById('sortBy').addEventListener('change', (e) => {
        currentSortBy = e.target.value;
        renderTasks();
    });
}

// Auth Functions
async function checkAuthStatus() {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            showMainApp();
            loadTasks();
            loadAnalytics();
        } else {
            localStorage.removeItem('authToken');
            showAuthForms();
        }
    } catch (error) {
        console.error('Auth check error:', error);
        localStorage.removeItem('authToken');
        showAuthForms();
    } finally {
        hideLoading();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            showMainApp();
            loadTasks();
            loadAnalytics();
            showToast('Login successful!', 'success');
        } else {
            showToast(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Login failed', 'error');
    } finally {
        hideLoading();
    }
}

async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            authToken = data.token;
            currentUser = data.user;
            localStorage.setItem('authToken', authToken);
            showMainApp();
            loadTasks();
            loadAnalytics();
            showToast('Account created successfully!', 'success');
        } else {
            showToast(data.error || 'Signup failed', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showToast('Signup failed', 'error');
    } finally {
        hideLoading();
    }
}

function handleLogout() {
    localStorage.removeItem('authToken');
    authToken = null;
    currentUser = null;
    tasks = [];
    showAuthForms();
    showToast('Logged out successfully', 'info');
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

    if (tab === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
    }
}

// UI Functions
function showAuthForms() {
    authForms.style.display = 'block';
    mainApp.style.display = 'none';
    userInfo.style.display = 'none';
}

function showMainApp() {
    authForms.style.display = 'none';
    mainApp.style.display = 'block';
    userInfo.style.display = 'flex';
    username.textContent = currentUser.username;
}

function showLoading() {
    loading.style.display = 'flex';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showToast(message, type = 'info') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Task Functions
async function loadTasks() {
    try {
        const params = new URLSearchParams();
        if (currentFilter !== 'all') {
            params.append('completed', currentFilter === 'completed');
        }
        if (currentPriorityFilter) {
            params.append('priority', currentPriorityFilter);
        }
        params.append('sortBy', currentSortBy);
        params.append('sortOrder', 'desc');

        const response = await fetch(`${API_BASE_URL}/tasks?${params}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            tasks = data.tasks;
            renderTasks();
        }
    } catch (error) {
        console.error('Load tasks error:', error);
        showToast('Failed to load tasks', 'error');
    }
}

async function handleCreateTask(e) {
    e.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    const dueDate = document.getElementById('taskDueDate').value;
    const tags = document.getElementById('taskTags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag);

    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                title,
                description,
                priority,
                dueDate: dueDate || undefined,
                tags
            })
        });

        const data = await response.json();

        if (response.ok) {
            taskForm.reset();
            loadTasks();
            loadAnalytics();
            showToast('Task created successfully!', 'success');
        } else {
            showToast(data.error || 'Failed to create task', 'error');
        }
    } catch (error) {
        console.error('Create task error:', error);
        showToast('Failed to create task', 'error');
    } finally {
        hideLoading();
    }
}

async function toggleTaskCompletion(taskId) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            loadTasks();
            loadAnalytics();
        }
    } catch (error) {
        console.error('Toggle task error:', error);
        showToast('Failed to update task', 'error');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            loadTasks();
            loadAnalytics();
            showToast('Task deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Delete task error:', error);
        showToast('Failed to delete task', 'error');
    }
}

async function rateTask(taskId, rating) {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/rate`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ rating })
        });

        if (response.ok) {
            loadTasks();
        }
    } catch (error) {
        console.error('Rate task error:', error);
        showToast('Failed to rate task', 'error');
    }
}

// Analytics Functions
async function loadAnalytics() {
    try {
        const response = await fetch(`${API_BASE_URL}/tasks/analytics/summary`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            updateAnalytics(data.analytics);
        }
    } catch (error) {
        console.error('Load analytics error:', error);
    }
}

function updateAnalytics(analytics) {
    document.getElementById('totalTasks').textContent = analytics.totalTasks;
    document.getElementById('completedTasks').textContent = analytics.completedTasks;
    document.getElementById('pendingTasks').textContent = analytics.pendingTasks;
    document.getElementById('completionRate').textContent = `${analytics.completionRate}%`;
}

// Rendering Functions
function renderTasks() {
    const filteredTasks = filterTasks();
    const sortedTasks = sortTasks(filteredTasks);
    
    tasksList.innerHTML = sortedTasks.map(task => createTaskHTML(task)).join('');
    
    // Add event listeners to task elements
    sortedTasks.forEach(task => {
        const taskElement = document.querySelector(`[data-task-id="${task._id}"]`);
        if (taskElement) {
            // Complete button
            const completeBtn = taskElement.querySelector('.complete-btn');
            if (completeBtn) {
                completeBtn.addEventListener('click', () => toggleTaskCompletion(task._id));
            }

            // Delete button
            const deleteBtn = taskElement.querySelector('.delete-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => deleteTask(task._id));
            }

            // Rating stars
            const stars = taskElement.querySelectorAll('.star');
            stars.forEach((star, index) => {
                star.addEventListener('click', () => rateTask(task._id, index + 1));
            });
        }
    });
}

function filterTasks() {
    let filtered = tasks;

    // Filter by completion status
    if (currentFilter === 'completed') {
        filtered = filtered.filter(task => task.completed);
    } else if (currentFilter === 'pending') {
        filtered = filtered.filter(task => !task.completed);
    }

    // Filter by priority
    if (currentPriorityFilter) {
        filtered = filtered.filter(task => task.priority === currentPriorityFilter);
    }

    return filtered;
}

function sortTasks(tasks) {
    return tasks.sort((a, b) => {
        switch (currentSortBy) {
            case 'dueDate':
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            case 'priority':
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'title':
                return a.title.localeCompare(b.title);
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });
}

function createTaskHTML(task) {
    const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '';
    const tags = task.tags && task.tags.length > 0 
        ? task.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')
        : '';

    const stars = Array.from({ length: 5 }, (_, i) => 
        `<i class="star ${i < (task.rating || 0) ? 'active' : ''}" data-rating="${i + 1}">★</i>`
    ).join('');

    return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task._id}">
            <div class="task-header">
                <div>
                    <div class="task-title">${task.title}</div>
                    ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                </div>
                <div class="task-actions">
                    <div class="task-rating">
                        ${stars}
                    </div>
                    <button class="btn btn-${task.completed ? 'secondary' : 'success'} complete-btn">
                        <i class="fas fa-${task.completed ? 'undo' : 'check'}"></i>
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn btn-danger delete-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="task-meta">
                <span class="task-priority ${task.priority}">${task.priority}</span>
                ${dueDate ? `<span class="task-due-date"><i class="fas fa-calendar"></i> ${dueDate}</span>` : ''}
                ${tags ? `<div class="task-tags">${tags}</div>` : ''}
            </div>
        </div>
    `;
}

function updateFilterButtons() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${currentFilter}"]`).classList.add('active');
} 