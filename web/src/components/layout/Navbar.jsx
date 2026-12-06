import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, BookOpen } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const PRIMARY_NAV = [
  { label: "Home", to: "/" },
  { label: "Exams", to: "/exams" },
  { label: "Test Series", to: "/test-series" },
  { label: "Current Affairs", to: "/current-affairs" },
  { label: "About Us", to: "/about" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <header className="tb-masthead">
      <div className="tb-container tb-nav-row">
        <Link to="/" className="tb-brand" onClick={() => setMobileOpen(false)}>
          <span className="tb-brand-mark">
            <BookOpen size={18} />
          </span>
          <div className="tb-brand-text">
            <span className="tb-brand-title">ExamPulse</span>
            <span className="tb-brand-sub">PREP &amp; GAZETTE</span>
          </div>
        </Link>

        <nav className={`tb-nav-links ${mobileOpen ? "open" : ""}`} aria-label="Primary">
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `tb-nav-item ${isActive ? "active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <NavLink
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `tb-nav-item ${isActive ? "active" : ""}`}
            >
              My Desk
            </NavLink>
          )}
        </nav>

        <div className="tb-nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="tb-user-badge">
                <User size={14} />
                <span>{user?.name}</span>
              </Link>
              <button type="button" className="tb-btn tb-btn-outline" onClick={handleLogout}>
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="tb-btn tb-btn-outline">
                Log In
              </Link>
              <Link to="/signup" className="tb-btn tb-btn-solid">
                Get Free Pass
              </Link>
            </>
          )}

          <button
            type="button"
            className="tb-mobile-btn"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}