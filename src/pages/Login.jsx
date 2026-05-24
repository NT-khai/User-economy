import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Footer, Navbar } from "../components";
import toast from "react-hot-toast";
import { setCart } from "../redux/action";
import { getCart } from "../api/cart";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Using omit or include depending on CORS. The backend sets cookie, but we also can just use response if we want. Wait, the backend requires credentials: "include" if we want to save cookie.
        // Actually, let's use "include" so the acc_token cookie is saved.
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("isLoggedIn", "true");
      try {
        const cartData = await getCart();
        dispatch(setCart(cartData.items ?? []));
      } catch {
        dispatch(setCart([]));
      }
      toast.success(data.message || "Successfully logged in!");
      navigate("/");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container my-5 py-5">
        <div className="row h-100 align-items-center justify-content-center">
          <div className="col-md-6 col-lg-5 col-sm-10">
            <div className="card shadow-lg border-0 rounded-4 p-4">
              <h2
                className="text-center fw-bold mb-4"
                style={{ letterSpacing: "-1px" }}
              >
                Welcome Back
              </h2>
              <p className="text-center text-muted mb-4">
                Please sign in to your account
              </p>

              <form onSubmit={handleLogin}>
                <div className="form-floating mb-3">
                  <input
                    type="email"
                    className="form-control"
                    id="floatingInput"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <label htmlFor="floatingInput">Email address</label>
                </div>
                <div className="form-floating mb-4">
                  <input
                    type="password"
                    className="form-control"
                    id="floatingPassword"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <label htmlFor="floatingPassword">Password</label>
                </div>

                <div className="d-grid mb-4">
                  <button
                    className="btn btn-dark btn-lg rounded-pill shadow-sm"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Login"}
                  </button>
                </div>

                <div className="text-center">
                  <p className="mb-0 text-muted">
                    New Here?{" "}
                    <Link
                      to="/register"
                      className="text-decoration-none fw-bold text-dark"
                    >
                      Create an Account
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Login;
