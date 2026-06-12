import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { administrationService, authService } from "../../../api/api";
import { School, LogOut, ChevronLeft, ChevronRight, BookMarked, Plus, Pencil, Trash2 } from "lucide-react";

function SidebarAdmin({ collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{ width: collapsed ? 68 : 230, minHeight: "100vh", background: "linear-gradient(180deg,#0F172A 0%,#1E293B 100%)", display: "flex", flexDirection: "column", transition: "width 0.25s ease", position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden" }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookMarked size={24} color="#3B82F6" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div><div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div><div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5 }}>Administration</div></div>}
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

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [nom, setNom] = useState("");
  const [niveau, setNiveau] = useState("");
  const [serie, setSerie] = useState("");
  const [annee, setAnnee] = useState("2024-2025");
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const r = await administrationService.getClasses();
        setClasses(r.data);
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

  const handleCreer = async () => {
    if (!nom || !niveau) { alert("Nom et niveau obligatoires."); return; }
    try {
      const r = await administrationService.creerClasse({ nom, niveau, serie, annee_scolaire: annee });
      setClasses(prev => [...prev, r.data.classe]);
      setNom(""); setNiveau(""); setSerie(""); setShowForm(false);
    } catch (err) { alert("Erreur lors de la création."); }
  };

  const handleSupprimer = async (id) => {
    if (!confirm("Supprimer cette classe ?")) return;
    try {
      await administrationService.supprimerClasse(id);
      setClasses(prev => prev.filter(c => c.id !== id));
    } catch (err) { alert("Erreur lors de la suppression."); }
  };

  const colors = ["#2563EB", "#7C3AED", "#059669", "#D97706", "#EF4444", "#0891B2"];

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarAdmin collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <School size={24} color="#2563EB" />
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Gestion des Classes</h1>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={16} /> Nouvelle classe
          </button>
        </div>

        {showForm && (
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 24 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Créer une classe</h3>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <input value={nom} onChange={e => setNom(e.target.value)} placeholder="Nom (ex: Terminale D)" style={{ flex: 1, minWidth: 180, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
              <input value={niveau} onChange={e => setNiveau(e.target.value)} placeholder="Niveau (ex: Terminale)" style={{ flex: 1, minWidth: 150, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
              <input value={serie} onChange={e => setSerie(e.target.value)} placeholder="Série (ex: D)" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
              <input value={annee} onChange={e => setAnnee(e.target.value)} placeholder="Année scolaire" style={{ flex: 1, minWidth: 130, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
              <button onClick={handleCreer} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Créer</button>
              <button onClick={() => setShowForm(false)} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
            </div>
          </div>
        )}

        {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
            {classes.map((c, i) => (
              <div key={c.id} style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: `5px solid ${colors[i % colors.length]}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: colors[i % colors.length] }}>{c.nom}</div>
                    <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{c.niveau} {c.serie ? `· Série ${c.serie}` : ""}</div>
                    <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>{c.annee_scolaire}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => handleSupprimer(c.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center" }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {classes.length === 0 && <p style={{ color: "#94A3B8", gridColumn: "1/-1", textAlign: "center" }}>Aucune classe créée.</p>}
          </div>
        )}
      </main>
    </div>
  );
}