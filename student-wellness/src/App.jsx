import { Routes, Route } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import HomePage from "./HomePage.jsx";
import PlannerPage from "./student_schedule/PlannerPage.jsx";
import Tracker from "./tracker/Tracker.jsx"
//import EventsPage from "./event_planning/EventsPage.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/tracker" element={<Tracker />} />
        {/* <Route path="/events" element={<EventsPage />} /> */}
      </Routes>
    </>
  );
}