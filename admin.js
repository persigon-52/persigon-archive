
// =====================================
// CONFIGURATION
// =====================================

const ADMIN_UID = "edccd143-7b09-459b-883a-7ae9e13ade03";
const PHOTO_BUCKET = "achievement-photos";

let editingId = null;
let editingEventId = null;

let achievements = [];
let events = [];

const achievementForm = document.getElementById("achievementForm");
const eventForm = document.getElementById("eventForm");
const loginForm = document.getElementById("loginForm");

const adminLogin = document.getElementById("adminLogin");
const adminPanel = document.getElementById("adminPanel");
const loginMessage = document.getElementById("loginMessage");


// =====================================
// HELPER FUNCTIONS
// =====================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showLoginMessage(message) {
    loginMessage.textContent = message;
}

function resetAchievementForm() {
    editingId = null;
    achievementForm.reset();

    achievementForm.querySelector("button[type='submit']")
        .textContent = "Save Achievement";
}

function resetEventForm() {
    editingEventId = null;
    eventForm.reset();

    eventForm.querySelector("button[type='submit']")
        .textContent = "Save Event";
}


// =====================================
// AUTHENTICATION
// =====================================

function showAdminDashboard() {
    adminLogin.hidden = true;
    adminPanel.hidden = false;
}

function showAdminLogin() {
    adminPanel.hidden = true;
    adminLogin.hidden = false;
}

async function checkAdminSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        showAdminLogin();
        return;
    }

    const session = data.session;

    if (!session) {
        showAdminLogin();
        return;
    }

    if (session.user.id !== ADMIN_UID) {
        await supabaseClient.auth.signOut();
        showAdminLogin();
        showLoginMessage("This account is not authorized.");
        return;
    }

    showAdminDashboard();

    await loadAdminData();
}


// Login
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const button = loginForm.querySelector("button[type='submit']");

    button.disabled = true;
    showLoginMessage("Signing in...");

    try {
        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        if (data.user.id !== ADMIN_UID) {
            await supabaseClient.auth.signOut();
            throw new Error("This account is not authorized.");
        }

        showAdminDashboard();
        showLoginMessage("");

        await loadAdminData();

    } catch (error) {
        console.error(error);
        showLoginMessage(error.message || "Login failed.");
    } finally {
        button.disabled = false;
    }
});


// Logout button
const adminHeader = adminPanel.querySelector("header");

const logoutButton = document.createElement("button");
logoutButton.type = "button";
logoutButton.textContent = "Logout";
logoutButton.className = "delete-button";
logoutButton.style.marginTop = "15px";

adminHeader.appendChild(logoutButton);

logoutButton.addEventListener("click", async function() {
    const confirmed = confirm("Are you sure you want to log out?");

    if (!confirmed) return;

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert("Logout failed: " + error.message);
        return;
    }

    resetAchievementForm();
    resetEventForm();
    showAdminLogin();
    showLoginMessage("");
});


// =====================================
// IMAGE UPLOAD
// =====================================

async function uploadAchievementImage(file) {
    if (!file.type.startsWith("image/")) {
        throw new Error("Please select a valid image file.");
    }

    const extension = file.name.split(".").pop().toLowerCase();
    const filePath = `${crypto.randomUUID()}.${extension}`;

    const { error } = await supabaseClient.storage
        .from(PHOTO_BUCKET)
        .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) throw error;

    const { data } = supabaseClient.storage
        .from(PHOTO_BUCKET)
        .getPublicUrl(filePath);

    return data.publicUrl;
}


// =====================================
// LOAD ADMIN DATA
// =====================================

async function loadAdminData() {
    await Promise.all([
        displayAdminRecords(),
        displayAdminEvents()
    ]);
}


// =====================================
// ACHIEVEMENT MANAGEMENT
// =====================================

// Save achievement
achievementForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const button = achievementForm.querySelector("button[type='submit']");
    const imageInput = document.getElementById("achievementImage");
    const selectedFile = imageInput.files[0];

    button.disabled = true;

    try {
        let imageURL = "";

        const existingAchievement = achievements.find(
            item => item.id === editingId
        );

        // Keep existing photo when no new photo is selected
        if (existingAchievement) {
            imageURL = existingAchievement.image_url || "";
        }

        // Upload a new photo if selected
        if (selectedFile) {
            imageURL = await uploadAchievementImage(selectedFile);
        }

        const achievementData = {
            tournament: document.getElementById("tournament").value,
            age_group: document.getElementById("ageGroup").value,
            award: document.getElementById("award").value,
            award_name: document.getElementById("awardName").value,
            date: document.getElementById("date").value,
            location: document.getElementById("location").value,
            description: document.getElementById("description").value,
            image_url: imageURL
        };

        let result;

        if (editingId !== null) {
            result = await supabaseClient
                .from("achievements")
                .update(achievementData)
                .eq("id", editingId);
        } else {
            result = await supabaseClient
                .from("achievements")
                .insert([achievementData]);
        }

        if (result.error) throw result.error;

        alert("Achievement successfully saved!");

        resetAchievementForm();
        await displayAdminRecords();

    } catch (error) {
        console.error(error);
        alert("Achievement could not be saved: " + error.message);
    } finally {
        button.disabled = false;
    }
});


// Display achievements
async function displayAdminRecords() {
    const adminRecords = document.getElementById("adminRecords");

    const { data, error } = await supabaseClient
        .from("achievements")
        .select("*")
        .order("date", { ascending: false });

    if (error) {
        console.error(error);
        adminRecords.innerHTML = "<p>Could not load achievement records.</p>";
        return;
    }

    achievements = data || [];
    adminRecords.innerHTML = "";

    if (achievements.length === 0) {
        adminRecords.innerHTML = `
            <p class="no-results">No achievement records yet.</p>
        `;
        return;
    }

    achievements.forEach(item => {
        const record = document.createElement("article");
        record.className = "admin-record-card";

        record.innerHTML = `
            <div>
                <span class="age-group">${escapeHTML(item.age_group)}</span>
                <h3>${escapeHTML(item.tournament)}</h3>
                <p>${escapeHTML(item.award_name)}</p>
                <small>${escapeHTML(item.date)} · ${escapeHTML(item.location)}</small>
                ${item.image_url ? "<p>Photo attached</p>" : ""}
            </div>

            <div class="record-actions">
                <button type="button" class="edit-button"
                    onclick="editAchievement(${item.id})">Edit</button>

                <button type="button" class="delete-button"
                    onclick="deleteAchievement(${item.id})">Delete</button>
            </div>
        `;

        adminRecords.appendChild(record);
    });
}


// Edit achievement
function editAchievement(id) {
    const item = achievements.find(a => a.id === id);

    if (!item) return;

    editingId = id;

    document.getElementById("tournament").value = item.tournament;
    document.getElementById("ageGroup").value = item.age_group;
    document.getElementById("award").value = item.award;
    document.getElementById("awardName").value = item.award_name || "";
    document.getElementById("date").value = item.date;
    document.getElementById("location").value = item.location;
    document.getElementById("description").value = item.description || "";
    document.getElementById("achievementImage").value = "";

    achievementForm.querySelector("button[type='submit']")
        .textContent = "Update Achievement";

    achievementForm.scrollIntoView({ behavior: "smooth" });
}


// Delete achievement
async function deleteAchievement(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this achievement?"
    );

    if (!confirmed) return;

    try {
        const { error } = await supabaseClient
            .from("achievements")
            .delete()
            .eq("id", id);

        if (error) throw error;

        if (editingId === id) {
            resetAchievementForm();
        }

        await displayAdminRecords();

        alert("Achievement deleted successfully!");

    } catch (error) {
        console.error(error);
        alert("Could not delete achievement: " + error.message);
    }
}


// =====================================
// EVENT MANAGEMENT
// =====================================

// Save event
eventForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const button = eventForm.querySelector("button[type='submit']");
    button.disabled = true;

    try {
        const eventData = {
            name: document.getElementById("eventName").value,
            date: document.getElementById("eventDate").value || null,
            age_group: document.getElementById("eventAgeGroup").value,
            location: document.getElementById("eventLocation").value,
            description: document.getElementById("eventDescription").value
        };

        let result;

        if (editingEventId !== null) {
            result = await supabaseClient
                .from("events")
                .update(eventData)
                .eq("id", editingEventId);
        } else {
            result = await supabaseClient
                .from("events")
                .insert([eventData]);
        }

        if (result.error) throw result.error;

        alert("Event successfully saved!");

        resetEventForm();
        await displayAdminEvents();

    } catch (error) {
        console.error(error);
        alert("Event could not be saved: " + error.message);
    } finally {
        button.disabled = false;
    }
});


// Display events
async function displayAdminEvents() {
    const adminEvents = document.getElementById("adminEvents");

    const { data, error } = await supabaseClient
        .from("events")
        .select("*")
        .order("date", { ascending: true, nullsFirst: false });

    if (error) {
        console.error(error);
        adminEvents.innerHTML = "<p>Could not load event records.</p>";
        return;
    }

    events = data || [];
    adminEvents.innerHTML = "";

    if (events.length === 0) {
        adminEvents.innerHTML = `
            <p class="no-results">No event records yet.</p>
        `;
        return;
    }

    events.forEach(item => {
        const record = document.createElement("article");
        record.className = "admin-record-card";

        record.innerHTML = `
            <div>
                <span class="age-group">${escapeHTML(item.age_group)}</span>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${item.date ? escapeHTML(item.date) : "Date TBA"}</p>
                <small>${escapeHTML(item.location)}</small>
            </div>

            <div class="record-actions">
                <button type="button" class="edit-button"
                    onclick="editEvent(${item.id})">Edit</button>

                <button type="button" class="delete-button"
                    onclick="deleteEvent(${item.id})">Delete</button>
            </div>
        `;

        adminEvents.appendChild(record);
    });
}


// Edit event
function editEvent(id) {
    const item = events.find(e => e.id === id);

    if (!item) return;

    editingEventId = id;

    document.getElementById("eventName").value = item.name;
    document.getElementById("eventDate").value = item.date || "";
    document.getElementById("eventAgeGroup").value = item.age_group;
    document.getElementById("eventLocation").value = item.location;
    document.getElementById("eventDescription").value = item.description || "";

    eventForm.querySelector("button[type='submit']")
        .textContent = "Update Event";

    eventForm.scrollIntoView({ behavior: "smooth" });
}


// Delete event
async function deleteEvent(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
        const { error } = await supabaseClient
            .from("events")
            .delete()
            .eq("id", id);

        if (error) throw error;

        if (editingEventId === id) {
            resetEventForm();
        }

        await displayAdminEvents();

        alert("Event deleted successfully!");

    } catch (error) {
        console.error(error);
        alert("Could not delete event: " + error.message);
    }
}


// =====================================
// INITIALIZATION
// =====================================

supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
        showAdminLogin();
    }
});

checkAdminSession();
