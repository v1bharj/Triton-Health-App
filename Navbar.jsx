import "./Navbar.css";

const NAV_LINKS = ["Home", "Planner", "Trackers", "Resources"];

export default function Navbar() {
  return (
    <header className="navbar">
      <h1 className="navbar__brand">TritonHealth</h1>
      <nav aria-label="Main">
        <ul className="navbar__links">
          {NAV_LINKS.map((link) => (
            <li key={link}>
              <a href={`#${link.toLowerCase()}`}>{link}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}