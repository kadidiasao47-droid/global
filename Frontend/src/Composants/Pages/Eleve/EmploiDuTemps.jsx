import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, authService } from "../../../api/api";
import { LogOut, ChevronLeft, ChevronRight } from "lucide-react";

export default function EmploiDuTemps() {
  const [emplois, setEmplois] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await suiviService.getEmploiDuTemps();
        setEmplois(r.data);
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

  const jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const joursLabel = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const colors = ["#DBEAFE", "#EDE9FE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#CFFAFE"];
  const borders = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EC4899", "#0891B2"];

  // Regrouper par heure
  const heures = [...new Set(emplois.map(e => `${e.heure_debut}-${e.heure_fin}`))].sort();

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "#0345f8", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
        <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 24, marginLeft: collapsed ? 18 : 0, color: "white" }}>🎓</span>
          {!collapsed && <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div>
            <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5 }}>Espace Élève</div>
          </div>}
        </div>
        <nav style={{ flex: 1, padding: "12px 0" }}>
          {[
            { label: "Tableau de bord", icon: "📊", path: "/dashboard/eleve" },
            { label: "Mes Notes", icon: "📝", path: "/eleve/notes" },
            { label: "Mes Moyennes", icon: "📈", path: "/eleve/moyennes" },
            { label: "Sujets & Corrigés", icon: "📚", path: "/eleve/epreuves" },
            { label: "Emploi du temps", icon: "📅", path: "/eleve/emploi-du-temps" },
          ].map(item => (
            <a key={item.path} href={item.path} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
              background: window.location.pathname === item.path ? "rgba(255,255,255,0.15)" : "transparent",
              borderLeft: window.location.pathname === item.path ? "3px solid #60A5FA" : "3px solid transparent",
              color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)",
              textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400,
            }}>
              <span>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </a>
          ))}
          <button onClick={handleLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
            <LogOut size={18} />
            {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
          </button>
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease" }}>
        <div style={{ background: "white", padding: "0 28px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50 }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Mon Emploi du Temps</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#60A5FA,#2563EB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎓</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", overflowX: "auto" }}>
            {loading ? (
              <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Chargement...</p>
            ) : emplois.length === 0 ? (
              <p style={{ color: "#94A3B8", textAlign: "center", padding: 40 }}>Aucun emploi du temps disponible.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
                <thead>
                  <tr>
                    <th style={{ padding: "10px 12px", fontSize: 12, color: "#94A3B8", fontWeight: 600, textAlign: "left", borderBottom: "2px solid #E2E8F0" }}>Horaire</th>
                    {joursLabel.map(j => (
                      <th key={j} style={{ padding: "10px 12px", fontSize: 12, color: "#0F172A", fontWeight: 700, textAlign: "center", borderBottom: "2px solid #E2E8F0" }}>{j}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heures.map((h, hi) => {
                    const [debut, fin] = h.split("-");
                    return (
                      <tr key={h}>
                        <td style={{ padding: "10px 12px", fontSize: 12, color: "#94A3B8", fontWeight: 600, whiteSpace: "nowrap", borderBottom: "1px solid #F1F5F9" }}>{debut} - {fin}</td>
                        {jours.map((jour, ji) => {
                          const cell = emplois.find(e => e.jour === jour && e.heure_debut === debut);
                          return (
                            <td key={ji} style={{ padding: 6, borderBottom: "1px solid #F1F5F9", textAlign: "center" }}>
                              {cell ? (
                                <div style={{ background: colors[hi % colors.length], border: `1px solid ${borders[hi % borders.length]}`, borderRadius: 8, padding: "6px 4px", fontSize: 11, fontWeight: 700, color: borders[hi % borders.length] }}>
                                  <div>{cell.matiere_nom}</div>
                                  <div style={{ fontSize: 10, fontWeight: 400 }}>{cell.salle || ""}</div>
                                  <div style={{ fontSize: 10, fontWeight: 400 }}>{cell.professeur_nom}</div>
                                </div>
                              ) : <div style={{ height: 32 }} />}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}