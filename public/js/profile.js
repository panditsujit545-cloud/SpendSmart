
// ==========================================
// AUTHENTICATION CHECK
// ==========================================

const authToken = localStorage.getItem("spendsmart-token");

const loggedInUser = JSON.parse(
    localStorage.getItem("spendsmart-user") || "null"
);

if (!authToken || !loggedInUser || !loggedInUser.id) {
    window.location.replace("login.html");
    throw new Error("Authentication required.");
}

// ==========================================
// BACK-FORWARD CACHE SECURITY CHECK
// ==========================================

window.addEventListener("pageshow", (event) => {

    const currentToken = localStorage.getItem("spendsmart-token");

    const currentUser = JSON.parse(
        localStorage.getItem("spendsmart-user") || "null"
    );

    if (!currentToken || !currentUser || !currentUser.id) {
        window.location.replace("login.html");
    }

});

// ==========================================
// ACCOUNT-SPECIFIC STORAGE KEYS
// ==========================================

const profileStorageKey = `spendsmart-profile-${loggedInUser.id}`;

const profilePictureKey = `spendsmart-profile-picture-${loggedInUser.id}`;

const savedProfile = JSON.parse(
    localStorage.getItem(profileStorageKey) || "{}"
);

// ========================================
// SpendSmart - Profile Management
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // MOBILE SIDEBAR TOGGLE
    // ==========================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (sidebar && menuToggle && sidebarOverlay) {

        const closeSidebar = () => {
            sidebar.classList.remove("open");
            sidebarOverlay.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        };

        menuToggle.addEventListener("click", () => {

            const isOpen = sidebar.classList.toggle("open");

            sidebarOverlay.classList.toggle("active", isOpen);

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        sidebarOverlay.addEventListener("click", closeSidebar);

        sidebar.querySelectorAll(".nav-link").forEach(link => {
            link.addEventListener("click", closeSidebar);
        });
    }


    // Profile elements
    const editProfileBtn = document.getElementById("editProfileBtn");
    // Logout
        const logoutBtn = document.getElementById("logoutBtn");

        if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
                const confirmLogout = confirm("Are you sure you want to logout?");

                if (confirmLogout) {
                    localStorage.removeItem("spendsmart-token");
                    localStorage.removeItem("spendsmart-user");

                    window.location.href = "login.html";
                }
            });
        }
    const profileThemeBtn = document.getElementById("profileThemeBtn");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profilePhone = document.getElementById("profilePhone");

    const profileHeading = document.querySelector(".profile-info h2");
    const profileAvatarInitials = document.getElementById("profileAvatarInitials");

    // Modal elements
    const modal = document.getElementById("editProfileModal");
    const closeModalBtn = document.getElementById("closeProfileModal");
    const cancelBtn = document.getElementById("cancelProfileEdit");
    const editProfileForm = document.getElementById("editProfileForm");

    const nameInput = document.getElementById("editProfileName");
    const emailInput = document.getElementById("editProfileEmail");
    const phoneInput = document.getElementById("editProfilePhone");

    // Profile picture elements
    const profileAvatarImage = document.getElementById("profileAvatarImage");
    const profilePictureInput = document.getElementById("profilePictureInput");
    const uploadProfilePictureBtn = document.getElementById("uploadProfilePictureBtn");

   const profile = {
    name: loggedInUser.name || savedProfile.name || "",
    email: loggedInUser.email || savedProfile.email || "",
    phone: savedProfile.phone || ""
};
// ==========================================
// CHANGE PASSWORD MODAL
// ==========================================

const changePasswordBtn = document.getElementById("changePasswordBtn");
const passwordModal = document.getElementById("passwordModal");
const closePasswordModal = document.getElementById("closePasswordModal");

if (changePasswordBtn && passwordModal) {

    // Open modal
    changePasswordBtn.addEventListener("click", () => {
        passwordModal.style.display = "flex";
    });

    // Close modal
    closePasswordModal.addEventListener("click", () => {
        passwordModal.style.display = "none";
    });

    // Close when clicking outside the modal
    passwordModal.addEventListener("click", (event) => {
        if (event.target === passwordModal) {
            passwordModal.style.display = "none";
        }
    });

    // Close with Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            passwordModal.style.display = "none";
        }
    });

}

// ==========================================
// CHANGE PASSWORD FORM SUBMISSION
// ==========================================

const changePasswordForm = document.getElementById("changePasswordForm");
const passwordMessage = document.getElementById("passwordMessage");

if (changePasswordForm) {

    changePasswordForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const currentPassword = document.getElementById("currentPassword").value;
        const newPassword = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const submitButton = changePasswordForm.querySelector("button[type='submit']");

        if (newPassword !== confirmPassword) {
            passwordMessage.style.color = "red";
            passwordMessage.textContent = "New passwords do not match.";
            return;
        }

        if (newPassword.length < 6) {
            passwordMessage.style.color = "red";
            passwordMessage.textContent = "Password must be at least 6 characters.";
            return;
        }

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Updating...";

            passwordMessage.textContent = "";

            const response = await fetch("https://spendsmart-mrj1.onrender.com/api/auth/change-password", {
    method: "PUT",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("spendsmart-token")}`
    },
    body: JSON.stringify({
        currentPassword,
        newPassword,
        confirmPassword
    })
});

// Handle expired or invalid session
if (response.status === 401) {
    localStorage.removeItem("spendsmart-token");
    localStorage.removeItem("spendsmart-user");

    alert("Your session has expired. Please login again.");

    window.location.href = "login.html";
    return;
}

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password update failed.");
            }
            passwordMessage.style.color = "green";
            passwordMessage.textContent = data.message;

            changePasswordForm.reset();

            // Show success popup
            alert("Password changed successfully!");

            // Close password modal
            passwordModal.style.display = "none";

            // Clear message
            passwordMessage.textContent = "";

        } catch (error) {

            passwordMessage.style.color = "red";
            passwordMessage.textContent = error.message;

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Update Password";

        }

    });

}


    // Display profile information
    function displayProfile() {

        if (profileName) {
            profileName.textContent = profile.name || "Not set";
        }

        if (profileEmail) {
            profileEmail.textContent = profile.email || "Not set";
        }

        if (profilePhone) {
            profilePhone.textContent = profile.phone || "Not set";
        }

        if (profileHeading) {
            profileHeading.textContent = profile.name || "SpendSmart User";
        }

        if (profileAvatarInitials) {

            profileAvatarInitials.textContent = profile.name
                ? profile.name.trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map(word => word[0].toUpperCase())
                    .join("")
                : "SP";
        }
    }

    displayProfile();

    
    // ========================================
    // PROFILE PICTURE - BACKEND INTEGRATION
    // ========================================

    const savedPicture = localStorage.getItem(profilePictureKey);

    function displayProfilePicture(imageUrl) {

        if (!profileAvatarImage || !profileAvatarInitials) return;

        if (imageUrl) {

            profileAvatarImage.src = imageUrl.startsWith("http")
            ? imageUrl
            : new URL(imageUrl, "https://spendsmart-mrj1.onrender.com").href;
            profileAvatarImage.hidden = false;
            profileAvatarInitials.hidden = true;

            profileAvatarImage.onerror = () => {
                profileAvatarImage.removeAttribute("src");
                profileAvatarImage.hidden = true;
                profileAvatarInitials.hidden = false;
            };

        } else {

            profileAvatarImage.removeAttribute("src");
            profileAvatarImage.hidden = true;
            profileAvatarInitials.hidden = false;
        }
    }

    // Handle expired authentication
    function handleProfileAuthError() {

        localStorage.removeItem("spendsmart-token");
        localStorage.removeItem("spendsmart-user");

        alert("Your session has expired. Please login again.");

        window.location.href = "login.html";
    }

   
    // Retrieve profile information and picture from backend
    async function loadProfilePicture() {

        try {

            const response = await fetch("https://spendsmart-mrj1.onrender.com/api/auth/profile", {
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            });

            if (response.status === 401) {
                handleProfileAuthError();
                return;
            }

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to load profile."
                );
            }

            // Update profile information from MongoDB
            const serverProfile = result.data;

            profile.name = serverProfile.name || "";
            profile.email = serverProfile.email || "";
            profile.phone = serverProfile.phone || "";

            // Update current browser storage
            loggedInUser.name = profile.name;
            loggedInUser.email = profile.email;

            localStorage.setItem(
                "spendsmart-user",
                JSON.stringify(loggedInUser)
            );

            localStorage.setItem(
                profileStorageKey,
                JSON.stringify(profile)
            );

            // Refresh profile information on screen
            displayProfile();

            // Load profile picture from backend
            const serverPicture = serverProfile.profilePicture;

            if (serverPicture) {

                displayProfilePicture(serverPicture);

                // Remove old browser-only image
                localStorage.removeItem(profilePictureKey);

            } else if (savedPicture && savedPicture.startsWith("data:")) {

                // Migrate old localStorage picture if necessary
                await uploadPictureToBackend(savedPicture);

            } else {

                displayProfilePicture(null);
            }

        } catch (error) {

            console.error("Profile Loading Error:", error);

            // Keep existing local information as fallback
            displayProfile();
            displayProfilePicture(savedPicture);

        }
    }


    // Upload image to backend
    async function uploadPictureToBackend(imageFile) {

        try {

            let file = imageFile;

            // Convert old Data URL into a File during migration
            if (typeof imageFile === "string") {

                const blob = await fetch(imageFile).then(res => res.blob());

                file = new File(
                    [blob],
                    "profile-picture.jpg",
                    { type: blob.type }
                );
            }

            const formData = new FormData();

            formData.append("profilePicture", file);

            const response = await fetch("https://spendsmart-mrj1.onrender.com/api/auth/profile-picture", {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${authToken}`
                },
                body: formData
            });

            if (response.status === 401) {
                handleProfileAuthError();
                return false;
            }

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Profile picture upload failed."
                );
            }

            displayProfilePicture(result.profilePicture);

            // Remove browser-only storage after successful upload
            localStorage.removeItem(profilePictureKey);

            return true;

        } catch (error) {

            console.error("Profile Picture Upload Error:", error);

            alert(error.message || "Unable to upload profile picture.");

            return false;
        }
    }

    // Load picture when the profile page opens
    loadProfilePicture();

    // Open file selector
    if (uploadProfilePictureBtn && profilePictureInput) {

        uploadProfilePictureBtn.addEventListener("click", () => {
            profilePictureInput.click();
        });

    }

    // Select and upload profile picture
    if (profilePictureInput) {

        profilePictureInput.addEventListener("change", async () => {

            const file = profilePictureInput.files[0];

            if (!file) return;

            const allowedImageTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedImageTypes.includes(file.type)) {

                alert("Please select a JPG, PNG, or WebP image.");

                profilePictureInput.value = "";
                return;
            }

            if (file.size > 1.5 * 1024 * 1024) {

                alert("Please select an image smaller than 1.5 MB.");

                profilePictureInput.value = "";
                return;
            }

            const uploadSuccess = await uploadPictureToBackend(file);

            if (uploadSuccess) {
                alert("Profile picture updated successfully!");
            }

            profilePictureInput.value = "";

        });

    }


    // ========================================
    // EDIT PROFILE MODAL
    // ========================================

    function openProfileModal() {

        if (!modal) return;

        nameInput.value = profile.name;
        emailInput.value = profile.email;
        phoneInput.value = profile.phone;

        modal.classList.add("active");
        nameInput.focus();
    }

    function closeProfileModal() {

        if (!modal) return;

        modal.classList.remove("active");
    }

    if (editProfileBtn) {
        editProfileBtn.addEventListener("click", openProfileModal);
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", closeProfileModal);
    }

    if (cancelBtn) {
        cancelBtn.addEventListener("click", closeProfileModal);
    }

    if (modal) {

        modal.addEventListener("click", (event) => {

            if (event.target === modal) {
                closeProfileModal();
            }

        });

    }

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape" && modal?.classList.contains("active")) {
            closeProfileModal();
        }

    });

 
    // Save profile information to backend
    if (editProfileForm) {

        editProfileForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();

            if (!name || !email) {
                alert("Name and email address are required.");
                return;
            }

            const submitButton = editProfileForm.querySelector(
                "button[type='submit']"
            );

            try {

                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Saving...";
                }

                const response = await fetch("https://spendsmart-mrj1.onrender.com/api/auth/profile", {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        phone
                    })
                });

                if (response.status === 401) {
                    handleProfileAuthError();
                    return;
                }

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Profile update failed."
                    );
                }

                // Update profile using backend response
                profile.name = result.data.name;
                profile.email = result.data.email;
                profile.phone = result.data.phone || "";

                // Update current browser storage
                loggedInUser.name = profile.name;
                loggedInUser.email = profile.email;

                localStorage.setItem(
                    "spendsmart-user",
                    JSON.stringify(loggedInUser)
                );

                localStorage.setItem(
                    profileStorageKey,
                    JSON.stringify(profile)
                );

                displayProfile();

                closeProfileModal();

                alert("Profile updated successfully!");

            } catch (error) {

                console.error("Profile Update Error:", error);

                alert(error.message || "Unable to update profile.");

            } finally {

                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Save Changes";
                }

            }

        });

    }


    // ========================================
    // THEME BUTTON
    // ========================================

    if (profileThemeBtn) {

        profileThemeBtn.addEventListener("click", () => {

            const themeToggle = document.getElementById("themeToggle");

            if (themeToggle) {
                themeToggle.click();
            }

        });

    }

});
