
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// ====================================
// REGISTRATION
// ====================================

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const userData = {
            username: document.getElementById("username").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value
        };

        try {
            const response = await fetch("/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Registration failed");
            }

            message.style.color = "#4ade80";
            message.textContent = "Registration successful! Redirecting...";

            setTimeout(() => {
                window.location.href = "/login";
            }, 1200);

        } catch (error) {
            message.style.color = "#ff6b6b";
            message.textContent = error.message;
        }
    });
}

// ====================================
// LOGIN
// ====================================

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const formData = new URLSearchParams();

        formData.append(
            "username",
            document.getElementById("username").value
        );

        formData.append(
            "password",
            document.getElementById("password").value
        );

        try {
            const response = await fetch("/users/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Login failed");
            }

            localStorage.setItem("access_token", data.access_token);

            message.style.color = "#4ade80";
            message.textContent = "Login successful!";

            setTimeout(() => {
                window.location.href = "/dashboard";
            }, 800);

        } catch (error) {
            message.style.color = "#ff6b6b";
            message.textContent = error.message;
        }
    });
}

// ====================================
// TASKFLOW DASHBOARD
// ====================================

const taskList = document.getElementById("taskList");

if (taskList) {

    const token = localStorage.getItem("access_token");

    // Check login
    if (!token) {
        window.location.href = "/login";
    } else {

        const headers = {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        };

        let allTasks = [];

        // ====================================
        // FETCH TASKS
        // ====================================

        async function fetchTasks() {
            taskList.textContent = "Loading tasks...";

            try {
                const response = await fetch("/tasks/", {
                    headers: headers
                });

                if (response.status === 401) {
                    localStorage.removeItem("access_token");
                    window.location.href = "/login";
                    return;
                }

                if (!response.ok) {
                    throw new Error("Unable to fetch tasks");
                }

                allTasks = await response.json();

                updateStats();
                applyFilters();

            } catch (error) {
                console.error("Fetch tasks error:", error);
                taskList.textContent = "Unable to load tasks. Please try again.";
            }
        }

        // ====================================
        // UPDATE STATISTICS
        // ====================================

        function updateStats() {
            document.getElementById("totalTasks").textContent =
                allTasks.length;

            document.getElementById("pendingTasks").textContent =
                allTasks.filter(task =>
                    task.status.toLowerCase() === "pending"
                ).length;

            document.getElementById("completedTasks").textContent =
                allTasks.filter(task =>
                    task.status.toLowerCase() === "completed"
                ).length;
        }

        // ====================================
        // DISPLAY TASKS
        // ====================================

        function displayTasks(tasks) {
            taskList.innerHTML = "";

            if (tasks.length === 0) {
                taskList.textContent = "No tasks found. Add a new task!";
                return;
            }

            tasks.forEach(task => {
                const card = document.createElement("div");
                card.className = "task-card";

                const safeTitle = escapeHTML(task.title);
                const safeDescription = escapeHTML(
                    task.description || "No description"
                );

                card.innerHTML = `
                    <h3>${safeTitle}</h3>
                    <p>${safeDescription}</p>

                    <div class="task-meta">
                        <span>Priority: ${escapeHTML(task.priority)}</span>
                        <span>Status: ${escapeHTML(task.status)}</span>
                    </div>

                    <div class="task-actions">
                        <button class="edit-btn" data-id="${task.id}">
                            Edit
                        </button>

                        <button class="delete-btn" data-id="${task.id}">
                            Delete
                        </button>
                    </div>
                `;

                taskList.appendChild(card);
            });

            document.querySelectorAll(".edit-btn").forEach(button => {
                button.addEventListener("click", () => {
                    editTask(Number(button.dataset.id));
                });
            });

            document.querySelectorAll(".delete-btn").forEach(button => {
                button.addEventListener("click", () => {
                    deleteTask(Number(button.dataset.id));
                });
            });
        }

        // ====================================
        // ESCAPE HTML
        // ====================================

        function escapeHTML(value) {
            return String(value).replace(/[&<>"']/g, character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]);
        }

        // ====================================
        // SHOW TASK FORM
        // ====================================

        document.getElementById("showTaskFormBtn")
            .addEventListener("click", () => {
                resetTaskForm();

                document.getElementById("taskForm")
                    .classList.remove("hidden");
            });

        // ====================================
        // CANCEL TASK FORM
        // ====================================

        document.getElementById("cancelTaskBtn")
            .addEventListener("click", () => {
                document.getElementById("taskForm")
                    .classList.add("hidden");
            });

        // ====================================
        // RESET FORM
        // ====================================

        function resetTaskForm() {
            document.getElementById("taskForm").reset();

            document.getElementById("taskId").value = "";

            document.getElementById("formHeading").textContent =
                "Create New Task";

            document.getElementById("saveTaskBtn").textContent =
                "Save Task";

            document.getElementById("taskMessage").textContent = "";
        }

        // ====================================
        // CREATE OR UPDATE TASK
        // ====================================

        document.getElementById("taskForm")
            .addEventListener("submit", async (event) => {

                event.preventDefault();

                const taskId = document.getElementById("taskId").value;

                const taskData = {
                    title: document.getElementById("taskTitle").value,
                    description: document.getElementById("taskDescription").value,
                    priority: document.getElementById("taskPriority").value,
                    status: document.getElementById("taskStatus").value
                };

                const url = taskId
                    ? `/tasks/${taskId}`
                    : "/tasks/";

                const method = taskId ? "PUT" : "POST";

                try {
                    const response = await fetch(url, {
                        method: method,
                        headers: headers,
                        body: JSON.stringify(taskData)
                    });

                    const data = response.status === 204
                        ? null
                        : await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data?.detail || "Unable to save task"
                        );
                    }

                    resetTaskForm();

                    document.getElementById("taskForm")
                        .classList.add("hidden");

                    await fetchTasks();

                } catch (error) {
                    document.getElementById("taskMessage").textContent =
                        error.message;
                }
            });

        // ====================================
        // EDIT TASK
        // ====================================

        function editTask(taskId) {
            const task = allTasks.find(item => item.id === taskId);

            if (!task) return;

            document.getElementById("taskId").value = task.id;
            document.getElementById("taskTitle").value = task.title;

            document.getElementById("taskDescription").value =
                task.description || "";

            const priority = [...document.getElementById("taskPriority").options]
                .find(option =>
                    option.value.toLowerCase() === task.priority.toLowerCase()
                );

            const status = [...document.getElementById("taskStatus").options]
                .find(option =>
                    option.value.toLowerCase() === task.status.toLowerCase()
                );

            document.getElementById("taskPriority").value =
                priority ? priority.value : "Medium";

            document.getElementById("taskStatus").value =
                status ? status.value : "Pending";

            document.getElementById("formHeading").textContent =
                "Edit Task";

            document.getElementById("saveTaskBtn").textContent =
                "Update Task";

            document.getElementById("taskForm")
                .classList.remove("hidden");

            document.getElementById("taskForm")
                .scrollIntoView({ behavior: "smooth" });
        }

        // ====================================
        // DELETE TASK
        // ====================================

        async function deleteTask(taskId) {
            if (!confirm("Are you sure you want to delete this task?")) {
                return;
            }

            try {
                const response = await fetch(`/tasks/${taskId}`, {
                    method: "DELETE",
                    headers: headers
                });

                if (!response.ok) {
                    throw new Error("Unable to delete task");
                }

                await fetchTasks();

            } catch (error) {
                alert(error.message);
            }
        }

        // ====================================
        // SEARCH AND FILTERS
        // ====================================

        function applyFilters() {
            const search = document.getElementById("searchInput")
                .value.trim().toLowerCase();

            const status = document.getElementById("statusFilter")
                .value.toLowerCase();

            const priority = document.getElementById("priorityFilter")
                .value.toLowerCase();

            const filteredTasks = allTasks.filter(task => {

                const title = (task.title || "").toLowerCase();
                const description = (task.description || "").toLowerCase();

                const matchesSearch =
                    title.includes(search) ||
                    description.includes(search);

                const matchesStatus =
                    !status || task.status.toLowerCase() === status;

                const matchesPriority =
                    !priority || task.priority.toLowerCase() === priority;

                return matchesSearch && matchesStatus && matchesPriority;
            });

            displayTasks(filteredTasks);
        }

        document.getElementById("searchInput")
            .addEventListener("input", applyFilters);

        document.getElementById("statusFilter")
            .addEventListener("change", applyFilters);

        document.getElementById("priorityFilter")
            .addEventListener("change", applyFilters);

        // ====================================
        // LOGOUT
        // ====================================

        document.getElementById("logoutBtn")
            .addEventListener("click", () => {
                localStorage.removeItem("access_token");
                window.location.href = "/login";
            });

        // ====================================
        // LOAD TASKS WHEN DASHBOARD OPENS
        // ====================================

        fetchTasks();

    }
}
