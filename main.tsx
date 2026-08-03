import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Farms from "./pages/Farms";
import FarmDetail from "./pages/FarmDetail";
import Alerts from "./pages/Alerts";
import "./layout.css";

function Sidebar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    "nav-link" + (isActive ? " nav-link-active" : "");

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">◈</span>
        <div>
          <div className="brand-name">AGROSENTINELA</div>
          <div className="brand-sub">monitoramento de talhões</div>
        </div>
      </div>

      <nav className="nav">
        <NavLink to="/" end className={linkClass}>
          Painel
        </NavLink>
        <NavLink to="/fazendas" className={linkClass}>
          Fazendas
        </NavLink>
        <NavLink to="/alertas" className={linkClass}>
          Alertas
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <span className="mono">v1.0 · MVP</span>
      </div>
    </aside>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fazendas" element={<Farms />} />
          <Route path="/fazendas/:id" element={<FarmDetail />} />
          <Route path="/alertas" element={<Alerts />} />
        </Routes>
      </main>
    </div>
  );
}
