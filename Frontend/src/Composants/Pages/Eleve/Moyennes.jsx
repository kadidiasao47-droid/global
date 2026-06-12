import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, authService } from "../../../api/api";
import { TrendingUp, LogOut, ChevronLeft, ChevronRight } from "lucide-react";

export default function Moyennes() {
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
        const r = await suiviService.getMoyennes(filtres);
        setMoyennes(r.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, [periode]);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/connexion'); }
  };

  const getMoyColor = (moy) => moy >= 15 ? "#059669" : moy >= 10 ? "#D97706" : "#EF4444";

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      {/* Sidebar identique à Notes.jsx */}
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
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>Mes Moyennes</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#60A5FA,#2563EB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎓</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          {/* Filtre période */}
          <div style={{ background: "white", borderRadius: 16, padding: 20, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20, display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Période :</span>
            {["", "1er_trimestre", "2eme_trimestre", "3eme_trimestre"].map(p => (
              <button key={p} onClick={() => { setPeriode(p); setLoading(true); }} style={{
                padding: "7px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                background: periode === p ? "#2563EB" : "#F1F5F9", color: periode === p ? "white" : "#64748B"
              }}>
                {p === "" ? "Toutes" : p.replace("_", " ")}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>Chargement...</div>
          ) : moyennes ? (
            <>
              {/* Carte moyenne générale */}
              <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20, borderTop: `4px solid ${getMoyColor(moyennes.moyenne_generale)}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                  <TrendingUp size={24} color={getMoyColor(moyennes.moyenne_generale)} />
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Moyenne générale</h3>
                </div>
                <div style={{ fontSize: 48, fontWeight: 900, color: getMoyColor(moyennes.moyenne_generale) }}>
                  {moyennes.moyenne_generale}<span style={{ fontSize: 20, color: "#94A3B8" }}>/20</span>
                </div>
                <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{moyennes.periode}</div>
              </div>

              {/* Moyennes par matière */}
              <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
                <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Détail par matière</h3>
                {moyennes.moyennes_par_matiere?.map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #F1F5F9" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#0F172A" }}>{m.matiere}</div>
                      <div style={{ fontSize: 12, color: "#94A3B8" }}>Coeff. {m.coefficient} · {m.nombre_notes} note(s)</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 120, height: 8, background: "#F1F5F9", borderRadius: 99 }}>
                        <div style={{ width: `${(m.moyenne / 20) * 100}%`, height: "100%", background: getMoyColor(m.moyenne), borderRadius: 99 }} />
                      </div>
                      <span style={{ fontSize: 15, fontWeight: 800, color: getMoyColor(m.moyenne), minWidth: 50 }}>{m.moyenne}/20</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8" }}>Aucune donnée disponible.</div>
          )}
        </div>
      </div>
    </div>
  );
}