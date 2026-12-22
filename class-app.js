let seats = [
  { id: 1, code: "A1", studentName: "Amina Bello", status: "unmarked" },
  { id: 2, code: "A2", studentName: "Chinedu Okafor", status: "present" },
  { id: 3, code: "A3", studentName: null, status: "empty" },
  { id: 4, code: "A4", studentName: "Tobi Adeyemi", status: "absent" }
];

const seatGrid = document.getElementById("seatGrid");
const seatSelect = document.getElementById("seatSelect");
const summaryCount = document.getElementById("summaryCount");
const noteCountLabel = document.getElementById("noteCountLabel");
const toast = document.getElementById("toast");
const activityLog = document.getElementById("activityLog");

const addSeatForm = document.getElementById("addSeatForm");
const newSeatCodeInput = document.getElementById("newSeatCode");
const addStudentForm = document.getElementById("addStudentForm");
const studentNameInput = document.getElementById("studentNameInput");
const addStudentBtn = document.getElementById("addStudentBtn");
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
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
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
    case "absent":
      return {
        label: "Absent",
        badgeClass: "bg-rose-100 text-rose-800",
        cardClass: "border-rose-300 bg-rose-50/40"
      };
    case "empty":
      return {
        label: "Open Seat",
        badgeClass: "bg-slate-100 text-slate-500",
        cardClass: "border-dashed border-slate-300 bg-white"
      };
    case "unmarked":
    default:
      return {
        label: "Unmarked",
        badgeClass: "bg-amber-100 text-amber-800",
        cardClass: "border-slate-200 bg-white"
      };
  }
}

function nextAttendanceStatus(current) {
  switch (current) {
    case "unmarked":
      return "present";
    case "present":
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

function syncSeatSelect() {
  const openSeats = seats.filter((s) => !s.studentName);

  if (openSeats.length === 0) {
    seatSelect.innerHTML = `<option value="">No open seats</option>`;
    seatSelect.disabled = true;
    addStudentBtn.disabled = true;
    addStudentBtn.classList.add("opacity-50", "cursor-not-allowed");
    return;
  }

  seatSelect.disabled = false;
  addStudentBtn.disabled = false;
  addStudentBtn.classList.remove("opacity-50", "cursor-not-allowed");

  seatSelect.innerHTML = openSeats
    .map((s) => `<option value="${String(s.id)}">Seat ${escapeHtml(s.code)}</option>`)
    .join("");
}

function renderBoard() {
  syncSeatSelect();

  if (seats.length === 0) {
    seatGrid.innerHTML = `
      <p class="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No seats yet. Click "+ Add Seat" to create one.
      </p>
    `;
    updateSummaryWithClassCollection();
    return;
  }

  seatGrid.innerHTML = seats
    .map((seat) => {
      const meta = getStatusMeta(seat.status);
      const hasStudent = Boolean(seat.studentName);

      return `
        <article
          data-state="${seat.status}"
          class="seat-card rounded-xl border p-4 shadow-sm transition ${meta.cardClass}"
        >
          <div class="mb-3 flex items-start justify-between gap-2">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Seat ${escapeHtml(seat.code)}
              </p>
              <h3 class="text-base font-semibold text-slate-900">
                ${hasStudent ? escapeHtml(seat.studentName) : "Available Seat"}
              </h3>
            </div>
            <span class="status-badge rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}">
              ${meta.label}
            </span>
          </div>

          ${
            hasStudent
              ? `
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onclick="markAttendance(${seat.id}, 'present')"
                    class="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onclick="markAttendance(${seat.id}, 'absent')"
                    class="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Absent
                  </button>
                  <button
                    type="button"
                    onclick="cycleAttendance(${seat.id})"
                    class="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Cycle
                  </button>
                  <button
                    type="button"
                    onclick="vacateSeat(${seat.id})"
                    class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Remove Student
                  </button>
                </div>
              `
              : `
                <div class="flex gap-2">
                  <button
                    type="button"
                    onclick="removeSeat(${seat.id})"
                    class="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Delete Seat
                  </button>
                </div>
              `
          }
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
  const occupiedCount = seats.filter((s) => Boolean(s.studentName)).length;
  summaryCount.textContent = `${presentCount} / ${occupiedCount} Present`;
}

function markAttendance(seatId, status) {
  const seat = seats.find((s) => s.id === seatId);
  if (!seat || !seat.studentName) return;

  switch (status) {
    case "present":
      seat.status = "present";
      break;
    case "absent":
      seat.status = "absent";
      break;
    default:
      seat.status = "unmarked";
      break;
  }

  renderBoard();
  const msg = `${seat.studentName} (Seat ${seat.code}) marked ${seat.status.toUpperCase()}.`;
  showToast(msg);
  logEvent(msg);
}

function cycleAttendance(seatId) {
  const seat = seats.find((s) => s.id === seatId);
  if (!seat || !seat.studentName) return;

  seat.status = nextAttendanceStatus(seat.status);
  renderBoard();
  const msg = `${seat.studentName} (Seat ${seat.code}) cycled to ${seat.status.toUpperCase()}.`;
  showToast(msg);
  logEvent(msg);
}

function vacateSeat(seatId) {
  const seat = seats.find((s) => s.id === seatId);
  if (!seat || !seat.studentName) return;

  const removedName = seat.studentName;
  seat.studentName = null;
  seat.status = "empty";
  renderBoard();

  const msg = `Removed ${removedName} from Seat ${seat.code}.`;
  showToast(msg);
  logEvent(msg);
}

function removeSeat(seatId) {
  const seat = seats.find((s) => s.id === seatId);
  if (!seat) return;

  seats = seats.filter((s) => s.id !== seatId);
  renderBoard();

  const msg = `Deleted Seat ${seat.code}.`;
  showToast(msg);
  logEvent(msg);
}

addSeatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = newSeatCodeInput.value.trim().toUpperCase();
  if (!code) return;

  const exists = seats.some((s) => s.code.toLowerCase() === code.toLowerCase());
  if (exists) {
    showToast(`Seat ${code} already exists.`);
    return;
  }

  const nextId = seats.length > 0 ? Math.max(...seats.map((s) => s.id)) + 1 : 1;
  seats.push({ id: nextId, code, studentName: null, status: "empty" });

  addSeatForm.reset();
  renderBoard();

  const msg = `Added Seat ${code}.`;
  showToast(msg);
  logEvent(msg);
});

addStudentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = studentNameInput.value.trim();
  const selectedSeatId = seatSelect.value;

  if (!name) {
    showToast("Please enter a student name.");
    return;
  }

  if (!selectedSeatId) {
    showToast("No open seat available. Add a seat first.");
    return;
  }

  const targetSeat = seats.find((s) => String(s.id) === selectedSeatId && !s.studentName);
  if (!targetSeat) {
    showToast("Selected seat is no longer open.");
    syncSeatSelect();
    return;
  }

  targetSeat.studentName = name;
  targetSeat.status = "unmarked";

  studentNameInput.value = "";
  renderBoard();

  const msg = `Added ${name} to Seat ${targetSeat.code}.`;
  showToast(msg);
  logEvent(msg);
});

markAllPresentBtn.addEventListener("click", () => {
  seats = seats.map((s) => (s.studentName ? { ...s, status: "present" } : s));
  renderBoard();
  showToast("Marked all students Present.");
  logEvent("Bulk action: All seated students marked PRESENT.");
});

resetBoardBtn.addEventListener("click", () => {
  seats = seats.map((s) => (s.studentName ? { ...s, status: "unmarked" } : s));
  renderBoard();
  showToast("Attendance reset to Unmarked.");
  logEvent("Bulk action: Attendance reset.");
});

clearLogBtn.addEventListener("click", () => {
  activityLog.innerHTML = "";
  noteCountLabel.textContent = "0 log entries";
  showToast("Activity log cleared.");
});

renderBoard();
logEvent("Class session started.");