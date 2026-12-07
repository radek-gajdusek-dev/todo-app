/** @type {HTMLInputElement} */
const inputAddTask = document.querySelector('.add-task-input');

/** @type {HTMLFormElement} */
const formAddTask = document.querySelector('.task-manager form');

/** @type {HTMLUListElement} */
const taskList = document.querySelector('.task-list');

/** @type {HTMLParagraphElement} */
const taskCount = document.querySelector('.tasks-count');

let nextTaskId = 4;

function createTaskItem(taskText) {
    const taskId = `task-${nextTaskId}`;

    const taskItem = document.createElement('li');
    taskItem.classList.add('task-item');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = taskId;
    checkbox.id = taskId;

    const label = document.createElement('label');
    label.setAttribute('for', taskId);

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.type = 'button';
    deleteButton.classList.add('btn', 'btn-delete-task');
    deleteButton.ariaLabel = `Delete ${taskText}`;

    label.textContent = taskText;

    taskItem.append(checkbox, label, deleteButton);

    nextTaskId++;

    return taskItem;
}

function updateTaskStats() {
    const totalTaskCount = taskList.children.length;

    if (totalTaskCount === 0) {
        taskCount.textContent = 'No tasks yet.';
        taskCount.classList.remove('all-completed');
        return;
    }

    const completedTaskCount = taskList.querySelectorAll('input[type="checkbox"]:checked').length;
    const taskWord = totalTaskCount === 1 ? 'task' : 'tasks';
    const allTasksCompleted = totalTaskCount === completedTaskCount;

    taskCount.textContent = allTasksCompleted ? 'All tasks are completed' 
    : `${completedTaskCount} of ${totalTaskCount} ${taskWord} completed.`;

    taskCount.classList.toggle('all-completed', allTasksCompleted);
}

function addTask(taskText) {
    const taskItem = createTaskItem(taskText);

    taskList.prepend(taskItem);

    updateTaskStats();
}

function deleteTask(taskItem) {
    taskItem.remove();

    updateTaskStats();
}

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

    addTask(taskText);

    inputAddTask.value = '';
    inputAddTask.focus();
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

    if (!taskItem) {
        return;
    }

    deleteTask(taskItem);
});

taskList.addEventListener('change', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    if (event.target.matches('input[type="checkbox"]')) {
        updateTaskStats();
    }
});