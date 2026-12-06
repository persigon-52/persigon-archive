
// =====================================
// PERSIGON HOME - SUPABASE DATA
// =====================================

function homeEscape(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function homeFormatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString + "T00:00:00");

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// =====================================
// FEATURED ACHIEVEMENTS
// =====================================

async function loadHomeAchievements() {
    const container = document.getElementById("homeAchievements");

    const { data, error } = await supabaseClient
        .from("achievements")
        .select("*")
        .order("date", { ascending: false })
        .limit(3);

    if (error) {
        console.error("Gagal memuat prestasi Home:", error);
        container.innerHTML =
            '<p class="home-empty">Prestasi belum dapat dimuat.</p>';
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML =
            '<p class="home-empty">Belum ada prestasi yang didokumentasikan.</p>';
        return;
    }

    container.innerHTML = data.map(item => {
        const image = item.image_url
            ? `<img src="${homeEscape(item.image_url)}" alt="Dokumentasi ${homeEscape(item.tournament)}">`
            : `<div class="home-achievement-placeholder">PERSIGON</div>`;

        return `
            <article class="home-achievement-card">
                <div class="home-achievement-image">
                    ${image}
                </div>

                <div class="home-achievement-content">
                    <span class="home-achievement-award">
                        ${homeEscape(item.award_name || item.award)}
                    </span>

                    <span class="home-achievement-age">
                        ${homeEscape(item.age_group)}
                    </span>

                    <h3>${homeEscape(item.tournament)}</h3>

                    <p class="home-achievement-date">
                        ${homeEscape(homeFormatDate(item.date))}
                    </p>

                    <p class="home-achievement-description">
                        ${homeEscape(item.description || "A moment worth remembering.")}
                    </p>
                </div>
            </article>
        `;
    }).join("");
}


// =====================================
// LATEST ACTIVITIES
// =====================================

async function loadHomeActivities() {
    const container = document.getElementById("homeActivities");

    const { data, error } = await supabaseClient
        .from("events")
        .select("*");

    if (error) {
        console.error("Gagal memuat aktivitas Home:", error);
        container.innerHTML =
            '<p class="home-empty">Aktivitas belum dapat dimuat.</p>';
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activities = (data || [])
        .filter(item => {
            if (!item.date) return false;

            const date = new Date(item.date + "T00:00:00");

            return !Number.isNaN(date.getTime()) && date < today;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);

    if (activities.length === 0) {
        container.innerHTML =
            '<p class="home-empty">Belum ada aktivitas yang didokumentasikan.</p>';
        return;
    }

    container.innerHTML = activities.map((item, index) => `
        <article class="home-activity-card">
            <div class="home-activity-index">
                0${index + 1}
            </div>

            <div class="home-activity-content">
                <p class="home-activity-date">
                    ${homeEscape(homeFormatDate(item.date))}
                </p>

                <h3>${homeEscape(item.name)}</h3>

                <p>
                    ${homeEscape(item.description || "Persigon activity.")}
                </p>

                <span class="home-activity-age">
                    ${homeEscape(item.age_group)}
                </span>
            </div>

            <div class="home-activity-arrow">↗</div>
        </article>
    `).join("");
}


// =====================================
// INITIALIZE HOME
// =====================================

async function initializeHome() {
    await Promise.all([
        loadHomeAchievements(),
        loadHomeActivities()
    ]);
}

initializeHome();
