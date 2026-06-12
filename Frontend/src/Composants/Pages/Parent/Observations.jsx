import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, authService } from "../../../api/api";
import { LogOut, ChevronLeft, ChevronRight, BookOpen, PenTool, AlertTriangle, Info, Heart } from "lucide-react";

function SidebarParent({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 240, minHeight: "100vh", background: "linear-gradient(180deg, #1e0b66 0%, #3b0799 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "22px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookOpen size={24} color="#E879F9" style={{ marginLeft: collapsed ? 20 : 0, flexShrink: 0 }} />
        {!collapsed && <div><div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div><div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, textTransform: "uppercase" }}>Espace Parent</div></div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {[
          { label: "Tableau de bord", icon: "📊", path: "/dashboard/parent" },
          { label: "Notes", icon: "📝", path: "/parent/notes" },
          { label: "Appréciations", icon: "💬", path: "/parent/observations" },
          { label: "Notifications", icon: "🔔", path: "/parent/notifications" },
        ].map(item => (
          <a key={item.path} href={item.path} style={{ display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: window.location.pathname === item.path ? "rgba(255,255,255,0.15)" : "transparent", borderLeft: window.location.pathname === item.path ? "3px solid #E879F9" : "3px solid transparent", color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)", textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400 }}>
            <span>{item.icon}</span>{!collapsed && <span>{item.label}</span>}
          </a>
        ))}
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
          <LogOut size={18} />{!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Observations() {
  const [observations, setObservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await suiviService.getObservations();
        setObservations(r.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    charger();
  }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F5F3FF", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarParent collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <div style={{ marginLeft: collapsed ? 68 : 240, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Appréciations des professeurs</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28 }}>
          {loading ? (
            <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8" }}>Chargement...</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {observations.map((o, i) => (
                <div key={o.id || i} style={{ background: "white", borderRadius: 16, padding: 22, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: "5px solid #7C3AED" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#F5F3FF", border: "1.5px solid #DDD6FE", display: "flex", alignItems: "center", justifyContent: "center", color: "#7C3AED" }}>
                        <PenTool size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#0F172A" }}>{o.professeur_nom}</div>
                        <div style={{ fontSize: 12, color: "#64748B" }}>{o.periode?.replace("_", " ")}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, color: "#94A3B8" }}>{o.date?.split("T")[0]}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.7, background: "#F8FAFC", padding: "12px 16px", borderRadius: 10 }}>{o.contenu}</p>
                </div>
              ))}
              {observations.length === 0 && (
                <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8" }}>
                  <PenTool size={48} style={{ marginBottom: 12, strokeWidth: 1.5 }} />
                  <div style={{ fontSize: 15, fontWeight: 600 }}>Aucune observation disponible.</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}