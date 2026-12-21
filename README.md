Work Tracker Dashboard

A responsive work management dashboard built to help teams manage projects, track job progress, and identify tasks that need immediate attention.

1. The 3 Important Questions

When someone opens the dashboard at 10 AM, they should be able to answer these three questions within 5 seconds:

1. What needs my attention first?

The Needs Attention section highlights overdue and blocked jobs so users can quickly identify tasks that require immediate action.

2. What is the current status of our work?

The statistics cards display total jobs, overdue jobs, blocked jobs, and jobs currently in progress.

3. What should I work on next?

Users can search, filter, and sort jobs to quickly find the work that needs to be completed.

2. Design Decisions

- Highlighted overdue and blocked jobs to make important tasks noticeable.
- Grouped key statistics into separate dashboard cards.
- Added search functionality to find jobs by title, client, and brand.
- Added status and priority filters.
- Added sorting by priority and due date.
- Used status and priority badges for better visibility.
- Added light and dark themes.
- Used rounded cards, subtle borders, and a clean layout.
- Made the dashboard responsive for desktop and mobile screens.

3. Features

- Dashboard statistics
- Needs Attention section
- All Jobs listing
- Search jobs
- Filter by status
- Filter by priority
- Sort by priority and due date
- Light and dark mode toggle
- Responsive design
- Empty search results message
- JSON data integration
- Supports normal, empty, and overloaded (5x dataset) states

4. Technologies Used

- HTML5
- CSS3
- JavaScript
- JSON

5. Project Structure

work-tracker/
│
├── data/
│   ├── work-items.json
│   └── people-and-clients.json
│
├── index.html
├── style.css
└── script.js

6. How to Run Locally

1. Clone the repository.
2. Open the project folder in VS Code.
3. Run this command in the terminal:

python -m http.server 8000

4. Open your browser and visit:

http://localhost:8000

7. Data Handling & Testing

- Loads actual job information from the provided JSON data.
- Calculates dashboard statistics dynamically.
- Search, filters, and sorting work with the loaded dataset.
- Tested with normal and expanded datasets containing 5x the original jobs.
- Displays an appropriate message when no matching jobs are found.

8. Project Goal

The main goal of this dashboard is to make daily work management easier by highlighting important tasks, reducing information overload, and helping users understand project progress quickly.

---

Developed using HTML, CSS & JavaScript.
