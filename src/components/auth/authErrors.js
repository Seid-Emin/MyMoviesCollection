// Turns Firebase errors into friendly, non-technical messages.
// Raw Firebase messages (e.g. "Firebase: ... (auth/wrong-password).") are never shown to users.

const WRONG_CREDENTIALS = 'That email and password don\'t match. Please check them and try again, or reset your password.';

const MESSAGES = {
    // Sign in
    'auth/invalid-credential': WRONG_CREDENTIALS,
    'auth/invalid-login-credentials': WRONG_CREDENTIALS,
    'auth/wrong-password': WRONG_CREDENTIALS,
    'auth/user-not-found': WRONG_CREDENTIALS,
    'auth/user-disabled': 'This account has been disabled. Please contact us if you think this is a mistake.',

    // Sign up
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in instead.',
    'auth/weak-password': 'Please choose a stronger password.',
    'auth/password-does-not-meet-requirements': 'Please choose a stronger password.',
    'auth/operation-not-allowed': 'Creating new accounts is unavailable right now. Please try again later.',
    'auth/admin-restricted-operation': 'Creating new accounts is unavailable right now. Please try again later.',

    // Shared
    'auth/invalid-email': 'Please enter a valid email address, like name@example.com.',
    'auth/missing-email': 'Please enter your email address.',
    'auth/missing-password': 'Please enter your password.',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'auth/network-request-failed': 'We can\'t reach the server. Please check your internet connection and try again.',
    'auth/internal-error': 'Something went wrong on our side. Please try again.',

    // Firestore (saving the user profile after sign up)
    'permission-denied': 'Your account was created, but we couldn\'t save your profile. Please try signing in.',
    'unavailable': 'We can\'t reach the server. Please check your internet connection and try again.',
};

const FALLBACK = 'Something went wrong. Please try again.';

export const getAuthErrorMessage = (error) => {
    if (!error) return '';
    return MESSAGES[error.code] || FALLBACK;
};

// Logs the raw error in development only, to help debugging without exposing it in the UI
export const logAuthError = (error) => {
    if (import.meta.env.DEV) {
        console.error(error);
    }
};
