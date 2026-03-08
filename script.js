// ==================== DOM ELEMENTS ====================
const taskList = document.getElementById('task-list');
const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const taskTitle = document.getElementById('task-title');
const taskCategory = document.getElementById('task-category');
const taskDeadline = document.getElementById('task-deadline');
const addTaskBtn = document.getElementById('add-task');
const cancelTaskBtn = document.getElementById('cancel-task');
const toggleDarkBtn = document.getElementById('toggle-dark');
const searchInput = document.getElementById('search');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const customCategoryContainer = document.getElementById('custom-category-container');
const customCategoryInput = document.getElementById('custom-category');

// New DOM Elements
const xpText = document.getElementById('xp-text');
const streakText = document.getElementById('streak-text');
const pomodoroContainer = document.getElementById('pomodoro-container');
const pomodoroTime = document.getElementById('pomodoro-time');
const pomodoroStatus = document.getElementById('pomodoro-status');
const pomodoroStartBtn = document.getElementById('pomodoro-start');
const pomodoroPauseBtn = document.getElementById('pomodoro-pause');
const pomodoroResetBtn = document.getElementById('pomodoro-reset');
const quoteContainer = document.getElementById('quote-container');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const priorityModal = document.getElementById('priority-modal');
const achievementsModal = document.getElementById('achievements-modal');
const analyticsModal = document.getElementById('analytics-modal');
const completeSound = document.getElementById('complete-sound');
const taskPriority = document.getElementById('task-priority');
const taskRecurring = document.getElementById('task-recurring');
const recurringOptions = document.getElementById('recurring-options');
const recurringFrequency = document.getElementById('recurring-frequency');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editIndex = null;

// ==================== GAMIFICATION ====================
let userStats = JSON.parse(localStorage.getItem('userStats')) || {
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: null,
    totalTasksCompleted: 0,
    achievements: []
};

const XP_PER_TASK = 10;
const XP_PER_LEVEL = 100;
const ACHIEVEMENTS_LIST = [
    { id: 'first_task', name: '🚀 First Step', desc: 'Complete your first task', icon: '🚀', req: 1 },
    { id: 'ten_tasks', name: '🌟 Rising Star', desc: 'Complete 10 tasks', icon: '🌟', req: 10 },
    { id: 'fifty_tasks', name: '💪 Task Master', desc: 'Complete 50 tasks', icon: '💪', req: 50 },
    { id: 'hundred_tasks', name: '👑 Legend', desc: 'Complete 100 tasks', icon: '👑', req: 100 },
    { id: 'streak_3', name: '🔥 On Fire', desc: '3 day streak', icon: '🔥', req: 3 },
    { id: 'streak_7', name: '💥 Unstoppable', desc: '7 day streak', icon: '💥', req: 7 },
    { id: 'streak_30', name: '🏆 Productivity King', desc: '30 day streak', icon: '🏆', req: 30 },
    { id: 'level_5', name: '⭐ Level Up', desc: 'Reach level 5', icon: '⭐', req: 5 },
    { id: 'level_10', name: '🌈 Supercharged', desc: 'Reach level 10', icon: '🌈', req: 10 }
];

function calculateLevel(xp) {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function addXP(amount) {
    userStats.xp += amount;
    userStats.level = calculateLevel(userStats.xp);
    checkAchievements();
    saveStats();
    updateXPDisplay();
}

function updateXPDisplay() {
    const xpInCurrentLevel = userStats.xp % XP_PER_LEVEL;
    xpText.textContent = `${userStats.xp} XP (Lvl ${userStats.level})`;
}

function updateStreak() {
    const today = new Date().toDateString();
    const lastActive = userStats.lastActiveDate;
    
    if (lastActive !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastActive === yesterday.toDateString()) {
            userStats.streak++;
        } else if (lastActive !== today) {
            userStats.streak = 1;
        }
        userStats.lastActiveDate = today;
        saveStats();
    }
    
    streakText.textContent = userStats.streak === 1 ? '1 day streak' : `${userStats.streak} day streak`;
}

function checkAchievements() {
    const completed = userStats.totalTasksCompleted;
    const streak = userStats.streak;
    const level = userStats.level;
    
    ACHIEVEMENTS_LIST.forEach(ach => {
        if (!userStats.achievements.includes(ach.id)) {
            let earned = false;
            if (ach.id.includes('streak')) earned = streak >= ach.req;
            else if (ach.id.includes('level')) earned = level >= ach.req;
            else earned = completed >= ach.req;
            
            if (earned) {
                userStats.achievements.push(ach.id);
                setTimeout(() => {
                    alert(`🏆 Achievement Unlocked: ${ach.icon} ${ach.name}!\n${ach.desc}`);
                }, 500);
            }
        }
    });
}

function saveStats() {
    localStorage.setItem('userStats', JSON.stringify(userStats));
}

// ==================== POMODORO TIMER ====================
let pomodoroInterval = null;
let pomodoroTimeLeft = 25 * 60;
let pomodoroRunning = false;

function updatePomodoroDisplay() {
    const hours = Math.floor(pomodoroTimeLeft / 3600);
    const mins = Math.floor((pomodoroTimeLeft % 3600) / 60);
    const secs = pomodoroTimeLeft % 60;
    
    if (hours > 0) {
        pomodoroTime.textContent = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
        pomodoroTime.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
}

function startPomodoro() {
    if (pomodoroRunning) return;
    pomodoroRunning = true;
    pomodoroStartBtn.classList.add('hidden');
    pomodoroPauseBtn.classList.remove('hidden');
    pomodoroStatus.textContent = '▶️ Focus Time';
    
    pomodoroInterval = setInterval(() => {
        pomodoroTimeLeft--;
        updatePomodoroDisplay();
        
        if (pomodoroTimeLeft <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroRunning = false;
            pomodoroStartBtn.classList.remove('hidden');
            pomodoroPauseBtn.classList.add('hidden');
            
            if (Notification.permission === 'granted') {
                new Notification('Pomodoro Complete!', {
                    body: 'Great focus session! Take a break. 🎉',
                    icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827504.png'
                });
            }
            alert('🧠 Pomodoro Complete! Time for a break!');
        }
    }, 1000);
}

function pausePomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    pomodoroStartBtn.classList.remove('hidden');
    pomodoroPauseBtn.classList.add('hidden');
    pomodoroStatus.textContent = '⏸️ Paused';
}

function resetPomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    pomodoroTimeLeft = 25 * 60;
    updatePomodoroDisplay();
    pomodoroStartBtn.classList.remove('hidden');
    pomodoroPauseBtn.classList.add('hidden');
    pomodoroStatus.textContent = '▶️ Focus Time';
}

// Customize Pomodoro Time - click on timer to set custom time
function customizePomodoroTime() {
    if (pomodoroRunning) return;
    
    const currentMins = Math.floor(pomodoroTimeLeft / 60);
    const input = prompt('Enter time as HH:MM:SS or just minutes:\nExamples: 01:30:00', formatTimeForInput(pomodoroTimeLeft));
    
    if (input === null || input === '') return;
    
    // Parse the input
    let totalSeconds = 0;
    
    if (input.includes(':')) {
        // Format: HH:MM:SS or MM:SS
        const parts = input.split(':').map(p => parseInt(p) || 0);
        if (parts.length === 3) {
            // HH:MM:SS
            totalSeconds = (parts[0] * 3600) + (parts[1] * 60) + parts[2];
        } else if (parts.length === 2) {
            // MM:SS
            totalSeconds = (parts[0] * 60) + parts[1];
        }
    } else {
        // Just minutes
        const mins = parseInt(input);
        if (!isNaN(mins) && mins > 0) {
            totalSeconds = mins * 60;
        }
    }
    
    if (totalSeconds > 0) {
        pomodoroTimeLeft = totalSeconds;
        updatePomodoroDisplay();
    }
}

// Format time for input prompt
function formatTimeForInput(seconds) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return mins.toString();
}

// Expose customize function to global scope
window.customizePomodoroTime = customizePomodoroTime;

// ==================== MOTIVATIONAL QUOTES ====================
const QUOTES = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Your limitation—it's only your imagination.", author: "Unknown" },
    { text: "Great things never come from comfort zones.", author: "Unknown" },
    { text: "Dream it. Wish it. Do it.", author: "Unknown" },
    { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
    { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
    { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
    { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
    { text: "Little things make big days.", author: "Unknown" },
    { text: "It's going to be hard, but hard does not mean impossible.", author: "Unknown" },
    { text: "Don't wait for opportunity. Create it.", author: "Unknown" },
    { text: "Sometimes we're tested not to show our weaknesses, but to discover our strengths.", author: "Unknown" },
    { text: "The key to success is to focus on goals, not obstacles.", author: "Unknown" },
    { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
    { text: "Great things never come from comfort zones.", author: "Unknown" }
    
];

function showRandomQuote() {
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    quoteText.textContent = `"${quote.text}"`;
    quoteAuthor.textContent = `- ${quote.author}`;
    quoteContainer.classList.remove('hidden');
}

// ==================== SOUND EFFECTS ====================
function playCompleteSound() {
    completeSound.currentTime = 0;
    completeSound.volume = 0.3;
    completeSound.play().catch(e => console.log('Sound play failed:', e));
}

// ==================== PRIORITY MATRIX ====================
function renderPriorityMatrix() {
    const urgent = document.getElementById('priority-urgent');
    const schedule = document.getElementById('priority-schedule');
    const delegate = document.getElementById('priority-delegate');
    const eliminate = document.getElementById('priority-eliminate');
    
    urgent.innerHTML = '';
    schedule.innerHTML = '';
    delegate.innerHTML = '';
    eliminate.innerHTML = '';
    
    tasks.filter(t => !t.completed).forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = 'p-2 bg-white dark:bg-gray-600 rounded text-sm cursor-pointer hover:opacity-80';
        taskEl.textContent = task.title;
        
        if (task.priority === 'high') {
            urgent.appendChild(taskEl);
        } else if (task.deadline && new Date(task.deadline) > new Date(Date.now() + 24*60*60*1000)) {
            schedule.appendChild(taskEl);
        } else if (task.priority === 'medium') {
            delegate.appendChild(taskEl);
        } else {
            eliminate.appendChild(taskEl);
        }
    });
}

// ==================== ACHIEVEMENTS ====================
function renderAchievements() {
    const list = document.getElementById('achievements-list');
    list.innerHTML = '';
    
    ACHIEVEMENTS_LIST.forEach(ach => {
        const earned = userStats.achievements.includes(ach.id);
        const div = document.createElement('div');
        div.className = `p-3 rounded-lg flex items-center gap-3 ${earned ? 'bg-yellow-100 dark:bg-yellow-900' : 'bg-gray-100 dark:bg-gray-700 opacity-50'}`;
        div.innerHTML = `
            <span class="text-2xl">${ach.icon}</span>
            <div>
                <div class="font-bold ${earned ? 'text-yellow-700 dark:text-yellow-300' : 'text-gray-500'}">${ach.name}</div>
                <div class="text-sm ${earned ? 'text-gray-600 dark:text-gray-400' : 'text-gray-400'}">${ach.desc}</div>
            </div>
            ${earned ? '<span class="ml-auto text-green-500">✅</span>' : ''}
        `;
        list.appendChild(div);
    });
}

// ==================== ANALYTICS ====================
function renderAnalytics() {
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    
    document.getElementById('total-tasks').textContent = total;
    document.getElementById('completed-tasks').textContent = completed;
    document.getElementById('avg-per-day').textContent = userStats.totalTasksCompleted / Math.max(1, userStats.streak || 1);
    document.getElementById('best-streak').textContent = userStats.streak;
    
    // Weekly chart
    const weeklyBars = document.getElementById('weekly-bars');
    weeklyBars.innerHTML = '';
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dayName = days[date.getDay()];
        
        // Simulate data (in real app, track daily completions)
        const height = Math.random() * 80 + 20;
        
        const bar = document.createElement('div');
        bar.className = 'flex flex-col items-center gap-1';
        bar.innerHTML = `
            <div class="w-8 bg-purple-500 rounded-t" style="height: ${height}px"></div>
            <span class="text-xs text-gray-600 dark:text-gray-400">${dayName}</span>
        `;
        weeklyBars.appendChild(bar);
    }
}

// ==================== CUSTOM CATEGORY ====================
taskCategory.addEventListener('change', () => {
    if (taskCategory.value === 'others') {
        customCategoryContainer.classList.remove('hidden');
        customCategoryInput.required = true;
    } else {
        customCategoryContainer.classList.add('hidden');
        customCategoryInput.required = false;
        customCategoryInput.value = '';
    }
});

// Recurring checkbox
taskRecurring.addEventListener('change', () => {
    if (taskRecurring.checked) {
        recurringOptions.classList.remove('hidden');
    } else {
        recurringOptions.classList.add('hidden');
    }
});

// ==================== TASK RENDERING ====================
function renderTasks() {
    const filter = searchInput.value.toLowerCase();
    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(filter) ||
        task.category.toLowerCase().includes(filter)
    );
    
    const activeTasks = filteredTasks.filter(t => !t.completed);
    const completedTasks = filteredTasks.filter(t => t.completed);
    
    const completed = tasks.filter(task => task.completed).length;
    progressBar.value = tasks.length ? (completed / tasks.length) * 100 : 0;
    progressText.textContent = `${Math.round(progressBar.value)}% Complete (${completed}/${tasks.length} tasks)`;

    // Render active tasks
    taskList.innerHTML = '';
    activeTasks.forEach((task, index) => {
        const taskEl = document.createElement('div');
        
        // Priority color
        let priorityColor = 'border-l-4 border-gray-300';
        if (task.priority === 'high') priorityColor = 'border-l-4 border-red-500';
        else if (task.priority === 'medium') priorityColor = 'border-l-4 border-yellow-500';
        else priorityColor = 'border-l-4 border-green-500';
        
        taskEl.className = `flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm transition-all ${priorityColor}`;
        
        // Recurring icon
        const recurringIcon = task.recurring ? ' 🔄' : '';
        
        taskEl.innerHTML = `
            <div class="flex items-center gap-4">
                <input type="checkbox" onclick="toggleComplete(${tasks.indexOf(task)})">
                <div>
                    <strong class="text-gray-800 dark:text-gray-100">${task.title}${recurringIcon}</strong>
                    <span class="category-tag ${task.category.toLowerCase()} ml-2">${task.category}</span>
                    ${task.priority !== 'medium' ? `<span class="ml-1 text-xs">${task.priority === 'high' ? '🔴' : '🟢'}</span>` : ''}
                    ${task.deadline ? `<small class="block text-gray-600 dark:text-gray-400">Due: ${new Date(task.deadline).toLocaleString()}</small>` : ''}
                </div>
            </div>
            <div class="flex gap-2">
                <button onclick="editTask(${tasks.indexOf(task)})" class="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors">Edit</button>
                <button onclick="deleteTask(${tasks.indexOf(task)})" class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">Delete</button>
            </div>
        `;
        taskList.appendChild(taskEl);
    });
    
    // Render completed tasks section
    const completedSection = document.getElementById('completed-section');
    const completedList = document.getElementById('completed-list');
    
    if (completedTasks.length > 0) {
        completedSection.classList.remove('hidden');
        completedList.innerHTML = '';
        
        completedTasks.forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm task-completed opacity-60';
            taskEl.innerHTML = `
                <div class="flex items-center gap-4">
                    <input type="checkbox" checked onclick="toggleComplete(${tasks.indexOf(task)})">
                    <div>
                        <strong class="text-gray-800 dark:text-gray-100 line-through">${task.title}</strong>
                        <span class="category-tag ${task.category.toLowerCase()} ml-2">${task.category}</span>
                    </div>
                </div>
                <button onclick="deleteTask(${tasks.indexOf(task)})" class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors">Delete</button>
            `;
            completedList.appendChild(taskEl);
        });
    } else {
        completedSection.classList.add('hidden');
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

function toggleComplete(index) {
    const wasCompleted = tasks[index].completed;
    tasks[index].completed = !tasks[index].completed;
    
    if (tasks[index].completed && !wasCompleted) {
        // Task just completed!
        playCompleteSound();
        addXP(XP_PER_TASK);
        userStats.totalTasksCompleted++;
        updateStreak();
        showRandomQuote();
        
        // Show "Well Done!" notification
        if (Notification.permission === 'granted') {
            new Notification('Well Done! 🎉', {
                body: `You completed: "${tasks[index].title}"`,
                icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827504.png'
            });
        } else {
            alert(`Well Done! 🎉 You completed: "${tasks[index].title}"`);
        }
        
        // Handle recurring tasks
        if (tasks[index].recurring) {
            const newTask = { ...tasks[index] };
            newTask.completed = false;
            newTask.notified = false;
            
            const deadline = new Date();
            if (tasks[index].recurringFrequency === 'daily') {
                deadline.setDate(deadline.getDate() + 1);
            } else if (tasks[index].recurringFrequency === 'weekly') {
                deadline.setDate(deadline.getDate() + 7);
            } else {
                deadline.setMonth(deadline.getMonth() + 1);
            }
            newTask.deadline = deadline.toISOString().slice(0, 16);
            tasks.push(newTask);
        }
    } else if (!tasks[index].completed && wasCompleted) {
        // Uncompleted - remove XP
        addXP(-XP_PER_TASK);
        userStats.totalTasksCompleted = Math.max(0, userStats.totalTasksCompleted - 1);
    }
    
    saveTasks();
    checkAchievements();
}

function editTask(index) {
    editIndex = index;
    const task = tasks[index];
    taskTitle.value = task.title;
    taskCategory.value = ['work', 'personal', 'others'].includes(task.category.toLowerCase()) ? task.category.toLowerCase() : 'others';
    if (taskCategory.value === 'others') {
        customCategoryContainer.classList.remove('hidden');
        customCategoryInput.value = task.category;
        customCategoryInput.required = true;
    } else {
        customCategoryContainer.classList.add('hidden');
        customCategoryInput.value = '';
        customCategoryInput.required = false;
    }
    taskDeadline.value = task.deadline || '';
    taskPriority.value = task.priority || 'medium';
    taskRecurring.checked = task.recurring || false;
    if (task.recurring) {
        recurringOptions.classList.remove('hidden');
        recurringFrequency.value = task.recurringFrequency || 'daily';
    } else {
        recurringOptions.classList.add('hidden');
    }
    taskModal.classList.remove('hidden');
}

function deleteTask(index) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks.splice(index, 1);
        saveTasks();
    }
}

// ==================== EVENT LISTENERS ====================
addTaskBtn.addEventListener('click', () => {
    editIndex = null;
    taskForm.reset();
    customCategoryContainer.classList.add('hidden');
    customCategoryInput.required = false;
    recurringOptions.classList.add('hidden');
    taskPriority.value = 'medium';
    taskModal.classList.remove('hidden');
});

cancelTaskBtn.addEventListener('click', () => {
    taskModal.classList.add('hidden');
});

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = taskTitle.value.trim();
    let category = taskCategory.value;
    if (category === 'others') {
        category = customCategoryInput.value.trim() || 'others';
    }
    const deadline = taskDeadline.value;
    const priority = taskPriority.value;
    const recurring = taskRecurring.checked;
    const recurringFrequencyValue = recurringFrequency.value;

    if (editIndex !== null) {
        tasks[editIndex] = { ...tasks[editIndex], title, category, deadline, priority, recurring, recurringFrequency: recurringFrequencyValue, notified: false };
    } else {
        tasks.push({ title, category, deadline, priority, recurring, recurringFrequency: recurringFrequencyValue, completed: false, notified: false });
    }
    saveTasks();
    taskModal.classList.add('hidden');
});

toggleDarkBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('darkMode', document.body.classList.contains('dark'));
});

searchInput.addEventListener('input', renderTasks);

// Keyboard shortcut - Ctrl+Enter to quick add
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        addTaskBtn.click();
    }
});

// Auto dark mode
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.body.classList.add('dark');
    localStorage.setItem('darkMode', 'true');
}

// Pomodoro controls
document.getElementById('toggle-pomodoro').addEventListener('click', () => {
    pomodoroContainer.classList.toggle('hidden');
});

pomodoroStartBtn.addEventListener('click', startPomodoro);
pomodoroPauseBtn.addEventListener('click', pausePomodoro);
pomodoroResetBtn.addEventListener('click', resetPomodoro);

// Clear all completed tasks
document.getElementById('clear-completed').addEventListener('click', () => {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
    }
});

document.getElementById('pomodoro-increase').addEventListener('click', () => {
    if (!pomodoroRunning) {
        pomodoroTimeLeft += 60;
        updatePomodoroDisplay();
    }
});

document.getElementById('pomodoro-decrease').addEventListener('click', () => {
    if (!pomodoroRunning && pomodoroTimeLeft > 60) {
        pomodoroTimeLeft -= 60;
        updatePomodoroDisplay();
    }
});

// Modal controls
document.getElementById('show-priority').addEventListener('click', () => {
    renderPriorityMatrix();
    priorityModal.classList.remove('hidden');
});

document.getElementById('close-priority').addEventListener('click', () => {
    priorityModal.classList.add('hidden');
});

document.getElementById('show-achievements').addEventListener('click', () => {
    renderAchievements();
    achievementsModal.classList.remove('hidden');
});

document.getElementById('close-achievements').addEventListener('click', () => {
    achievementsModal.classList.add('hidden');
});

document.getElementById('show-analytics').addEventListener('click', () => {
    renderAnalytics();
    analyticsModal.classList.remove('hidden');
});

document.getElementById('close-analytics').addEventListener('click', () => {
    analyticsModal.classList.add('hidden');
});

// Close modals on outside click
[priorityModal, achievementsModal, analyticsModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
});

// Notification permission
if ('Notification' in window && Notification.permission !== 'granted') {
    Notification.requestPermission();
}

// ==================== INITIALIZATION ====================
function checkDeadlines() {
    const now = new Date();
    tasks.forEach((task, index) => {
        if (task.deadline && !task.notified && !task.completed) {
            const deadlineDate = new Date(task.deadline);
            if (deadlineDate <= now) {
                if (Notification.permission === 'granted') {
                    new Notification('Task Reminder', {
                        body: `Time to: ${task.title}`,
                        icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827504.png'
                    });
                } else {
                    alert(`Reminder: Time to do "${task.title}"`);
                }
                tasks[index].notified = true;
                saveTasks();
            }
        }
    });
}

// Initialize
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark');
}

updateXPDisplay();
updateStreak();
renderTasks();
checkDeadlines();
setInterval(checkDeadlines, 30000);

// Show quote on first load
if (!localStorage.getItem('quoteShownToday')) {
    showRandomQuote();
    localStorage.setItem('quoteShownToday', 'true');
}

// Expose functions to global scope
window.toggleComplete = toggleComplete;
window.editTask = editTask;
window.deleteTask = deleteTask;

