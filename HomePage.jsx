import { CalendarDays, Moon, Utensils } from "lucide-react";
import "./HomePage.css";

const NAV_LINKS = ["Home", "Planner", "Trackers", "Resources"];

const STATS = [
  { id: "activities", Icon: CalendarDays, value: "3", label: "Activities" },
  { id: "sleep", Icon: Moon, value: "8h", label: "Sleep logged" },
  { id: "meals", Icon: Utensils, value: "2/3", label: "Meals logged" },
];

function Navbar() {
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

function StatCard({ id, Icon, value, label }) {
  return (
    <div className={`stat stat--${id}`}>
      <Icon className="stat__icon" size={40} strokeWidth={1.5} aria-hidden="true" />
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}

function Schedule({ items = [] }) {
  return (
    <section className="schedule" aria-labelledby="schedule-title">
      <h2 id="schedule-title" className="schedule__title">
        Today’s Schedule:
      </h2>
      <div className="schedule__body">
        {items.length === 0 ? (
          <p className="schedule__empty">Nothing planned yet.</p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ActionCard({ title, onClick }) {
  return (
    <button type="button" className="action" onClick={onClick}>
      {title}
    </button>
  );
}

export default function HomePage() {
  return (
    <div className="page">
      <Navbar />

      <main className="dashboard">
        <aside className="dashboard__stats" aria-label="Today at a glance">
          {STATS.map((s) => (
            <StatCard key={s.id} {...s} />
          ))}
        </aside>

        <div className="dashboard__main">
          <Schedule />
          <div className="dashboard__actions">
            <ActionCard title="Add an activity" onClick={() => {}} />
            <ActionCard title="Log your wellness" onClick={() => {}} />
          </div>
        </div>
      </main>
    </div>
  );
}