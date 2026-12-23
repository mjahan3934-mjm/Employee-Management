const KEY = 'employees-bdt';
const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'];
const FIELDS = ['name', 'email', 'role', 'department', 'status', 'salary', 'joined'];

const sample = [
  ['Ayesha Rahman', 'ayesha@example.com', 'Frontend developer', 'Engineering', 'Active', 960000, '2024-03-11'],
  ['Daniel Kim', 'daniel@example.com', 'Product designer', 'Design', 'Active', 900000, '2023-07-02'],
  ['Maria Lopez', 'maria@example.com', 'Marketing lead', 'Marketing', 'On leave', 1200000, '2022-01-17'],
  ['Tanvir Hasan', 'tanvir@example.com', 'Account executive', 'Sales', 'Active', 600000, '2025-05-20'],
  ['Grace Okafor', 'grace@example.com', 'HR specialist', 'HR', 'Inactive', 660000, '2021-09-06']
].map((row, i) => ({ id: String(i + 1), ...Object.fromEntries(FIELDS.map((f, j) => [f, row[j]])) }));

const $ = (selector) => document.querySelector(selector);
const money = (n) => '৳' + Math.round(n).toLocaleString('en-IN');
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let employees = load();
let department = 'All';
let editingId = null;
let deletingId = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved;
  } catch (e) { /* storage unavailable or damaged: use sample data */ }
  return [...sample];
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(employees)); }
  catch (e) { console.warn('Changes could not be saved in this browser.'); }
}

function visible() {
  const query = $('#search').value.trim().toLowerCase();
  const sort = $('#sort').value;
  return employees
    .filter((e) => department === 'All' || e.department === department)
    .filter((e) => `${e.name} ${e.email} ${e.role}`.toLowerCase().includes(query))
    .sort((a, b) =>
      sort === 'salary' ? b.salary - a.salary :
      sort === 'joined' ? b.joined.localeCompare(a.joined) :
      a.name.localeCompare(b.name));
}

function render() {
  const count = (status) => employees.filter((e) => e.status === status).length;
  const average = employees.reduce((sum, e) => sum + e.salary, 0) / (employees.length || 1);

  $('#kpis').innerHTML = [
    ['Total employees', employees.length],
    ['Active', count('Active')],
    ['On leave', count('On leave')],
    ['Average salary', money(average)]
  ].map(([label, value]) => `<div><strong>${value}</strong>${label}</div>`).join('');

  $('#tags').innerHTML = ['All', ...DEPARTMENTS].map((d) => {
    const total = d === 'All' ? employees.length : employees.filter((e) => e.department === d).length;
    return `<button data-department="${d}" aria-pressed="${d === department}">${d} (${total})</button>`;
  }).join('');

  const list = visible();
  $('#rows').innerHTML = list.map((e) => `
    <tr>
      <td data-label="Employee"><span><b>${escapeHtml(e.name)}</b><small>${escapeHtml(e.role)}</small><small>${escapeHtml(e.email)}</small></span></td>
      <td data-label="Department">${e.department}</td>
      <td data-label="Status"><span class="status ${e.status.toLowerCase().replace(' ', '-')}">${e.status}</span></td>
      <td data-label="Salary">${money(e.salary)}</td>
      <td data-label="Joined">${e.joined}</td>
      <td data-label="Actions"><span><button data-edit="${e.id}">Edit</button><button data-delete="${e.id}">Delete</button></span></td>
    </tr>`).join('');
  $('#empty').hidden = list.length > 0;
}

function openEditor(id = null) {
  editingId = id;
  const form = $('#form');
  form.reset();
  $('#error').textContent = '';
  $('#editorTitle').textContent = id ? 'Edit employee' : 'Add employee';
  const employee = employees.find((e) => e.id === id);
  if (employee) FIELDS.forEach((f) => { form.elements[f].value = employee[f]; });
  $('#editor').showModal();
}

$('#form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  FIELDS.forEach((f) => { data[f] = data[f].trim(); });
  data.salary = Number(data.salary);

  if (!data.name || !data.role) {
    $('#error').textContent = 'Enter a name and job title.';
    return;
  }
  if (employees.some((e) => e.id !== editingId && e.email.toLowerCase() === data.email.toLowerCase())) {
    $('#error').textContent = 'Another employee already uses this email.';
    return;
  }

  if (editingId) employees = employees.map((e) => e.id === editingId ? { id: e.id, ...data } : e);
  else employees.push({ id: String(Date.now()), ...data });

  save();
  render();
  $('#editor').close();
});

function exportCsv() {
  // Quote every cell, and neutralise values a spreadsheet would run as formulas
  const cell = (v) => {
    let text = String(v);
    if (/^[=+\-@]/.test(text)) text = "'" + text;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const headers = FIELDS.map((f) => f === 'salary' ? 'salary_bdt' : f);
  const lines = [headers, ...visible().map((e) => FIELDS.map((f) => e[f]))]
    .map((row) => row.map(cell).join(','));
  const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: 'employees.csv' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { department: chosen, edit, delete: remove } = button.dataset;
  if (chosen) { department = chosen; render(); }
  if (edit) openEditor(edit);
  if (remove) {
    deletingId = remove;
    $('#confirmText').textContent = `Delete ${employees.find((e) => e.id === remove).name}? This cannot be undone.`;
    $('#confirm').showModal();
  }
  if ('close' in button.dataset) button.closest('dialog').close();
});

$('#deleteBtn').addEventListener('click', () => {
  employees = employees.filter((e) => e.id !== deletingId);
  save();
  render();
  $('#confirm').close();
});

$('#addBtn').addEventListener('click', () => openEditor());
$('#exportBtn').addEventListener('click', exportCsv);
$('#search').addEventListener('input', render);
$('#sort').addEventListener('change', render);
$('#form').elements.department.innerHTML = DEPARTMENTS.map((d) => `<option>${d}</option>`).join('');
render();

// Demo sign-in only: anyone can read this in the browser. Real apps must check passwords on a server.
function showApp(signedIn) {
  $('#login').hidden = signedIn;
  $('#app').hidden = !signedIn;
  try { sessionStorage.setItem('signedIn', signedIn ? 'yes' : ''); } catch (e) { /* not remembered */ }
}

$('#loginForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const { username, password } = event.target.elements;
  const valid = username.value.trim() === 'admin' && password.value === 'admin123';
  $('#loginError').textContent = valid ? '' : 'Wrong username or password.';
  if (valid) {
    event.target.reset();
    showApp(true);
  }
});

$('#logoutBtn').addEventListener('click', () => showApp(false));

try { showApp(sessionStorage.getItem('signedIn') === 'yes'); } catch (e) { showApp(false); }
