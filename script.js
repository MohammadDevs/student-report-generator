const csvFileInput = document.getElementById("csvFile");
const searchInput = document.getElementById("searchInput");
const printButton = document.getElementById("printButton");
const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const statusMessage = document.getElementById("status");

const totalStudents = document.getElementById("totalStudents");
const totalDepartments = document.getElementById("totalDepartments");
const totalSemesters = document.getElementById("totalSemesters");
const recordCount = document.getElementById("recordCount");

let studentRecords = [];
let columnNames = [];

// Parse CSV rows while respecting commas and quotation marks inside fields.
function parseCSV(csvText) {
  const rows = [];
  let row = [];
  let value = "";
  let insideQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const character = csvText[index];

    if (character === '"') {
      if (insideQuotes && csvText[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (character === "," && !insideQuotes) {
      row.push(value.trim());
      value = "";
    } else if ((character === "\n" || character === "\r") && !insideQuotes) {
      if (character === "\r" && csvText[index + 1] === "\n") index += 1;
      row.push(value.trim());

      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += character;
    }
  }

  if (value.length > 0 || row.length > 0) {
    row.push(value.trim());
    if (row.some((cell) => cell !== "")) rows.push(row);
  }

  return rows;
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#b91c1c" : "#287044";
}

function renderTable(records) {
  tableHead.replaceChildren();
  tableBody.replaceChildren();

  const headerRow = document.createElement("tr");
  columnNames.forEach((column) => {
    const th = document.createElement("th");
    th.textContent = column;
    headerRow.appendChild(th);
  });
  tableHead.appendChild(headerRow);

  if (records.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = Math.max(columnNames.length, 1);
    cell.className = "empty-state";
    cell.textContent = "No matching student records found.";
    row.appendChild(cell);
    tableBody.appendChild(row);
  } else {
    records.forEach((record) => {
      const row = document.createElement("tr");
      record.forEach((value) => {
        const cell = document.createElement("td");
        // textContent keeps imported CSV values as text rather than HTML.
        cell.textContent = value;
        row.appendChild(cell);
      });
      tableBody.appendChild(row);
    });
  }

  recordCount.textContent = `${records.length} record${records.length === 1 ? "" : "s"}`;
}

function updateSummary(records) {
  totalStudents.textContent = records.length;

  const departmentIndex = columnNames.findIndex((name) =>
    name.toLowerCase().includes("department")
  );
  const semesterIndex = columnNames.findIndex((name) =>
    name.toLowerCase().includes("semester")
  );

  const departments = new Set(
    departmentIndex >= 0
      ? records.map((record) => record[departmentIndex]).filter(Boolean)
      : []
  );
  const semesters = new Set(
    semesterIndex >= 0
      ? records.map((record) => record[semesterIndex]).filter(Boolean)
      : []
  );

  totalDepartments.textContent = departments.size;
  totalSemesters.textContent = semesters.size;
}

function filterRecords() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = studentRecords.filter((record) =>
    record.some((value) => value.toLowerCase().includes(query))
  );

  renderTable(filtered);
  updateSummary(filtered);
}

csvFileInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const csvText = await file.text();
    const rows = parseCSV(csvText.replace(/^\uFEFF/, ""));

    if (rows.length < 2) {
      throw new Error("The CSV must contain a header row and at least one student record.");
    }

    columnNames = rows[0];
    studentRecords = rows.slice(1);

    if (studentRecords.some((record) => record.length !== columnNames.length)) {
      throw new Error("Some CSV rows have a different number of columns.");
    }

    searchInput.disabled = false;
    printButton.disabled = false;
    searchInput.value = "";
    renderTable(studentRecords);
    updateSummary(studentRecords);
    showStatus(`Successfully loaded ${studentRecords.length} student record(s) from ${file.name}.`);
  } catch (error) {
    studentRecords = [];
    columnNames = [];
    searchInput.disabled = true;
    printButton.disabled = true;
    tableHead.replaceChildren();
    tableBody.innerHTML = '<tr><td class="empty-state">Could not load this CSV file.</td></tr>';
    updateSummary([]);
    recordCount.textContent = "0 records";
    showStatus(error.message || "Could not read the selected CSV file.", true);
  }
});

searchInput.addEventListener("input", filterRecords);

printButton.addEventListener("click", () => {
  window.print();
});
