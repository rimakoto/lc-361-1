import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { WeekBoard } from "@/components/WeekBoard";
import { ArchiveViewer } from "@/components/ArchiveViewer";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WeekBoard />} />
        <Route path="/archive" element={<ArchiveViewer />} />
      </Routes>
    </Router>
  );
}
