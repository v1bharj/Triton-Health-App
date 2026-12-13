import { CalendarDays, Moon, Utensils } from "lucide-react";
import { useState, useEffect } from "react";
import "./HomePage.css";

const STORAGE_KEY = "student-wellness:activities";

function loadActivities() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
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

function Schedule({ items = [], onRemove }) {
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
              <li key={item.id}>
                {item.name}
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function AddActivityCard({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const name = text.trim();
    if (!name) return;
    onAdd(name);
    setText("");
  }

  return (
    <form className="action action--input" onSubmit={handleSubmit}>
      <label htmlFor="new-activity" className="action__label">
        Add an activity
      </label>
      <input
        id="new-activity"
        className="action__input"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type here and press Enter"
        autoComplete="off"
      />
    </form>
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
  const [activities, setActivities] = useState(loadActivities);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    } catch {
      // storage full or blocked; the app still works
    }
  }, [activities]);

  function addActivity(name) {
    setActivities((prev) => [...prev, { id: crypto.randomUUID(), name }]);
  }

  function removeActivity(id) {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  }

  const stats = [
    { id: "activities", Icon: CalendarDays, value: String(activities.length), label: "Activities" },
    { id: "sleep", Icon: Moon, value: "8h", label: "Sleep logged" },
    { id: "meals", Icon: Utensils, value: "2/3", label: "Meals logged" },
  ];

  return (
    <div className="page">
      <main className="dashboard">
        <aside className="dashboard__stats" aria-label="Today at a glance">
          {stats.map((s) => (
            <StatCard key={s.id} {...s} />
          ))}
        </aside>

        <div className="dashboard__main">
          <Schedule items={activities} onRemove={removeActivity} />
          <div className="dashboard__actions">
            <AddActivityCard onAdd={addActivity} />
            <ActionCard title="Log your wellness" onClick={() => {}} />
          </div>
        </div>
      </main>
    </div>
  );
}