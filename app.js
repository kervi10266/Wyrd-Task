
let workItems = [];
let today = "";

// Load company data
async function loadData() {

    try {

        const response = await fetch("data/work-items.json");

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
showAttentionJobs();
}


// Start application
loadData();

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
showAttentionJobs();

