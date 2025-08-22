import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white/80 backdrop-blur sticky top-0 z-20 shadow-sm">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500 grid place-content-center text-white font-bold">
            N
          </div>
          <div>
            <div className="text-sm text-zinc-600">Mini</div>
            <div className="text-lg font-semibold -mt-1">Notes</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3 py-2 rounded-md text-sm ${
                isActive
                  ? "bg-blue-500 text-white"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/notes"
            className={({ isActive }) =>
              `px-3 py-2 rounded-md text-sm ${
                isActive
                  ? "bg-blue-500 text-white"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`
            }
          >
            Notes
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `px-3 py-2 rounded-md text-sm ${
                isActive
                  ? "bg-blue-500 text-white"
                  : "text-zinc-700 hover:bg-zinc-100"
              }`
            }
          >
            About
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
