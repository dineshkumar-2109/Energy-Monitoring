import { useContext, useEffect, useState } from "react";
import api from "../Helpers/api";
import { Users, ShieldCheck, UserCog, User } from "lucide-react";
import StatCard from "../Components/StatCard";
import { UserContext } from "../Context/UserContext";

function UserPage() {
    const {user}=useContext(UserContext)
    const [users, setUsers] = useState([]);
    const [emailError, setEmailError] = useState("");
    const [passwordError, setPasswordError] = useState("");
    //Get All users
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const result = await api.get("/User");
                setUsers(result.data);
                console.log(result.data); // result.data has the actual users
            } catch (error) {
                console.error("Error fetching users:", error);
            }
        };
        if(user?.role==="Admin") fetchUsers();
    }, []);

    const [formData, setFormData] = useState({
        userName: "",
        email: "",
        password: "",
        roles: "Employee",
    });


    const [currentPage, setCurrentPage] = useState(1);
    const usersPerPage = 6;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    // Email Validation
    const validateEmail = (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            setEmailError("Please enter a valid email address.");
        } else {
            setEmailError("");
        }
    };

    // Password validation
    const validatePassword = (value) => {
        const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Z][A-Za-z\d!@#$%^&*(),.?":{}|<>]*$/;
        if (!passwordRegex.test(value)) {
            setPasswordError("Password must start with uppercase and contain a special character.");
        } else {
            setPasswordError("");
        }
    };
    //API To create User
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post('/User/register', formData);
            window.alert("Added Succesfully!");
            console.log("User addition successful:", response.data);
            setUsers([...users, formData]);
            setFormData({ username: "", email: "", password: "", role: "Employee" });
        }
        catch (err) {
            console.error("User addition failed:", err);
        }


    };
    //Delete User
    const handleDelete = (index, id) => {
        const updatedUsers = [...users];
        updatedUsers.splice(index, 1);
        setUsers(updatedUsers);
        console.log("Deleting user with ID:", id);
        console.log(formData);
        const deleteUser = async () => {
            try {
                const response = await api.delete(`/User/${id}`);
                console.log("User deletion successful:", response.data);

            }
            catch (err) {
                console.error("User deletion failed:", err);
            }
        }
        deleteUser();
    };
    const totalUsers = users.length;
    const adminCount = users.filter((u) => u.roles === "Admin").length;
    const managerCount = users.filter((u) => u.roles === "Manager").length;
    const employeeCount = users.filter((u) => u.roles === "Employee").length;

    const roleBadge = (role) => {
        const base = "px-2 py-1 rounded-full text-xs font-semibold";
        if (role === "Manager") return `${base} bg-blue-100 text-blue-700`;
        if (role === "Admin") return `${base} bg-green-100 text-green-700`;
        return `${base} bg-yellow-100 text-yellow-700`;
    };

    // Pagination logic
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(users.length / usersPerPage);

    return (
        <div className="min-h-screen pt-16 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 space-y-4">
                {/* ✅ Stats Cards in required order: All Users → Admins → Managers → Employees */}
                <div className="w-full mx-auto">
                    <div className="flex flex-wrap gap-3 sm:gap-4">
                        <StatCard
                            icon={<Users className="w-4 h-4 sm:w-5 sm:h-5" />}
                            label="All Users"
                            value={totalUsers}
                            color="blue"
                        />
                        <StatCard
                            icon={<ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />}
                            label="Admins"
                            value={adminCount}
                            color="purple"
                        />
                        <StatCard
                            icon={<UserCog className="w-4 h-4 sm:w-5 sm:h-5" />}
                            label="Managers"
                            value={managerCount}
                            color="emerald"
                        />
                        <StatCard
                            icon={<User className="w-4 h-4 sm:w-5 sm:h-5" />}
                            label="Employees"
                            value={employeeCount}
                            color="orange"
                        />
                    </div>
                </div>

                {/* Main layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Users List - Modern Cards Grid */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-3 md:p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h2 className="text-sm sm:text-base font-semibold text-gray-800">
                                    Users
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Showing {currentUsers.length} of {users.length}
                                </p>
                            </div>

                            <span className="text-[11px] px-3 py-1 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm">
                                Page {currentPage} / {totalPages}
                            </span>
                        </div>

                        {/* Cards Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                            {currentUsers.map((user, idx) => {
                                const absoluteIndex = indexOfFirstUser + idx;

                                return (
                                    <div
                                        key={user.id}
                                        className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition p-3"
                                    >
                                        {/* Top row */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                {/* Avatar */}
                                                <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-700 flex items-center justify-center font-semibold text-sm shrink-0">
                                                    {(user.userName?.[0] || "U").toUpperCase()}
                                                </div>

                                                {/* Name + Email */}
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-gray-900 truncate">
                                                        {user.userName}
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Index chip */}
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 shrink-0">
                                                #{absoluteIndex + 1}
                                            </span>
                                        </div>

                                        {/* Bottom row */}
                                        <div className="mt-3 flex items-center justify-between">
                                            <span className={roleBadge(user.roles)}>{user.roles}</span>

                                            <button
                                                onClick={() => handleDelete(absoluteIndex, user.id)}
                                                className="bg-red-600 text-white px-3 py-1 rounded-full hover:bg-red-700 transition text-xs font-medium"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Empty state */}
                        {currentUsers.length === 0 && (
                            <div className="text-center text-sm text-gray-500 py-8">
                                No users found.
                            </div>
                        )}

                        {/* Pagination */}
                        <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(currentPage - 1)}
                                className={`px-3 py-1 rounded-full text-sm ${currentPage === 1
                                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                    }`}
                            >
                                Prev
                            </button>

                            <span className="text-gray-700 text-sm">
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(currentPage + 1)}
                                className={`px-3 py-1 rounded-full text-sm ${currentPage === totalPages
                                    ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                    }`}
                            >
                                Next
                            </button>
                        </div>
                    </div>

                    {/* Add User Form - Modern Compact */}
                    <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-3 md:p-4">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-700 mb-3">
                            Add New User
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-[11px] sm:text-xs text-gray-600 mb-1">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="userName"
                                    placeholder="Name"
                                    value={formData.userName}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-[11px] sm:text-xs text-gray-600 mb-1">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="xyz@powerpulse.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    onBlur={(e) => validateEmail(e.target.value)}
                                    className={`w-full border border-gray-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${emailError ? "border-red-400" : "border-gray-300"}`}
                                    required
                                />
                                {emailError && <p className="text-red-600 text-sm mt-1">{emailError}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] sm:text-xs text-gray-600 mb-1">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    minLength={8}
                                    maxLength={12}
                                    onBlur={(e) => validatePassword(e.target.value)}
                                    className={`w-full border border-gray-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 
                                        ${passwordError ? "border-red-400" : "border-gray-300"}`}
                                    required
                                />
                                {passwordError && <p className="text-red-600 text-sm mt-1">{passwordError}</p>}
                            </div>

                            <div>
                                <label className="block text-[11px] sm:text-xs text-gray-600 mb-1">
                                    Role
                                </label>
                                <select
                                    name="roles"
                                    value={formData.roles}
                                    onChange={handleChange}
                                    className="w-full border border-gray-300 rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="Manager">Manager</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Employee">Employee</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white py-1.5 rounded-full hover:bg-blue-700 transition text-sm font-medium"
                            >
                                Add User
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}


export default UserPage;
