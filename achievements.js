
let achievements = [];

async function loadAchievements() {
    const { data, error } = await supabaseClient
        .from("achievements")
        .select("*")
        .order("date", { ascending: false });

    if (error) {
        console.error("Gagal mengambil data prestasi:", error);
        return;
    }

    achievements = data.map(item => ({
        id: item.id,
        tournament: item.tournament,
        ageGroup: item.age_group,
        award: item.award,
        awardName: item.award_name || item.award,
        date: item.date,
        location: item.location,
        description: item.description || "",
        image: item.image_url || ""
    }));
}
