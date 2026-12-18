
/* ==========================================
   SpendSmart - Global Theme Manager
========================================== */

const themeToggle = document.getElementById("themeToggle");

// Apply the saved theme when the page loads
const savedTheme = localStorage.getItem("spendsmart-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
} else {
    document.body.classList.remove("dark-mode");
}

// Update the sidebar toggle appearance
const updateThemeButton = () => {
    if (!themeToggle) return;

    const isDarkMode = document.body.classList.contains("dark-mode");

    themeToggle.replaceChildren();

    const icon = document.createElement("i");
    icon.setAttribute(
        "data-lucide",
        isDarkMode ? "sun" : "moon"
    );

    const label = document.createElement("span");
    label.textContent = isDarkMode ? "Light Mode" : "Dark Mode";

    themeToggle.append(icon, label);

    themeToggle.setAttribute(
        "aria-label",
        isDarkMode ? "Switch to light mode" : "Switch to dark mode"
    );

    if (window.lucide) {
        lucide.createIcons();
    }
};

updateThemeButton();

// Toggle the entire website theme
if (themeToggle) {
    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("dark-mode");

        const isDarkMode =
            document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "spendsmart-theme",
            isDarkMode ? "dark" : "light"
        );

        updateThemeButton();
    });
}
