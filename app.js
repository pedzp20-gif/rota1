let staff = JSON.parse(localStorage.getItem("staff")) || [
  { name: "Petro", color: "#fca5a5" },
  { name: "Mina", color: "#86efac" },
  { name: "Samir", color: "#93c5fd" }
];

let assignments = JSON.parse(localStorage.getItem("assignments")) || {};
let isAdmin = false;
const ADMIN_PIN = "1257";

const calendar = document.getElementById("calendar");
const staffSelect = document.getElementById("staffSelect");
const yearSelect = document.getElementById("yearSelect");
const monthSelect = document.getElementById("monthSelect");
const viewMode = document.getElementById("viewMode");

const now = new Date();
const year = now.getFullYear();

for (let y = year - 2; y <= year + 5; y++) yearSelect.innerHTML += `<option>${y}</option>`;
for (let m = 0; m < 12; m++) monthSelect.innerHTML += `<option value="${m}">${new Date(year, m).toLocaleString('default',{month:'long'})}</option>`;

yearSelect.value = year;
monthSelect.value = now.getMonth();

document.getElementById("editToggle").onclick = () => {
  const pin = prompt("Enter admin PIN");
  if (pin === ADMIN_PIN) {
    isAdmin = !isAdmin;
    alert(isAdmin ? "Editing enabled" : "Editing locked");
  }
};

function save() {
  localStorage.setItem("staff", JSON.stringify(staff));
  localStorage.setItem("assignments", JSON.stringify(assignments));
}

function refreshStaff() {
  staffSelect.innerHTML = "";
  staff.forEach(s => staffSelect.innerHTML += `<option>${s.name}</option>`);
}

function addStaff() {
  if (!isAdmin) return alert("Admin only");
  const n = newStaffName.value;
  const c = newStaffColor.value;
  if (!n) return;
  staff.push({ name: n, color: c });
  save(); refreshStaff(); render();
}

viewMode.onchange = render;
yearSelect.onchange = render;
monthSelect.onchange = render;

function render() {
  calendar.innerHTML = "";
  if (viewMode.value === "year") renderYear();
  if (viewMode.value === "month") renderMonth();
  if (viewMode.value === "week") renderWeek();
}

function renderMonth() {
  const y = +yearSelect.value;
  const m = +monthSelect.value;
  calendar.appendChild(buildMonth(y, m));
}

function renderYear() {
  for (let m = 0; m < 12; m++) calendar.appendChild(buildMonth(+yearSelect.value, m));
}

function renderWeek() {
  const y = +yearSelect.value;
  const m = +monthSelect.value;
  const today = new Date(y, m, 1);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay()+6)%7));

  const wrap = document.createElement("div");
  wrap.className = "week grid";

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate()+i);
    wrap.appendChild(buildDay(d));
  }
  calendar.appendChild(wrap);
}

function buildMonth(y,m) {
  const box = document.createElement("div");
  box.className = "month";
  box.innerHTML = `<h2>${new Date(y,m).toLocaleString('default',{month:'long'})}</h2>`;
  const grid = document.createElement("div");
  grid.className = "grid";

  let first = new Date(y,m,1).getDay();
  first = first===0?6:first-1;
  for (let i=0;i<first;i++) grid.innerHTML += "<div></div>";

  const total = new Date(y,m+1,0).getDate();
  for (let d=1; d<=total; d++) grid.appendChild(buildDay(new Date(y,m,d)));

  box.appendChild(grid);
  return box;
}

function buildDay(date) {
  const key = date.toISOString().slice(0,10);
  const el = document.createElement("div");
  el.className = "day";
  el.innerHTML = `<strong>${date.getDate()}</strong>`;

  (assignments[key]||[]).forEach(n=>{
    const s = staff.find(x=>x.name===n);
    if(!s)return;
    const tag = document.createElement("div");
    tag.className = "staff-tag";
    tag.style.background = s.color;
    tag.textContent = n;
    tag.onclick = e=>{
      e.stopPropagation();
      if(!isAdmin)return;
      assignments[key]=assignments[key].filter(x=>x!==n);
      save();render();
    };
    el.appendChild(tag);
  });

  el.onclick = ()=>{
    if(!isAdmin)return;
    const n = staffSelect.value;
    assignments[key]=assignments[key]||[];
    if(!assignments[key].includes(n)){
      assignments[key].push(n);
      save();render();
    }
  };
  return el;
}

refreshStaff();
render();