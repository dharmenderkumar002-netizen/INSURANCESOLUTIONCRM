const API = "http://localhost:4000/api";

// =============== LOGIN ==================
async function login() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        alert("Please enter email & password");
        return;
    }

    try {
        const res = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (data.error) {
            alert(data.error);
            return;
        }

        // Save token & user
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        window.location.href = "home.html";

    } catch (err) {
        alert("Server error");
        console.log(err);
    }
}


// =============== REGISTER ==================
async function registerUser() {
    const name = document.getElementById("name").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const email = document.getElementById("email").value.trim();
    const approvedBy = document.getElementById("approvedBy").value.trim();

    if (!name || !mobile || !email) {
        alert("Please fill all required fields");
        return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
        alert("Invalid mobile number");
        return;
    }

    try {
        const res = await fetch(`${API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, mobile, email, approvedBy })
        });

        const data = await res.json();

        if (data.error) {
            alert(data.error);
            return;
        }

        alert("Registration submitted. Approval required.");
        window.location.href = "login.html";

    } catch (err) {
        alert("Server error");
        console.log(err);
    }
}



// =============== AUTO LOGOUT IF NOT LOGGED IN ===============
function requireLogin() {
    const token = localStorage.getItem("token");
    if (!token) window.location.href = "login.html";
}
