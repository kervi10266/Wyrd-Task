
let workItems = [];
let today = "";


// Load company data
async function loadData() {

    try {

        const response = await fetch("data/work-items.json");

        if (!response.ok) {
            throw new Error("Unable to load company data");
        }

        const data = await response.json();

        workItems = data.items;
        today = data.today;

        updateStats();

    } catch (error) {

        console.log("Error loading data:", error);

        document.getElementById("attention-list").innerHTML =
            '<p class="empty-message">Unable to load jobs.</p>';

        document.getElementById("jobs-list").innerHTML =
            '<p class="empty-message">Please check your data file and server.</p>';

    }

}


// Check if job is overdue
function isOverdue(job) {

    return job.due < today && job.status !== "done";

}


// Calculate statistics
function updateStats() {

    const totalJobs = workItems.length;

    const overdueJobs = workItems.filter(job => isOverdue(job));

    const blockedJobs = workItems.filter(job => {
        return job.status === "blocked";
    });

    const progressJobs = workItems.filter(job => {
        return job.status === "in_progress";
    });

    document.getElementById("total-count").textContent = totalJobs;

    document.getElementById("overdue-count").textContent =
        overdueJobs.length;

    document.getElementById("blocked-count").textContent =
        blockedJobs.length;

    document.getElementById("progress-count").textContent =
        progressJobs.length;

    showAttentionJobs();

    renderJobs();

}


// Show overdue and blocked jobs
function showAttentionJobs() {

    const attentionList = document.getElementById("attention-list");

    // Combine overdue and blocked jobs without duplicates
    const attentionJobs = workItems.filter(job => {
        return isOverdue(job) || job.status === "blocked";
    });

    if (attentionJobs.length === 0) {

        attentionList.innerHTML =
            '<p class="empty-message">Nothing needs attention right now.</p>';

        return;

    }

    attentionList.innerHTML = attentionJobs.map(job => {

        const overdue = isOverdue(job);
        const blocked = job.status === "blocked";

        let label = "";

        if (overdue && blocked) {
            label = "OVERDUE · BLOCKED";
        } else if (overdue) {
            label = "OVERDUE";
        } else {
            label = "BLOCKED";
        }

        return `
            <div class="attention-card ${blocked ? "blocked-card" : ""}">

                <span class="attention-type">${label}</span>

                <h3>${job.title}</h3>

                <div class="attention-meta">
                    ${job.client} · Due ${job.due}
                </div>

            </div>
        `;

    }).join("");

}


// Show all jobs, search, filter and sort
function renderJobs() {

    const jobsList = document.getElementById("jobs-list");

    const searchText = document.getElementById("search-input")
        .value.toLowerCase().trim();

    const statusFilter = document.getElementById("status-filter").value;

    const priorityFilter = document.getElementById("priority-filter").value;

    const sortFilter = document.getElementById("sort-filter").value;


    // Search and filter jobs
    let filteredJobs = workItems.filter(job => {

        const matchesSearch =
            job.title.toLowerCase().includes(searchText) ||
            job.client.toLowerCase().includes(searchText) ||
            job.brand.toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "all" || job.status === statusFilter;

        const matchesPriority =
            priorityFilter === "all" || job.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;

    });


    // Sort jobs by priority
    const priorityOrder = {
        urgent: 1,
        high: 2,
        normal: 3,
        low: 4
    };

    if (sortFilter === "priority") {

        filteredJobs.sort((a, b) => {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

    }

    // Sort by nearest due date
    else if (sortFilter === "due-asc") {

        filteredJobs.sort((a, b) => {
            return a.due.localeCompare(b.due);
        });

    }

    // Sort by latest due date
    else if (sortFilter === "due-desc") {

        filteredJobs.sort((a, b) => {
            return b.due.localeCompare(a.due);
        });

    }


    // Show message if no jobs found
    if (filteredJobs.length === 0) {

        jobsList.innerHTML =
            '<p class="empty-message">No jobs found. Try changing your search or filters.</p>';

        return;

    }


    // Display job cards
    jobsList.innerHTML = filteredJobs.map(job => {

        return `
            <div class="job-card">

                <h3>${job.title}</h3>

                <p>Client: ${job.client}</p>

                <p>Brand: ${job.brand}</p>

                <div class="job-badges">

                    <span class="status-badge ${job.status}">
                        ${job.status.replace("_", " ")}
                    </span>

                    <span class="priority-badge ${job.priority}">
                        ${job.priority}
                    </span>

                </div>

                <p>Due: ${job.due}</p>

            </div>
        `;

    }).join("");

}


// Search event
document.getElementById("search-input").addEventListener("input", function() {

    renderJobs();

});


// Status filter event
document.getElementById("status-filter").addEventListener("change", function() {

    renderJobs();

});


// Priority filter event
document.getElementById("priority-filter").addEventListener("change", function() {

    renderJobs();

});


// Sorting event
document.getElementById("sort-filter").addEventListener("change", function() {

    renderJobs();

});


// Light and dark mode
const themeToggle = document.getElementById("theme-toggle");


// Load saved theme
const savedTheme = localStorage.getItem("workTrackerTheme");

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");

}


// Update button text
function updateThemeButton() {

    if (document.body.classList.contains("dark-mode")) {

        themeToggle.textContent = "☀️ Light Mode";

    } else {

        themeToggle.textContent = "🌙 Dark Mode";

    }

}

updateThemeButton();


// Toggle theme
themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        localStorage.setItem("workTrackerTheme", "dark");

    } else {

        localStorage.setItem("workTrackerTheme", "light");

    }

    updateThemeButton();

});


// Start application
loadData();
