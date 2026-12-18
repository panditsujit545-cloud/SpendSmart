// ==========================================
// AUTHENTICATION CHECK
// ==========================================

const authToken = localStorage.getItem("spendsmart-token");

const loggedInUser = JSON.parse(
    localStorage.getItem("spendsmart-user") || "null"
);

if (!authToken || !loggedInUser) {
    window.location.href = "login.html";
}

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

            const response = await fetch("/api/auth/change-password", {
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
    // PROFILE PICTURE
    // ========================================

    // Load saved profile picture
   const savedPicture = localStorage.getItem(
    profilePictureKey
);

    function displayProfilePicture(imageData) {

        if (!profileAvatarImage || !profileAvatarInitials) return;

        if (imageData) {

            profileAvatarImage.src = imageData;
            profileAvatarImage.hidden = false;
            profileAvatarInitials.hidden = true;

        } else {

            profileAvatarImage.removeAttribute("src");
            profileAvatarImage.hidden = true;
            profileAvatarInitials.hidden = false;
        }
    }

    displayProfilePicture(savedPicture);

    // Open file selector
    if (uploadProfilePictureBtn && profilePictureInput) {

        uploadProfilePictureBtn.addEventListener("click", () => {
            profilePictureInput.click();
        });

    }

    // Upload and save picture
    if (profilePictureInput) {

        profilePictureInput.addEventListener("change", () => {

            const file = profilePictureInput.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                alert("Please select a valid image.");
                profilePictureInput.value = "";
                return;
            }

            // Maximum image size: 1.5 MB
            if (file.size > 1.5 * 1024 * 1024) {
                alert("Please select an image smaller than 1.5 MB.");
                profilePictureInput.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = (event) => {

                try {

                    const imageData = event.target.result;

                    localStorage.setItem(
                    profilePictureKey,
                    imageData
                );

                    displayProfilePicture(imageData);

                    alert("Profile picture updated successfully!");

                } catch (error) {

                    alert("Unable to save the image. Please try a smaller picture.");

                }

                profilePictureInput.value = "";
            };

            reader.onerror = () => {

                alert("Unable to read the selected image.");
                profilePictureInput.value = "";

            };

            reader.readAsDataURL(file);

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

    // Save profile information
    if (editProfileForm) {

        editProfileForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();

            if (!name || !email) {
                alert("Name and email address are required.");
                return;
            }

            profile.name = name;
            profile.email = email;
            profile.phone = phone;

           localStorage.setItem(
            profileStorageKey,
            JSON.stringify(profile)
        );
            loggedInUser.name = profile.name;
            loggedInUser.email = profile.email;

            localStorage.setItem(
                "spendsmart-user",
                JSON.stringify(loggedInUser)
            );

            displayProfile();
            closeProfileModal();

            alert("Profile updated successfully!");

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
