import { toast } from "vue3-toastify";

class AuthService {
    constructor() {
        this.token = localStorage.getItem("csr_token");

        const user = localStorage.getItem("csr_user");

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
        localStorage.setItem("csr_user", JSON.stringify(user));
        this.user = user;
    }

    login(token, user) {
        localStorage.setItem("csr_token", token);
        localStorage.setItem("csr_user", JSON.stringify(user));
        this.token = token;
        this.user = user;
    }

    logout() {
        localStorage.removeItem("csr_token");
        localStorage.removeItem("csr_user");
        this.token = null;
        this.user = null;
        toast.success("Logout successful");
        setTimeout(() => {
            window.location = "/";
        }, 500);
    }
}

export default new AuthService();