import { useState } from "react";
import { BASE_URL } from "../constants.js";
import { Link, useNavigate } from "react-router";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("sd@gmail.com");
  const [password, setPassword] = useState("abcd");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ type: "", text: "" });
    setIsSubmitting(true);

    try {
      const response = await fetch(`${BASE_URL}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // credentials: "include" controls both directions of a cross-origin request—it doesn't just tell the browser to send existing cookies, it also gives the browser permission to accept and save the Set-Cookie header coming back in the response.
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus({
          type: "error",
          text: data.message || data.error || data.err || "Login failed",
        });
        return;
      }

      setStatus({ type: "success", text: data.message || "Login successful!" });
      setEmail("");
      setPassword("");
      setTimeout(() => {
        navigate("/");
      }, 500);
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Login</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <label htmlFor="email" style={styles.label}>
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={styles.input}
        />

        <label htmlFor="password" style={styles.label}>
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
        />

        <button type="submit" disabled={isSubmitting} style={styles.button}>
          {isSubmitting ? "Logging in..." : "Login"}
        </button>

        {status.text && (
          <p style={{ color: status.type === "error" ? "crimson" : "green" }}>
            {status.text}
          </p>
        )}
      </form>
      <div className="flex justify-center mt-1">
        New to the website?&nbsp;
        <Link
          to="/user/register"
          className="text-blue-700 underline hover:text-blue-800"
        >
          Register
        </Link>
      </div>
    </div>
  );
}

export default Login;

const styles = {
  container: {
    maxWidth: "380px",
    margin: "4rem auto",
    padding: "2rem",
    fontFamily: "sans-serif",
    backgroundColor: "#ffffff",
    border: "1px solid #d1d5db",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
  },
  heading: {
    fontSize: "1.5rem",
    fontWeight: "600",
    marginBottom: "1.25rem",
    textAlign: "center",
    color: "#111827",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.9rem",
    fontWeight: "500",
    color: "#374151",
    marginTop: "0.5rem",
  },
  input: {
    padding: "0.6rem 0.75rem",
    fontSize: "1rem",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    backgroundColor: "#f9fafb",
    color: "#111827",
    outline: "none",
  },
  button: {
    marginTop: "1rem",
    padding: "0.7rem",
    fontSize: "1rem",
    fontWeight: "600",
    color: "#ffffff",
    backgroundColor: "#2563eb",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};
