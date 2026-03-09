import React from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/ProfileStore";
import NotificationBell from "./NotificationBell";
const Navbar = () => {
  const navigate = useNavigate();
  const { logout, isAuthenticated } = useAuthStore();
  const { profile } = useProfileStore();
  const userRole = localStorage.getItem("role");

  const handleLogout = () => {
    logout();
    localStorage.clear();
    navigate("/login");
  };

  return (
    <header className="h-[70px] bg-white flex justify-between items-center px-10 shadow-md sticky top-0 z-[1000] font-sans border-b border-slate-100">
      {/* Logo */}
      <Link to="/" className="font-extrabold text-blue-600 no-underline text-xl tracking-tight">
        REUSE & RETURN
      </Link>

      {/* Navigation Links & Auth Actions */}
      <div className="flex items-center gap-6">
        <Link to="/" className="no-underline text-slate-600 hover:text-blue-600 font-semibold text-[15px] transition-colors">
          Home
        </Link>
        
        {isAuthenticated ? (
          <>
            {/* User Profile Section */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-5 ml-2">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                {profile?.name ? profile.name[0].toUpperCase() : userRole?.[0].toUpperCase() || "U"}
              </div>
              
              <div className="flex flex-col">
                <span className="text-slate-800 font-bold text-sm leading-tight">
                  {profile?.name || "User"}
                </span>
                <span className="text-slate-400 text-[11px] capitalize font-medium">
                  {userRole?.toLowerCase()}
                </span>
              </div>
              <NotificationBell />
            </div>

            {/* Logout Button */}
            <button 
              onClick={handleLogout} 
              className="bg-red-500 hover:bg-red-600 text-white border-none py-2 px-4 rounded-lg font-bold text-sm cursor-pointer transition-all active:scale-95 shadow-sm shadow-red-100"
            >
              Logout
            </button>
          </>
        ) : (
          <Link 
            to="/login" 
            className="no-underline text-slate-600 hover:text-blue-600 font-semibold text-[15px] transition-colors"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;