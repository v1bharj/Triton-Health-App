import { NavLink } from "react-router-dom";
import "./Navbar.css";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Planner", to: "/planner" },
  { label: "Trackers", to: "/tracker" },
  { label: "Events", to: "/events" },
];

export default function Navbar() {
  return (
    <header className="navbar">
      <h1 className="navbar__brand">TritonHealth</h1>
      <nav aria-label="Main">
        <ul className="navbar__links">
          {NAV_LINKS.map(({ label, to }) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}