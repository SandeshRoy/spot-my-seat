import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 backdrop-blur-md
        ${scrolled
          ? "bg-white/95 shadow-xl py-3"
          : "bg-white/70 shadow-sm py-6"
        }`}
    >
      <div className="w-full px-8 lg:px-16 xl:px-24 flex justify-between items-center transition-all duration-300">

        {/* Animated Shrinking Logo */}
        <Link
          to="/"
          className={`relative group font-bold text-orange-600 transition-all duration-300
            ${scrolled ? "text-xl" : "text-2xl"}
          `}
        >
          <span className="inline-block transition-all duration-300 group-hover:scale-110 group-hover:tracking-wider">
            Spot My Seat
          </span>

          <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-orange-500 transition-all duration-300 group-hover:w-full"></span>
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-6 transition-all duration-300">

          {!user ? (
            <>
              <Link
                to="/login"
                className="text-gray-700 font-medium hover:text-orange-600 transition"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition shadow-md"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <span className="text-gray-700 font-medium hidden md:block">
                {user.email}
              </span>

              <button
                onClick={handleLogout}
                className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-black transition shadow-md"
              >
                Logout
              </button>
            </>
          )}

        </div>
      </div>
    </nav>
  );
}