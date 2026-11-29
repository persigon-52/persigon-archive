
const archiveGrid = document.getElementById("archiveGrid");
const archiveEmpty = document.getElementById("archiveEmpty");

const archiveAgeFilter = document.getElementById("archiveAgeFilter");
const archiveYearFilter = document.getElementById("archiveYearFilter");

let archivedAchievements = [];

// Membuat kartu arsip
function displayArchive() {
    const today = new Date();
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setFullYear(today.getFullYear() - 1);

    archivedAchievements = achievements.filter(item => {
        const achievementDate = new Date(item.date + "T00:00:00");

        return achievementDate < twelveMonthsAgo;
    });

    archiveGrid.querySelectorAll(".achievement-card")
        .forEach(card => card.remove());

    archivedAchievements.forEach(item => {
        const card = document.createElement("article");
        card.className = "achievement-card";

        let icon = "⭐";

        if (item.award === "champion") icon = "🏆";
        if (item.award === "runner-up") icon = "🥈";
        if (item.award === "third-place") icon = "🥉";

        const photoLink = item.image
            ? `<a href="${item.image}" target="_blank" rel="noopener noreferrer" class="archive-photo-link">
                    View Photo Documentation ↗
               </a>`
            : "";

        card.innerHTML = `
            <div class="achievement-top">
                <span class="award-label">${(item.awardName || "").toUpperCase()}</span>
                <span class="age-group">${item.ageGroup}</span>
            </div>

            <div class="trophy-icon">${icon}</div>

            <h3>${item.awardName || ""}</h3>
            <p class="tournament-name">${item.tournament}</p>

            <div class="achievement-info">
                <span>📍 ${item.location}</span>
                <span>📅 ${item.date}</span>
            </div>

            ${photoLink}
        `;

        archiveGrid.insertBefore(card, archiveEmpty);
    });

    // Mengisi pilihan tahun
    archiveYearFilter.innerHTML = '<option value="all">All Years</option>';

    const archiveYears = [
        ...new Set(
            archivedAchievements.map(item => item.date.substring(0, 4))
        )
    ].sort((a, b) => b - a);

    archiveYears.forEach(year => {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        archiveYearFilter.appendChild(option);
    });

    filterArchive();
}

// Filter arsip
function filterArchive() {
    const selectedAge = archiveAgeFilter.value;
    const selectedYear = archiveYearFilter.value;

    const cards = archiveGrid.querySelectorAll(".achievement-card");
    let visibleCount = 0;

    cards.forEach((card, index) => {
        const item = archivedAchievements[index];

        const matchAge =
            selectedAge === "all" ||
            item.ageGroup === selectedAge;

        const matchYear =
            selectedYear === "all" ||
            item.date.startsWith(selectedYear);

        if (matchAge && matchYear) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    archiveEmpty.style.display =
        visibleCount === 0 ? "block" : "none";
}

// Jalankan setelah data Supabase selesai dimuat
async function initializeArchive() {
    await loadAchievements();
    displayArchive();
}

archiveAgeFilter.addEventListener("change", filterArchive);
archiveYearFilter.addEventListener("change", filterArchive);

initializeArchive();
