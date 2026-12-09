import { toast } from "vue3-toastify";

class AuthService {
    constructor() {
        this.token = localStorage.getItem("lendme_token");

        const user = localStorage.getItem("lendme_user");

        if (user && user !== "undefined") {
            this.user = JSON.parse(user);
        } else {
            this.user = null;
        }
    }

    check() {
        return !!this.token;
    }

    setUser(user) {
        localStorage.setItem("lendme_user", JSON.stringify(user));
        this.user = user;
    }

    login(token, user) {
        localStorage.setItem("lendme_token", token);
        localStorage.setItem("lendme_user", JSON.stringify(user));
        this.token = token;
        this.user = user;
    }

    logout() {
        localStorage.removeItem("lendme_token");
        localStorage.removeItem("lendme_user");
        this.token = null;
        this.user = null;
        toast.success("Logout successful");
        setTimeout(() => {
            window.location = "/";
        }, 500);
    }
}

export default new AuthService();