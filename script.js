const BASE_URL = "https://crud-api-5f45.onrender.com";

/* ================= TOKEN ================= */

function saveToken(token) {
    localStorage.setItem("token", token);
}

function getToken() {
    return localStorage.getItem("token");
}

function removeToken() {
    localStorage.removeItem("token");
}

document.addEventListener("DOMContentLoaded", () => {

    /* ================= SIGNUP ================= */

    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const name = document.getElementById("signupName")?.value.trim();
            const email = document.getElementById("signupEmail")?.value.trim();
            const password = document.getElementById("signupPassword")?.value.trim();
            const confirmPassword = document.getElementById("signupConfirmpassword")?.value.trim();

            if (!name || !email || !password || !confirmPassword) {
                prompt("All fields are required");
                return;
            }

            if (password !== confirmPassword) {
                prompt("Passwords do not match");
                return;
            }

            try {
                await axios.post(`${BASE_URL}/signup`, { name, email, password });
                prompt("Signup successful");
                window.location.href = "login.html";
            } catch (error) {
                prompt(error.response?.data?.message || "Signup failed");
            }
        });
    }

    /* ================= LOGIN ================= */

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("loginEmail")?.value.trim();
            const password = document.getElementById("loginPassword")?.value.trim();

            if (!email || !password) {
                prompt("All fields required");
                return;
            }

            try {
                const response = await axios.post(`${BASE_URL}/login`, { email, password });

                const token = response.data?.token;

                if (!token) {
                    prompt("No token received");
                    return;
                }

                saveToken(token);
                prompt("Login successful");
                window.location.href = "dashborad.html";

            } catch (error) {
                prompt(error.response?.data?.message || "Login failed");
            }
        });
    }

    /* ================= DASHBOARD CHECK ================= */

    if (window.location.pathname.includes("dashborad.html")) {
        const token = getToken();

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        fetchUsers();
    }

    /* ================= MANAGE USER ================= */

    const manageUserForm = document.getElementById("manageUserForm");

    if (manageUserForm) {
        manageUserForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const token = getToken();
            const id = document.getElementById("manageUserId")?.value;
            const name = document.getElementById("manageName")?.value.trim();
            const email = document.getElementById("manageEmail")?.value.trim();
            const department = document.getElementById("manageDept")?.value.trim();

            if (!name || !email) {
                prompt("Name and Email are required");
                return;
            }

            try {
                if (id) {
                    // UPDATE USER
                    await axios.put(
                        `${BASE_URL}/dashboard/user/${id}`,
                        { name, email, department },
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    prompt("User updated successfully");
                } else {
                    // CREATE USER
                    await axios.post(
                        `${BASE_URL}/dashboard/user`,
                        { name, email, department },
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    prompt("User added successfully");
                }

                manageUserForm.reset();
                showListPage();
                fetchUsers();

            } catch (error) {
             prompt(error.response?.data?.message || "Operation failed");
            }
        });
    }

});


/* ================= PAGE SWITCH ================= */

function showAddUserPage() {
    document.getElementById("user-list-page").classList.add("d-none");
    document.getElementById("manage-user-page").classList.remove("d-none");

    document.getElementById("manageUserPageTitle").innerText = "Add New User";
    document.getElementById("manageUserForm").reset();
    document.getElementById("manageUserId").value = "";
}

function showListPage() {
    document.getElementById("manage-user-page").classList.add("d-none");
    document.getElementById("user-list-page").classList.remove("d-none");
}


/* ================= FETCH USERS ================= */

async function fetchUsers() {
    const token = getToken();
    const tableBody = document.getElementById("userTableBody");

    if (!token || !tableBody) return;

    try {
        const response = await axios.get(
            `${BASE_URL}/dashboard/users`,
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        const users = response.data || [];

        tableBody.innerHTML = "";

        users.forEach(user => {
            tableBody.innerHTML += `
                <   tr>
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.department || "-"}</td>
                    <td>
                        <button class="btn btn-sm btn-danger"
                            onclick="deleteUser('${user.id}')">Delete</button>
                        <button class="btn btn-sm btn-warning"
                            onclick="editUser('${user.id}', '${user.name}', '${user.email}', '${user.department || ""}')">
                            Edit
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        if (error.response?.status === 401) {
            removeToken();
            window.location.href = "login.html";
        } else {
            prompt(error.response?.data?.message || "Failed to fetch users");
        }
    }
}


/* ================= DELETE USER ================= */

async function deleteUser(id) {
    const token = getToken();

    try {
        await axios.delete(
            `${BASE_URL}/dashboard/user/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        prompt("User deleted successfully");
        fetchUsers();

    } catch (error) {
        prompt(error.response?.data?.message || "Delete failed");
    }
}

async function deleteUser(id) {
    if (!id) {
        prompt("Invalid user ID");
        return;
    }

    const token = getToken();

    try {
        await axios.delete(
            `${BASE_URL}/dashboard/user/${id}`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        prompt("User deleted successfully");
        fetchUsers();

    } catch (error) {
        prompt(error.response?.data?.message || "Delete failed");
    }
}
/* ================= EDIT USER ================= */

function editUser(id, name, email, department) {
    showAddUserPage();

    document.getElementById("manageUserId").value = id;
    document.getElementById("manageName").value = name;
    document.getElementById("manageEmail").value = email;
    document.getElementById("manageDept").value = department || "";

    document.getElementById("manageUserPageTitle").innerText = "Edit User";
}