import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { authService, suiviService } from "../../../api/api";
import {
  Home, ClipboardList, PenTool, Bell,
  LogOut, BookOpen, User, TrendingUp,
  AlertTriangle, Info, Heart, CheckCircle2,
  XCircle, ChevronLeft, ChevronRight, GraduationCap
} from "lucide-react";

const navItems = [
  { key: "accueil",       label: "Accueil",           icon: <Home size={18} /> },
  { key: "notes",         label: "Notes",             icon: <ClipboardList size={18} /> },
  { key: "observations",  label: "Appréciations",     icon: <PenTool size={18} /> },
  { key: "notifications", label: "Notifications",     icon: <Bell size={18} /> },
];

// ─── SIDEBAR ─────────────────────────────────────────────────────────
function Sidebar({ active, setActive, collapsed, setCollapsed, parent, onLogout }) {
  return (
    <div style={{
      width: collapsed ? 68 : 240, minHeight: "100vh",
      background: "linear-gradient(180deg, #1e0b66 0%, #3b0799 100%)",
      display: "flex", flexDirection: "column", transition: "width 0.25s ease",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden"
    }}>
      {/* Header */}
      <div style={{ padding: collapsed ? "20px 0" : "22px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <span style={{ display: "flex", alignItems: "center", marginLeft: collapsed ? 20 : 0, color: "#E879F9" }}>
          <BookOpen size={24} />
        </span>
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" }}>Espace Parent</div>
        </div>}
      </div>

      {/* Profil parent */}
      {!collapsed && parent && (
        <div style={{ padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#E879F9,#A855F7)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
              <User size={18} />
            </div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 12 }}>{parent.prenom} {parent.nom}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 10 }}>Parent</div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setActive(item.key)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: active === item.key ? "rgba(255,255,255,0.15)" : "transparent",
            border: "none", cursor: "pointer", transition: "background 0.2s",
            borderLeft: active === item.key ? "3px solid #E879F9" : "3px solid transparent",
            color: active === item.key ? "white" : "rgba(255,255,255,0.65)",
          }}>
            <span style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>{item.icon}</span>
            {!collapsed && <span style={{ fontSize: 13, fontWeight: active === item.key ? 700 : 400 }}>{item.label}</span>}
          </button>
        ))}

        {/* Déconnexion */}
        <button onClick={onLogout} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 12,
          padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
          background: "transparent", border: "none", cursor: "pointer",
          color: "#FCA5A5", borderLeft: "3px solid transparent"
        }}>
          <LogOut size={18} />
          {!collapsed && <span style={{ fontSize: 13, fontWeight: 600 }}>Déconnexion</span>}
        </button>
      </nav>

      {/* Toggle */}
      <button onClick={() => setCollapsed(!collapsed)} style={{
        margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8,
        color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

// ─── VUE ACCUEIL ─────────────────────────────────────────────────────
function VueAccueil({ notes, moyennes, observations, notifications, setActive }) {
  const nonLues = notifications.filter(n => !n.est_lue).length;
  const moyenneGenerale = moyennes?.moyenne_generale || 0;
  const moyColor = moyenneGenerale >= 15 ? "#059669" : moyenneGenerale >= 10 ? "#D97706" : "#EF4444";

  return (
    <div>
      {/* Cartes statistiques */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div style={{ flex: 2, minWidth: 260, background: "white", borderRadius: 16, padding: "24px 28px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${moyColor}` }}>
          <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Moyenne générale</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: moyColor, marginTop: 4 }}>
            {moyenneGenerale}<span style={{ fontSize: 16, color: "#94A3B8" }}>/20</span>
          </div>
          <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>Période en cours</div>
        </div>

        <div style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: "4px solid #7C3AED" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#7C3AED" }}>
            <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Matières</div>
            <BookOpen size={18} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>
            {moyennes?.moyennes_par_matiere?.length || 0}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: "4px solid #EF4444" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#EF4444" }}>
            <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Notifications</div>
            <Bell size={18} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{nonLues}</div>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>non lue(s)</div>
        </div>
      </div>

      {/* Grille notes + observations */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20 }}>

        {/* Dernières notes */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Dernières notes</h3>
            <span onClick={() => setActive("notes")} style={{ fontSize: 11, color: "#7C3AED", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
          </div>
          {notes.slice(0, 5).map((n, i) => (
            <div key={n.id || i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <TrendingUp size={16} color="#7C3AED" />
                <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>{n.matiere_nom}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#7C3AED" }}>{n.valeur}/20</span>
            </div>
          ))}
          {notes.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center" }}>Aucune note disponible.</p>}
        </div>

        {/* Dernières observations */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Appréciations</h3>
            <span onClick={() => setActive("observations")} style={{ fontSize: 11, color: "#7C3AED", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
          </div>
          {observations.slice(0, 3).map((o, i) => (
            <div key={o.id || i} style={{ padding: "12px 14px", background: "#F8FAFC", borderRadius: 10, marginBottom: 10, borderLeft: "3px solid #7C3AED" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#374151" }}>{o.professeur_nom}</span>
                <span style={{ fontSize: 10, color: "#94A3B8" }}>{o.date?.split("T")[0]}</span>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "#374151", lineHeight: 1.5 }}>
                {o.contenu?.length > 80 ? o.contenu.substring(0, 80) + "..." : o.contenu}
              </p>
            </div>
          ))}
          {observations.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center" }}>Aucune observation disponible.</p>}
        </div>

        {/* Notifications récentes */}
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
              Notifications récentes
              {nonLues > 0 && <span style={{ marginLeft: 8, background: "#EF4444", color: "white", fontSize: 12, padding: "2px 8px", borderRadius: 20 }}>{nonLues}</span>}
            </h3>
            <span onClick={() => setActive("notifications")} style={{ fontSize: 11, color: "#7C3AED", cursor: "pointer", fontWeight: 600 }}>Voir tout →</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {notifications.slice(0, 3).map((n, i) => (
              <div key={n.id || i} style={{
                background: n.est_lue ? "#F8FAFC" : "#F5F3FF", borderRadius: 12, padding: "14px 18px",
                borderLeft: n.est_lue ? "none" : "4px solid #7C3AED"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, fontWeight: n.est_lue ? 500 : 700, color: "#0F172A" }}>{n.titre}</span>
                  <span style={{ fontSize: 11, color: "#94A3B8" }}>{n.date_creation?.split("T")[0]}</span>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748B" }}>{n.message}</p>
              </div>
            ))}
            {notifications.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center" }}>Aucune notification.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── VUE NOTES ───────────────────────────────────────────────────────
function VueNotes({ notes, moyennes }) {
  return (
    <div>
      <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
        <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>Notes de votre enfant</h3>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#64748B" }}>
          Moyenne générale : <strong style={{ color: "#7C3AED" }}>{moyennes?.moyenne_generale || "—"}/20</strong>
        </p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC" }}>
              {["Matière", "Note", "Période", "Type", "Professeur"].map(h => (
                <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {notes.map((n, i) => (
              <tr key={n.id || i} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{n.matiere_nom}</td>
                <td style={{ padding: "12px 14px" }}>
                  <span style={{
                    background: n.valeur >= 10 ? "#F5F3FF" : "#FEF2F2",
                    color: n.valeur >= 10 ? "#7C3AED" : "#EF4444",
                    fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 20
                  }}>{n.valeur}/20</span>
                </td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.periode}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.type_evaluation || "—"}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.professeur_nom}</td>
              </tr>
            ))}
          </tbody>
          {moyennes && (
            <tfoot>
              <tr style={{ background: "#F5F3FF", borderTop: "2px solid #DDD6FE" }}>
                <td colSpan={4} style={{ padding: "12px 14px", fontSize: 13, fontWeight: 700, color: "#5B21B6" }}>Moyenne générale pondérée</td>
                <td style={{ padding: "12px 14px", fontSize: 16, fontWeight: 800, color: "#7C3AED" }}>{moyennes.moyenne_generale}/20</td>
              </tr>
            </tfoot>
          )}
        </table>
        {notes.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center", padding: 20 }}>Aucune note disponible.</p>}
      </div>

      {/* Moyennes par matière */}
      {moyennes?.moyennes_par_matiere?.length > 0 && (
        <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Moyennes par matière</h3>
          {moyennes.moyennes_par_matiere.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid #F1F5F9" }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{m.matiere}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 100, height: 8, background: "#F1F5F9", borderRadius: 99 }}>
                  <div style={{ width: `${(m.moyenne / 20) * 100}%`, height: "100%", background: m.moyenne >= 10 ? "#7C3AED" : "#EF4444", borderRadius: 99 }} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: m.moyenne >= 10 ? "#7C3AED" : "#EF4444", minWidth: 45 }}>{m.moyenne}/20</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── VUE OBSERVATIONS ────────────────────────────────────────────────
function VueObservations({ observations }) {
  return (
    <div>
      <h3 style={{ margin: "0 0 20px", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>Appréciations des professeurs</h3>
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
                  <div style={{ fontSize: 12, color: "#64748B" }}>{o.periode}</div>
                </div>
              </div>
              <span style={{ fontSize: 11, color: "#94A3B8" }}>{o.date?.split("T")[0]}</span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.7, background: "#F8FAFC", padding: "12px 16px", borderRadius: 10 }}>
              {o.contenu}
            </p>
          </div>
        ))}
        {observations.length === 0 && (
          <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
            <PenTool size={48} style={{ marginBottom: 12, strokeWidth: 1.5 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Aucune observation disponible.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── VUE NOTIFICATIONS ───────────────────────────────────────────────
function VueNotifications({ notifications, onMarquerLue, onMarquerToutesLues }) {
  const nonLues = notifications.filter(n => !n.est_lue).length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#0F172A" }}>
          Notifications
          {nonLues > 0 && <span style={{ background: "#EF4444", color: "white", fontSize: 12, padding: "2px 8px", borderRadius: 20, marginLeft: 8 }}>{nonLues}</span>}
        </h3>
        {nonLues > 0 && (
          <button onClick={onMarquerToutesLues} style={{ background: "none", border: "none", color: "#7C3AED", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
            Tout marquer comme lu
          </button>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {notifications.map((n, i) => (
          <div key={n.id || i} onClick={() => !n.est_lue && onMarquerLue(n.id)} style={{
            background: n.est_lue ? "white" : "#F5F3FF", borderRadius: 14, padding: "16px 20px",
            boxShadow: "0 1px 6px rgba(0,0,0,0.06)", cursor: n.est_lue ? "default" : "pointer",
            borderLeft: n.est_lue ? "none" : "4px solid #7C3AED", transition: "all 0.2s"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <span style={{ fontSize: 14, fontWeight: n.est_lue ? 500 : 700, color: "#0F172A" }}>{n.titre}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 11, color: "#94A3B8", whiteSpace: "nowrap" }}>{n.date_creation?.split("T")[0]}</span>
                {!n.est_lue && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7C3AED", flexShrink: 0 }} />}
              </div>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748B", lineHeight: 1.5 }}>{n.message}</p>
          </div>
        ))}
        {notifications.length === 0 && (
          <div style={{ background: "white", borderRadius: 16, padding: 40, textAlign: "center", color: "#94A3B8" }}>
            <Bell size={48} style={{ marginBottom: 12, strokeWidth: 1.5 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Aucune notification.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ─────────────────────────────────────────────
export default function ParentDashboard() {
  const [active, setActive] = useState("accueil");
  const [collapsed, setCollapsed] = useState(false);
  const [notes, setNotes] = useState([]);
  const [moyennes, setMoyennes] = useState(null);
  const [observations, setObservations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rNotes, rMoyennes, rObs, rNotifs] = await Promise.all([
          suiviService.getNotes(),
          suiviService.getMoyennes(),
          suiviService.getObservations(),
          suiviService.getNotifications(),
        ]);
        setNotes(rNotes.data);
        setMoyennes(rMoyennes.data);
        setObservations(rObs.data);
        setNotifications(rNotifs.data);
      } catch (err) {
        console.error("Erreur chargement parent", err);
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      await authService.deconnexion(refreshToken);
    } catch (err) {
      console.error(err);
    } finally {
      deconnexion();
      navigate('/connexion');
    }
  };

  const handleMarquerLue = async (id) => {
    try {
      await suiviService.marquerLue(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, est_lue: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarquerToutesLues = async () => {
    try {
      const nonLues = notifications.filter(n => !n.est_lue);
      await Promise.all(nonLues.map(n => suiviService.marquerLue(n.id)));
      setNotifications(prev => prev.map(n => ({ ...n, est_lue: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const sideW = collapsed ? 68 : 240;
  const nonLues = notifications.filter(n => !n.est_lue).length;

  const titles = {
    accueil: "Tableau de bord",
    notes: "Notes de l'enfant",
    observations: "Appréciations",
    notifications: "Notifications",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F5F3FF", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar
        active={active} setActive={setActive}
        collapsed={collapsed} setCollapsed={setCollapsed}
        parent={utilisateur} onLogout={handleLogout}
      />

      <div style={{ marginLeft: sideW, transition: "margin-left 0.25s ease", minHeight: "100vh" }}>

        {/* Topbar */}
        <div style={{
          background: "white", padding: "0 28px", height: 64, display: "flex",
          alignItems: "center", justifyContent: "space-between",
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50
        }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>{titles[active]}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div onClick={() => setActive("notifications")} style={{ position: "relative", cursor: "pointer", display: "flex", alignItems: "center", color: "#64748B" }}>
              <Bell size={22} />
              {nonLues > 0 && (
                <div style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, background: "#EF4444", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "white", fontWeight: 700 }}>
                  {nonLues}
                </div>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#E879F9,#A855F7)", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
                <User size={16} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>Parent</div>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu */}
        <main style={{ padding: "32px 40px" }}>
          {loading ? (
            <div style={{ background: "white", padding: 40, borderRadius: 16, textAlign: "center", color: "#64748B" }}>
              🔄 Chargement...
            </div>
          ) : (
            <>
              {active === "accueil" && (
                <VueAccueil
                  notes={notes}
                  moyennes={moyennes}
                  observations={observations}
                  notifications={notifications}
                  setActive={setActive}
                />
              )}
              {active === "notes" && <VueNotes notes={notes} moyennes={moyennes} />}
              {active === "observations" && <VueObservations observations={observations} />}
              {active === "notifications" && (
                <VueNotifications
                  notifications={notifications}
                  onMarquerLue={handleMarquerLue}
                  onMarquerToutesLues={handleMarquerToutesLues}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}