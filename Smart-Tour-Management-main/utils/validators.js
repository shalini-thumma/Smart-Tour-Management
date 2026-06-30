// ========================================
// VALIDATORS
// Input validation functions
// ========================================

const Validators = {
    // Email validation
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Password strength validation
    isStrongPassword(password) {
        // At least 8 characters, contains letters and numbers
        return password.length >= 8 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
    },

    // Required field validation
    isRequired(value) {
        return value !== null && value !== undefined && value.toString().trim() !== '';
    },

    // Date validation
    isValidDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    },

    // Is future date
    isFutureDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
    },

    // Number range validation
    isInRange(value, min, max) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= min && num <= max;
    }
};

// Export
window.Validators = Validators;
