import React, { useEffect, useState } from "react";
import { Footer, Navbar } from "../components";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("http://localhost:3000/auth/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Actually, since we need to send cookies, it MUST be 'include'
        });

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setUser(data);
      } catch (error) {
        toast.error("Session expired or unauthorized. Please log in again.");
        localStorage.removeItem("isLoggedIn");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    // Redo fetch with correct credentials
    const fetchProfileWithCookies = async () => {
      try {
        const response = await fetch("http://localhost:3000/auth/profile", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // Send the acc_token cookie
        });

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setUser(data);
      } catch (error) {
        toast.error("Session expired or unauthorized. Please log in again.");
        localStorage.removeItem("isLoggedIn");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileWithCookies();
  }, [navigate]);

  return (
    <>
      <Navbar />
      <div className="container my-5 py-5">
        <div className="row h-100 align-items-center justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow-lg border-0 rounded-4 p-5 text-center">
              <div className="mb-4">
                <i
                  className="fa fa-user-circle-o"
                  style={{ fontSize: "6rem", color: "#6c757d" }}
                ></i>
              </div>
              <h2 className="fw-bold mb-3">User Profile</h2>

              {loading ? (
                <p className="text-muted">Loading profile data...</p>
              ) : user ? (
                <>
                  <p className="text-muted mb-4">
                    Welcome back, {user.full_name || "User"}!
                  </p>
                  <div className="text-start">
                    <h5 className="border-bottom pb-2 mb-3">Account Details</h5>
                    <p>
                      <strong>Name:</strong> {user.full_name}
                    </p>
                    <p>
                      <strong>Email:</strong> {user.email}
                    </p>
                    <p>
                      <strong>Status:</strong>{" "}
                      {user.active ? "Active" : "Inactive"}
                    </p>
                    <p>
                      <strong>Role:</strong>{" "}
                      <span className="text-capitalize">
                        {user.role || "Customer"}
                      </span>
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-danger">Could not load profile data.</p>
              )}

              <button
                className="btn btn-dark rounded-pill px-4 mt-4"
                onClick={() => {
                  localStorage.removeItem("isLoggedIn");
                  window.location.href = "/";
                }}
              >
                <i className="fa fa-sign-out mr-2"></i> Logout
              </button>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Profile;
