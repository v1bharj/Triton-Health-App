import { useState } from "react";
import Papa from "papaparse";
import csvText from "../foods.csv?raw";
import "./Tracker.css";

// Lowercase header names from YOUR csv
const COLUMNS = {
  name: "food",
  calories: "calories",
  protein: "protein",
  ingredients: "ingredients",
  location: "dining hall",
  restaurant: 'restaurants',
};

const BLOCKERS = {
  "dairy free": /\b(milk|cheese|butter|cream|yogurt|whey|casein)\b/i,
  "gluten free": /\b(wheat|flour|barley|rye|bread|pasta|noodle|soy sauce)\b/i,
  "vegetarian": /\b(beef|chicken|pork|bacon|turkey|ham|fish|shrimp|salmon|tuna|sausage|lamb)\b/i,
  "nut free": /\b(almond|peanut|walnut|pecan|cashew|pistachio|hazelnut)\b/i,
};

const RESTRICTION_OPTIONS = [
  { tag: "vegetarian", label: "Vegetarian" },
  { tag: "vegan", label: "Vegan" },
  { tag: "dairy free", label: "Dairy-free" },
  { tag: "gluten free", label: "Gluten-free" },
  { tag: "nut free", label: "Nut-free" },
];

function tagsFromIngredients(text) {
  const t = String(text ?? "").trim();
  if (!t) return []; // no ingredient data: don't claim anything
  return Object.keys(BLOCKERS).filter((tag) => !BLOCKERS[tag].test(t));
}
// "520 kcal" -> 520, "1,200" -> 1200, "" -> null
function toNumber(value) {
  const n = parseFloat(String(value ?? "").replace(/,/g, "").replace(/[^\d.]/g, ""));
  return Number.isNaN(n) ? null : n;
}

// "Gluten-Free" / "gluten_free" / " gluten  free " -> "gluten free"
function normalizeTag(tag) {
  return tag.toLowerCase().replace(/[-_]/g, " ").replace(/\s+/g, " ").trim();
}

function splitTags(text) {
  return String(text ?? "")
    .split(/[,;/|]/)
    .map(normalizeTag)
    .filter(Boolean);
}

// A vegan food also satisfies these
const IMPLIES = { vegan: ["vegetarian", "dairy free"] };

function withImplied(tags) {
  const all = new Set(tags);
  tags.forEach((t) => (IMPLIES[t] || []).forEach((i) => all.add(i)));
  return [...all];
}

// Parsed once when the app loads
const FOODS = Papa.parse(csvText, {
  header: true,
  skipEmptyLines: true,
  transformHeader: (h) => h.replace(/^\uFEFF/, "").trim().toLowerCase(),
})
  .data.map((row) => {
  const tags = tagsFromIngredients(row[COLUMNS.ingredients]);
  if (tags.includes("vegetarian") && !/\b(egg|honey|milk|cheese|butter)\b/i.test(row[COLUMNS.ingredients])) tags.push("vegan");
  return {
    name: String(row[COLUMNS.name] ?? "").trim(),
    calories: toNumber(row[COLUMNS.calories]),
    protein: toNumber(row[COLUMNS.protein]),
    location: [row[COLUMNS.location], row[COLUMNS.restaurant]].filter(Boolean).join(" - "),
    tags,
  };
})

console.log("Loaded foods:", FOODS.length, FOODS[0]); // check this in the browser console

function filterFoods(foods, { calories, protein, restrictions }) {
  const maxCalories = toNumber(calories);
  const minProtein = toNumber(protein);

  return foods.filter((food) => {
    if (maxCalories !== null && (food.calories === null || food.calories > maxCalories)) return false;
    if (minProtein !== null && (food.protein === null || food.protein < minProtein)) return false;
    return restrictions.every((r) => food.tags.includes(r));
  });
}

function PreferenceField({ id, title, value, onChange, type = "text" }) {
  return (
    <div className="preference-field">
      <label className="field-title" htmlFor={id}>{title}</label>
      <input
        id={id}
        name={id}
        type={type}
        min={type === "number" ? "0" : undefined}
        inputMode={type === "number" ? "numeric" : undefined}
        placeholder="Answer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="answer-underline" aria-hidden="true" />
    </div>
  );
}

function RestrictionCheckboxes({ selected, onToggle }) {
  return (
    <fieldset className="restriction-group">
      <legend className="field-title">Dietary Restrictions:</legend>
      <div className="restriction-options">
        {RESTRICTION_OPTIONS.map(({ tag, label }) => (
          <label key={tag} className="restriction-option">
            <input
              type="checkbox"
              checked={selected.includes(tag)}
              onChange={() => onToggle(tag)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function App() {
  const [values, setValues] = useState({ calories: "", protein: "", restrictions: [] });
  const [message, setMessage] = useState("");
  const [results, setResults] = useState(null);

  function toggleRestriction(tag) {
  setValues((v) => ({
    ...v,
    restrictions: v.restrictions.includes(tag)
      ? v.restrictions.filter((t) => t !== tag)
      : [...v.restrictions, tag],
  }));
  setMessage("");
}

  const update = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setMessage("");
  };

  function handleSubmit(event) {
    event.preventDefault();
    if (!values.calories && !values.protein && values.restrictions.length === 0) {
      setMessage("Enter at least one preference before submitting.");
      return;
    }
    const matches = filterFoods(FOODS, values);
    setResults(matches);
    setMessage(
      matches.length
        ? `Found ${matches.length} option${matches.length === 1 ? "" : "s"}.`
        : "No meals match those preferences. Try loosening one."
    );
  }

  return (
    <div className="app-shell">
      <main className="meal-tracker" id="trackers">
        <div className="section-heading"><h1>Find Meals</h1></div>

        <form className="preferences-form" onSubmit={handleSubmit}>
          <div className="fields">
            <PreferenceField id="calories" title="Max Calories: " type="number" value={values.calories} onChange={(v) => update("calories", v)} />
            <PreferenceField id="protein" title="Min Protein (g): " type="number" value={values.protein} onChange={(v) => update("protein", v)} />
            <RestrictionCheckboxes selected={values.restrictions} onToggle={toggleRestriction} />
          </div>
          <div className="form-actions">
            <button className="submit-button" type="submit">Submit</button>
            <p className="form-message" role="status" aria-live="polite">{message}</p>
          </div>
        </form>

        {results && results.length > 0 && (
          <ul className="results">
            {results.map((food, i) => (
              <li key={`${food.name}-${i}`} className="result-card">
                <h3 className="result-tags">{food.name}</h3>
                {food.location && <p>{food.location}</p>}
                <p>{food.calories ?? "?"} cal · {food.protein ?? "?"}g protein</p>
                {food.tags.length > 0 && <p>{food.tags.join(", ")}</p>}
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="site-footer"><span>TritonHealth</span><span> Meal Tracker</span></footer>
    </div>
  );
}