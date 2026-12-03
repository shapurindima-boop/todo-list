'use strict';

const storageKey = 'todo-list.tasks.v1';
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const list = document.querySelector('#tasks');
const empty = document.querySelector('#empty');
const progress = document.querySelector('#progress');
const warning = document.querySelector('#storage-warning');
const template = document.querySelector('#task-template');

const tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(task =>
      task && typeof task.title === 'string' && typeof task.done === 'boolean'
    );
  } catch (error) {
    warning.hidden = error instanceof SyntaxError;
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
}

function updateSummary() {
  const completed = tasks.filter(task => task.done).length;
  progress.textContent = `Выполнено: ${completed} из ${tasks.length}`;
  empty.hidden = tasks.length > 0;
}

function addRow(task) {
  const row = template.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector('input');
  const remove = row.querySelector('button');

  row.querySelector('span').textContent = task.title;
  checkbox.checked = task.done;
  remove.setAttribute('aria-label', `Удалить задачу «${task.title}»`);

  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveTasks();
    updateSummary();
  });

  remove.addEventListener('click', () => {
    const next = row.nextElementSibling ?? row.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    row.remove();
    saveTasks();
    updateSummary();
    (next?.querySelector('button') ?? titleInput).focus();
  });

  list.append(row);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity('Введите название задачи.');
    titleInput.reportValidity();
    return;
  }

  const task = { title, done: false };
  tasks.push(task);
  addRow(task);
  saveTasks();
  updateSummary();
  form.reset();
  titleInput.focus();
});

titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));
tasks.forEach(addRow);
updateSummary();
