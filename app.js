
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

        console.log(workItems);
        console.log(today);

        updateStats();

    } catch (error) {

        console.log("Error loading data:", error);

    }

}


// Calculate statistics
function updateStats() {

    // Total jobs
    const totalJobs = workItems.length;

    // Overdue jobs
    const overdueJobs = workItems.filter(job => {
        return job.due < today && job.status !== "done";
    });

    // Blocked jobs
    const blockedJobs = workItems.filter(job => {
        return job.status === "blocked";
    });

    // In progress jobs
    const progressJobs = workItems.filter(job => {
        return job.status === "in_progress";
    });

    // Show numbers in HTML
    document.getElementById("total-count").textContent = totalJobs;

    document.getElementById("overdue-count").textContent =
        overdueJobs.length;

    document.getElementById("blocked-count").textContent =
        blockedJobs.length;

    document.getElementById("progress-count").textContent =
        progressJobs.length;

    // Update other sections
    showAttentionJobs();
    renderJobs();

}


// Check if job is overdue
function isOverdue(job) {

    return job.due < today && job.status !== "done";

}


// Show attention jobs
function showAttentionJobs() {

    const attentionList = document.getElementById("attention-list");

    // Find overdue jobs
    const overdueJobs = workItems.filter(job => {
        return isOverdue(job);
    });

    // Find blocked jobs
    const blockedJobs = workItems.filter(job => {
        return job.status === "blocked";
    });

    // Combine both lists
    const attentionJobs = [...overdueJobs, ...blockedJobs];

    // Show message if no jobs found
    if (attentionJobs.length === 0) {

        attentionList.innerHTML = "<p>Nothing needs attention right now.</p>";

        return;

    }

    // Display jobs
    attentionList.innerHTML = attentionJobs.map(job => {

        const overdue = isOverdue(job);

        return `
            <div class="attention-card ${overdue ? "" : "blocked-card"}">

                <span class="attention-type">
                    ${overdue ? "OVERDUE" : "BLOCKED"}
                </span>

                <h3>${job.title}</h3>

                <div class="attention-meta">
                    ${job.client} · Due ${job.due}
                </div>

            </div>
        `;

    }).join("");

}


// Show all jobs and search jobs
function renderJobs() {

    const jobsList = document.getElementById("jobs-list");

    const searchInput = document.getElementById("search-input");

    const searchText = searchInput.value.toLowerCase().trim();

    const statusFilter = document.getElementById("status-filter").value;

    // Filter jobs
  const filteredJobs = workItems.filter(job => {

    const matchesSearch =
        job.title.toLowerCase().includes(searchText) ||
        job.client.toLowerCase().includes(searchText) ||
        job.brand.toLowerCase().includes(searchText);

    const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;

    return matchesSearch && matchesStatus;

});

    // Show message if no jobs found
    if (filteredJobs.length === 0) {

        jobsList.innerHTML = "<p>No jobs found.</p>";

        return;

    }

    // Display jobs
    jobsList.innerHTML = filteredJobs.map(job => {

        return `
            <div class="job-card">

                <h3>${job.title}</h3>

                <p>Client: ${job.client}</p>

                <p>Brand: ${job.brand}</p>

                <p>Status: ${job.status}</p>

                <p>Priority: ${job.priority}</p>

                <p>Due: ${job.due}</p>

            </div>
        `;

    }).join("");

}


// Search jobs when user types
document.getElementById("search-input").addEventListener("input", function() {

    renderJobs();

});

// Status filter event
document.getElementById("status-filter").addEventListener("change", function() {

    renderJobs();

});
// Start application
loadData();
