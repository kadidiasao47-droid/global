import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { administrationService, authService } from "../../../api/api";
import { Users, LogOut, ChevronLeft, ChevronRight, GraduationCap } from "lucide-react";

function SidebarProf({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "linear-gradient(180deg, #1E3A8A 0%, #1E40AF 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
        <GraduationCap size={24} color="#FCD34D" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5 }}>Professeur</div>
        </div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {[
          { label: "Tableau de bord", icon: "📊", path: "/dashboard/professeur" },
          { label: "Mes Classes", icon: "🏫", path: "/professeur/classes" },
          { label: "Saisie des Notes", icon: "📝", path: "/professeur/notes" },
          { label: "Observations", icon: "💬", path: "/professeur/observations" },
          { label: "Mes Épreuves", icon: "📚", path: "/professeur/epreuves" },
          { label: "Emploi du temps", icon: "📅", path: "/professeur/emploi-du-temps" },
        ].map(item => (
          <a key={item.path} href={item.path} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: window.location.pathname === item.path ? "rgba(255,255,255,0.15)" : "transparent",
            borderLeft: window.location.pathname === item.path ? "3px solid #FCD34D" : "3px solid transparent",
            color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)",
            textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400,
          }}>
            <span>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </a>
        ))}
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
          <LogOut size={18} />
          {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await administrationService.getClasses();
        setClasses(r.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706"];
  const bgs = ["#EFF6FF", "#F5F3FF", "#ECFDF5", "#FFFBEB"];

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarProf collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Mes Classes</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28 }}>
          {loading ? (
            <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
              {classes.map((c, i) => (
                <div key={c.id} style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: `5px solid ${colors[i % colors.length]}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: colors[i % colors.length] }}>{c.nom}</div>
                      <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{c.niveau} {c.serie ? `· Série ${c.serie}` : ""}</div>
                      <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{c.annee_scolaire}</div>
                    </div>
                    <Users size={28} color={colors[i % colors.length]} style={{ opacity: 0.3 }} />
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
                    <a href="/professeur/notes" style={{ flex: 1, padding: "9px 0", borderRadius: 10, background: colors[i % colors.length], color: "white", fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>📝 Saisir notes</a>
                    <a href="/professeur/observations" style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: `1.5px solid ${colors[i % colors.length]}`, background: "white", color: colors[i % colors.length], fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>💬 Observations</a>
                  </div>
                </div>
              ))}
              {classes.length === 0 && <p style={{ color: "#94A3B8", gridColumn: "1/-1", textAlign: "center" }}>Aucune classe disponible.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}