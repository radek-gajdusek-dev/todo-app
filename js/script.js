/** @type {HTMLInputElement} */
const inputAddTask = document.querySelector('.add-task-input');

/** @type {HTMLFormElement} */
const formAddTask = document.querySelector('.task-manager form');

/** @type {HTMLUListElement} */
const taskList = document.querySelector('.task-list');

/** @type {HTMLParagraphElement} */
const taskCount = document.querySelector('.tasks-count');

let tasks = [];

let nextTaskId = 1;
let isSavingAllowed = true;

function createTaskItem(task) {
    const taskId = `task-${task.id}`;

    const taskItem = document.createElement('li');
    taskItem.classList.add('task-item');
    taskItem.dataset.taskId = String(task.id);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = taskId;
    checkbox.id = taskId;
    checkbox.checked = task.completed;

    const label = document.createElement('label');
    label.setAttribute('for', taskId);

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.type = 'button';
    deleteButton.classList.add('btn', 'btn-delete-task');
    deleteButton.ariaLabel = `Delete ${task.title}`;

    label.textContent = task.title;

    taskItem.append(checkbox, label, deleteButton);

    return taskItem;
}

function updateTaskStats() {
    const totalTaskCount = tasks.length;

    if (totalTaskCount === 0) {
        taskCount.textContent = 'No tasks yet.';
        taskCount.classList.remove('all-completed');
        return;
    }

    const completedTaskCount = tasks.filter((task) => {
        return task.completed;
    }).length;

    const taskWord = totalTaskCount === 1 ? 'task' : 'tasks';
    const allTasksCompleted = totalTaskCount === completedTaskCount;

    taskCount.textContent = allTasksCompleted ? 'All tasks are completed' 
    : `${completedTaskCount} of ${totalTaskCount} ${taskWord} completed.`;

    taskCount.classList.toggle('all-completed', allTasksCompleted);
}

function addTask(taskText) {
    const newTask = {
        id: nextTaskId,
        title: taskText,
        completed: false
    };

    tasks.unshift(newTask);
    nextTaskId++;

    const areTasksSaved = saveTasks();

    if (!areTasksSaved) {
        tasks.shift();
        nextTaskId--;
        return false;
    }

    renderTasks(tasks);
    updateTaskStats();

    return true;
}

function deleteTask(taskId) {
    const previousTasks = tasks;

    tasks = tasks.filter((task) => {
        return task.id !== taskId;
    });

    const areTasksSaved = saveTasks();

    if (!areTasksSaved) {
        tasks = previousTasks;
        return;
    }

    renderTasks(tasks);
    updateTaskStats();
}

function renderTasks(tasksToRender) {
    taskList.replaceChildren();

    tasksToRender.forEach((task) => {
        taskList.append(createTaskItem(task));
    });
}

function updateTaskCompletion(taskId, isCompleted) {
    const foundTask = tasks.find((task) => {
        return task.id === taskId;
    });

    if (!foundTask) {
        return false;
    }

    const previousCompleted = foundTask.completed;

    foundTask.completed = isCompleted;

    const areTasksSaved = saveTasks();

    if (!areTasksSaved) {
        foundTask.completed = previousCompleted;
        return false;
    }

    updateTaskStats();

    return true;
}

function saveTasks() {
    if (!isSavingAllowed) {
            window.alert("Task changes are disabled because the saved tasks could not be loaded.");
            return false;
    }

    try {
        const appState = {
            tasks,
            nextTaskId
        };

        localStorage.setItem('todoApp', JSON.stringify(appState));

        return true;
    } catch (error) {
        console.error("Failed to save tasks: ", error.message);
        window.alert("Unable to save tasks.");
        return false;
    }
}

function loadTasks() {
    try {
        const storedData = localStorage.getItem('todoApp');

        if (storedData === null) {
            return;
        }

        const currentState = JSON.parse(storedData);

        if (!currentState) {
            throw new Error("JSON data is not in a valid state for this application.");
        }

        if (!Array.isArray(currentState.tasks)) {
            throw new Error("Stored tasks must be an array.");
        }

        if (!Number.isInteger(currentState.nextTaskId) || currentState.nextTaskId <= 0) {
            throw new Error("Next task ID must be a positive integer.");
        }

        const areTasksValid = currentState.tasks.every((task) => {
            if (typeof task !== "object" || !task || Array.isArray(task)) {
                return false;
            }

            if (!Number.isInteger(task.id) || task.id <= 0) {
                return false;
            }

            if (typeof task.title !== "string" || task.title.trim() === "") {
                return false;
            }

            if (typeof task.completed !== "boolean") {
                return false;
            }

            return true;
        });

        if (!areTasksValid) {
            throw new Error("One or more stored tasks are invalid.");
        }

        const uniqueIds = new Set();

        currentState.tasks.forEach((task) => {
            uniqueIds.add(task.id);
        });

        if (uniqueIds.size !== currentState.tasks.length) {
            throw new Error("Duplicate task IDs detected.");
        }

        const isNextTaskIdValid = currentState.tasks.every((task) => {
            return currentState.nextTaskId > task.id;
        });

        if (!isNextTaskIdValid) {
            throw new Error("Next task ID must be greater than all existing task IDs.");
        }

        tasks = currentState.tasks;
        nextTaskId = currentState.nextTaskId;
    } catch (error) {
        isSavingAllowed = false;

        console.error("Failed to load saved tasks: ", error.message);
        window.alert("Unable to load saved tasks.");
    }
}

loadTasks();
renderTasks(tasks);
updateTaskStats();

formAddTask.addEventListener('submit', (event) => {
    event.preventDefault();

    const taskText = inputAddTask.value.trim();

    if (!taskText) {
        alert('You did not enter a valid task name.');
        inputAddTask.value = '';
        inputAddTask.focus();
        return;
    }

    const wasTaskAdded = addTask(taskText);

    inputAddTask.focus();

    if (!wasTaskAdded) {
        return;
    }

    inputAddTask.value = '';
});

taskList.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const deleteButton = event.target.closest('.btn-delete-task');

    if (!deleteButton) {
        return;
    }

    const taskItem = deleteButton.closest('.task-item');

    if (!(taskItem instanceof HTMLLIElement)) {
        return;
    }

    const taskId = Number(taskItem.dataset.taskId);

    deleteTask(taskId);
});

taskList.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement)) {
        return;
    }

    if (event.target.type !== 'checkbox') {
        return;
    }

    const taskItem = event.target.closest('.task-item');

    if (!(taskItem instanceof HTMLLIElement)) {
        return;
    }

    const taskId = Number(taskItem.dataset.taskId);
    const isCompleted = event.target.checked;

    const isTaskUpdated = updateTaskCompletion(taskId, isCompleted);

    if (!isTaskUpdated) {
        event.target.checked = !isCompleted;
    }
});