import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { authService, suiviService, epreuvesService } from "../../../api/api";
import {
  Home, ClipboardList, FolderOpen, Calendar,
  Bell, LogOut, GraduationCap
} from "lucide-react";

const navItems = [
  { key: "accueil",  label: "Accueil",          icon: <Home size={18} /> },
  { key: "notes",    label: "Mes Notes",         icon: <ClipboardList size={18} /> },
  { key: "sujets",   label: "Sujets & Corrigés", icon: <FolderOpen size={18} /> },
  { key: "emploi",   label: "Emploi du temps",   icon: <Calendar size={18} /> },
];

function Sidebar({ active, setActive, collapsed, setCollapsed, eleve, onLogout }) {
  return (
    <div style={{
      width: collapsed ? 68 : 230, minHeight: "100vh", background: "#0345f8",
      display: "flex", flexDirection: "column", transition: "width 0.25s ease",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden"
    }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <span style={{ fontSize: 24, flexShrink: 0, marginLeft: collapsed ? 18 : 0, color: "white" }}>🎓</span>
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15, lineHeight: 1 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" }}>Espace Élève</div>
        </div>}
      </div>

      {!collapsed && eleve && (
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: "50%", background: "linear-gradient(135deg,#60A5FA,#2563EB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎓</div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 13 }}>{eleve.prenom} {eleve.nom}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>Élève</div>
            </div>
          </div>
        </div>
      )}

      <nav style={{ flex: 1, padding: "12px 0" }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setActive(item.key)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: active === item.key ? "rgba(255,255,255,0.15)" : "transparent",
            border: "none", cursor: "pointer", transition: "background 0.2s",
            borderLeft: active === item.key ? "3px solid #60A5FA" : "3px solid transparent",
            color: active === item.key ? "white" : "rgba(255,255,255,0.65)",
          }}>
            <span style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>{item.icon}</span>
            {!collapsed && <span style={{ fontSize: 13, fontWeight: active === item.key ? 700 : 400 }}>{item.label}</span>}
          </button>
        ))}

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

      <button onClick={() => setCollapsed(!collapsed)} style={{
        margin: "12px auto", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8,
        color: "white", cursor: "pointer", padding: "8px 12px", fontSize: 14
      }}>{collapsed ? "▶" : "◀"}</button>
    </div>
  );
}

function VueAccueil({ notes, moyennes}) {
  return (
    <div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: "4px solid #2563EB" }}>
          <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Moyenne générale</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>
            {moyennes?.moyenne_generale || "—"}/20
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: "4px solid #059669" }}>
          <div style={{ fontSize: 12, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Notes saisies</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{notes.length}</div>
        </div>
        <div style={{ flex: 1, minWidth: 140, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: "4px solid #D97706" }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>
          </div>
        </div>
      </div>

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Dernières notes</h3>
        {notes.slice(0, 5).map((n, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F1F5F9" }}>
            <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>{n.matiere_nom}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#2563EB" }}>{n.valeur}/20</span>
          </div>
        ))}
        {notes.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13 }}>Aucune note disponible.</p>}
      </div>
    </div>
  );
}

function VueNotes({ notes }) {
  return (
    <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>Mes Notes</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#F8FAFC" }}>
            {["Matière", "Note", "Période", "Type"].map(h => (
              <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {notes.map((n, i) => (
            <tr key={n.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
              <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{n.matiere_nom}</td>
              <td style={{ padding: "12px 14px" }}>
                <span style={{ background: "#EFF6FF", color: "#2563EB", fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 20 }}>{n.valeur}/20</span>
              </td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.periode}</td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{n.type_evaluation || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {notes.length === 0 && <p style={{ color: "#94A3B8", fontSize: 13, textAlign: "center", padding: 20 }}>Aucune note disponible.</p>}
    </div>
  );
}

function VueMoyennes({ moyennes }) {
  if (!moyennes) return <p style={{ color: "#94A3B8" }}>Chargement...</p>;
  return (
    <div style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
      <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>Mes Moyennes</h3>
      <p style={{ margin: "0 0 20px", fontSize: 13, color: "#64748B" }}>Moyenne générale : <strong>{moyennes.moyenne_generale}/20</strong></p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#F8FAFC" }}>
            {["Matière", "Coefficient", "Moyenne", "Nb notes"].map(h => (
              <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(moyennes.moyennes_par_matiere || []).map((m, i) => (
            <tr key={i} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
              <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{m.matiere}</td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{m.coefficient}</td>
              <td style={{ padding: "12px 14px" }}>
                <span style={{
                  background: m.moyenne >= 10 ? "#ECFDF5" : "#FEF2F2",
                  color: m.moyenne >= 10 ? "#059669" : "#EF4444",
                  fontWeight: 700, fontSize: 13, padding: "3px 10px", borderRadius: 20
                }}>{m.moyenne}/20</span>
              </td>
              <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{m.nombre_notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function VueEmploi({ emplois }) {
  const jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const joursLabel = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const colors = ["#DBEAFE", "#EDE9FE", "#D1FAE5", "#FEF3C7", "#FCE7F3", "#CFFAFE"];
  const borders = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EC4899", "#0891B2"];

  return (
    <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", overflowX: "auto" }}>
      <h3 style={{ margin: "0 0 20px", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>Mon Emploi du Temps</h3>
      {emplois.length === 0 ? (
        <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun emploi du temps disponible.</p>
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
            {emplois.map((e, i) => {
              const jourIndex = jours.indexOf(e.jour);
              return (
                <tr key={e.id}>
                  <td style={{ padding: "10px 12px", fontSize: 12, color: "#94A3B8", fontWeight: 600, whiteSpace: "nowrap", borderBottom: "1px solid #F1F5F9" }}>
                    {e.heure_debut} - {e.heure_fin}
                  </td>
                  {jours.map((_, ji) => (
                    <td key={ji} style={{ padding: 6, borderBottom: "1px solid #F1F5F9", textAlign: "center" }}>
                      {ji === jourIndex ? (
                        <div style={{ background: colors[i % colors.length], border: `1px solid ${borders[i % borders.length]}`, borderRadius: 8, padding: "6px 4px", fontSize: 11, fontWeight: 700, color: borders[i % borders.length] }}>
                          {e.matiere_nom}
                          <div style={{ fontSize: 10, fontWeight: 400 }}>{e.salle}</div>
                        </div>
                      ) : <div style={{ height: 32 }} />}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}



export default function EleveDashboard() {
  const [active, setActive] = useState("accueil");
  const [collapsed, setCollapsed] = useState(false);
  const [notes, setNotes] = useState([]);
  const [moyennes, setMoyennes] = useState(null);
  const [emplois, setEmplois] = useState([]);
  const [loading, setLoading] = useState(true);

  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rNotes, rMoyennes, rEmplois, rNotifs] = await Promise.all([
          suiviService.getNotes(),
          suiviService.getMoyennes(),
          suiviService.getEmploiDuTemps(),
        ]);
        setNotes(rNotes.data);
        setMoyennes(rMoyennes.data);
        setEmplois(rEmplois.data);
      } catch (err) {
        console.error("Erreur chargement données élève", err);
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

  

  const sideW = collapsed ? 68 : 230;
  const titles = {
    accueil: "Tableau de bord", notes: "Mes Notes",
    sujets: "Sujets & Corrigés", emploi: "Emploi du temps",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F1F5F9", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar
        active={active} setActive={setActive}
        collapsed={collapsed} setCollapsed={setCollapsed}
        eleve={utilisateur} onLogout={handleLogout}
      />

      <div style={{ marginLeft: sideW, transition: "margin-left 0.25s ease", minHeight: "100vh" }}>
        <div style={{
          background: "white", padding: "0 28px", height: 60, display: "flex",
          alignItems: "center", justifyContent: "space-between",
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)", position: "sticky", top: 0, zIndex: 50
        }}>
          <h1 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0F172A" }}>{titles[active]}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ position: "relative", cursor: "pointer" }} onClick={() => setActive("notifs")}>
              <span style={{ fontSize: 22 }}>🔔</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#60A5FA,#2563EB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎓</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>Élève</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          {loading ? (
            <div style={{ textAlign: "center", color: "#94A3B8", padding: 40 }}>🔄 Chargement...</div>
          ) : (
            <>
              {active === "accueil" && <VueAccueil notes={notes} moyennes={moyennes}  />}
              {active === "notes" && <VueNotes notes={notes} />}
              {active === "sujets" && <div style={{ color: "#94A3B8", textAlign: "center", padding: 40 }}>Utilisez la page Sujets & Corrigés dans le menu.</div>}
              {active === "emploi" && <VueEmploi emplois={emplois} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}