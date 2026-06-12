import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, authService } from "../../../api/api";
import { LogOut, ChevronLeft, ChevronRight, BookOpen, TrendingUp } from "lucide-react";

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

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [moyennes, setMoyennes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [periode, setPeriode] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const filtres = periode ? { periode } : {};
        const [rNotes, rMoy] = await Promise.all([
          suiviService.getNotes(filtres),
          suiviService.getMoyennes(filtres),
        ]);
        setNotes(rNotes.data);
        setMoyennes(rMoy.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    charger();
  }, [periode]);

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
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Notes de l'enfant</h1>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
        </div>

        <div style={{ padding: 28 }}>
          {/* Filtre */}
          <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20, display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Période :</span>
            {["", "1er_trimestre", "2eme_trimestre", "3eme_trimestre"].map(p => (
              <button key={p} onClick={() => { setPeriode(p); setLoading(true); }} style={{ padding: "7px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, background: periode === p ? "#7C3AED" : "#F1F5F9", color: periode === p ? "white" : "#64748B" }}>
                {p === "" ? "Toutes" : p.replace("_", " ")}
              </button>
            ))}
          </div>

          {/* Carte moyenne */}
          {moyennes && (
            <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20, borderTop: "4px solid #7C3AED", display: "flex", alignItems: "center", gap: 16 }}>
              <TrendingUp size={32} color="#7C3AED" />
              <div>
                <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Moyenne générale</div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#7C3AED" }}>{moyennes.moyenne_generale}<span style={{ fontSize: 16, color: "#94A3B8" }}>/20</span></div>
              </div>
            </div>
          )}

          {/* Tableau notes */}
          <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC" }}>
                    {["Matière", "Note", "Période", "Type", "Professeur", "Date"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {notes.map((n, i) => (
                    <tr key={n.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                      <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{n.matiere_nom}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ background: n.valeur >= 10 ? "#F5F3FF" : "#FEF2F2", color: n.valeur >= 10 ? "#7C3AED" : "#EF4444", fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 20 }}>{n.valeur}/20</span>
                      </td>
                      <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.periode?.replace("_", " ")}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.type_evaluation || "—"}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.professeur_nom}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{n.date_saisie?.split("T")[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loading && notes.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucune note disponible.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}