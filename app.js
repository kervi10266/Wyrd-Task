const statusLabels = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done"
};

const priorityLabels = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low"
};

let allItems = [];
let currentItems = [];
let today = new Date().toISOString().slice(0, 10);


// Get HTML elements
function getElement(id) {
  return document.getElementById(id);
}


// Format date
function formatDate(date) {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short"
  });
}


// Check if task is completed
function isFinished(item) {
  return item.status === "done";
}


// Check if task is overdue
function isOverdue(item) {
  return item.due && item.due < today && !isFinished(item);
}


// Get task owners
function getOwners(item) {
  if (Array.isArray(item.owners)) {
    return item.owners.join(", ");
  }

  return item.owners || "-";
}


// Escape HTML text from JSON values
function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, function (char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}


// Show client names in sidebar
function renderClients() {
  const clients = [];

  allItems.forEach(function (item) {
    if (item.client && !clients.includes(item.client)) {
      clients.push(item.client);
    }
  });

  getElement("client-links").innerHTML = "";

  clients.forEach(function (client) {
    getElement("client-links").innerHTML += `
      <a href="#" class="nav-link client-link" data-client="${safeText(client)}">
        <span>◈</span> ${safeText(client)}
      </a>
    `;
  });

  getElement("client-filter").innerHTML =
    '<option value="all">All clients</option>';

  clients.forEach(function (client) {
    getElement("client-filter").innerHTML += `
      <option value="${safeText(client)}">${safeText(client)}</option>
    `;
  });

  document.querySelectorAll(".client-link").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();

      getElement("client-filter").value = this.dataset.client;
      applyFilters();
    });
  });
}


// Show summary cards
function renderStats() {
  const overdue = currentItems.filter(isOverdue).length;

  const blocked = currentItems.filter(function (item) {
    return item.status === "blocked";
  }).length;

  const progress = currentItems.filter(function (item) {
    return item.status === "in_progress";
  }).length;

  const completed = currentItems.filter(function (item) {
    return item.status === "done";
  }).length;

  getElement("overdue-count").textContent = overdue;
  getElement("blocked-count").textContent = blocked;
  getElement("progress-count").textContent = progress;
  getElement("completed-count").textContent = completed;

  getElement("work-nav-count").textContent = currentItems.length;
}


// Calculate attention score
function getAttentionScore(item) {
  let score = 0;

  if (isOverdue(item)) score += 100;
  if (item.status === "blocked") score += 80;
  if (item.priority === "urgent") score += 60;
  if (item.priority === "high") score += 30;

  return score;
}


// Show tasks that need attention
function renderAttention() {
  const attentionItems = currentItems
    .filter(function (item) {
      return !isFinished(item) && getAttentionScore(item) > 0;
    })
    .sort(function (a, b) {
      return getAttentionScore(b) - getAttentionScore(a);
    })
    .slice(0, 3);

  getElement("attention-count").textContent =
    attentionItems.length + " tasks";

  getElement("attention-list").innerHTML = "";

  if (attentionItems.length === 0) {
    getElement("attention-list").innerHTML =
      "<p>No tasks need immediate attention.</p>";
    return;
  }

  attentionItems.forEach(function (item) {
    let reason = "High priority";

    if (isOverdue(item)) {
      reason = "Overdue";
    } else if (item.status === "blocked") {
      reason = "Blocked";
    } else if (item.priority === "urgent") {
      reason = "Urgent priority";
    }

    getElement("attention-list").innerHTML += `
      <div class="attention-item">
        <h3>${safeText(item.title)}</h3>
        <p>${safeText(item.client)} · ${safeText(item.id)}</p>
        <span>${reason}</span>
      </div>
    `;
  });
}


// Show all tasks in table
function renderTable() {
  getElement("rows").innerHTML = "";

  getElement("result-count").textContent =
    currentItems.length + " tasks";

  if (currentItems.length === 0) {
    getElement("empty-state").style.display = "block";
    return;
  }

  getElement("empty-state").style.display = "none";

  currentItems.forEach(function (item) {
    const overdueClass = isOverdue(item) ? "overdue-text" : "";

    getElement("rows").innerHTML += `
      <tr>
        <td>
          <span class="task-title">${safeText(item.title)}</span>
          <span class="task-id">${safeText(item.id)}</span>
        </td>

        <td>${safeText(item.client)}</td>

        <td>
          <span class="status status-${safeText(item.status)}">
            ${safeText(statusLabels[item.status] || item.status)}
          </span>
        </td>

        <td>
          <span class="priority priority-${safeText(item.priority)}">
            ${safeText(priorityLabels[item.priority] || item.priority)}
          </span>
        </td>

        <td>${safeText(getOwners(item))}</td>

        <td class="${overdueClass}">
          ${formatDate(item.due)}
        </td>
      </tr>
    `;
  });
}


// Show upcoming deadlines
function renderDeadlines() {
  const deadlines = currentItems
    .filter(function (item) {
      return !isFinished(item) &&
        item.due &&
        item.due >= today;
    })
    .sort(function (a, b) {
      return a.due.localeCompare(b.due);
    })
    .slice(0, 5);

  getElement("deadline-list").innerHTML = "";

  if (deadlines.length === 0) {
    getElement("deadline-list").innerHTML =
      "<p>No upcoming deadlines.</p>";
    return;
  }

  deadlines.forEach(function (item) {
    getElement("deadline-list").innerHTML += `
      <div class="deadline-item">
        <div>
          <strong>${safeText(item.title)}</strong>
          <p>${safeText(item.client)}</p>
        </div>

        <span class="deadline-date">
          ${formatDate(item.due)}
        </span>
      </div>
    `;
  });
}


// Show team workload
function renderTeam() {
  const team = {};

  currentItems.forEach(function (item) {
    if (isFinished(item)) return;

    let owners = item.owners || [];

    if (!Array.isArray(owners)) {
      owners = [owners];
    }

    owners.forEach(function (owner) {
      if (!owner) return;

      if (!team[owner]) {
        team[owner] = 0;
      }

      team[owner]++;
    });
  });

  getElement("team-list").innerHTML = "";

  const members = Object.keys(team);

  if (members.length === 0) {
    getElement("team-list").innerHTML =
      "<p>No active team tasks.</p>";
    return;
  }

  members.sort(function (a, b) {
    return team[b] - team[a];
  });

  members.forEach(function (member) {
    getElement("team-list").innerHTML += `
      <div class="team-item">
        <div>
          <strong>${safeText(member)}</strong>
          <p>Unfinished tasks</p>
        </div>

        <span class="team-number">${team[member]}</span>
      </div>
    `;
  });
}


// Render complete dashboard
function renderAll() {
  renderStats();
  renderAttention();
  renderTable();
  renderDeadlines();
  renderTeam();
}


// Apply search and filters
function applyFilters() {
  const search = getElement("search-input").value.toLowerCase();
  const client = getElement("client-filter").value;
  const status = getElement("status-filter").value;
  const priority = getElement("priority-filter").value;

  currentItems = allItems.filter(function (item) {
    const matchesSearch =
      (item.title || "").toLowerCase().includes(search) ||
      (item.id || "").toLowerCase().includes(search) ||
      (item.client || "").toLowerCase().includes(search);

    const matchesClient =
      client === "all" || item.client === client;

    const matchesStatus =
      status === "all" || item.status === status;

    const matchesPriority =
      priority === "all" || item.priority === priority;

    return matchesSearch &&
      matchesClient &&
      matchesStatus &&
      matchesPriority;
  });

  renderAll();
}


// Clear all filters
function clearFilters() {
  getElement("search-input").value = "";
  getElement("client-filter").value = "all";
  getElement("status-filter").value = "all";
  getElement("priority-filter").value = "all";

  applyFilters();
}


// Change data mode
function changeDataMode() {
  const mode = getElement("data-mode").value;

  if (mode === "empty") {
    allItems = [];
  } else if (mode === "overloaded") {
    allItems = [];

    for (let i = 0; i < 5; i++) {
      allItems = allItems.concat(
        originalItems.map(function (item) {
          return {
            ...item,
            id: item.id + "-" + (i + 1)
          };
        })
      );
    }
  } else {
    allItems = [...originalItems];
  }

  renderClients();
  clearFilters();
}


// Light and dark mode
function applyTheme(theme) {
  document.body.dataset.theme = theme;

  if (theme === "dark") {
    getElement("theme-toggle").innerHTML =
      "☀ <span>Light mode</span>";
  } else {
    getElement("theme-toggle").innerHTML =
      "☾ <span>Dark mode</span>";
  }
}


function setupTheme() {
  const savedTheme = localStorage.getItem("workspace-theme") || "dark";

  applyTheme(savedTheme);

  getElement("theme-toggle").addEventListener("click", function () {
    let theme = document.body.dataset.theme;

    if (theme === "dark") {
      theme = "light";
    } else {
      theme = "dark";
    }

    applyTheme(theme);
    localStorage.setItem("workspace-theme", theme);
  });
}


// Mobile sidebar
function setupMenu() {
  getElement("menu-toggle").addEventListener("click", function () {
    getElement("sidebar").classList.toggle("show");
    getElement("mobile-overlay").classList.toggle("show");
  });

  getElement("mobile-overlay").addEventListener("click", function () {
    getElement("sidebar").classList.remove("show");
    getElement("mobile-overlay").classList.remove("show");
  });
}


// Setup filters and buttons
function setupControls() {
  getElement("search-input").addEventListener("input", applyFilters);
  getElement("client-filter").addEventListener("change", applyFilters);
  getElement("status-filter").addEventListener("change", applyFilters);
  getElement("priority-filter").addEventListener("change", applyFilters);

  getElement("clear-filters").addEventListener("click", clearFilters);
  getElement("empty-reset").addEventListener("click", clearFilters);

  getElement("data-mode").addEventListener("change", changeDataMode);
}


// Start application
async function main() {
  setupTheme();
  setupMenu();
  setupControls();

  try {
    const response = await fetch("./data/work-items.json");

    if (!response.ok) {
      throw new Error("Could not load work-items.json");
    }

    const workData = await response.json();

    today = workData.today || today;

    originalItems = workData.items || workData;

    allItems = [...originalItems];

    getElement("today-date").textContent = formatDate(today);

    getElement("subtitle").textContent =
      "Manage " + allItems.length + " production tasks across all clients.";

    renderClients();
    renderAll();

  } catch (error) {
    console.log(error);

    getElement("rows").innerHTML = `
      <tr>
        <td colspan="6">Unable to load data. Please check your JSON file.</td>
      </tr>
    `;
  }
}


main();