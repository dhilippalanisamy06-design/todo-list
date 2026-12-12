const STORAGE_KEY = "dhilipTasks";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

let tasks = loadTasks();
let currentFilter = "all";

// Load saved tasks
function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

// Save tasks
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Add task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") return;

    const task = {
        id: Date.now().toString() + Math.random(),
        title: title,
        completed: false
    };

    tasks.unshift(task);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskInput.focus();
});

// Complete task
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            task.completed = !task.completed;
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Clear completed tasks
document.getElementById("clearCompleted")
    .addEventListener("click", function() {

        tasks = tasks.filter(task => !task.completed);

        saveTasks();
        renderTasks();
    });

// Filter tasks
document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(btn => {
            btn.classList.toggle(
                "active",
                btn.dataset.filter === currentFilter
            );
        });

        renderTasks();
    });
});

// Get filtered tasks
function getVisibleTasks() {
    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}

// Update dashboard
function renderTasks() {

    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;

    const percentage = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    document.getElementById("totalCount").textContent = tasks.length;
    document.getElementById("activeCount").textContent = active;
    document.getElementById("completedCount").textContent = completed;

    document.getElementById("progressPercent").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("taskSummary").textContent =
        tasks.length + (tasks.length === 1 ? " task" : " tasks");

    document.getElementById("remainingText").textContent =
        active + (active === 1 ? " task remaining" : " tasks remaining");

    taskList.replaceChildren();

    const visibleTasks = getVisibleTasks();

    emptyMessage.hidden = visibleTasks.length > 0;

    if (visibleTasks.length === 0) {
        emptyMessage.textContent = tasks.length === 0
            ? "No tasks available. Add your first task!"
            : "No tasks in this category.";
    }

    visibleTasks.forEach(task => {

        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.title;

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = task.completed
            ? "Completed"
            : "In Progress";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        li.append(checkbox, span, status, deleteButton);

        taskList.appendChild(li);
    });
}

// Display current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Initial dashboard display
renderTasks();