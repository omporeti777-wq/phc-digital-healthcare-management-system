import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/auth";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleFillDemo = () => {
    setUsername("admin@phc.in");
    setPassword("admin123");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const emailToTest = username.includes("@") ? username.trim().toLowerCase() : `${username.trim()}@phc.in`;

    try {
      // 1. Attempt backend authentication
      const authData = await login({
        email: emailToTest,
        password: password,
      });

      sessionStorage.setItem("phcToken", authData.token);
      sessionStorage.setItem(
        "phcAccount",
        JSON.stringify({
          fullName: authData.fullName || "PHC Administrator",
          email: authData.email || emailToTest,
          role: authData.role || "ADMIN",
        })
      );

      navigate("/admin/dashboard");
    } catch {
      // 2. Fallback to local admin credentials if backend is offline or in development demo mode
      if (
        (username === "admin" || username === "admin@phc.in") &&
        password === "admin123"
      ) {
        sessionStorage.setItem(
          "phcAccount",
          JSON.stringify({
            fullName: "PHC Administrator (Demo Session)",
            email: "admin@phc.in",
            role: "ADMIN",
          })
        );
        navigate("/admin/dashboard");
      } else {
        setError("Invalid credentials. Please use admin@phc.in / admin123 or check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <Link className="brand" to="/">
          <span className="brand-mark">✚</span> PHC Amirza
        </Link>

        <p className="eyebrow" style={{ marginTop: "1rem" }}>PHC ADMINISTRATION</p>

        <h1>Admin Portal</h1>

        <p className="admin-login-description">
          Secure sign-in for Medical Officers, PHC Administrators, and Staff to manage health notices, appointments, and pharmacy inventory.
        </p>

        {error && <p className="form-error">{error}</p>}

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-username">Admin Email or Username</label>
          <input
            id="admin-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. admin@phc.in or admin"
            required
            autoComplete="username"
          />

          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
            autoComplete="current-password"
          />

          <button
            type="submit"
            className="button primary admin-login-button"
            disabled={loading}
          >
            {loading ? "Verifying Credentials…" : "Sign In to Admin Dashboard →"}
          </button>
        </form>

        <div className="demo-credentials-box">
          <div className="demo-header">
            <span>🔑 Default Admin Credentials</span>
            <button
              type="button"
              className="quick-fill-btn"
              onClick={handleFillDemo}
            >
              Fill Demo
            </button>
          </div>
          <p>
            <strong>Username:</strong> <code>admin@phc.in</code> (or <code>admin</code>)<br />
            <strong>Password:</strong> <code>admin123</code>
          </p>
        </div>

        <Link to="/" className="back-home">
          ← Return to Public Homepage
        </Link>
      </div>
    </main>
  );
}