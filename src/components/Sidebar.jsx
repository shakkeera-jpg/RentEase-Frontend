import React from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    localStorage.clear();
    navigate("/login");
  };

  return (
    <aside className="w-[260px] min-w-[260px] h-screen bg-white border-r border-slate-200 flex flex-col p-5 sticky top-0">
      {/* Logo */}
      <Link
        to="/"
        className="text-[1.2rem] font-extrabold text-blue-600 mb-10 no-underline tracking-tight"
      >
        REUSE & RETURN
      </Link>

      {/* Navigation Group */}
      <nav className="flex flex-col gap-2.5 flex-1">
        <Link
          to="/my-rentals"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg no-underline text-slate-600 font-semibold transition-colors hover:bg-slate-100 hover:text-blue-600"
        >
          <span></span> My Rentals
        </Link>

        <Link
          to="/profilepage"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg no-underline text-slate-600 font-semibold transition-colors hover:bg-slate-100 hover:text-blue-600"
        >
          <span></span> Profile
        </Link>

        <Link to="/bookings" className="flex items-center gap-3 p-4 hover:bg-blue-50 text-slate-700 rounded-2xl transition-all">

          <span className="font-bold">Bookings</span>
        </Link>

        <Link
          to="/bankdetails"
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg no-underline text-slate-600 font-semibold transition-colors hover:bg-slate-100 hover:text-blue-600"
        >
          <span></span> Bank Details
        </Link>

        <Link
        to="/messages"
        className="p-3 rounded-lg hover:bg-gray-100 flex items-center gap-2"
      >
        💬 Messages
      </Link>



    </nav>

      {/* User Section */ }
  <div className="border-t border-slate-200 pt-5 mt-auto">
    <div className="text-[0.85rem] text-slate-500 font-medium">Logged in as</div>
    <div className="font-bold text-slate-800 mb-3">{user || "User"}</div>

    <button
      onClick={handleLogout}
      className="w-full p-2.5 bg-red-50 hover:bg-red-100 text-red-500 border-none rounded-lg font-bold transition-all active:scale-[0.98] cursor-pointer"
    >
      Logout
    </button>
  </div>
    </aside >
  );
};

export default Sidebar;