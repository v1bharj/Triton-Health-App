import { useEffect, useRef, useState } from "react";

const WIDGET_ID = "localist-widget-99876118";
const SAVED_KEY = "triton-saved-events";

// UCSD uses numeric IDs to identify event categories.
const CATEGORY_IDS = {
  wellness: "48402145555147",
  sports: "48402145540806",
  social: "49515818070981",
};
const STUDENTS_ID = "49551717912764";

function addSaveButtons(container) {
  container.querySelectorAll(".lw_event_item").forEach((card) => {
    if (card.querySelector(".save-event-button")) return;

    const titleLink = card.querySelector(".lw_event_item_title a");
    const dateElement = card.querySelector(".lw_event_item_date");
    if (!titleLink || !dateElement) return;

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.className = "save-event-button";
    saveButton.textContent = "Save event";

    saveButton.addEventListener("click", () => {
      const eventUrl = new URL(titleLink.href);
      eventUrl.search = "";
      eventUrl.hash = "";
      const dateText = dateElement.textContent.replace(/\s+/g, " ").trim();
      const selectedEvent = {
        id: `${eventUrl.href}|${dateText}`,
        title: titleLink.textContent.trim(),
        dateText,
        url: eventUrl.href,
      };

      try {
        const stored = localStorage.getItem(SAVED_KEY);
        const saved = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(saved)) throw new Error("Saved events must be a list.");
        if (!saved.some((e) => e && e.id === selectedEvent.id)) {
          saved.push(selectedEvent);
          localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
        }
        saveButton.textContent = "Saved ✓";
      } catch (error) {
        saveButton.textContent = "Could not save — try again";
        console.error("Unable to save event:", error);
      }
    });

    (card.querySelector(".lw_event_content") || card).appendChild(saveButton);
  });
}

export default function EventsPage() {
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);
  const scriptRef = useRef(null);

  function loadEvents() {
    const container = containerRef.current;
    if (!container) return;

    const ids =
      category === "all"
        ? Object.values(CATEGORY_IDS).join(",")
        : CATEGORY_IDS[category];

    scriptRef.current?.remove();
    container.textContent = "Loading events…";
    setLoading(true);

    const settings = new URLSearchParams({
      schools: "ucsd",
      types: `${ids},${STUDENTS_ID}`,
      days: "90",
      num: "40",
      hide_past: "1",
      container: WIDGET_ID,
      template: "modern",
    });

    const script = document.createElement("script");
    script.src = `https://calendar.ucsd.edu/widget/view?${settings}`;
    script.onload = () => setLoading(false);
    script.onerror = () => {
      container.textContent =
        "Events could not load. Check your connection and try again.";
      setLoading(false);
    };
    scriptRef.current = script;
    document.body.appendChild(script);
  }

  // Load on first open, and watch for widget cards to add Save buttons.
  useEffect(() => {
    const container = containerRef.current;
    const observer = new MutationObserver(() => addSaveButtons(container));
    observer.observe(container, { childList: true, subtree: true });
    loadEvents();

    return () => {
      observer.disconnect();
      scriptRef.current?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main>
      <h2>Campus wellness events</h2>
      <p>Find opportunities to take a break and connect on campus.</p>

      <label htmlFor="event-category">Choose an event category:</label>
      <select
        id="event-category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="all">All three categories</option>
        <option value="wellness">Health &amp; Wellness</option>
        <option value="sports">Sports &amp; Recreation</option>
        <option value="social">Social</option>
      </select>

      <button type="button" onClick={loadEvents} disabled={loading}>
        {loading ? "Loading…" : "Show events"}
      </button>

      <div id={WIDGET_ID} className="localist-widget" ref={containerRef}></div>

      <div id="lclst_widget_footer">
        <a
          href="https://www.localist.com?utm_source=widget&utm_campaign=widget_footer&utm_medium=branded%20link"
          title="Widget powered by Concept3D Event Calendar Software"
          style={{ display: "block", width: 81, margin: "10px auto 0" }}
        >
          <img
            src="https://d3e1o4bcbhmj8g.cloudfront.net/assets/platforms/default/about/widget_footer.png"
            alt="Localist Online Calendar Software"
            width="81"
            height="23"
          />
        </a>
      </div>
    </main>
  );
}
