// Client-side form validation for the auth forms.
// Each validator returns a user-facing message, or '' when the value is valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Letters from any alphabet, plus spaces, hyphens, apostrophes and dots between them
const NAME_PATTERN = /^\p{L}[\p{L}\p{M}' .-]*$/u;
const NAME_MAX_LENGTH = 50;

export const PASSWORD_RULES = [
    { id: 'length', label: 'At least 8 characters', test: value => value.length >= 8 },
    { id: 'lower', label: 'One lowercase letter', test: value => /\p{Ll}/u.test(value) },
    { id: 'upper', label: 'One uppercase letter', test: value => /\p{Lu}/u.test(value) },
    { id: 'number', label: 'One number', test: value => /\d/.test(value) },
];

export const validateEmail = (value) => {
    const email = value.trim();
    if (!email) return 'Please enter your email address.';
    if (!EMAIL_PATTERN.test(email)) return 'Please enter a valid email address, like name@example.com.';
    return '';
};

export const validateName = (value, fieldName) => {
    const name = value.trim();
    if (!name) return `Please enter your ${fieldName}.`;
    if (name.length > NAME_MAX_LENGTH) return `Your ${fieldName} can be at most ${NAME_MAX_LENGTH} characters.`;
    if (!NAME_PATTERN.test(name)) return 'Please use letters only. Spaces, hyphens and apostrophes are fine.';
    return '';
};

// Sign in: only check that a password was entered (never hint at the policy)
export const validatePasswordEntered = (value) => (value ? '' : 'Please enter your password.');

// Sign up: the password must meet every rule in PASSWORD_RULES
export const validateNewPassword = (value) => {
    if (!value) return 'Please create a password.';
    if (!PASSWORD_RULES.every(rule => rule.test(value))) return 'Your password doesn\'t meet all the requirements below.';
    return '';
};
