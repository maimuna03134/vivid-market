// Maps Firebase Auth error codes to friendly messages
export function firebaseErrorMessage(error) {
    const map = {
        "auth/email-already-in-use": "An account with this email already exists.",
        "auth/invalid-email": "Enter a valid email address.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/wrong-password": "Incorrect email or password.",
        "auth/user-not-found": "Incorrect email or password.",
        "auth/invalid-credential": "Incorrect email or password.",
        "auth/too-many-requests": "Too many attempts. Please try again later.",
        "auth/popup-closed-by-user": "Sign-in was cancelled.",
        "auth/cancelled-popup-request": "Sign-in was cancelled.",
        "auth/account-exists-with-different-credential":
            "An account already exists with this email using a different sign-in method."
    };
    return map[error?.code] || "Something went wrong. Please try again.";
}