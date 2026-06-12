import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { suiviService, administrationService, authService } from "../../../api/api";
import { Calendar, LogOut, ChevronLeft, ChevronRight, BookMarked, Plus, Trash2 } from "lucide-react";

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

export default function EmploiDuTemps() {
  const [emplois, setEmplois] = useState([]);
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ jour: "lundi", heure_debut: "", heure_fin: "", salle: "", matiere: "", classe: "", professeur: "" });
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const charger = async () => {
      try {
        const [rEmplois, rClasses] = await Promise.all([
          suiviService.getEmploiDuTemps(),
          administrationService.getClasses(),
        ]);
        setEmplois(rEmplois.data);
        setClasses(rClasses.data);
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
    if (!form.heure_debut || !form.heure_fin || !form.matiere || !form.classe || !form.professeur) {
      alert("Tous les champs sont obligatoires."); return;
    }
    try {
      const r = await suiviService.creerCreneau(form);
      setEmplois(prev => [...prev, r.data.emploi]);
      setForm({ jour: "lundi", heure_debut: "", heure_fin: "", salle: "", matiere: "", classe: "", professeur: "" });
      setShowForm(false);
    } catch (err) { alert("Erreur lors de la création."); }
  };

  const handleSupprimer = async (id) => {
    if (!confirm("Supprimer ce créneau ?")) return;
    try {
      await suiviService.supprimerCreneau(id);
      setEmplois(prev => prev.filter(e => e.id !== id));
    } catch (err) { alert("Erreur lors de la suppression."); }
  };

  const joursLabel = { lundi: "Lundi", mardi: "Mardi", mercredi: "Mercredi", jeudi: "Jeudi", vendredi: "Vendredi", samedi: "Samedi" };

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <SidebarAdmin collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 230, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Calendar size={24} color="#2563EB" />
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Emplois du Temps</h1>
          </div>
          <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#2563EB", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={16} /> Nouveau créneau
          </button>
        </div>

        {showForm && (
          <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 24 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Créer un créneau</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>Jour</label>
                <select value={form.jour} onChange={e => setForm(p => ({ ...p, jour: e.target.value }))} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, background: "white" }}>
                  {Object.entries(joursLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              {[
                { key: "heure_debut", label: "Heure début", placeholder: "08:00" },
                { key: "heure_fin", label: "Heure fin", placeholder: "09:00" },
                { key: "salle", label: "Salle", placeholder: "Salle 12" },
                { key: "matiere", label: "ID Matière", placeholder: "ID" },
                { key: "classe", label: "ID Classe", placeholder: "ID" },
                { key: "professeur", label: "ID Professeur", placeholder: "ID" },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, boxSizing: "border-box" }} />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={handleCreer} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Créer</button>
              <button onClick={() => setShowForm(false)} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
            </div>
          </div>
        )}

        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          {loading ? <p style={{ color: "#94A3B8", textAlign: "center" }}>Chargement...</p> : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F8FAFC" }}>
                  {["Jour", "Horaire", "Matière", "Classe", "Professeur", "Salle", "Action"].map(h => (
                    <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {emplois.map((e, i) => (
                  <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                    <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{joursLabel[e.jour] || e.jour}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.heure_debut} - {e.heure_fin}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.matiere_nom}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.classe_nom}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#374151" }}>{e.professeur_nom}</td>
                    <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{e.salle || "—"}</td>
                    <td style={{ padding: "12px 14px" }}>
                      <button onClick={() => handleSupprimer(e.id)} style={{ background: "#FEF2F2", border: "none", borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: "#EF4444", display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 600 }}>
                        <Trash2 size={14} /> Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && emplois.length === 0 && <p style={{ color: "#94A3B8", textAlign: "center", padding: 20 }}>Aucun créneau créé.</p>}
        </div>
      </main>
    </div>
  );
}