import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { administrationService, authService } from "../../../api/api";
import { BarChart3, LogOut, ChevronLeft, ChevronRight, BookMarked, GraduationCap, Users, School, FolderOpen, Key, Percent } from "lucide-react";

function SidebarAdmin({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "linear-gradient(180deg,#0F172A 0%,#1E293B 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookMarked size={24} color="#3B82F6" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div><div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div><div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase" }}>Administration</div></div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {[
          { label: "Tableau de bord", icon: "📊", path: "/dashboard/admin" },
          { label: "Classes", icon: "🏫", path: "/admin/classes" },
          { label: "Élèves", icon: "👨‍🎓", path: "/admin/eleves" },
          { label: "Professeurs", icon: "👨‍🏫", path: "/admin/professeurs" },
          { label: "Épreuves", icon: "📚", path: "/admin/epreuves" },
          { label: "Emploi du temps", icon: "📅", path: "/admin/emploi-du-temps" },
          { label: "Codes d'accès", icon: "🔑", path: "/admin/codes" },
          { label: "Parents", icon: "👨‍👩‍👧", path: "/admin/parents" },
          { label: "Statistiques", icon: "📈", path: "/admin/statistiques" },
        ].map(item => (
          <a key={item.path} href={item.path} style={{ display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: window.location.pathname === item.path ? "rgba(59,130,246,0.2)" : "transparent", borderLeft: window.location.pathname === item.path ? "3px solid #3B82F6" : "3px solid transparent", color: window.location.pathname === item.path ? "white" : "rgba(255,255,255,0.65)", textDecoration: "none", fontSize: 13, fontWeight: window.location.pathname === item.path ? 700 : 400 }}>
            <span>{item.icon}</span>{!collapsed && <span>{item.label}</span>}
          </a>
        ))}
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start", background: "transparent", border: "none", cursor: "pointer", color: "#FCA5A5", borderLeft: "3px solid transparent" }}>
          <LogOut size={18} />{!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>
      <button onClick={() => setCollapsed(!collapsed)} style={{ margin: "12px auto", background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center" }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

export default function Statistiques() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await administrationService.getStatistiques();
        setStats(r.data);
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

  const cartes = stats ? [
    { label: "Classes", value: stats.statistiques.nb_classes, icon: <School size={24} />, color: "#2563EB" },
    { label: "Élèves", value: stats.statistiques.nb_eleves, icon: <GraduationCap size={24} />, color: "#7C3AED" },
    { label: "Professeurs", value: stats.statistiques.nb_professeurs, icon: <Users size={24} />, color: "#059669" },
    { label: "Parents", value: stats.statistiques.nb_parents, icon: <Users size={24} />, color: "#D97706" },
    { label: "Épreuves publiées", value: stats.statistiques.nb_epreuves_validees, icon: <FolderOpen size={24} />, color: "#EF4444" },
    { label: "Codes disponibles", value: stats.statistiques.nb_codes_disponibles, icon: <Key size={24} />, color: "#0891B2" },
    { label: "Codes utilisés", value: stats.statistiques.nb_codes_utilises, icon: <Key size={24} />, color: "#64748B" },
    { label: "Moyenne générale", value: `${stats.statistiques.moyenne_generale_etablissement}/20`, icon: <Percent size={24} />, color: "#7C3AED" },
  ] : [];

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarAdmin collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <BarChart3 size={24} color="#7C3AED" />
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>
            Statistiques — {stats?.etablissement}
          </h1>
        </div>

        {loading ? (
          <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8" }}>Chargement...</div>
        ) : (
          <>
            {/* Cartes stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
              {cartes.map((c, i) => (
                <div key={i} style={{ background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${c.color}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{c.label}</div>
                      <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{c.value}</div>
                    </div>
                    <span style={{ color: c.color, display: "flex", alignItems: "center" }}>{c.icon}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Répartition épreuves */}
            {stats?.statistiques.repartition_epreuves_par_type && Object.keys(stats.statistiques.repartition_epreuves_par_type).length > 0 && (
              <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
                <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Répartition des épreuves par type</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {Object.entries(stats.statistiques.repartition_epreuves_par_type).map(([type, count], i) => {
                    const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EF4444"];
                    const total = Object.values(stats.statistiques.repartition_epreuves_par_type).reduce((s, v) => s + v, 0);
                    const pct = Math.round((count / total) * 100);
                    return (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#374151", minWidth: 150 }}>{type}</span>
                        <div style={{ flex: 1, height: 10, background: "#F1F5F9", borderRadius: 99 }}>
                          <div style={{ width: `${pct}%`, height: "100%", background: colors[i % colors.length], borderRadius: 99 }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 700, color: colors[i % colors.length], minWidth: 60, textAlign: "right" }}>{count} ({pct}%)</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}