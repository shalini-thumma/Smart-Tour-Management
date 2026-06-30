// ========================================
// AUTHENTICATION MODULE
// User registration, login, and session management
// ========================================

// ========== FORM HANDLERS ==========
document.addEventListener('DOMContentLoaded', () => {
    initAuthForms();
});

function initAuthForms() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Nav login / register button wiring
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            document.getElementById('loginModal').classList.add('active');
        });
    }

    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', () => {
            document.getElementById('registerModal').classList.add('active');
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Modal Controls
    const closeLogin = document.getElementById('closeLogin');
    const closeRegister = document.getElementById('closeRegister');
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');

    if (closeLogin) {
        closeLogin.addEventListener('click', () => {
            loginModal.classList.remove('active');
        });
    }

    if (closeRegister) {
        closeRegister.addEventListener('click', () => {
            registerModal.classList.remove('active');
        });
    }

    if (switchToRegister) {
        switchToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            loginModal.classList.remove('active');
            registerModal.classList.add('active');
        });
    }

    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registerModal.classList.remove('active');
            loginModal.classList.add('active');
        });
    }
}

// ========== REGISTRATION ==========
async function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const errorElement = document.getElementById('registerError');

    // Clear previous errors
    errorElement.classList.remove('active');
    errorElement.textContent = '';

    // Validation
    const validationError = validateRegistration(name, email, password, confirmPassword);
    if (validationError) {
        showError(errorElement, validationError);
        return;
    }

    // Check if user already exists
    const users = StorageService.get('users') || [];
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existingUser) {
        showError(errorElement, 'An account with this email already exists');
        return;
    }

    // Hash password (simple encoding for demo - use proper hashing in production)
    const hashedPassword = await hashPassword(password);

    // Create new user
    const newUser = {
        id: Helpers.generateId(),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        avatar: null
    };

    // Save user
    users.push(newUser);
    StorageService.set('users', users);

    // Auto-login
    const userSession = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        avatar: newUser.avatar
    };

    AppState.currentUser = userSession;
    StorageService.set('currentUser', userSession);

    // Update UI
    updateUIForLoggedInUser();

    // Close modal
    document.getElementById('registerModal').classList.remove('active');

    // Reset form
    document.getElementById('registerForm').reset();

    // Show success
    Helpers.showNotification(`Welcome, ${name}! Your account has been created.`, 'success');
}

function validateRegistration(name, email, password, confirmPassword) {
    // Name validation
    if (!name || name.length < 2) {
        return 'Name must be at least 2 characters long';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        return 'Please enter a valid email address';
    }

    // Password validation
    if (!password || password.length < 8) {
        return 'Password must be at least 8 characters long';
    }

    // Check for alphanumeric password
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasLetter || !hasNumber) {
        return 'Password must contain both letters and numbers';
    }

    // Confirm password
    if (password !== confirmPassword) {
        return 'Passwords do not match';
    }

    return null;
}

// ========== LOGIN ==========
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorElement = document.getElementById('loginError');

    // Clear previous errors
    errorElement.classList.remove('active');
    errorElement.textContent = '';

    // Basic validation
    if (!email || !password) {
        showError(errorElement, 'Please enter both email and password');
        return;
    }

    // Get users
    const users = StorageService.get('users') || [];
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
        showError(errorElement, 'Invalid email or password');
        return;
    }

    // Verify password
    const hashedPassword = await hashPassword(password);
    if (hashedPassword !== user.password) {
        showError(errorElement, 'Invalid email or password');
        return;
    }

    // Create session
    const userSession = {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar
    };

    AppState.currentUser = userSession;
    StorageService.set('currentUser', userSession);

    // Update UI
    updateUIForLoggedInUser();

    // Close modal
    document.getElementById('loginModal').classList.remove('active');

    // Reset form
    document.getElementById('loginForm').reset();

    // Show success
    Helpers.showNotification(`Welcome back, ${user.name}!`, 'success');
}

// ========== PASSWORD HASHING ==========
async function hashPassword(password) {
    // Simple Base64 encoding for demo purposes
    // In production, use bcrypt.js or a proper hashing library
    return btoa(password + 'smart-tour-salt');
}

// ========== ERROR DISPLAY ==========
function showError(element, message) {
    element.textContent = message;
    element.classList.add('active');

    // Auto-hide after 5 seconds
    setTimeout(() => {
        element.classList.remove('active');
    }, 5000);
}

// ========== SESSION CHECK ==========
function requireAuth(callback) {
    if (!AppState.currentUser) {
        Helpers.showNotification('Please login to access this feature', 'error');
        document.getElementById('loginModal').classList.add('active');
        return false;
    }

    if (callback) callback();
    return true;
}

// ========== UPDATE USER PROFILE ==========
function updateUserProfile(updates) {
    if (!AppState.currentUser) return false;

    const users = StorageService.get('users') || [];
    const userIndex = users.findIndex(u => u.id === AppState.currentUser.id);

    if (userIndex === -1) return false;

    // Update user data
    users[userIndex] = { ...users[userIndex], ...updates };
    StorageService.set('users', users);

    // Update session
    const updatedSession = {
        id: users[userIndex].id,
        name: users[userIndex].name,
        email: users[userIndex].email,
        avatar: users[userIndex].avatar
    };

    AppState.currentUser = updatedSession;
    StorageService.set('currentUser', updatedSession);

    return true;
}

// ========== UI UPDATES ==========
function updateUIForLoggedInUser() {
    const loginBtn    = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const userProfile = document.getElementById('userProfile');
    const userName    = document.getElementById('userName');

    if (AppState.currentUser) {
        // Hide auth buttons, show profile
        if (loginBtn)    loginBtn.style.display    = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (userProfile) userProfile.style.display = 'flex';
        if (userName)    userName.textContent       = AppState.currentUser.name;
    } else {
        // Show auth buttons, hide profile
        if (loginBtn)    loginBtn.style.display    = '';
        if (registerBtn) registerBtn.style.display = '';
        if (userProfile) userProfile.style.display = 'none';
    }
}

function handleLogout() {
    AppState.currentUser = null;
    StorageService.remove('currentUser');
    updateUIForLoggedInUser();
    Helpers.showNotification('Logged out successfully', 'success');
}

// ========== CHECK STATUS ==========
function checkAuthStatus() {
    const user = StorageService.get('currentUser');
    if (user) {
        AppState.currentUser = user;
    }
    updateUIForLoggedInUser();
}

// ========== EXPORT FUNCTIONS ==========
window.requireAuth = requireAuth;
window.updateUserProfile = updateUserProfile;
// Export UserAuth object for app.js
window.UserAuth = {
    checkAuthStatus: checkAuthStatus
};

// Start
document.addEventListener('DOMContentLoaded', () => {
    // Auth button listener is handled by updateUIForLoggedInUser
    checkAuthStatus();
});
