
const ageFilter = document.getElementById("ageFilter");
const awardFilter = document.getElementById("awardFilter");
const noResults = document.getElementById("noResults");
const achievementGrid = document.getElementById("achievementGrid");

const prevButton = document.getElementById("prevAchievement");
const nextButton = document.getElementById("nextAchievement");
const carouselIndicator = document.getElementById("carouselIndicator");

let filteredAchievements = [];
let currentIndex = 0;
let autoSlide;

// Ikon berdasarkan jenis penghargaan
function getAwardIcon(award) {
    if (award === "champion") return "🏆";
    if (award === "runner-up") return "🥈";
    if (award === "third-place") return "🥉";
    return "⭐";
}

// Menampilkan achievement
function displayAchievements() {
    const today = new Date();
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setFullYear(today.getFullYear() - 1);

    filteredAchievements = achievements.filter(item => {
        const achievementDate = new Date(item.date + "T00:00:00");

        return achievementDate >= twelveMonthsAgo &&
               achievementDate <= today;
    });

    filterAchievements();
}

// Membuat kartu achievement
function renderAchievement() {
    achievementGrid.querySelectorAll(".achievement-card")
        .forEach(card => card.remove());

    if (filteredAchievements.length === 0) {
        noResults.style.display = "block";
        carouselIndicator.textContent = "0 / 0";
        prevButton.disabled = true;
        nextButton.disabled = true;
        return;
    }

    noResults.style.display = "none";

    const item = filteredAchievements[currentIndex];

    const card = document.createElement("article");
    card.className = "achievement-card";

    const imageContent = item.image
        ? `<img src="${item.image}" alt="Dokumentasi ${item.tournament}">`
        : `<div class="achievement-placeholder">
                <span>${getAwardIcon(item.award)}</span>
                <p>ACHIEVEMENT DOCUMENTATION</p>
           </div>`;

    card.innerHTML = `
        <div class="achievement-image">
            ${imageContent}
        </div>

        <div class="achievement-content">
            <div class="achievement-top">
                <span class="award-label">${item.awardName.toUpperCase()}</span>
                <span class="age-group">${item.ageGroup}</span>
            </div>

            <div class="trophy-icon">${getAwardIcon(item.award)}</div>

            <p class="achievement-kicker">PERSIGON ACHIEVEMENT</p>

            <h3>${item.awardName}</h3>

            <h4 class="tournament-name">${item.tournament}</h4>

            <div class="achievement-info">
                <span>📍 ${item.location}</span>
                <span>📅 ${item.date}</span>
            </div>

            <p class="achievement-description">
                ${item.description || ""}
            </p>
        </div>
    `;

    achievementGrid.appendChild(card);

    carouselIndicator.textContent =
        `${currentIndex + 1} / ${filteredAchievements.length}`;

    prevButton.disabled = filteredAchievements.length <= 1;
    nextButton.disabled = filteredAchievements.length <= 1;
}

// Filter usia dan penghargaan
function filterAchievements() {
    const selectedAge = ageFilter.value;
    const selectedAward = awardFilter.value;

    filteredAchievements = achievements.filter(item => {
        const achievementDate = new Date(item.date + "T00:00:00");
        const today = new Date();
        const twelveMonthsAgo = new Date();

        twelveMonthsAgo.setFullYear(today.getFullYear() - 1);

        const withinPeriod =
            achievementDate >= twelveMonthsAgo &&
            achievementDate <= today;

        const matchAge =
            selectedAge === "all" || selectedAge === item.ageGroup;

        const matchAward =
            selectedAward === "all" || selectedAward === item.award;

        return withinPeriod && matchAge && matchAward;
    });

    currentIndex = 0;
    renderAchievement();
    resetAutoSlide();
}

// Navigasi carousel
function showNextAchievement() {
    if (filteredAchievements.length <= 1) return;

    currentIndex =
        (currentIndex + 1) % filteredAchievements.length;

    renderAchievement();
}

function showPreviousAchievement() {
    if (filteredAchievements.length <= 1) return;

    currentIndex =
        (currentIndex - 1 + filteredAchievements.length) %
        filteredAchievements.length;

    renderAchievement();
}

// Auto slide setiap 7 detik
function startAutoSlide() {
    clearInterval(autoSlide);

    if (filteredAchievements.length > 1) {
        autoSlide = setInterval(showNextAchievement, 7000);
    }
}

function resetAutoSlide() {
    startAutoSlide();
}

ageFilter.addEventListener("change", filterAchievements);
awardFilter.addEventListener("change", filterAchievements);

prevButton.addEventListener("click", () => {
    showPreviousAchievement();
    resetAutoSlide();
});

nextButton.addEventListener("click", () => {
    showNextAchievement();
    resetAutoSlide();
});

// Jalankan saat halaman dibuka
async function initializeAchievements() {
    await loadAchievements();
    displayAchievements();
}

initializeAchievements();