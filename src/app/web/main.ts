import { exportQuestionsToCsv, importQuestionsFromCsv } from '../../shared/csv.ts';
import { HashTable } from '../../shared/structures/hash-table.ts';
import { Queue } from '../../shared/structures/queue.ts';
import { Stack } from '../../shared/structures/stack.ts';

type ItemEntry = {
  id: number;
  title: string;
};

type Snapshot = ItemEntry[];

type ToastNotice = {
  id: number;
  text: string;
};

const undoStack = new Stack<Snapshot>();
const redoStack = new Stack<Snapshot>();
const notificationQueue = new Queue<ToastNotice>();
let questionIndex = new HashTable<ItemEntry>();

let items: ItemEntry[] = [];
let nextId = 1;
let nextToastId = 1;
let activeToast: ToastNotice | null = null;
let toastTimer: ReturnType<typeof setTimeout> | null = null;

const form = document.querySelector<HTMLFormElement>('#task-form');
const input = document.querySelector<HTMLInputElement>('#task-title');
const list = document.querySelector<HTMLUListElement>('#task-list');
const countEl = document.querySelector<HTMLSpanElement>('#task-count');
const emptyEl = document.querySelector<HTMLParagraphElement>('#empty-state');
const errorEl = document.querySelector<HTMLParagraphElement>('#form-error');
const undoBtn = document.querySelector<HTMLButtonElement>('#undo-btn');
const redoBtn = document.querySelector<HTMLButtonElement>('#redo-btn');
const statusEl = document.querySelector<HTMLParagraphElement>('#history-status');
const lookupInput = document.querySelector<HTMLInputElement>('#lookup-id');
const lookupBtn = document.querySelector<HTMLButtonElement>('#lookup-btn');
const lookupResultEl = document.querySelector<HTMLParagraphElement>('#lookup-result');
const queueCountEl = document.querySelector<HTMLSpanElement>('#queue-count');
const toastBannerEl = document.querySelector<HTMLParagraphElement>('#toast-banner');
const exportCsvBtn = document.querySelector<HTMLButtonElement>('#export-csv-btn');
const importCsvInput = document.querySelector<HTMLInputElement>('#import-csv-input');
const csvStatusEl = document.querySelector<HTMLParagraphElement>('#csv-status');

function cloneItems(source: ItemEntry[]): Snapshot {
  return source.map((item) => ({ ...item }));
}

function rebuildIndex(entries: ItemEntry[]): void {
  questionIndex = new HashTable<ItemEntry>();
  for (const entry of entries) {
    questionIndex.set(String(entry.id), { ...entry });
  }
}

function renderQueueStatus(): void {
  if (queueCountEl) {
    queueCountEl.textContent = String(notificationQueue.size);
  }
  if (toastBannerEl) {
    toastBannerEl.textContent = activeToast
      ? `Mostrando: ${activeToast.text} (pendientes en cola: ${notificationQueue.size})`
      : 'Sin avisos pendientes en cola.';
  }
}

function drainNextToast(): void {
  if (toastTimer !== null) return;
  const next = notificationQueue.dequeue();
  activeToast = next ?? null;
  renderQueueStatus();

  if (!activeToast) return;
  toastTimer = setTimeout(() => {
    toastTimer = null;
    activeToast = null;
    drainNextToast();
  }, 2500);
}

function enqueueNotice(text: string): void {
  notificationQueue.enqueue({ id: nextToastId++, text });
  renderQueueStatus();
  drainNextToast();
}

function setStatus(message: string): void {
  if (statusEl) {
    statusEl.textContent = message;
  }
}

function updateButtons(): void {
  if (undoBtn) undoBtn.disabled = undoStack.isEmpty();
  if (redoBtn) redoBtn.disabled = redoStack.isEmpty();
}

function render(): void {
  if (!list) return;
  list.innerHTML = '';

  for (const item of items) {
    const li = document.createElement('li');
    li.className = 'task-item';

    const span = document.createElement('span');
    span.textContent = `#${item.id} · ${item.title}`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Eliminar';
    removeBtn.addEventListener('click', () => {
      commitChange(
        items.filter((entry) => entry.id !== item.id),
        `Eliminada #${item.id}: "${item.title}"`,
      );
    });

    li.append(span, removeBtn);
    list.appendChild(li);
  }

  if (countEl) countEl.textContent = String(items.length);
  if (emptyEl) emptyEl.hidden = items.length > 0;
  updateButtons();
  renderQueueStatus();
}

function applyState(nextItems: ItemEntry[], message: string): void {
  items = cloneItems(nextItems);
  rebuildIndex(items);
  setStatus(message);
  enqueueNotice(message);
  render();
}

function commitChange(nextItems: ItemEntry[], message: string): void {
  undoStack.push(cloneItems(items));
  redoStack.clear();
  applyState(nextItems, message);
}

function undo(): void {
  const previous = undoStack.pop();
  if (previous === undefined) return;
  redoStack.push(cloneItems(items));
  applyState(previous, 'Acción deshecha (Ctrl+Z).');
}

function redo(): void {
  const next = redoStack.pop();
  if (next === undefined) return;
  undoStack.push(cloneItems(items));
  applyState(next, 'Acción rehecha (Ctrl+Y).');
}

lookupBtn?.addEventListener('click', () => {
  if (!lookupInput || !lookupResultEl) return;
  const id = Number(lookupInput.value);
  if (!Number.isInteger(id) || id <= 0) {
    lookupResultEl.textContent = 'Ingresa un ID válido.';
    return;
  }
  const found = questionIndex.get(String(id));
  if (found && typeof found === 'object' && 'title' in found) {
    const entry = found as ItemEntry;
    lookupResultEl.textContent = `HashTable hit → #${entry.id}: "${entry.title}"`;
  } else {
    lookupResultEl.textContent = `HashTable miss → no hay pregunta con ID ${id} en el índice actual.`;
  }
});

exportCsvBtn?.addEventListener('click', () => {
  const csv = exportQuestionsToCsv(items);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'preguntas-foro.csv';
  link.click();
  URL.revokeObjectURL(url);
  if (csvStatusEl) {
    csvStatusEl.textContent = `Exportadas ${items.length} preguntas a preguntas-foro.csv.`;
  }
});

importCsvInput?.addEventListener('change', async () => {
  const file = importCsvInput.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const imported = importQuestionsFromCsv(text);
    const maxId = imported.reduce((acc, row) => Math.max(acc, row.id), nextId - 1);
    nextId = maxId + 1;
    commitChange(
      imported.map(({ id, title }) => ({ id, title })),
      `Importadas ${imported.length} preguntas desde CSV.`,
    );
    if (csvStatusEl) {
      csvStatusEl.textContent = `Importación exitosa (${imported.length} filas).`;
    }
  } catch (err) {
    if (csvStatusEl) {
      csvStatusEl.textContent = err instanceof Error ? err.message : 'Error al importar CSV.';
    }
  } finally {
    importCsvInput.value = '';
  }
});

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!input) return;

  const title = input.value.trim();
  if (!title) {
    if (errorEl) errorEl.textContent = 'Escribe un título antes de agregar.';
    return;
  }

  if (errorEl) errorEl.textContent = '';
  const id = nextId++;
  const updated = [...items, { id, title }];
  input.value = '';
  input.focus();
  commitChange(updated, `Agregada #${id}: "${title}"`);
});

undoBtn?.addEventListener('click', undo);
redoBtn?.addEventListener('click', redo);

document.addEventListener('keydown', (event) => {
  const isMod = event.ctrlKey || event.metaKey;
  if (!isMod) return;

  const key = event.key.toLowerCase();
  if (key === 'z' && !event.shiftKey) {
    event.preventDefault();
    undo();
  } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
    event.preventDefault();
    redo();
  }
});

rebuildIndex(items);
render();
