
import { useNavigate, Link } from "react-router-dom";
import { useState, useContext } from "react";
import api from "../Helpers/api";
import { UserContext } from "../Context/UserContext";
import { Underline } from "lucide-react";

function LoginPage() {
  const { setUser } = useContext(UserContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const navigate = useNavigate();

  // ✅ Email validation
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError("Please enter a valid email address.");
    } else {
      setEmailError("");
    }
  };

  // ✅ Password validation
  const validatePassword = (value) => {
    const passwordRegex = /^(?=.*[!@#$%^&*(),.?":{}|<>])[A-Z][A-Za-z\d!@#$%^&*(),.?":{}|<>]*$/;
    if (!passwordRegex.test(value)) {
      setPasswordError("Password must start with uppercase and contain a special character.");
    } else {
      setPasswordError("");
    }
  };
  //Login API
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (emailError || passwordError) return; // prevent submit if invalid
    try {
      const response = await api.post("/User/login", { email, password });
      console.log(response.data);

      setUser({
        name: response.data.userName,
        role: response.data.role,
        id: response.data.id
      });
      navigate("/");
    } catch (err) {
      setPasswordError(err.response?.data?.message || "Login failed. Please try again.");
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-tr from-gray-50 via-blue-100 to-blue-200 items-center justify-center">
      <div className="bg-white/80 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-xl w-full max-w-md p-10">
        {/* Branding */}
        <h2 className="text-4xl font-extrabold text-blue-900 text-center mb-2 tracking-tight">
          PowerPulse
        </h2>
        <p className="text-gray-600 text-center mb-8">
          Sign in to access your dashboard
        </p>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className={`w-full rounded-lg border px-4 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${emailError ? "border-red-400" : "border-gray-300"
                }`}
              placeholder="xyz@powerpulse.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) => validateEmail(e.target.value)}
            />
            {emailError && <p className="text-red-600 text-sm mt-1">{emailError}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className={`w-full rounded-lg border px-4 py-2 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${passwordError ? "border-red-400" : "border-gray-300"
                }`}
              placeholder="Enter your password"
              minLength={8}
              maxLength={12}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={(e) => validatePassword(e.target.value)}
            />
            {passwordError && <p className="text-red-600 text-sm mt-1">{passwordError}</p>}
          </div>

          {/* Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-blue-700 to-blue-500 text-white font-semibold shadow-md hover:from-blue-600 hover:to-blue-400 transition"
          >
            Login
          </button>


          {/* Extra links */}

        </form>
        <div className="mt-2 text-center">
          <Link
            to="/about"
            className="text-gray-800 underline underline-offset-4 text-sm hover:text-blue-600 font-medium transition"
          >
            About Power Pulse
          </Link>
        </div>

      </div>
    </div>
  );
}

export default LoginPage;
