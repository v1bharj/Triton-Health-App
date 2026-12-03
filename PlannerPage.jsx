import { useState } from "react";
import { Check } from "lucide-react";
import Navbar from "./Navbar";
import "./PlannerPage.css";

// Replace with real data (API, props, context) later
const EVENTS = [
  { id: 1, name: "Event Name", time: "Event Time", description: "Event Description" },
  { id: 2, name: "Event Name", time: "Event Time", description: "Event Description" },
  { id: 3, name: "Event Name", time: "Event Time", description: "Event Description" },
];

export default function PlannerPage({ events = EVENTS, onAddToSchedule }) {
  // Only the ids are stored; the selected list is derived from them
  const [selectedIds, setSelectedIds] = useState([]);

  const selectedEvents = events.filter((e) => selectedIds.includes(e.id));

  const toggle = (id) =>
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]
    );

  const handleAdd = () => {
    onAddToSchedule?.(selectedEvents);
    setSelectedIds([]);
  };

  return (
    <div className="page">
      <Navbar />

      <main className="planner">
        {/* ---------- Upcoming ---------- */}
        <section className="panel panel--upcoming" aria-labelledby="upcoming-title">
          <h2 id="upcoming-title" className="panel__title">Upcoming Events</h2>
          <ul className="panel__list">
            {events.map((event) => {
              const isSelected = selectedIds.includes(event.id);
              return (
                <li key={event.id} className="event">
                  <div>
                    <p className="event__heading">{event.name} : {event.time}</p>
                    <p className="event__desc">{event.description}</p>
                  </div>
                  <button
                    type="button"
                    className={`event__check ${isSelected ? "is-selected" : ""}`}
                    aria-pressed={isSelected}
                    aria-label={`${isSelected ? "Deselect" : "Select"} ${event.name}`}
                    onClick={() => toggle(event.id)}
                  >
                    {isSelected && <Check size={20} strokeWidth={1.5} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ---------- Selected ---------- */}
        <section className="panel panel--selected" aria-labelledby="selected-title">
          <h2 id="selected-title" className="panel__title">Selected Events</h2>
          <div className="selected">
            <ul className="selected__list">
              {selectedEvents.map((event) => (
                <li key={event.id} className="chosen">
                  <p className="chosen__heading">{event.name} : {event.time}</p>
                  <p className="chosen__desc">{event.description}</p>
                  <button
                    type="button"
                    className="chosen__remove"
                    aria-label={`Remove ${event.name}`}
                    onClick={() => toggle(event.id)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="add-btn"
              disabled={selectedEvents.length === 0}
              onClick={handleAdd}
            >
              Add to Schedule
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}