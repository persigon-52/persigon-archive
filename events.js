
let events = [];

// Mengubah format tanggal
function getLocalEventDate(dateString) {
    if (!dateString) return null;

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return null;

    return date;
}

// Mengambil data kegiatan dari Supabase
async function loadEvents() {
    const { data, error } = await supabaseClient
        .from("events")
        .select("*");

    if (error) {
        console.error("Gagal mengambil data kegiatan:", error);
        return;
    }

    events = data.map(item => ({
        id: item.id,
        name: item.name,
        ageGroup: item.age_group,
        date: item.date,
        location: item.location,
        description: item.description || ""
    }));
}


// =====================================
// UPCOMING EVENTS
// =====================================

function displayUpcomingEvents() {
    const upcomingEventsGrid = document.getElementById("upcomingEventsGrid");
    const noUpcomingEvents = document.getElementById("noUpcomingEvents");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingEvents = events
        .filter(item => {
            const eventDate = getLocalEventDate(item.date);
            return !eventDate || eventDate >= today;
        })
        .sort((a, b) => {
            const dateA = getLocalEventDate(a.date);
            const dateB = getLocalEventDate(b.date);

            if (!dateA && !dateB) return 0;
            if (!dateA) return 1;
            if (!dateB) return -1;

            return dateA - dateB;
        });

    upcomingEventsGrid.innerHTML = "";

    if (upcomingEvents.length === 0) {
        upcomingEventsGrid.appendChild(noUpcomingEvents);
        noUpcomingEvents.style.display = "block";
        return;
    }

    noUpcomingEvents.style.display = "none";

    upcomingEvents.forEach(item => {
        const date = getLocalEventDate(item.date);

        const day = date ? date.getDate() : "TBA";

        const month = date
            ? date.toLocaleDateString("en-US", {
                month: "short"
            }).toUpperCase()
            : "DATE";

        const card = document.createElement("article");
        card.className = "event-card";

        card.innerHTML = `
            <div class="event-date-box">
                <span class="event-day">${day}</span>
                <span class="event-month">${month}</span>
            </div>

            <div class="event-details">
                <span class="event-status">UPCOMING</span>
                <h3>${item.name}</h3>
                <p>Age Group: ${item.ageGroup}</p>
                <p>Location: ${item.location}</p>
                ${item.description ? `<p>${item.description}</p>` : ""}
            </div>
        `;

        upcomingEventsGrid.appendChild(card);
    });
}


// =====================================
// LATEST ACTIVITIES
// =====================================

function displayLatestActivities() {
    const latestActivities = document.getElementById("latestActivities");
    const noLatestActivities = document.getElementById("noLatestActivities");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completedEvents = events
        .filter(item => {
            const eventDate = getLocalEventDate(item.date);
            return eventDate && eventDate < today;
        })
        .sort((a, b) => {
            return getLocalEventDate(b.date) - getLocalEventDate(a.date);
        })
        .slice(0, 3);

    latestActivities.innerHTML = "";

    if (completedEvents.length === 0) {
        latestActivities.appendChild(noLatestActivities);
        noLatestActivities.style.display = "block";
        return;
    }

    noLatestActivities.style.display = "none";

    completedEvents.forEach(item => {
        const date = getLocalEventDate(item.date);

        const formattedDate = date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const card = document.createElement("article");
        card.className = "activity-card";

        card.innerHTML = `
            <div class="activity-visual">
                <span>EVENT RECAP</span>
            </div>

            <div class="activity-content">
                <p class="event-date">${formattedDate}</p>
                <h3>${item.name}</h3>
                <p>${item.description || "Persigon activity."}</p>
            </div>
        `;

        latestActivities.appendChild(card);
    });
}


// =====================================
// INITIAL DISPLAY
// =====================================

async function initializeEvents() {
    await loadEvents();

    displayUpcomingEvents();
    displayLatestActivities();
}

initializeEvents();
