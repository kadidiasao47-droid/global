import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { authService, administrationService, epreuvesService } from "../../../api/api";
import {
  LayoutDashboard, Building2, FolderOpen, BarChart3,
  LogOut, ChevronLeft, ChevronRight, BookMarked,
  GraduationCap, Users, Plus, Trash2, Pencil,
  CheckCircle2, Globe
} from "lucide-react";

const navItems = [
  { key: "accueil",      label: "Tableau de bord",     icon: <LayoutDashboard size={18} /> },
  { key: "etablissements", label: "Établissements",    icon: <Building2 size={18} /> },
  { key: "nationales",   label: "Épreuves nationales", icon: <Globe size={18} /> },
  { key: "stats",        label: "Statistiques",        icon: <BarChart3 size={18} /> },
];

function Sidebar({ active, setActive, collapsed, setCollapsed, onLogout }) {
  return (
    <div style={{
      width: collapsed ? 68 : 240, minHeight: "100vh",
      background: "linear-gradient(180deg, #0F172A 0%, #1E293B 100%)",
      display: "flex", flexDirection: "column", transition: "width 0.25s ease",
      position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100, overflowX: "hidden"
    }}>
      <div style={{ padding: collapsed ? "20px 0" : "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <BookMarked size={24} color="#F59E0B" style={{ marginLeft: collapsed ? 18 : 0, flexShrink: 0 }} />
        {!collapsed && <div>
          <div style={{ color: "white", fontWeight: 800, fontSize: 15 }}>EduConnect</div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" }}>Super Administration</div>
        </div>}
      </div>
      <nav style={{ flex: 1, padding: "12px 0" }}>
        {navItems.map(item => (
          <button key={item.key} onClick={() => setActive(item.key)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 12,
            padding: collapsed ? "12px 0" : "11px 20px", justifyContent: collapsed ? "center" : "flex-start",
            background: active === item.key ? "rgba(245,158,11,0.2)" : "transparent",
            border: "none", cursor: "pointer",
            borderLeft: active === item.key ? "3px solid #F59E0B" : "3px solid transparent",
            color: active === item.key ? "white" : "rgba(255,255,255,0.65)",
          }}>
            <span style={{ color: active === item.key ? "#F59E0B" : "rgba(255,255,255,0.65)", display: "flex", alignItems: "center", flexShrink: 0 }}>{item.icon}</span>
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
        margin: "12px auto", background: "rgba(255,255,255,0.08)", border: "none",
        borderRadius: 8, color: "white", cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center"
      }}>
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </div>
  );
}

// ─── VUE ACCUEIL ─────────────────────────────────────────────────────
function VueAccueil({ statsGlobales, setActive }) {
  const s = statsGlobales?.statistiques_globales;
  return (
    <div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "Établissements actifs",   value: s?.nb_etablissements_actifs || 0,   color: "#F59E0B", icon: <Building2 size={24} />,    key: "etablissements" },
          { label: "Total élèves",            value: s?.nb_eleves || 0,                  color: "#2563EB", icon: <GraduationCap size={24} />, key: "stats" },
          { label: "Total professeurs",       value: s?.nb_professeurs || 0,             color: "#7C3AED", icon: <Users size={24} />,         key: "stats" },
          { label: "Épreuves nationales",     value: s?.nb_epreuves_nationales || 0,     color: "#059669", icon: <Globe size={24} />,         key: "nationales" },
          { label: "Épreuves totales",        value: s?.nb_epreuves_total || 0,          color: "#EF4444", icon: <FolderOpen size={24} />,    key: "stats" },
          { label: "Administrateurs",         value: s?.nb_administrateurs || 0,         color: "#0891B2", icon: <Users size={24} />,         key: "stats" },
        ].map(c => (
          <div key={c.label} onClick={() => setActive(c.key)} style={{ flex: 1, minWidth: 160, background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${c.color}`, cursor: "pointer" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>{c.label}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{c.value}</div>
              </div>
              <span style={{ color: c.color }}>{c.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Stats par établissement */}
      {statsGlobales?.stats_par_etablissement?.length > 0 && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Vue par établissement</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Établissement", "Élèves", "Professeurs", "Épreuves", "Statut"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {statsGlobales.stats_par_etablissement.map((e, i) => (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_eleves}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_professeurs}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_epreuves}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{ background: e.est_actif ? "#D1FAE5" : "#FEE2E2", color: e.est_actif ? "#065F46" : "#991B1B", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                      {e.est_actif ? "Actif" : "Inactif"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── VUE ÉTABLISSEMENTS ───────────────────────────────────────────────
function VueEtablissements({ etablissements, onCreer, onModifier, onDesactiver }) {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ nom: "", adresse: "", telephone: "", email: "" });

  const handleSubmit = async () => {
    if (!form.nom) { alert("Le nom est obligatoire."); return; }
    if (editId) {
      const ok = await onModifier(editId, form);
      if (ok) { setEditId(null); setForm({ nom: "", adresse: "", telephone: "", email: "" }); setShowForm(false); }
    } else {
      const ok = await onCreer(form);
      if (ok) { setForm({ nom: "", adresse: "", telephone: "", email: "" }); setShowForm(false); }
    }
  };

  const handleEdit = (e) => {
    setEditId(e.id);
    setForm({ nom: e.nom, adresse: e.adresse || "", telephone: e.telephone || "", email: e.email || "" });
    setShowForm(true);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>Établissements ({etablissements.length})</h3>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ nom: "", adresse: "", telephone: "", email: "" }); }} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#F59E0B", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Nouvel établissement
        </button>
      </div>

      {showForm && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>
            {editId ? "Modifier l'établissement" : "Créer un établissement"}
          </h4>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[
              { key: "nom", label: "Nom *", placeholder: "Lycée Moderne" },
              { key: "email", label: "Email", placeholder: "contact@ecole.com" },
              { key: "telephone", label: "Téléphone", placeholder: "+229 01020304" },
              { key: "adresse", label: "Adresse", placeholder: "Cotonou, Bénin" },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#64748B", display: "block", marginBottom: 6 }}>{f.label}</label>
                <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13, boxSizing: "border-box" }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button onClick={handleSubmit} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "#F59E0B", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              {editId ? "Modifier" : "Créer"}
            </button>
            <button onClick={() => { setShowForm(false); setEditId(null); }} style={{ padding: "10px 20px", borderRadius: 10, border: "1.5px solid #E2E8F0", background: "white", color: "#64748B", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Annuler</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {etablissements.map((e, i) => {
          const colors = ["#F59E0B", "#2563EB", "#7C3AED", "#059669", "#EF4444"];
          return (
            <div key={e.id} style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderLeft: `5px solid ${colors[i % colors.length]}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#0F172A" }}>{e.nom}</div>
                  {e.adresse && <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>📍 {e.adresse}</div>}
                  {e.email && <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>✉️ {e.email}</div>}
                  {e.telephone && <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>📞 {e.telephone}</div>}
                </div>
                <span style={{ background: e.est_actif ? "#D1FAE5" : "#FEE2E2", color: e.est_actif ? "#065F46" : "#991B1B", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                  {e.est_actif ? "Actif" : "Inactif"}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#94A3B8", marginBottom: 16 }}>Inscrit le {e.date_inscription?.split("T")[0]}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => handleEdit(e)} style={{ flex: 1, padding: "8px", borderRadius: 8, border: `1.5px solid ${colors[i % colors.length]}`, background: "white", color: colors[i % colors.length], fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  <Pencil size={14} /> Modifier
                </button>
                <button onClick={() => onDesactiver(e.id)} style={{ flex: 1, padding: "8px", borderRadius: 8, border: "none", background: e.est_actif ? "#FEF2F2" : "#F0FDF4", color: e.est_actif ? "#EF4444" : "#059669", fontWeight: 700, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  <Trash2 size={14} /> {e.est_actif ? "Désactiver" : "Réactiver"}
                </button>
              </div>
            </div>
          );
        })}
        {etablissements.length === 0 && <p style={{ color: "#94A3B8", gridColumn: "1/-1", textAlign: "center" }}>Aucun établissement inscrit.</p>}
      </div>
    </div>
  );
}

// ─── VUE ÉPREUVES NATIONALES ─────────────────────────────────────────
function VueEpreuvesNationales({ epreuves, onPublier }) {
  const [showForm, setShowForm] = useState(false);
  const [titre, setTitre] = useState("");
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [matiereId, setMatiereId] = useState("");
  const [classeId, setClasseId] = useState("");
  const [fichier, setFichier] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handlePublier = async () => {
    if (!titre || !matiereId || !classeId || !fichier) { alert("Tous les champs sont obligatoires."); return; }
    setSubmitting(true);
    const formData = new FormData();
    formData.append("titre", titre);
    formData.append("annee", annee);
    formData.append("matiere", matiereId);
    formData.append("classe", classeId);
    formData.append("fichier_pdf", fichier);
    const ok = await onPublier(formData);
    if (ok) { setTitre(""); setMatiereId(""); setClasseId(""); setFichier(null); setShowForm(false); }
    setSubmitting(false);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
          Épreuves Nationales ({epreuves.length})
        </h3>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", borderRadius: 12, border: "none", background: "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={16} /> Publier une épreuve nationale
        </button>
      </div>

      {showForm && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)", marginBottom: 20 }}>
          <h4 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 700 }}>Nouvelle épreuve nationale</h4>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input value={titre} onChange={e => setTitre(e.target.value)} placeholder="Titre (ex: BAC 2024 - Mathématiques)" style={{ flex: 2, minWidth: 220, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input type="number" value={annee} onChange={e => setAnnee(e.target.value)} placeholder="Année" style={{ flex: 1, minWidth: 90, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input type="number" value={matiereId} onChange={e => setMatiereId(e.target.value)} placeholder="ID Matière" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <input type="number" value={classeId} onChange={e => setClasseId(e.target.value)} placeholder="ID Classe" style={{ flex: 1, minWidth: 100, padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E2E8F0", fontSize: 13 }} />
            <label style={{ flex: 1, minWidth: 180, padding: "10px 12px", borderRadius: 10, border: "1.5px dashed #CBD5E1", fontSize: 13, color: fichier ? "#059669" : "#94A3B8", textAlign: "center", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {fichier ? `✅ ${fichier.name}` : "📎 Joindre le PDF"}
              <input type="file" accept=".pdf" onChange={e => setFichier(e.target.files[0])} style={{ display: "none" }} />
            </label>
            <button onClick={handlePublier} disabled={submitting} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: submitting ? "#94A3B8" : "#059669", color: "white", fontWeight: 700, fontSize: 13, cursor: submitting ? "not-allowed" : "pointer" }}>
              {submitting ? "Publication..." : "Publier"}
            </button>
          </div>
        </div>
      )}

      <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        {epreuves.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "#94A3B8" }}>
            <Globe size={48} style={{ marginBottom: 12, strokeWidth: 1.5 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>Aucune épreuve nationale publiée.</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Titre", "Matière", "Classe", "Année", "Statut"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {epreuves.map((e, i) => (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.titre}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.matiere_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.classe_nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#94A3B8" }}>{e.annee}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{ background: "#D1FAE5", color: "#065F46", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle2 size={12} /> Publiée
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── VUE STATISTIQUES ─────────────────────────────────────────────────
function VueStats({ statsGlobales }) {
  const s = statsGlobales?.statistiques_globales;
  if (!s) return <p style={{ color: "#94A3B8", textAlign: "center" }}>Aucune donnée.</p>;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Établissements total",  value: s.nb_etablissements_total,    color: "#F59E0B" },
          { label: "Établissements actifs", value: s.nb_etablissements_actifs,   color: "#059669" },
          { label: "Inactifs",              value: s.nb_etablissements_inactifs, color: "#EF4444" },
          { label: "Total élèves",          value: s.nb_eleves,                  color: "#2563EB" },
          { label: "Total parents",         value: s.nb_parents,                 color: "#7C3AED" },
          { label: "Total professeurs",     value: s.nb_professeurs,             color: "#D97706" },
          { label: "Administrateurs",       value: s.nb_administrateurs,         color: "#0891B2" },
          { label: "Épreuves totales",      value: s.nb_epreuves_total,          color: "#EF4444" },
          { label: "Épreuves validées",     value: s.nb_epreuves_validees,       color: "#059669" },
          { label: "Épreuves nationales",   value: s.nb_epreuves_nationales,     color: "#F59E0B" },
        ].map((c, i) => (
          <div key={i} style={{ background: "white", borderRadius: 16, padding: "20px 24px", boxShadow: "0 1px 6px rgba(0,0,0,0.06)", borderTop: `4px solid ${c.color}` }}>
            <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>{c.label}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#0F172A", marginTop: 4 }}>{c.value}</div>
          </div>
        ))}
      </div>

      {statsGlobales?.stats_par_etablissement?.length > 0 && (
        <div style={{ background: "white", borderRadius: 16, padding: 24, boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Détail par établissement</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Établissement", "Élèves", "Professeurs", "Épreuves pub.", "Statut"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748B", textAlign: "left", borderBottom: "2px solid #E2E8F0", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {statsGlobales.stats_par_etablissement.map((e, i) => (
                <tr key={e.id} style={{ background: i % 2 === 0 ? "white" : "#FAFAFA" }}>
                  <td style={{ padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{e.nom}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_eleves}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_professeurs}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13, color: "#64748B" }}>{e.nb_epreuves}</td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{ background: e.est_actif ? "#D1FAE5" : "#FEE2E2", color: e.est_actif ? "#065F46" : "#991B1B", padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                      {e.est_actif ? "Actif" : "Inactif"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── COMPOSANT PRINCIPAL ─────────────────────────────────────────────
export default function SuperAdminDashboard() {
  const [active, setActive] = useState("accueil");
  const [collapsed, setCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [etablissements, setEtablissements] = useState([]);
  const [epreuvesNationales, setEpreuvesNationales] = useState([]);
  const [statsGlobales, setStatsGlobales] = useState(null);

  const { utilisateur, deconnexion } = useAuth();
  const navigate = useNavigate();

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      const [rEtab, rNat, rStats] = await Promise.all([
        administrationService.getEtablissements(),
        epreuvesService.getEpreuvesNationales(),
        administrationService.getStatistiquesGlobales(),
      ]);
      setEtablissements(rEtab.data);
      setEpreuvesNationales(rNat.data);
      setStatsGlobales(rStats.data);
    } catch (err) {
      console.error("Erreur chargement superadmin", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { chargerDonnees(); }, []);

  const handleLogout = async () => {
    try { await authService.deconnexion(localStorage.getItem('refresh_token')); }
    catch (err) { console.error(err); }
    finally { deconnexion(); navigate('/superadmin/login'); }
  };

  const handleCreerEtablissement = async (data) => {
    try {
      const r = await administrationService.creerEtablissement(data);
      setEtablissements(prev => [...prev, r.data.etablissement]);
      await chargerDonnees();
      return true;
    } catch (err) { alert("Erreur création établissement."); return false; }
  };

  const handleModifierEtablissement = async (id, data) => {
    try {
      const r = await administrationService.modifierEtablissement(id, data);
      setEtablissements(prev => prev.map(e => e.id === id ? r.data.etablissement : e));
      return true;
    } catch (err) { alert("Erreur modification."); return false; }
  };

  const handleDesactiverEtablissement = async (id) => {
    const etab = etablissements.find(e => e.id === id);
    const action = etab?.est_actif ? "désactiver" : "réactiver";
    if (!confirm(`Voulez-vous ${action} cet établissement ?`)) return;
    try {
      await administrationService.desactiverEtablissement(id);
      await chargerDonnees();
    } catch (err) { alert("Erreur."); }
  };

  const handlePublierNationale = async (formData) => {
    try {
      const r = await epreuvesService.publierEpreuveNationale(formData);
      setEpreuvesNationales(prev => [r.data, ...prev]);
      return true;
    } catch (err) { alert("Erreur publication."); return false; }
  };

  const titles = {
    accueil: "Tableau de bord",
    etablissements: "Gestion des Établissements",
    nationales: "Épreuves Nationales",
    stats: "Statistiques Globales",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar active={active} setActive={setActive} collapsed={collapsed} setCollapsed={setCollapsed} onLogout={handleLogout} />
      <main style={{ marginLeft: collapsed ? 68 : 240, transition: "margin-left 0.25s ease", padding: "32px 40px" }}>

        {/* Topbar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>{titles[active]}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#F59E0B,#D97706)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 14, fontWeight: 700 }}>
              {utilisateur?.prenom?.[0]}{utilisateur?.nom?.[0]}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{utilisateur?.prenom} {utilisateur?.nom}</div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>Super Administrateur</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ background: "white", padding: 40, borderRadius: 16, textAlign: "center", color: "#64748B" }}>🔄 Chargement...</div>
        ) : (
          <>
            {active === "accueil" && <VueAccueil statsGlobales={statsGlobales} setActive={setActive} />}
            {active === "etablissements" && (
              <VueEtablissements
                etablissements={etablissements}
                onCreer={handleCreerEtablissement}
                onModifier={handleModifierEtablissement}
                onDesactiver={handleDesactiverEtablissement}
              />
            )}
            {active === "nationales" && (
              <VueEpreuvesNationales
                epreuves={epreuvesNationales}
                onPublier={handlePublierNationale}
              />
            )}
            {active === "stats" && <VueStats statsGlobales={statsGlobales} />}
          </>
        )}
      </main>
    </div>
  );
}