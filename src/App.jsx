import { Routes, Route } from "react-router-dom";
import DashboardAdmin from "./pages/DashboardAdmin.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardAdmin />} />
    </Routes>
  );
}

export default App;
