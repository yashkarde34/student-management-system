const API_URL = "http://localhost:8080/api/students";

let students = [];
let currentPage = 1;
let deleteStudentId = null;

let courseChart = null;
let statusChart = null;

// HTML element references
const studentForm = document.getElementById("studentForm");
const editStudentForm = document.getElementById("editStudentForm");
const studentList = document.getElementById("studentList");
const studentSearch = document.getElementById("studentSearch");
const courseFilter = document.getElementById("courseFilter");
const pageSize = document.getElementById("pageSize");

// Set current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

// Escape HTML before displaying student data
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Error message handler
async function getErrorMessage(response) {
    try {
        const data = await response.json();

        if (typeof data === "string") {
            return data;
        }

        return data.message || data.error || "Something went wrong!";
    } catch {
        return "Something went wrong!";
    }
}

// Load all students
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load students!");
        }

        students = await response.json();

        updateDashboard();
        updateCourseFilter();
        displayStudents();

    } catch (error) {
        console.error("Error:", error);
        alert("Unable to connect to the server. Please check Spring Boot.");
    }
}

// Update dashboard statistics
function updateDashboard() {
    const total = students.length;

    const active = students.filter(
        student => student.status !== "Inactive"
    ).length;

    const inactive = students.filter(
        student => student.status === "Inactive"
    ).length;

    const courses = new Set(
        students
            .map(student => student.course?.trim().toLowerCase())
            .filter(Boolean)
    );

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("activeStudents").textContent = active;
    document.getElementById("inactiveStudents").textContent = inactive;
    document.getElementById("totalCourses").textContent = courses.size;

    const totalRegistered = document.getElementById("totalRegistered");

    if (totalRegistered) {
        totalRegistered.textContent = total + " Students Registered";
    }

    updateCharts();
}

// Update dashboard charts
function updateCharts() {
    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded. Check your internet connection.");
        return;
    }

    const courseCanvas = document.getElementById("courseChart");
    const statusCanvas = document.getElementById("statusChart");

    if (!courseCanvas || !statusCanvas) {
        console.error("Chart canvas elements were not found.");
        return;
    }

    // Group students by course
    const courseCounts = {};

    students.forEach(student => {
        const course = (student.course || "Unknown").trim();
        const key = course.toLowerCase();

        if (!courseCounts[key]) {
            courseCounts[key] = {
                label: course,
                count: 0
            };
        }

        courseCounts[key].count++;
    });

    const courseLabels = Object.values(courseCounts).map(
        course => course.label
    );

    const courseValues = Object.values(courseCounts).map(
        course => course.count
    );

    // Active and inactive counts
    const activeCount = students.filter(
        student => student.status !== "Inactive"
    ).length;

    const inactiveCount = students.filter(
        student => student.status === "Inactive"
    ).length;

    // Course distribution bar chart
    if (courseChart) {
        courseChart.data.labels = courseLabels;
        courseChart.data.datasets[0].data = courseValues;
        courseChart.update();
    } else {
        courseChart = new Chart(courseCanvas, {
            type: "bar",
            data: {
                labels: courseLabels,
                datasets: [{
                    label: "Number of Students",
                    data: courseValues,
                    backgroundColor: "#4361ee",
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        });
    }

    // Student status doughnut chart
    if (statusChart) {
        statusChart.data.datasets[0].data = [
            activeCount,
            inactiveCount
        ];

        statusChart.update();
    } else {
        statusChart = new Chart(statusCanvas, {
            type: "doughnut",
            data: {
                labels: ["Active", "Inactive"],
                datasets: [{
                    data: [activeCount, inactiveCount],
                    backgroundColor: [
                        "#16a34a",
                        "#ef4444"
                    ],
                    borderWidth: 0,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                },
                cutout: "65%"
            }
        });
    }
}

// Automatically load unique courses into dropdown
function updateCourseFilter() {
    const selectedCourse = courseFilter.value;

    const courses = [...new Set(
        students
            .map(student => student.course?.trim())
            .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    courseFilter.innerHTML =
        '<option value="">All Courses</option>';

    courses.forEach(course => {
        const option = document.createElement("option");
        option.value = course;
        option.textContent = course;
        courseFilter.appendChild(option);
    });

    if (courses.includes(selectedCourse)) {
        courseFilter.value = selectedCourse;
    }
}

// Search and course filtering together
function getFilteredStudents() {
    const searchText = studentSearch.value.trim().toLowerCase();
    const selectedCourse = courseFilter.value.toLowerCase();

    return students.filter(student => {
        const matchesSearch =
            (student.name || "").toLowerCase().includes(searchText) ||
            (student.roll || "").toLowerCase().includes(searchText) ||
            (student.email || "").toLowerCase().includes(searchText) ||
            (student.course || "").toLowerCase().includes(searchText) ||
            (student.status || "Active").toLowerCase().includes(searchText);

        const matchesCourse =
            !selectedCourse ||
            (student.course || "").trim().toLowerCase() === selectedCourse;

        return matchesSearch && matchesCourse;
    });
}

// Display students with pagination
function displayStudents() {
    const filteredStudents = getFilteredStudents();

    const limit = Number(pageSize.value);
    const totalPages = Math.ceil(filteredStudents.length / limit);

    if (totalPages > 0 && currentPage > totalPages) {
        currentPage = totalPages;
    }

    if (currentPage < 1) {
        currentPage = 1;
    }

    const startIndex = (currentPage - 1) * limit;
    const endIndex = startIndex + limit;

    const currentStudents = filteredStudents.slice(startIndex, endIndex);

    studentList.innerHTML = "";

    if (currentStudents.length === 0) {
        studentList.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center; padding:20px;">
                    No students found
                </td>
            </tr>
        `;
    } else {
        currentStudents.forEach((student, index) => {
            const status = student.status || "Active";
            const statusClass =
                status === "Inactive" ? "inactive" : "";

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${startIndex + index + 1}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.course)}</td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(status)}
                    </span>
                </td>
                <td>
                    <button type="button" class="view-btn"
                        data-action="view" data-id="${student.id}">
                        View
                    </button>

                    <button type="button" class="edit-btn"
                        data-action="edit" data-id="${student.id}">
                        Edit
                    </button>

                    <button type="button" class="delete-btn"
                        data-action="delete" data-id="${student.id}">
                        Delete
                    </button>
                </td>
            `;

            studentList.appendChild(row);
        });
    }

    document.getElementById("tableInfo").textContent =
        filteredStudents.length === 0
            ? "Showing 0 entries"
            : `Showing ${startIndex + 1} to ${Math.min(endIndex, filteredStudents.length)} of ${filteredStudents.length} entries`;

    document.getElementById("pageNumber").textContent =
        `${currentPage} / ${Math.max(totalPages, 1)}`;

    document.getElementById("previousPage").disabled =
        currentPage === 1;

    document.getElementById("nextPage").disabled =
        currentPage >= totalPages || totalPages === 0;
}

// Add student
studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const student = {
        name: document.getElementById("name").value.trim(),
        roll: document.getElementById("roll").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim(),
        status: document.getElementById("status").value
    };

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        alert("Student added successfully!");

        studentForm.reset();
        document.getElementById("status").value = "Active";

        currentPage = 1;
        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// View student details
function viewStudent(id) {
    const student = students.find(
        item => String(item.id) === String(id)
    );

    if (!student) {
        alert("Student details not found!");
        return;
    }

    const details = `
        <div class="detail-row">
            <span>Student ID</span>
            <strong>${escapeHTML(student.id)}</strong>
        </div>

        <div class="detail-row">
            <span>Full Name</span>
            <strong>${escapeHTML(student.name)}</strong>
        </div>

        <div class="detail-row">
            <span>Roll Number</span>
            <strong>${escapeHTML(student.roll)}</strong>
        </div>

        <div class="detail-row">
            <span>Email Address</span>
            <strong>${escapeHTML(student.email)}</strong>
        </div>

        <div class="detail-row">
            <span>Course</span>
            <strong>${escapeHTML(student.course)}</strong>
        </div>

        <div class="detail-row">
            <span>Student Status</span>
            <strong>${escapeHTML(student.status || "Active")}</strong>
        </div>
    `;

    document.getElementById("studentDetails").innerHTML = details;
    document.getElementById("viewModal").style.display = "flex";
}

// Close view modal
// Close view modal safely
const closeViewButton = document.getElementById("closeView");

if (closeViewButton) {
    closeViewButton.addEventListener("click", function() {
        document.getElementById("viewModal").style.display = "none";
    });
}

// Open edit modal
async function editStudent(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to get student details!");
        }

        const student = await response.json();

        document.getElementById("editId").value = student.id;
        document.getElementById("editName").value = student.name;
        document.getElementById("editRoll").value = student.roll;
        document.getElementById("editEmail").value = student.email;
        document.getElementById("editCourse").value = student.course;
        document.getElementById("editStatus").value =
            student.status || "Active";

        document.getElementById("editModal").style.display = "flex";

    } catch (error) {
        alert(error.message);
    }
}

// Update student
editStudentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const student = {
        name: document.getElementById("editName").value.trim(),
        roll: document.getElementById("editRoll").value.trim(),
        email: document.getElementById("editEmail").value.trim(),
        course: document.getElementById("editCourse").value.trim(),
        status: document.getElementById("editStatus").value
    };

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        if (!response.ok) {
            throw new Error(await getErrorMessage(response));
        }

        alert("Student updated successfully!");

        document.getElementById("editModal").style.display = "none";

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// Cancel edit
document.getElementById("cancelEdit").addEventListener("click", function() {
    document.getElementById("editModal").style.display = "none";
});

// Open delete confirmation
function deleteStudent(id) {
    deleteStudentId = id;
    document.getElementById("deleteStudentId").value = id;
    document.getElementById("deleteModal").style.display = "flex";
}

// Cancel delete
document.getElementById("cancelDelete").addEventListener("click", function() {
    deleteStudentId = null;
    document.getElementById("deleteModal").style.display = "none";
});

// Confirm delete
document.getElementById("confirmDelete").addEventListener("click", async function() {
    if (deleteStudentId === null) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${deleteStudentId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student!");
        }

        alert("Student deleted successfully!");

        deleteStudentId = null;
        document.getElementById("deleteModal").style.display = "none";

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
});

// Handle view, edit and delete buttons
studentList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    if (button.dataset.action === "view") {
        viewStudent(id);
    }

    if (button.dataset.action === "edit") {
        editStudent(id);
    }

    if (button.dataset.action === "delete") {
        deleteStudent(id);
    }
});

// Search students
studentSearch.addEventListener("input", function() {
    currentPage = 1;
    displayStudents();
});

// Filter by course
courseFilter.addEventListener("change", function() {
    currentPage = 1;
    displayStudents();
});

// Change page size
pageSize.addEventListener("change", function() {
    currentPage = 1;
    displayStudents();
});

// Previous page
document.getElementById("previousPage").addEventListener("click", function() {
    if (currentPage > 1) {
        currentPage--;
        displayStudents();
    }
});

// Next page
document.getElementById("nextPage").addEventListener("click", function() {
    const totalPages = Math.ceil(
        getFilteredStudents().length / Number(pageSize.value)
    );

    if (currentPage < totalPages) {
        currentPage++;
        displayStudents();
    }
});

// Export students to Excel
document.getElementById("exportExcel").addEventListener("click", function() {
    if (students.length === 0) {
        alert("No student records available to export!");
        return;
    }

    let table = `
        <table border="1">
            <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Roll Number</th>
                <th>Email</th>
                <th>Course</th>
                <th>Status</th>
            </tr>
    `;

    students.forEach(student => {
        table += `
            <tr>
                <td>${escapeHTML(student.id)}</td>
                <td>${escapeHTML(student.name)}</td>
                <td>${escapeHTML(student.roll)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.course)}</td>
                <td>${escapeHTML(student.status || "Active")}</td>
            </tr>
        `;
    });

    table += "</table>";

    const blob = new Blob(
        ["\uFEFF" + table],
        { type: "application/vnd.ms-excel;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Student_Records.xls";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Excel file downloaded successfully!");
});

// Export students to CSV
// Export students to CSV
document.getElementById("exportCSV").addEventListener("click", function() {
    if (students.length === 0) {
        alert("No student records available to export!");
        return;
    }

    const headers = [
        "ID",
        "Student Name",
        "Roll Number",
        "Email",
        "Course",
        "Status"
    ];

    const rows = students.map(student => [
        student.id,
        student.name,
        student.roll,
        student.email,
        student.course,
        student.status || "Active"
    ]);

    function escapeCSV(value) {
        const text = String(value ?? "");
        return '"' + text.replace(/"/g, '""') + '"';
    }

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Student_Records.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("CSV file downloaded successfully!");
});

// Load students when page opens
loadStudents();