import { Route, Routes } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";

function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto w-full animate-fade-in">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">
          Product Management
        </h1>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
