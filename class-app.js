let students = [
  { id: 1, name: "Amina Bello", seat: "A1", status: "unmarked" },
  { id: 2, name: "Chinedu Okafor", seat: "A2", status: "present" },
  { id: 3, name: "Fatima Yusuf", seat: "A3", status: "late" },
  { id: 4, name: "Tobi Adeyemi", seat: "A4", status: "absent" }
];

const seatGrid = document.getElementById("seatGrid");
const summaryCount = document.getElementById("summaryCount");
const noteCountLabel = document.getElementById("noteCountLabel");
const toast = document.getElementById("toast");
const activityLog = document.getElementById("activityLog");
const addStudentForm = document.getElementById("addStudentForm");
const markAllPresentBtn = document.getElementById("markAllPresentBtn");
const resetBoardBtn = document.getElementById("resetBoardBtn");
const clearLogBtn = document.getElementById("clearLogBtn");

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

function logEvent(message) {
  const item = document.createElement("li");
  item.className = "rounded bg-slate-50 px-3 py-1.5 text-xs text-slate-700";
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  item.textContent = `[${time}] ${message}`;
  activityLog.prepend(item);

  // Demonstrate getElementsByTagName on <li> elements
  const logItems = document.getElementsByTagName("li");
  noteCountLabel.textContent = `${logItems.length} log ${logItems.length === 1 ? "entry" : "entries"}`;
  if (logItems.length > 0) {
    logItems[0].classList.add("font-semibold", "text-slate-900");
  }
}

function getStatusMeta(status) {
  switch (status) {
    case "present":
      return {
        label: "Present",
        badgeClass: "bg-emerald-100 text-emerald-800",
        cardClass: "border-emerald-300 bg-emerald-50/40"
      };
    case "late":
      return {
        label: "Late",
        badgeClass: "bg-amber-100 text-amber-800",
        cardClass: "border-amber-300 bg-amber-50/40"
      };
    case "absent":
      return {
        label: "Absent",
        badgeClass: "bg-rose-100 text-rose-800",
        cardClass: "border-rose-300 bg-rose-50/40"
      };
    case "unmarked":
    default:
      return {
        label: "Unmarked",
        badgeClass: "bg-slate-200 text-slate-700",
        cardClass: "border-slate-200 bg-white"
      };
  }
}

function normalizeStatus(action) {
  switch (action) {
    case "present":
    case "absent":
    case "late":
    case "unmarked":
      return action;
    default:
      return "unmarked";
  }
}

function nextStatus(current) {
  switch (current) {
    case "unmarked":
      return "present";
    case "present":
      return "late";
    case "late":
      return "absent";
    case "absent":
    default:
      return "unmarked";
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderBoard() {
  if (students.length === 0) {
    seatGrid.innerHTML = `
      <p class="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No students on the board yet. Use the form above to add a student.
      </p>
    `;
    updateSummaryWithClassCollection();
    return;
  }

  seatGrid.innerHTML = students
    .map((student) => {
      const meta = getStatusMeta(student.status);
      return `
        <article
          data-state="${student.status}"
          class="seat-card rounded-xl border p-4 shadow-sm transition ${meta.cardClass}"
        >
          <div class="mb-3 flex items-start justify-between gap-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">Seat ${escapeHtml(student.seat)}</p>
              <h3 class="text-base font-semibold text-slate-900">${escapeHtml(student.name)}</h3>
            </div>
            <span class="status-badge rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}">
              ${meta.label}
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              onclick="setStudentStatus(${student.id}, 'present')"
              class="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Present
            </button>
            <button
              type="button"
              onclick="setStudentStatus(${student.id}, 'absent')"
              class="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Absent
            </button>
            <button
              type="button"
              onclick="cycleStudentStatus(${student.id})"
              class="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              Cycle
            </button>
            <button
              type="button"
              onclick="removeStudent(${student.id})"
              class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Remove
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  updateSummaryWithClassCollection();
}

function updateSummaryWithClassCollection() {
  // Demonstrate getElementsByClassName (live HTMLCollection -> Array.from for filter)
  const cards = document.getElementsByClassName("seat-card");
  const presentCount = Array.from(cards).filter((card) => card.dataset.state === "present").length;
  summaryCount.textContent = `${presentCount} / ${cards.length} Present`;
}

function setStudentStatus(studentId, status) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return;

  student.status = normalizeStatus(status);
  renderBoard();

  const message = `${student.name} (Seat ${student.seat}) marked ${student.status.toUpperCase()}.`;
  showToast(message);
  logEvent(message);
}

function cycleStudentStatus(studentId) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return;

  student.status = nextStatus(student.status);
  renderBoard();

  const message = `${student.name} (Seat ${student.seat}) cycled to ${student.status.toUpperCase()}.`;
  showToast(message);
  logEvent(message);
}

function removeStudent(studentId) {
  const student = students.find((s) => s.id === studentId);
  if (!student) return;

  students = students.filter((s) => s.id !== studentId);
  renderBoard();

  const message = `Removed ${student.name} (Seat ${student.seat}).`;
  showToast(message);
  logEvent(message);
}

addStudentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nameInput = document.getElementById("studentNameInput");
  const seatInput = document.getElementById("seatInput");

  const name = nameInput.value.trim();
  const seat = seatInput.value.trim().toUpperCase();
  if (!name || !seat) return;

  const nextId = students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1;
  students.push({ id: nextId, name, seat, status: "unmarked" });

  addStudentForm.reset();
  renderBoard();

  const message = `Added ${name} at Seat ${seat}.`;
  showToast(message);
  logEvent(message);
});

markAllPresentBtn.addEventListener("click", () => {
  students = students.map((s) => ({ ...s, status: "present" }));
  renderBoard();
  showToast("Marked all students Present.");
  logEvent("Bulk action: All students marked PRESENT.");
});

resetBoardBtn.addEventListener("click", () => {
  students = students.map((s) => ({ ...s, status: "unmarked" }));
  renderBoard();
  showToast("Board reset to Unmarked.");
  logEvent("Bulk action: Attendance board reset.");
});

clearLogBtn.addEventListener("click", () => {
  activityLog.innerHTML = "";
  noteCountLabel.textContent = "0 log entries";
  showToast("Activity log cleared.");
});

renderBoard();
logEvent("Class session started.");