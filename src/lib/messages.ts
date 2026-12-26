export function errorMessage(error: unknown) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : ''
  switch (code) {
    case 'app/settings-changed': return 'Another administrator changed these settings. Reload the settings and review the changes.'
    case 'app/registration-paused': return 'New registrations are paused. Existing users can still sign in.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
    case 'auth/invalid-email': return 'Wrong email or password.'
    case 'auth/email-already-in-use': return 'That email is already used. Please log in.'
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements': return 'Choose a stronger password with at least 6 characters.'
    case 'auth/network-request-failed':
    case 'unavailable': return 'No internet connection. Please try again.'
    case 'auth/popup-blocked': return 'Allow popups in your browser and try Google sign-in again.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request': return 'Google sign-in was cancelled. Please try again.'
    case 'auth/account-exists-with-different-credential': return 'Log in with your existing email and password, then connect Google from your profile.'
    case 'auth/requires-recent-login': return 'Please sign in again to finish deleting your data.'
    case 'auth/too-many-requests':
    case 'resource-exhausted': return 'Too many attempts. Please try again later.'
    case 'permission-denied': return 'This action is not allowed. Please try again after signing in.'
    default: return code ? 'Something went wrong. Please try again.' : error instanceof Error ? error.message : 'Something went wrong. Please try again.'
  }
}
