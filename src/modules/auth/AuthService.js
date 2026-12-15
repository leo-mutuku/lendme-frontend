import { toast } from "vue3-toastify";

/**
 * Keeps the logged-in session (tokens + user) in localStorage.
 *
 * Encapsulation: the storage keys and localStorage calls live only here;
 * the rest of the app reads `token`, `refreshToken` and `user` and changes
 * them only through startSession / updateTokens / endSession.
 * Singleton: one instance is exported, so every module shares the same session.
 */
class AuthService {
    static #KEYS = Object.freeze({
        token: "lendme_token",
        refreshToken: "lendme_refresh_token",
        user: "lendme_user",
    });

    constructor() {
        this.token = localStorage.getItem(AuthService.#KEYS.token);
        this.refreshToken = localStorage.getItem(AuthService.#KEYS.refreshToken);
        this.user = AuthService.#readUser();
        // A session saved by an older version (no account types) has no mode in its token: start over.
        if (this.token && !this.user?.accountTypes) {
            Object.values(AuthService.#KEYS).forEach((key) => localStorage.removeItem(key));
            this.token = this.refreshToken = this.user = null;
        }
    }

    static #readUser() {
        const user = localStorage.getItem(AuthService.#KEYS.user);
        return user && user !== "undefined" ? JSON.parse(user) : null;
    }

    check() {
        return !!this.token;
    }

    setUser(user) {
        localStorage.setItem(AuthService.#KEYS.user, JSON.stringify(user));
        this.user = user;
    }

    /** Saves a new session after login or email verification. */
    startSession(token, refreshToken, user) {
        this.updateTokens(token, refreshToken);
        this.setUser(user);
    }

    /** The backend rotates the refresh token on every /auth/refresh, so both are replaced together. */
    updateTokens(token, refreshToken) {
        localStorage.setItem(AuthService.#KEYS.token, token);
        localStorage.setItem(AuthService.#KEYS.refreshToken, refreshToken);
        this.token = token;
        this.refreshToken = refreshToken;
    }

    /** Forgets the session on this device and returns to the home page. */
    endSession(message = "Logout successful") {
        Object.values(AuthService.#KEYS).forEach((key) => localStorage.removeItem(key));
        this.token = null;
        this.refreshToken = null;
        this.user = null;
        toast.success(message);
        setTimeout(() => {
            window.location = "/";
        }, 500);
    }
}

export default new AuthService();
