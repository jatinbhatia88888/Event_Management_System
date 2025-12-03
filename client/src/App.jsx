import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./styles.css";

const API_BASE = "http://localhost:5001/api";

const getToken = () => localStorage.getItem("token");
const getUser = () => {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
};

const setSession = (token, user) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

const axiosInstance = axios.create({
  baseURL: API_BASE,
});

axiosInstance.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Layout Component
const Layout = ({ children }) => {
  const navigate = useNavigate();
  const user = getUser();

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="brand">
            <span className="brand-icon">🎉</span>
            <span>EventHub</span>
          </Link>
          <nav>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/about" className="nav-link">About</Link>
            <Link to="/services" className="nav-link">Services</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
            <Link to="/faq" className="nav-link">FAQ</Link>
            {!user ? (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link">Register</Link>
              </>
            ) : (
              <>
                {user.role === "admin" ? (
                  <>
                    <Link to="/admin/dashboard" className="nav-link">Admin Dashboard</Link>
                    <Link to="/admin/events" className="nav-link">Manage Events</Link>
                    <Link to="/admin/create" className="nav-link">Create Event</Link>
                  </>
                ) : (
                  <>
                    <Link to="/user/dashboard" className="nav-link">My Dashboard</Link>
                    <Link to="/user/bookings" className="nav-link">My Bookings</Link>
                  </>
                )}
                <Link to="/profile" className="nav-link">Profile</Link>
                <div className={`user-badge ${user.role === "admin" ? "admin" : ""}`}>
                  {user.role === "admin" ? "👑 Admin" : "👤 User"}
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    clearSession();
                    navigate("/");
                  }}
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  );
};

// Slideshow Component
const EventSlideshow = ({ events }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (events.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % events.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [events.length]);

  if (events.length === 0) return null;

  const goToSlide = (index) => setCurrentSlide(index);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % events.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + events.length) % events.length);

  return (
    <div className="slideshow-container">
      <div className="slideshow">
        {events.slice(0, 5).map((event, index) => (
          <div
            key={event._id}
            className={`slide ${index === currentSlide ? "active" : ""}`}
          >
            {event.imageUrl ? (
              <img src={event.imageUrl} alt={event.title} className="slide-image" />
            ) : (
              <div
                className="slide-image"
                style={{
                  background: "linear-gradient(135deg, var(--primary), var(--secondary))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  fontSize: "3rem"
                }}
              >
                🎉
              </div>
            )}
            <div className="slide-content">
              <h3 className="slide-title">{event.title}</h3>
              <div className="slide-meta">
                <span>📅 {new Date(event.date).toLocaleDateString()}</span>
                <span>🕐 {new Date(event.date).toLocaleTimeString()}</span>
                <span>📍 {event.location}</span>
              </div>
              <Link to={`/events/${event._id}`} className="btn btn-primary" style={{ marginTop: "1rem" }}>
                View Details
              </Link>
            </div>
          </div>
        ))}
        {events.length > 1 && (
          <>
            <button className="slideshow-nav prev" onClick={prevSlide}>‹</button>
            <button className="slideshow-nav next" onClick={nextSlide}>›</button>
            <div className="slideshow-controls">
              {events.slice(0, 5).map((_, index) => (
                <button
                  key={index}
                  className={`slide-dot ${index === currentSlide ? "active" : ""}`}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Page 1: Home/Landing Page
const HomePage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`${API_BASE}/events`);
        setEvents(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const featuredEvents = events.slice(0, 6);
  const slideshowEvents = events.slice(0, 5);

  return (
    <>
      <div className="hero">
        <h1>Discover Amazing Events</h1>
        <p>Join thousands of people at the best events happening around you</p>
        {!user && (
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-secondary">Login</Link>
          </div>
        )}
      </div>

      {!loading && slideshowEvents.length > 0 && (
        <>
          <h2 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem", color: "var(--dark-text)" }}>
            Featured Events
          </h2>
          <EventSlideshow events={slideshowEvents} />
        </>
      )}

      <h2 style={{ fontSize: "2rem", fontWeight: 700, marginBottom: "1rem", marginTop: "3rem", color: "var(--dark-text)" }}>
        All Events
      </h2>
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading events...</p>
        </div>
      ) : featuredEvents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <p>No events available yet</p>
        </div>
      ) : (
        <div className="grid">
          {featuredEvents.map((ev) => (
            <div className="card" key={ev._id}>
              {ev.imageUrl && (
                <img src={ev.imageUrl} alt={ev.title} className="card-img" />
              )}
              <div className="card-body">
                <h3 className="card-title">{ev.title}</h3>
                <div className="card-meta">
                  <span>📅 {new Date(ev.date).toLocaleDateString()}</span>
                  <span>🕐 {new Date(ev.date).toLocaleTimeString()}</span>
                  <span>📍 {ev.location}</span>
                </div>
                <p className="card-description">
                  {ev.description?.substring(0, 100)}...
                </p>
                <div className="card-footer">
                  <Link to={`/events/${ev._id}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// Page 2: Register Page
const RegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user"
  });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("Email is required");
      return false;
    }
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const validatePassword = (password) => {
    if (!password) {
      setPasswordError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters long");
      return false;
    }
    setPasswordError("");
    return true;
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Real-time validation
    if (name === "email") {
      validateEmail(value);
    }
    if (name === "password") {
      validatePassword(value);
    }
    
    // Clear message when user types
    if (message) {
      setMessage("");
      setMessageType("");
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");
    setLoading(true);
    
    // Validate all fields
    if (!form.name.trim()) {
      setMessage("Full name is required");
      setMessageType("error");
      setLoading(false);
      return;
    }
    
    if (!validateEmail(form.email)) {
      setMessage(emailError);
      setMessageType("error");
      setLoading(false);
      return;
    }
    
    if (!validatePassword(form.password)) {
      setMessage(passwordError);
      setMessageType("error");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/auth/register`, {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        password: form.password,
        role: form.role
      });
      
      setMessage(res.data.message);
      setMessageType("success");
      
      // If OTP is included (for development/testing), show it
      if (res.data.otp) {
        setMessage(`${res.data.message}\n\nOTP Code: ${res.data.otp}\n(Check your email for the OTP)`);
      }
      
      // Store email for OTP verification page
      localStorage.setItem("pendingVerificationEmail", form.email.toLowerCase().trim());
      
      setTimeout(() => {
        navigate("/verify-otp");
      }, 3000);
    } catch (e) {
      const errorData = e.response?.data || {};
      let errorMsg = errorData.message || "Registration failed. Please try again.";
      
      // Handle email already exists error
      if (errorMsg.includes("already registered") && errorData.canLogin) {
        errorMsg = "This email is already registered. Please login instead.";
      }
      
      setMessage(errorMsg);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-section">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join EventHub and start exploring amazing events</p>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">
              Full Name <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              className="form-input"
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="Enter your full name"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">
              Email Address <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              type="email"
              className={`form-input ${emailError ? "error" : ""}`}
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="your.email@example.com"
              required
              disabled={loading}
            />
            {emailError && (
              <span style={{ color: "var(--danger)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
                {emailError}
              </span>
            )}
          </div>
          
          <div className="form-group">
            <label className="form-label">
              Password <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              type="password"
              className={`form-input ${passwordError ? "error" : ""}`}
              name="password"
              value={form.password}
              onChange={onChange}
              placeholder="At least 6 characters"
              required
              minLength={6}
              disabled={loading}
            />
            {passwordError && (
              <span style={{ color: "var(--danger)", fontSize: "0.85rem", marginTop: "0.25rem" }}>
                {passwordError}
              </span>
            )}
            <small style={{ color: "var(--dark-text-muted)", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>
              Must be at least 6 characters long
            </small>
          </div>
          
          <div className="form-group">
            <label className="form-label">
              Account Type <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <select
              className="form-select"
              name="role"
              value={form.role}
              onChange={onChange}
              disabled={loading}
            >
              <option value="user">👤 User (Attend Events)</option>
              <option value="admin">👑 Admin (Manage Events)</option>
            </select>
            <small style={{ color: "var(--dark-text-muted)", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>
              Choose your account type based on your needs
            </small>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1rem" }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px", marginRight: "0.5rem" }}></span>
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
          
          {message && (
            <div className={`message ${messageType === "success" ? "message-success" : "message-error"}`} style={{ marginTop: "1rem" }}>
              {message.split('\n').map((line, i) => (
                <div key={i} style={{ marginBottom: i < message.split('\n').length - 1 ? "0.5rem" : "0" }}>
                  {line}
                </div>
              ))}
              {messageType === "success" && (
                <div style={{ marginTop: "1rem", fontSize: "0.9rem", opacity: 0.9 }}>
                  Redirecting to verification page...
                </div>
              )}
            </div>
          )}
          
          <div style={{ marginTop: "1.5rem", textAlign: "center", paddingTop: "1.5rem", borderTop: "1px solid var(--dark-border)" }}>
            <p style={{ color: "var(--dark-text-muted)", fontSize: "0.9rem" }}>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Login here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

// Page 3: Verify OTP Page
const VerifyOtpPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", otp: "" });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    // Try to get email from localStorage or URL params
    const storedEmail = localStorage.getItem("pendingVerificationEmail");
    if (storedEmail) {
      setForm(prev => ({ ...prev, email: storedEmail }));
      localStorage.removeItem("pendingVerificationEmail");
    }
  }, []);

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");
    
    if (!form.email || !form.otp) {
      setMessage("Please enter both email and OTP code");
      setMessageType("error");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/auth/verify-otp`, form);
      setMessage(res.data.message);
      setMessageType("success");
      setTimeout(() => navigate("/login"), 2000);
    } catch (e) {
      const errorMsg = e.response?.data?.message || "Verification failed. Please check your OTP code.";
      setMessage(errorMsg);
      setMessageType("error");
    }
  };

  return (
    <div className="auth-section">
      <div className="auth-card">
        <h1 className="auth-title">Verify Your Email</h1>
        <p className="auth-subtitle">
          {otpSent 
            ? "Enter the 6-digit OTP code sent to your email" 
            : "We'll send you an OTP code to verify your email"}
        </p>
        
        {otpSent && (
          <div className="message message-info" style={{ marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span>📧</span>
              <span>OTP sent to: <strong>{form.email}</strong></span>
            </div>
          </div>
        )}
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">
              Email Address <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              type="email"
              className="form-input"
              name="email"
              value={form.email}
              onChange={onChange}
              placeholder="your.email@example.com"
              required
              disabled={loading || otpSent}
            />
            {!otpSent && (
              <small style={{ color: "var(--dark-text-muted)", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>
                Enter the email you used for registration
              </small>
            )}
          </div>
          
          <div className="form-group">
            <label className="form-label">
              OTP Code <span style={{ color: "var(--primary)" }}>*</span>
            </label>
            <input
              className="form-input"
              name="otp"
              value={form.otp}
              onChange={onChange}
              placeholder="000000"
              required
              maxLength={6}
              disabled={loading}
              style={{ 
                fontSize: "1.5rem", 
                letterSpacing: "0.5rem", 
                textAlign: "center",
                fontFamily: "monospace"
              }}
            />
            <small style={{ color: "var(--dark-text-muted)", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>
              Enter the 6-digit code from your email
            </small>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1rem" }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: "16px", height: "16px", borderWidth: "2px", marginRight: "0.5rem" }}></span>
                Verifying...
              </>
            ) : (
              "Verify Email"
            )}
          </button>
          
          {message && (
            <div className={`message ${messageType === "success" ? "message-success" : "message-error"}`} style={{ marginTop: "1rem" }}>
              {message.split('\n').map((line, i) => (
                <div key={i} style={{ marginBottom: i < message.split('\n').length - 1 ? "0.5rem" : "0" }}>
                  {line}
                </div>
              ))}
              {messageType === "success" && (
                <div style={{ marginTop: "1rem", fontSize: "0.9rem", opacity: 0.9 }}>
                  Redirecting to login page...
                </div>
              )}
            </div>
          )}
          
          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <button
              type="button"
              onClick={handleResendOtp}
              className="btn btn-secondary"
              style={{ width: "100%" }}
              disabled={loading || !form.email}
            >
              {loading ? "Sending..." : "📧 Resend OTP Code"}
            </button>
          </div>
          
          <div style={{ marginTop: "1.5rem", textAlign: "center", paddingTop: "1.5rem", borderTop: "1px solid var(--dark-border)" }}>
            <p style={{ color: "var(--dark-text-muted)", fontSize: "0.9rem" }}>
              Need to register?{" "}
              <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

// Page 4: Login Page
const LoginPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, form);
      setSession(res.data.token, res.data.user);
      const user = res.data.user;
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/user/dashboard");
      }
    } catch (e) {
      setMessage(e.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-section">
      <div className="auth-card">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Login to your EventHub account</p>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              name="email"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              name="password"
              value={form.password}
              onChange={onChange}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Login
          </button>
          {message && (
            <div className="message message-error">{message}</div>
          )}
        </form>
      </div>
    </div>
  );
};

// Page 5: User Dashboard
const UserDashboard = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "user") {
      navigate("/login");
      return;
    }
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`${API_BASE}/events`);
        setEvents(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [user, navigate]);

  return (
    <>
      <div className="dashboard-header">
        <h1 className="dashboard-title">User Dashboard</h1>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{events.length}</div>
          <div className="stat-label">Available Events</div>
        </div>
      </div>
      <h2 style={{ fontSize: "1.8rem", fontWeight: 700, marginBottom: "1rem" }}>All Events</h2>
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <p>No events available</p>
        </div>
      ) : (
        <div className="grid">
          {events.map((ev) => (
            <div className="card" key={ev._id}>
              {ev.imageUrl && (
                <img src={ev.imageUrl} alt={ev.title} className="card-img" />
              )}
              <div className="card-body">
                <h3 className="card-title">{ev.title}</h3>
                <div className="card-meta">
                  <span>📅 {new Date(ev.date).toLocaleDateString()}</span>
                  <span>📍 {ev.location}</span>
                </div>
                <p className="card-description">{ev.description?.substring(0, 120)}...</p>
                <div className="card-footer">
                  <Link to={`/events/${ev._id}`} className="btn btn-primary btn-sm">
                    View & Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// Page 6: User Bookings
const UserBookings = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "user") {
      navigate("/login");
      return;
    }
    const fetchBookings = async () => {
      try {
        const res = await axiosInstance.get("/bookings/my-bookings");
        setBookings(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user, navigate]);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await axiosInstance.put(`/bookings/${id}/cancel`);
      setBookings(bookings.filter((b) => b._id !== id));
    } catch (e) {
      alert(e.response?.data?.message || "Failed to cancel");
    }
  };

  return (
    <>
      <div className="dashboard-header">
        <h1 className="dashboard-title">My Bookings</h1>
      </div>
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎫</div>
          <p>You haven't booked any events yet</p>
          <Link to="/user/dashboard" className="btn btn-primary" style={{ marginTop: "1rem" }}>
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="grid">
          {bookings.map((booking) => (
            <div className="card" key={booking._id}>
              {booking.event?.imageUrl && (
                <img src={booking.event.imageUrl} alt={booking.event.title} className="card-img" />
              )}
              <div className="card-body">
                <h3 className="card-title">{booking.event?.title}</h3>
                <div className="card-meta">
                  <span>📅 {new Date(booking.event?.date).toLocaleDateString()}</span>
                  <span>📍 {booking.event?.location}</span>
                  <span>🎫 {booking.numberOfTickets} ticket(s)</span>
                </div>
                <div className="card-footer">
                  <span className={`badge ${booking.status === "confirmed" ? "badge-success" : "badge-danger"}`}>
                    {booking.status}
                  </span>
                  {booking.status === "confirmed" && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(booking._id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// Page 7: Admin Dashboard
const AdminDashboard = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ events: 0, bookings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "admin") {
      navigate("/");
      return;
    }
    const fetchStats = async () => {
      try {
        const [eventsRes, bookingsRes] = await Promise.all([
          axios.get(`${API_BASE}/events`),
          axiosInstance.get("/bookings/my-bookings").catch(() => ({ data: [] }))
        ]);
        setStats({
          events: eventsRes.data.length,
          bookings: bookingsRes.data.length
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user, navigate]);

  return (
    <>
      <div className="dashboard-header">
        <h1 className="dashboard-title">👑 Admin Dashboard</h1>
        <Link to="/admin/create" className="btn btn-primary">
          ➕ Create Event
        </Link>
      </div>
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.events}</div>
              <div className="stat-label">Total Events</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.bookings}</div>
              <div className="stat-label">Total Bookings</div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem", marginTop: "2rem" }}>
            <Link to="/admin/events" className="card" style={{ textAlign: "center", padding: "2rem" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
              <h3>Manage Events</h3>
              <p style={{ color: "var(--gray)", marginTop: "0.5rem" }}>View, edit, and delete events</p>
            </Link>
            <Link to="/admin/create" className="card" style={{ textAlign: "center", padding: "2rem" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>➕</div>
              <h3>Create Event</h3>
              <p style={{ color: "var(--gray)", marginTop: "0.5rem" }}>Add a new event</p>
            </Link>
          </div>
        </>
      )}
    </>
  );
};

// Page 8: Admin Create Event
const AdminCreateEvent = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    capacity: 100,
    image: null
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "admin") {
      navigate("/");
      return;
    }
  }, [user, navigate]);

  const onChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm({ ...form, image: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    
    // Client-side validation
    if (!form.title.trim()) {
      setMessage("Event title is required");
      return;
    }
    if (!form.date) {
      setMessage("Event date and time is required");
      return;
    }
    if (!form.location.trim()) {
      setMessage("Event location is required");
      return;
    }
    if (form.capacity < 1) {
      setMessage("Capacity must be at least 1");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("description", form.description.trim() || "");
      fd.append("date", form.date);
      fd.append("location", form.location.trim());
      fd.append("capacity", form.capacity.toString());
      if (form.image) {
        // Validate image file
        if (form.image.size > 5 * 1024 * 1024) {
          setMessage("Image size must be less than 5MB");
          return;
        }
        fd.append("image", form.image);
      }

      const response = await axiosInstance.post("/events", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setMessage("Event created successfully!");
      // Reset form
      setForm({
        title: "",
        description: "",
        date: "",
        location: "",
        capacity: 100,
        image: null
      });
      setTimeout(() => navigate("/admin/events"), 1500);
    } catch (e) {
      console.error("Event creation error:", e);
      let errorMessage = "Failed to create event";
      
      if (e.response) {
        // Server responded with error
        if (e.response.data?.message) {
          errorMessage = e.response.data.message;
        } else if (e.response.data?.errors) {
          errorMessage = e.response.data.errors.join(", ");
        } else if (e.response.status === 401) {
          errorMessage = "Please login again";
          setTimeout(() => navigate("/login"), 2000);
        } else if (e.response.status === 403) {
          errorMessage = "Admin access required";
        }
      } else if (e.request) {
        // Request made but no response
        errorMessage = "Network error. Please check your connection.";
      }
      
      setMessage(errorMessage);
    }
  };

  return (
    <div className="auth-section" style={{ maxWidth: "600px" }}>
      <div className="auth-card">
        <h1 className="auth-title">Create New Event</h1>
        <p className="auth-subtitle">Fill in the details to create an event</p>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input
              className="form-input"
              name="title"
              value={form.title}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              name="description"
              value={form.description}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Date & Time</label>
            <input
              type="datetime-local"
              className="form-input"
              name="date"
              value={form.date}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              className="form-input"
              name="location"
              value={form.location}
              onChange={onChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Capacity</label>
            <input
              type="number"
              className="form-input"
              name="capacity"
              value={form.capacity}
              onChange={onChange}
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Event Image</label>
            <input
              type="file"
              className="form-input"
              name="image"
              onChange={onChange}
              accept="image/*"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Create Event
          </button>
          {message && (
            <div className={`message ${message.toLowerCase().includes("success") ? "message-success" : "message-error"}`}>
              {message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

// Page 9: Admin Manage Events
const AdminManageEvents = () => {
  const user = getUser();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "admin") {
      navigate("/");
      return;
    }
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`${API_BASE}/events`);
        setEvents(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [user, navigate]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await axiosInstance.delete(`/events/${id}`);
      setEvents(events.filter((e) => e._id !== id));
    } catch (e) {
      alert(e.response?.data?.message || "Failed to delete");
    }
  };

  const handleEdit = async (id, data) => {
    try {
      const fd = new FormData();
      Object.keys(data).forEach((key) => {
        if (key !== "image" && data[key]) fd.append(key, data[key]);
      });
      if (data.image) fd.append("image", data.image);

      await axiosInstance.put(`/events/${id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const res = await axios.get(`${API_BASE}/events`);
      setEvents(res.data);
      setEditing(null);
    } catch (e) {
      alert(e.response?.data?.message || "Failed to update");
    }
  };

  return (
    <>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Manage Events</h1>
        <Link to="/admin/create" className="btn btn-primary">
          ➕ Create New
        </Link>
      </div>
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <p>No events created yet</p>
          <Link to="/admin/create" className="btn btn-primary" style={{ marginTop: "1rem" }}>
            Create First Event
          </Link>
        </div>
      ) : (
        <div className="grid">
          {events.map((ev) => (
            <div className="card" key={ev._id}>
              {ev.imageUrl && (
                <img src={ev.imageUrl} alt={ev.title} className="card-img" />
              )}
              <div className="card-body">
                <h3 className="card-title">{ev.title}</h3>
                <div className="card-meta">
                  <span>📅 {new Date(ev.date).toLocaleDateString()}</span>
                  <span>📍 {ev.location}</span>
                  <span>👥 Capacity: {ev.capacity}</span>
                </div>
                <p className="card-description">{ev.description?.substring(0, 100)}...</p>
                <div className="card-footer">
                  <Link to={`/events/${ev._id}`} className="btn btn-secondary btn-sm">
                    View
                  </Link>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => setEditing(editing === ev._id ? null : ev._id)}
                    >
                      {editing === ev._id ? "Cancel" : "Edit"}
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(ev._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {editing === ev._id && (
                  <EventEditForm event={ev} onSave={handleEdit} onCancel={() => setEditing(null)} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

const EventEditForm = ({ event, onSave, onCancel }) => {
  const [form, setForm] = useState({
    title: event.title,
    description: event.description,
    date: new Date(event.date).toISOString().slice(0, 16),
    location: event.location,
    capacity: event.capacity,
    image: null
  });

  const onChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm({ ...form, image: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(event._id, form);
      }}
      style={{ marginTop: "1rem", padding: "1rem", background: "var(--bg)", borderRadius: "10px" }}
    >
      <div className="form-group">
        <input className="form-input" name="title" value={form.title} onChange={onChange} required />
      </div>
      <div className="form-group">
        <textarea className="form-textarea" name="description" value={form.description} onChange={onChange} />
      </div>
      <div className="form-group">
        <input type="datetime-local" className="form-input" name="date" value={form.date} onChange={onChange} required />
      </div>
      <div className="form-group">
        <input className="form-input" name="location" value={form.location} onChange={onChange} required />
      </div>
      <div className="form-group">
        <input type="number" className="form-input" name="capacity" value={form.capacity} onChange={onChange} required />
      </div>
      <div className="form-group">
        <input type="file" className="form-input" name="image" onChange={onChange} accept="image/*" />
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button type="submit" className="btn btn-success btn-sm">Save</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};

// Page 10: Event Details
const EventDetails = () => {
  const { id } = useParams();
  const user = getUser();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingTickets, setBookingTickets] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await axios.get(`${API_BASE}/events/${id}`);
        setEvent(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleBooking = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      await axiosInstance.post("/bookings", {
        eventId: id,
        numberOfTickets: bookingTickets
      });
      setMessage("Booking confirmed!");
      setTimeout(() => {
        navigate("/user/bookings");
      }, 2000);
    } catch (e) {
      setMessage(e.response?.data?.message || "Booking failed");
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">❌</div>
        <p>Event not found</p>
      </div>
    );
  }

  return (
    <div className="event-detail">
      {event.imageUrl && (
        <img src={event.imageUrl} alt={event.title} className="event-detail-img" />
      )}
      <div className="event-detail-body">
        <h1 className="event-detail-title">{event.title}</h1>
        <div className="event-detail-meta">
          <div className="event-detail-meta-item">
            <span>📅</span>
            <span>{new Date(event.date).toLocaleDateString()}</span>
          </div>
          <div className="event-detail-meta-item">
            <span>🕐</span>
            <span>{new Date(event.date).toLocaleTimeString()}</span>
          </div>
          <div className="event-detail-meta-item">
            <span>📍</span>
            <span>{event.location}</span>
          </div>
          <div className="event-detail-meta-item">
            <span>👥</span>
            <span>{event.availableTickets || event.capacity} available</span>
          </div>
        </div>
        <p className="event-detail-description">{event.description}</p>
        {user && user.role === "user" && event.availableTickets > 0 && (
          <div style={{ padding: "1.5rem", background: "var(--bg)", borderRadius: "10px", marginTop: "2rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>Book Tickets</h3>
            <div className="form-group">
              <label className="form-label">Number of Tickets</label>
              <input
                type="number"
                className="form-input"
                min="1"
                max={event.availableTickets}
                value={bookingTickets}
                onChange={(e) => setBookingTickets(parseInt(e.target.value) || 1)}
              />
            </div>
            <button onClick={handleBooking} className="btn btn-primary">
              Book Now
            </button>
            {message && (
              <div className={`message ${message.includes("confirmed") ? "message-success" : "message-error"}`} style={{ marginTop: "1rem" }}>
                {message}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Page 11: Profile Page
const ProfilePage = () => {
  const user = getUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="auth-section" style={{ maxWidth: "600px" }}>
      <div className="auth-card">
        <h1 className="auth-title">My Profile</h1>
        <div style={{ marginTop: "2rem" }}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" value={user.name} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" value={user.email} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <div>
              <span className={`badge ${user.role === "admin" ? "badge-danger" : "badge-primary"}`}>
                {user.role === "admin" ? "👑 Admin" : "👤 User"}
              </span>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Account Status</label>
            <div>
              <span className={`badge ${user.isVerified ? "badge-success" : "badge-warning"}`}>
                {user.isVerified ? "✓ Verified" : "⚠ Not Verified"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Page 12: About Page
const AboutPage = () => {
  return (
    <div className="content-page">
      <div className="content-hero">
        <h1>About EventHub</h1>
        <p>Your premier destination for discovering and managing amazing events</p>
      </div>

      <div className="content-section">
        <h2>Who We Are</h2>
        <p>
          EventHub is a cutting-edge event management platform designed to connect event organizers 
          with enthusiastic attendees. We provide a seamless experience for discovering, booking, and 
          managing events of all types and sizes.
        </p>
        <p>
          Our mission is to make event discovery effortless and event management simple. Whether you're 
          an event organizer looking to reach a wider audience or an attendee searching for your next 
          great experience, EventHub is here to help.
        </p>
      </div>

      <div className="content-section">
        <h2>Our Vision</h2>
        <p>
          We envision a world where finding and attending events is as easy as browsing your favorite 
          social media feed. Our platform combines powerful management tools for organizers with an 
          intuitive discovery experience for users.
        </p>
      </div>

      <div className="content-section">
        <h2>Why Choose EventHub?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎯</div>
            <h3>Easy Discovery</h3>
            <p>Find events that match your interests with our intuitive search and filtering system.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure Booking</h3>
            <p>Book your tickets with confidence using our secure payment and verification system.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Mobile Friendly</h3>
            <p>Access EventHub from any device, anywhere, at any time.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Fast & Reliable</h3>
            <p>Experience lightning-fast performance with our optimized platform.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Page 13: Services Page
const ServicesPage = () => {
  return (
    <div className="content-page">
      <div className="content-hero">
        <h1>Our Services</h1>
        <p>Comprehensive event management solutions for everyone</p>
      </div>

      <div className="content-section">
        <h2>For Event Organizers</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Event Creation</h3>
            <p>Create and publish your events with detailed information, images, and capacity settings.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Attendee Management</h3>
            <p>Track registrations, manage capacity, and communicate with your attendees.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics Dashboard</h3>
            <p>Get insights into your event performance with comprehensive analytics.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🖼️</div>
            <h3>Image Hosting</h3>
            <p>Upload and manage event images with our integrated Cloudinary hosting.</p>
          </div>
        </div>
      </div>

      <div className="content-section">
        <h2>For Event Attendees</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>Event Discovery</h3>
            <p>Browse through hundreds of events and find the perfect ones for you.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>Easy Booking</h3>
            <p>Book tickets in seconds with our streamlined booking process.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Booking Management</h3>
            <p>View and manage all your event bookings from one convenient dashboard.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">✉️</div>
            <h3>Email Verification</h3>
            <p>Secure account verification via OTP email to ensure account safety.</p>
          </div>
        </div>
      </div>

      <div className="content-section">
        <h2>Platform Features</h2>
        <ul style={{ color: "var(--dark-text-muted)", lineHeight: "2", paddingLeft: "1.5rem" }}>
          <li>Real-time event updates and notifications</li>
          <li>Secure authentication with OTP verification</li>
          <li>Role-based access control (Admin/User)</li>
          <li>Responsive design for all devices</li>
          <li>Cloud-based image storage</li>
          <li>Event capacity management</li>
          <li>Booking cancellation system</li>
        </ul>
      </div>
    </div>
  );
};

// Page 14: Contact Page
const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, this would send to backend
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ name: "", email: "", message: "" });
    }, 3000);
  };

  return (
    <div className="content-page">
      <div className="content-hero">
        <h1>Contact Us</h1>
        <p>We'd love to hear from you. Get in touch with our team.</p>
      </div>

      <div className="content-section">
        <h2>Get In Touch</h2>
        <p>
          Have questions or feedback? We're here to help! Fill out the form below or reach out to us 
          through any of the contact methods listed.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
        <div className="content-section">
          <h2>Contact Information</h2>
          <div style={{ marginTop: "1.5rem" }}>
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>📧 Email</h3>
              <p style={{ color: "var(--dark-text-muted)" }}>support@eventhub.com</p>
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>📞 Phone</h3>
              <p style={{ color: "var(--dark-text-muted)" }}>+1 (555) 123-4567</p>
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>📍 Address</h3>
              <p style={{ color: "var(--dark-text-muted)" }}>
                123 Event Street<br />
                City, State 12345<br />
                United States
              </p>
            </div>
            <div>
              <h3 style={{ color: "var(--primary)", marginBottom: "0.5rem" }}>🕐 Business Hours</h3>
              <p style={{ color: "var(--dark-text-muted)" }}>
                Monday - Friday: 9:00 AM - 6:00 PM<br />
                Saturday: 10:00 AM - 4:00 PM<br />
                Sunday: Closed
              </p>
            </div>
          </div>
        </div>

        <div className="contact-form">
          <h2 style={{ marginBottom: "1.5rem" }}>Send Us a Message</h2>
          {submitted ? (
            <div className="message message-success">
              ✓ Thank you! Your message has been sent. We'll get back to you soon.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input
                  className="form-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Your Email</label>
                <input
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  className="form-textarea"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

// Page 15: FAQ Page
const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "How do I create an account?",
      answer: "Click on the 'Register' button in the navigation bar, fill in your details, choose your role (User or Admin), and verify your email with the OTP code sent to your inbox."
    },
    {
      question: "What's the difference between User and Admin roles?",
      answer: "Users can browse events, book tickets, and manage their bookings. Admins can create, edit, and delete events, as well as manage all event-related activities."
    },
    {
      question: "How do I book tickets for an event?",
      answer: "First, make sure you're logged in as a User. Then, browse events, click on an event you're interested in, and use the booking form on the event details page to select the number of tickets and confirm your booking."
    },
    {
      question: "Can I cancel my booking?",
      answer: "Yes! Go to 'My Bookings' in your dashboard, find the booking you want to cancel, and click the 'Cancel' button. Note that cancellation policies may vary by event."
    },
    {
      question: "How do I create an event as an Admin?",
      answer: "After logging in as an Admin, navigate to 'Admin Dashboard' and click 'Create Event'. Fill in all the event details including title, description, date, location, capacity, and upload an image. Click 'Create Event' to publish."
    },
    {
      question: "What happens if an event is full?",
      answer: "If an event reaches its capacity, you'll see a message indicating that tickets are no longer available. You can check back later in case of cancellations."
    },
    {
      question: "How do I verify my email?",
      answer: "After registration, check your email inbox for an OTP code. Go to the 'Verify Email' page, enter your email and the OTP code you received, then click 'Verify Email'."
    },
    {
      question: "Is my personal information secure?",
      answer: "Yes! We use industry-standard security measures including encrypted passwords, secure authentication tokens, and OTP verification to protect your data."
    }
  ];

  return (
    <div className="content-page">
      <div className="content-hero">
        <h1>Frequently Asked Questions</h1>
        <p>Find answers to common questions about EventHub</p>
      </div>

      <div className="content-section">
        <h2>General Questions</h2>
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="faq-item"
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
          >
            <div className="faq-question">
              {faq.question}
            </div>
            {openIndex === index && (
              <div className="faq-answer">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="content-section">
        <h2>Still Have Questions?</h2>
        <p>
          If you couldn't find the answer you're looking for, feel free to <Link to="/contact" style={{ color: "var(--primary)" }}>contact us</Link>. 
          Our support team is always ready to help!
        </p>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/user/dashboard" element={<UserDashboard />} />
        <Route path="/user/bookings" element={<UserBookings />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create" element={<AdminCreateEvent />} />
        <Route path="/admin/events" element={<AdminManageEvents />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </Layout>
  );
};

export default App;
