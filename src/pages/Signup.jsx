import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import GlassCard from "../components/common/GlassCard";
import PasswordInput from "../components/common/PasswordInput";

function Signup() {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await registerUser({ userName, email, password });
      if (!login(res.data)) {
        setError("This device already has 3 accounts. Remove one from the account menu first.");
        return;
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <GlassCard className="w-full max-w-sm p-8">
        <div className="text-lg font-bold text-accent">ExpenseTracker</div>
        <h1 className="mb-5 mt-3 text-2xl font-semibold">Sign Up</h1>

        {error && <p className="mb-4 text-danger">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Name</span>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="field mt-1.5"
            />
          </label>
          <label className="mb-4 block">
            <span className="text-sm font-medium text-soft">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field mt-1.5"
            />
          </label>
          <label className="mb-5 block">
            <span className="text-sm font-medium text-soft">Password</span>
            <PasswordInput
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button type="submit" className="btn-primary w-full">
            Sign Up
          </button>
        </form>

        <p className="mt-4 text-sub">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-accent underline">
            Login
          </Link>
        </p>
      </GlassCard>
    </div>
  );
}

export default Signup;
