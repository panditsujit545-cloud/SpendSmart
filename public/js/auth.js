// ==========================================
// REDIRECT ALREADY LOGGED-IN USERS
// ==========================================

const currentToken = localStorage.getItem("spendsmart-token");

const isAuthPage =
    document.getElementById("loginForm") ||
    document.getElementById("registerForm");

if (currentToken && isAuthPage) {

    fetch("/api/auth/verify", {
        method: "GET",
        headers: {
            Authorization: `Bearer ${currentToken}`
        }
    })
    .then(async (response) => {

        if (response.ok) {
            window.location.href = "../index.html";
        } else {
            localStorage.removeItem("spendsmart-token");
            localStorage.removeItem("spendsmart-user");
        }

    })
    .catch((error) => {
        console.error("Token verification failed:", error);
    });
}
// ==========================================
// LOGIN
// ==========================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const authMessage = document.getElementById("authMessage");
        const loginButton = loginForm.querySelector("button[type='submit']");

        try {
            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";

            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed.");
            }

            localStorage.setItem("spendsmart-token", data.token);
            localStorage.setItem("spendsmart-user", JSON.stringify(data.user));

            authMessage.style.color = "green";
            authMessage.textContent = "Login successful! Redirecting...";

            window.location.href = "../index.html";

        } catch (error) {
            authMessage.style.color = "red";
            authMessage.textContent = error.message;

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });
}


// ==========================================
// REGISTER
// ==========================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const authMessage = document.getElementById("authMessage");
        const registerButton = registerForm.querySelector("button[type='submit']");

        try {
            registerButton.disabled = true;
            registerButton.textContent = "Creating account...";

            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            authMessage.style.color = "green";
            authMessage.textContent = "Account created successfully! Redirecting to login...";

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            authMessage.style.color = "red";
            authMessage.textContent = error.message;

        } finally {
            registerButton.disabled = false;
            registerButton.textContent = "Create Account";
        }
    });
}



// ==========================================
// FORGOT PASSWORD
// ==========================================

const forgotPasswordForm = document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();

        const message = document.getElementById("forgotPasswordMessage");

        const submitButton = forgotPasswordForm.querySelector(
            "button[type='submit']"
        );

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Sending...";

            message.textContent = "";

            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Request failed.");
            }

            message.style.color = "green";
            message.textContent = data.message;

            forgotPasswordForm.reset();

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = `
                <span>Send Reset Link</span>
                <i data-lucide="arrow-right"></i>
            `;

            if (window.lucide) {
                lucide.createIcons();
            }

        }

    });

}


// ==========================================
// RESET PASSWORD
// ==========================================

const resetPasswordForm = document.getElementById("resetPasswordForm");

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const newPassword = document.getElementById("newPassword").value;

        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("resetPasswordMessage");

        const submitButton = resetPasswordForm.querySelector(
            "button[type='submit']"
        );

        // Get reset token from URL
        const urlParams = new URLSearchParams(window.location.search);

        const token = urlParams.get("token");

        if (!token) {
            message.style.color = "red";
            message.textContent = "Invalid reset link. Please request a new one.";
            return;
        }

        if (newPassword !== confirmPassword) {
            message.style.color = "red";
            message.textContent = "Passwords do not match.";
            return;
        }

        if (newPassword.length < 6) {
            message.style.color = "red";
            message.textContent = "Password must be at least 6 characters.";
            return;
        }

        try {

            submitButton.disabled = true;
            submitButton.textContent = "Resetting...";

            message.textContent = "";

            const response = await fetch("/api/auth/reset-password", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    token,
                    newPassword,
                    confirmPassword
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password reset failed.");
            }

            message.style.color = "green";
            message.textContent = data.message;

            resetPasswordForm.reset();

            // Redirect to login after success
            setTimeout(() => {
                window.location.href = "login.html";
            }, 2000);

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = `
                <span>Reset Password</span>
                <i data-lucide="arrow-right"></i>
            `;

            if (window.lucide) {
                lucide.createIcons();
            }

        }

    });

}
