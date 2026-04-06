import { useEffect, useState } from "react";

function MacroCiclos() {
  const BASE_URL = "http://localhost:3000/api";

  const [macros, setMacros] = useState([]);
  const [atletas, setAtletas] = useState([]);
  const [mesociclos, setMesociclos] = useState({});
  const [microciclos, setMicrociclos] = useState({});
  const [expandidos, setExpandidos] = useState({});

  // Unidades por microciclo { microId: { entrenamientos: [], chequeos: [], competencias: [] } }
  const [unidadesPorMicro, setUnidadesPorMicro] = useState({});

  // Notas y resultados
  const [notasPorEntrenamiento, setNotasPorEntrenamiento] = useState({});
  const [resultadosPorChequeo, setResultadosPorChequeo] = useState({});

  // Expansión de unidades dentro de cada micro
  const [microExpandido, setMicroExpandido] = useState({});

  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [showModalMeso, setShowModalMeso] = useState(false);
  const [editandoMeso, setEditandoMeso] = useState(null);
  const [macroSeleccionado, setMacroSeleccionado] = useState(null);
  const [showModalMicro, setShowModalMicro] = useState(false);
  const [editandoMicro, setEditandoMicro] = useState(null);
  const [mesoSeleccionado, setMesoSeleccionado] = useState(null);

  const [showModalTipoUnidad, setShowModalTipoUnidad] = useState(false);
  const [microSeleccionado, setMicroSeleccionado] = useState(null);

  const [showModalEntrenamiento, setShowModalEntrenamiento] = useState(false);
  const [showModalChequeo, setShowModalChequeo] = useState(false);
  const [showModalCompetencia, setShowModalCompetencia] = useState(false);

  // Modales de notas
  const [showModalNota, setShowModalNota] = useState(false);
  const [entrenamientoSeleccionado, setEntrenamientoSeleccionado] = useState(null);
  const [showModalResultado, setShowModalResultado] = useState(false);
  const [chequeoSeleccionado, setChequeoSeleccionado] = useState(null);

  const [filtroAtleta, setFiltroAtleta] = useState("");

  const [formData, setFormData] = useState({ ID_Atleta: "", Nombre_Plan: "", Fecha_Inicio: "", Fecha_Fin: "", Objetivo: "", Competencia_Meta: "", Descripcion: "" });
  const [formMeso, setFormMeso] = useState({ Nombre: "", Tipo: "", Periodo: "", Semanas: 4, Volumen: 50, Intensidad: 50, Objetivos: "", FechaInicio: "", FechaFin: "" });
  const [formMicro, setFormMicro] = useState({ Nombre: "", Descripcion: "", TipoCiclo: "", ATR: "", FechaInicio: "", FechaFin: "" });
  const [formEntrenamiento, setFormEntrenamiento] = useState({ Fecha: "", HoraInicio: "", Tipo: "", Descripcion: "", UbicacionEntrenamiento: "", UbicacionEntrenamientoOtra: "" });
  const [formChequeo, setFormChequeo] = useState({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
  const [formCompetencia, setFormCompetencia] = useState({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
  const [formNota, setFormNota] = useState({ Nombre: "", Descripcion: "" });
  const [formResultado, setFormResultado] = useState({ Atributo: "", Valor: "", Unidad: "" });

  // ─── FETCH ────────────────────────────────────────────
  const fetchMacros = () => {
    fetch(`${BASE_URL}/MacroCiclo/RutaMacroCiclo`).then(r => r.json()).then(d => setMacros(d.data));
  };
  const fetchAtletas = () => {
    fetch(`${BASE_URL}/Atletas/RutaAtletas`).then(r => r.json()).then(d => setAtletas(d.data));
  };
  const fetchMesociclosPorMacro = (macroId) => {
    fetch(`${BASE_URL}/MesoCiclo/RutaMesoCiclo/PorMacroCiclo/${macroId}`)
      .then(r => r.json()).then(d => {
        const mesos = d.data || [];
        setMesociclos(prev => ({ ...prev, [macroId]: mesos }));
        mesos.forEach(meso => fetchMicrociclosPorMeso(meso.ID_MesoCiclo));
      }).catch(() => setMesociclos(prev => ({ ...prev, [macroId]: [] })));
  };
  const fetchMicrociclosPorMeso = (mesoId) => {
    fetch(`${BASE_URL}/MicroCiclo/RutaMicroCiclo/PorMesoCiclo/${mesoId}`)
      .then(r => r.json()).then(d => {
        const micros = d.data || [];
        setMicrociclos(prev => ({ ...prev, [mesoId]: micros }));
        micros.forEach(micro => fetchUnidadesPorMicro(micro.ID_MicroCiclo));
      }).catch(() => setMicrociclos(prev => ({ ...prev, [mesoId]: [] })));
  };

  const fetchUnidadesPorMicro = (microId) => {
    // Entrenamientos
    fetch(`${BASE_URL}/EntrenamientoDiario/RutaEntrenamientoDiario/PorMicroCiclo/${microId}`)
      .then(r => r.json()).then(d => {
        setUnidadesPorMicro(prev => ({
          ...prev,
          [microId]: { ...prev[microId], entrenamientos: d.data || [] }
        }));
      }).catch(() => setUnidadesPorMicro(prev => ({ ...prev, [microId]: { ...prev[microId], entrenamientos: [] } })));

    // Chequeos y Competencias (misma API)
    fetch(`${BASE_URL}/Chequeo/RutaChequeo/PorMicroCiclo/${microId}`)
      .then(r => r.json()).then(d => {
        setUnidadesPorMicro(prev => ({
          ...prev,
          [microId]: { ...prev[microId], chequeos: d.data || [] }
        }));
      }).catch(() => setUnidadesPorMicro(prev => ({ ...prev, [microId]: { ...prev[microId], chequeos: [] } })));
  };

  const fetchNotasPorEntrenamiento = (entId) => {
    fetch(`${BASE_URL}/Notas/RutaNotas/PorEntrenamientoDiario/${entId}`)
      .then(r => r.json()).then(d => {
        setNotasPorEntrenamiento(prev => ({ ...prev, [entId]: d.data || [] }));
      }).catch(() => setNotasPorEntrenamiento(prev => ({ ...prev, [entId]: [] })));
  };

  const fetchResultadosPorChequeo = (chequeoId) => {
    fetch(`${BASE_URL}/ResultadoChequeo/RutaChequeo/PorChequeo/${chequeoId}`)
      .then(r => r.json()).then(d => {
        setResultadosPorChequeo(prev => ({ ...prev, [chequeoId]: d.data || [] }));
      }).catch(() => setResultadosPorChequeo(prev => ({ ...prev, [chequeoId]: [] })));
  };

  useEffect(() => { fetchMacros(); fetchAtletas(); }, []);
  useEffect(() => { macros.forEach(m => fetchMesociclosPorMacro(m.ID_MacroCiclo)); }, [macros]);

  // ─── HELPERS ──────────────────────────────────────────
  const nombreAtleta = (id) => { const a = atletas.find(a => a.ID_Atleta === id); return a ? `${a.Nombre} ${a.Apellido}` : `Atleta ${id}`; };
  const formatFecha = (f) => { if (!f) return ""; return new Date(f).toLocaleDateString("es-CO", { month: "short", year: "numeric" }); };
  const formatFechaCorta = (f) => { if (!f) return ""; return new Date(f).toLocaleDateString("es-CO", { day: "2-digit", month: "short" }); };
  const estadoBadge = (item) => {
    const hoy = new Date(), ini = new Date(item.FechaInicio), fin = new Date(item.FechaFin);
    if (hoy < ini) return { label: "PENDIENTE", color: "var(--text-muted)", dot: "var(--surface-border)" };
    if (hoy > fin) return { label: "COMPLETADO", color: "var(--accent-green)", dot: "var(--accent-green)" };
    return { label: "EN CURSO", color: "var(--accent-warning)", dot: "var(--accent-warning)" };
  };
  const toggleExpandido = (id) => setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleMicroExpandido = (id) => setMicroExpandido(prev => ({ ...prev, [id]: !prev[id] }));

  const resetForm = () => { setFormData({ ID_Atleta: "", Nombre_Plan: "", Fecha_Inicio: "", Fecha_Fin: "", Objetivo: "", Competencia_Meta: "", Descripcion: "" }); setEditando(null); };
  const resetFormMeso = () => setFormMeso({ Nombre: "", Tipo: "", Periodo: "", Semanas: 4, Volumen: 50, Intensidad: 50, Objetivos: "", FechaInicio: "", FechaFin: "" });
  const resetFormMicro = () => setFormMicro({ Nombre: "", Descripcion: "", TipoCiclo: "", ATR: "", FechaInicio: "", FechaFin: "" });

  // ─── MACRO ────────────────────────────────────────────
  const abrirEditar = (m) => { setEditando(m); setFormData({ ID_Atleta: m.Atleta_FK, Nombre_Plan: m.Nombre, Fecha_Inicio: m.FechaInicio?.slice(0, 10), Fecha_Fin: m.FechaFin?.slice(0, 10), Objetivo: m.Objetivo_Principal, Competencia_Meta: m.Competencia_Meta, Descripcion: m.Descripcion }); setShowModal(true); };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.ID_Atleta) { alert("Selecciona un atleta"); return; }
    const payload = { Nombre: formData.Nombre_Plan, FechaInicio: formData.Fecha_Inicio, FechaFin: formData.Fecha_Fin, Objetivo_Principal: formData.Objetivo, Competencia_Meta: formData.Competencia_Meta, Descripcion: formData.Descripcion, Atleta_FK: formData.ID_Atleta };
    const url = editando ? `${BASE_URL}/MacroCiclo/RutaMacroCiclo/EditarMacroCiclo/${editando.ID_MacroCiclo}` : `${BASE_URL}/MacroCiclo/RutaMacroCiclo/CrearMacroCiclo`;
    try { const res = await fetch(url, { method: editando ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; } fetchMacros(); setShowModal(false); resetForm(); } catch (err) { console.error(err); }
  };
  const handleEliminar = async (id) => { if (!window.confirm("¿Eliminar este macrociclo?")) return; try { await fetch(`${BASE_URL}/MacroCiclo/RutaMacroCiclo/${id}`, { method: "DELETE" }); fetchMacros(); } catch (err) { console.error(err); } };

  // ─── MESO ─────────────────────────────────────────────
  const abrirModalMeso = (macro) => { setMacroSeleccionado(macro); setEditandoMeso(null); resetFormMeso(); setShowModalMeso(true); };
  const abrirEditarMeso = (meso) => { setEditandoMeso(meso); setFormMeso({ Nombre: meso.Nombre || "", Tipo: meso.Tipo || "", Periodo: meso.Periodo || "", Semanas: meso.Semanas || 4, Volumen: meso.Volumen ?? 50, Intensidad: meso.Intensidad ?? 50, Objetivos: meso.Objetivos || "", FechaInicio: meso.FechaInicio?.slice(0, 10) || "", FechaFin: meso.FechaFin?.slice(0, 10) || "" }); setMacroSeleccionado({ ID_MacroCiclo: meso.MacroCiclo_FK }); setShowModalMeso(true); };
  const handleSubmitMeso = async (e) => {
    e.preventDefault();
    const payload = {
      MacroCiclo_FK: macroSeleccionado.ID_MacroCiclo,
      Nombre: formMeso.Nombre,
      Tipo: formMeso.Tipo,
      Periodo: formMeso.Periodo,
      Semanas: formMeso.Semanas,
      Volumen: Number(formMeso.Volumen) || 0,
      Intensidad: Number(formMeso.Intensidad) || 0,
      Objetivos: formMeso.Objetivos,
      FechaInicio: formMeso.FechaInicio,
      FechaFin: formMeso.FechaFin
    };
    const url = editandoMeso ? `${BASE_URL}/MesoCiclo/RutaMesoCiclo/EditarMesoCiclo/${editandoMeso.ID_MesoCiclo}` : `${BASE_URL}/MesoCiclo/RutaMesoCiclo/CrearMesoCiclo`;
    try { const res = await fetch(url, { method: editandoMeso ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; } fetchMesociclosPorMacro(macroSeleccionado.ID_MacroCiclo); setShowModalMeso(false); setEditandoMeso(null); resetFormMeso(); } catch (err) { console.error(err); }
  };
  const handleEliminarMeso = async (ID_MesoCiclo, macroId) => { if (!window.confirm("¿Eliminar este mesociclo?")) return; try { await fetch(`${BASE_URL}/MesoCiclo/RutaMesoCiclo/${ID_MesoCiclo}`, { method: "DELETE" }); fetchMesociclosPorMacro(macroId); } catch (err) { console.error(err); } };
  const cerrarModalMeso = () => { setShowModalMeso(false); setEditandoMeso(null); resetFormMeso(); };

  // ─── MICRO ────────────────────────────────────────────
  const abrirModalMicro = (meso, macro) => { setMesoSeleccionado({ ...meso, MacroCiclo_FK: macro.ID_MacroCiclo }); setEditandoMicro(null); resetFormMicro(); setShowModalMicro(true); };
  const abrirEditarMicro = (micro, meso, macro) => { setEditandoMicro(micro); setMesoSeleccionado({ ...meso, MacroCiclo_FK: macro.ID_MacroCiclo }); setFormMicro({ Nombre: micro.Nombre || "", Descripcion: micro.Descripcion || "", TipoCiclo: micro.TipoCiclo || "", ATR: micro.ATR || "", FechaInicio: micro.FechaInicio?.slice(0, 10) || "", FechaFin: micro.FechaFin?.slice(0, 10) || "" }); setShowModalMicro(true); };
  const handleSubmitMicro = async (e) => {
    e.preventDefault();
    const payload = {
      MesoCiclo_FK: mesoSeleccionado.ID_MesoCiclo,
      MacroCiclo_FK: mesoSeleccionado.MacroCiclo_FK,
      Nombre: formMicro.Nombre,
      Descripcion: formMicro.Descripcion,
      TipoCiclo: formMicro.TipoCiclo,
      ATR: formMicro.ATR,
      FechaInicio: formMicro.FechaInicio,
      FechaFin: formMicro.FechaFin
    };
    const url = editandoMicro ? `${BASE_URL}/MicroCiclo/RutaMicroCiclo/EditarMicroCiclo/${editandoMicro.ID_MicroCiclo}` : `${BASE_URL}/MicroCiclo/RutaMicroCiclo/CrearMicroCiclo`;
    try { const res = await fetch(url, { method: editandoMicro ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; } fetchMicrociclosPorMeso(mesoSeleccionado.ID_MesoCiclo); setShowModalMicro(false); setEditandoMicro(null); resetFormMicro(); } catch (err) { console.error(err); }
  };
  const handleEliminarMicro = async (ID_MicroCiclo, mesoId) => { if (!window.confirm("¿Eliminar este microciclo?")) return; try { await fetch(`${BASE_URL}/MicroCiclo/RutaMicroCiclo/${ID_MicroCiclo}`, { method: "DELETE" }); fetchMicrociclosPorMeso(mesoId); } catch (err) { console.error(err); } };
  const cerrarModalMicro = () => { setShowModalMicro(false); setEditandoMicro(null); resetFormMicro(); };

  // ─── SELECTOR TIPO UNIDAD ─────────────────────────────
  const abrirSelectorUnidad = (micro) => { setMicroSeleccionado(micro); setShowModalTipoUnidad(true); };
  const seleccionarTipo = (tipo) => {
    setShowModalTipoUnidad(false);
    if (tipo === "entrenamiento") { setFormEntrenamiento({ Fecha: "", HoraInicio: "", Tipo: "", Descripcion: "", UbicacionEntrenamiento: "", UbicacionEntrenamientoOtra: "" }); setShowModalEntrenamiento(true); }
    else if (tipo === "chequeo") { setFormChequeo({ Fecha: "", SemanaCiclo: "", Observaciones: "" }); setShowModalChequeo(true); }
    else if (tipo === "competencia") { setFormCompetencia({ Fecha: "", SemanaCiclo: "", Observaciones: "" }); setShowModalCompetencia(true); }
  };

  // ─── ENTRENAMIENTO ────────────────────────────────────
  const handleSubmitEntrenamiento = async (e) => {
    e.preventDefault();
    const ubicacion = formEntrenamiento.UbicacionEntrenamiento === "Otro" ? formEntrenamiento.UbicacionEntrenamientoOtra : formEntrenamiento.UbicacionEntrenamiento;
    const payload = {
      MicroCiclo_FK: microSeleccionado.ID_MicroCiclo,
      Fecha: formEntrenamiento.Fecha,
      HoraInicio: formEntrenamiento.HoraInicio,
      Tipo: formEntrenamiento.Tipo,
      Descripcion: formEntrenamiento.Descripcion,
      UbicacionEntrenamiento: ubicacion
    };
    try {
      const res = await fetch(`${BASE_URL}/EntrenamientoDiario/RutaEntrenamientoDiario/AgregarEntrenamientoDiario`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalEntrenamiento(false);
    } catch (err) { console.error(err); }
  };

  // ─── CHEQUEO ──────────────────────────────────────────
  const handleSubmitChequeo = async (e) => {
    e.preventDefault();
    const payload = { MicroCiclo_FK: microSeleccionado.ID_MicroCiclo, ...formChequeo };
    try {
      const res = await fetch(`${BASE_URL}/Chequeo/RutaChequeo/AgregarChequeo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalChequeo(false);
    } catch (err) { console.error(err); }
  };

  // ─── COMPETENCIA ──────────────────────────────────────
  const handleSubmitCompetencia = async (e) => {
    e.preventDefault();
    const payload = { MicroCiclo_FK: microSeleccionado.ID_MicroCiclo, ...formCompetencia };
    try {
      const res = await fetch(`${BASE_URL}/Chequeo/RutaChequeo/AgregarChequeo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalCompetencia(false);
    } catch (err) { console.error(err); }
  };

  // ─── NOTAS (Entrenamiento) ────────────────────────────
  const abrirModalNota = (entrenamiento) => {
    setEntrenamientoSeleccionado(entrenamiento);
    fetchNotasPorEntrenamiento(entrenamiento.ID_EntrenamientoDiario);
    setFormNota({ Nombre: "", Descripcion: "" });
    setShowModalNota(true);
  };
  const handleSubmitNota = async (e) => {
    e.preventDefault();
    const payload = { EntrenamientoDiario_FK: entrenamientoSeleccionado.ID_EntrenamientoDiario, Nombre: formNota.Nombre, Descripcion: formNota.Descripcion };
    try {
      const res = await fetch(`${BASE_URL}/Notas/RutaNotas/AgregarNota`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchNotasPorEntrenamiento(entrenamientoSeleccionado.ID_EntrenamientoDiario);
      setFormNota({ Nombre: "", Descripcion: "" });
    } catch (err) { console.error(err); }
  };
  const handleEliminarNota = async (id, entId) => {
    if (!window.confirm("¿Eliminar esta nota?")) return;
    try { await fetch(`${BASE_URL}/Notas/RutaNotas/${id}`, { method: "DELETE" }); fetchNotasPorEntrenamiento(entId); } catch (err) { console.error(err); }
  };

  // ─── RESULTADOS (Chequeo/Competencia) ─────────────────
  const abrirModalResultado = (chequeo) => {
    setChequeoSeleccionado(chequeo);
    fetchResultadosPorChequeo(chequeo.ID_Chequeo);
    setFormResultado({ Atributo: "", Valor: "", Unidad: "" });
    setShowModalResultado(true);
  };
  const handleSubmitResultado = async (e) => {
    e.preventDefault();
    const payload = { Chequeo_FK: chequeoSeleccionado.ID_Chequeo, Atributo: formResultado.Atributo, Valor: formResultado.Valor, Unidad: formResultado.Unidad };
    try {
      const res = await fetch(`${BASE_URL}/ResultadoChequeo/RutaChequeo/AgregarResultadoChequeo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchResultadosPorChequeo(chequeoSeleccionado.ID_Chequeo);
      setFormResultado({ Atributo: "", Valor: "", Unidad: "" });
    } catch (err) { console.error(err); }
  };
  const handleEliminarResultado = async (id, chequeoId) => {
    if (!window.confirm("¿Eliminar este resultado?")) return;
    try { await fetch(`${BASE_URL}/ResultadoChequeo/RutaChequeo/${id}`, { method: "DELETE" }); fetchResultadosPorChequeo(chequeoId); } catch (err) { console.error(err); }
  };

  // ─── FILTRO ────────────────────────────────────────────
  const macrosFiltrados = filtroAtleta ? macros.filter(m => m.Atleta_FK == filtroAtleta) : macros;
  const inputStyle = { background: "var(--surface-strong)", border: "1px solid var(--surface-border)", color: "var(--text-primary)" };
  const labelStyle = { fontSize: 11, color: "var(--text-secondary)", fontWeight: 600 };

  // ─── RENDER ────────────────────────────────────────────
  return (
    <div className="container mt-4 text-light">
      <h2 className="mb-3">Macrociclos</h2>

      <div className="d-flex mb-4 gap-2">
        <select className="form-select w-25" value={filtroAtleta} onChange={(e) => setFiltroAtleta(e.target.value)}>
          <option value="">Todos los atletas</option>
          {atletas.map(a => (<option key={a.ID_Atleta} value={a.ID_Atleta}>{a.Nombre} {a.Apellido}</option>))}
        </select>
        <button className="btn btn-warning" onClick={() => { resetForm(); setShowModal(true); }}>+ Nuevo Macrociclo</button>
      </div>

      {macrosFiltrados.map((m) => {
        const mesos = mesociclos[m.ID_MacroCiclo] || [];
        return (
          <div key={m.ID_MacroCiclo} className="mb-3 rounded overflow-hidden" style={{ border: "1px solid var(--surface-border)" }}>
            <div className="d-flex align-items-center justify-content-between px-3 py-2" style={{ background: "var(--surface)" }}>
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center justify-content-center rounded" style={{ background: "var(--accent-orange)", width: 36, height: 36, flexShrink: 0 }}>
                  <svg width="18" height="18" fill="white" viewBox="0 0 24 24"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z" /></svg>
                </div>
                <div>
                  <div className="fw-bold" style={{ fontSize: 14 }}>MACROCICLO — {m.Nombre?.toUpperCase()}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{nombreAtleta(m.Atleta_FK)} &nbsp;·&nbsp; {m.Objetivo_Principal} &nbsp;·&nbsp; {formatFecha(m.FechaInicio)} – {formatFecha(m.FechaFin)} &nbsp;·&nbsp; {mesos.length} mesociclo{mesos.length !== 1 ? "s" : ""}</div>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge px-3 py-2" style={{ background: "var(--accent-green)" }}>ACTIVO</span>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-secondary)", fontSize: 13 }} onClick={() => abrirModalMeso(m)}>+ Mesociclo</button>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-secondary)" }} onClick={() => abrirEditar(m)}><svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--accent-danger)" }} onClick={() => handleEliminar(m.ID_MacroCiclo)}><svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
              </div>
            </div>

            <div style={{ background: "var(--surface-strong)" }}>
              {mesos.length === 0 ? (
                <div className="px-3 py-3 text-center" style={{ fontSize: 13, color: "#555" }}>No hay mesociclos aún. Añade el primero.</div>
              ) : mesos.map((meso) => {
                const estado = estadoBadge(meso);
                const abierto = expandidos[meso.ID_MesoCiclo];
                const micros = microciclos[meso.ID_MesoCiclo] || [];
                return (
                  <div key={meso.ID_MesoCiclo} style={{ borderTop: "1px solid #222" }}>
                    <div className="d-flex align-items-center justify-content-between px-3 py-2">
                      <div className="d-flex align-items-center gap-3">
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: estado.dot, flexShrink: 0 }} />
                        <div>
                          <div className="fw-semibold" style={{ fontSize: 13 }}>{meso.Nombre}</div>
                          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatFecha(meso.FechaInicio)} – {formatFecha(meso.FechaFin)} &nbsp;·&nbsp; {meso.Semanas} semanas{meso.Volumen && <>&nbsp;·&nbsp; Volumen {meso.Volumen}</>}{meso.Intensidad && <> / Intensidad {meso.Intensidad}</>}</div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge px-2 py-1" style={{ background: estado.color, fontSize: 11 }}>{estado.label}</span>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-secondary)", fontSize: 12 }} onClick={() => abrirModalMicro(meso, m)}>+ Micro</button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-secondary)" }} onClick={() => abrirEditarMeso(meso)}><svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--accent-danger)" }} onClick={() => handleEliminarMeso(meso.ID_MesoCiclo, m.ID_MacroCiclo)}><svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "none", color: "#888" }} onClick={() => toggleExpandido(meso.ID_MesoCiclo)}>
                          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24" style={{ transform: abierto ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s" }}><path d="M7 10l5 5 5-5z" /></svg>
                        </button>
                      </div>
                    </div>

                    {abierto && (
                      <div className="px-3 pb-3">
                        {micros.length === 0 ? (
                          <div className="text-center py-3" style={{ fontSize: 13, color: "#555", border: "1px dashed #2a2a2a", borderRadius: 6 }}>No hay microciclos aún. Usa "+ Micro" para agregar el primero.</div>
                        ) : (
                          <div className="d-flex gap-2" style={{ overflowX: "auto" }}>
                            {micros.map((micro) => {
                              const estadoMicro = estadoBadge(micro);
                              const unidades = unidadesPorMicro[micro.ID_MicroCiclo] || {};
                              const entrenamientos = unidades.entrenamientos || [];
                              const chequeos = unidades.chequeos || [];
                              const totalUnidades = entrenamientos.length + chequeos.length;
                              const expandidoMicro = microExpandido[micro.ID_MicroCiclo];

                              return (
                                <div key={micro.ID_MicroCiclo} className="rounded p-2" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)", minWidth: 200, flex: "0 0 auto" }}>
                                  {/* Cabecera micro */}
                                  <div className="d-flex justify-content-between align-items-start mb-1">
                                    <span style={{ color: "var(--accent-warning)", fontSize: 12, fontWeight: 600 }}>{micro.Nombre}</span>
                                    <div className="d-flex gap-1">
                                      <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--text-secondary)" }} onClick={() => abrirEditarMicro(micro, meso, m)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                                      <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--accent-danger)" }} onClick={() => handleEliminarMicro(micro.ID_MicroCiclo, meso.ID_MesoCiclo)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
                                    </div>
                                  </div>
                                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatFecha(micro.FechaInicio)} – {formatFecha(micro.FechaFin)}</div>
                                  {micro.TipoCiclo && <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>{micro.TipoCiclo}</div>}
                                  <span className="badge mt-2 px-1" style={{ background: estadoMicro.color, fontSize: 10 }}>{estadoMicro.label}</span>

                                  {/* Resumen unidades */}
                                  {totalUnidades > 0 && (
                                    <button className="btn btn-sm w-100 mt-2 d-flex justify-content-between align-items-center"
                                      style={{ background: "#222", border: "1px solid #2a2a2a", color: "#aaa", fontSize: 11, padding: "3px 8px" }}
                                      onClick={() => toggleMicroExpandido(micro.ID_MicroCiclo)}>
                                      <span>{totalUnidades} unidad{totalUnidades !== 1 ? "es" : ""}</span>
                                      <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24" style={{ transform: expandidoMicro ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s" }}><path d="M7 10l5 5 5-5z" /></svg>
                                    </button>
                                  )}

                                  {/* Lista de unidades expandida */}
                                  {expandidoMicro && (
                                    <div className="mt-2" style={{ borderTop: "1px solid #2a2a2a", paddingTop: 8 }}>

                                      {/* Entrenamientos */}
                                      {entrenamientos.map((ent) => (
                                        <div key={ent.ID_EntrenamientoDiario} className="mb-2 p-2 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }}>
                                          <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                              <span style={{ fontSize: 10, color: "var(--accent-green)", fontWeight: 600 }}>🏋 ENTRENAMIENTO</span>
                                              <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{ent.Tipo || "—"}</div>
                                              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{formatFechaCorta(ent.Fecha)}{ent.HoraInicio && ` · ${ent.HoraInicio}`}</div>
                                            </div>
                                            <button className="btn btn-sm p-1" style={{ background: "var(--surface)", border: "none", color: "var(--accent-green)", fontSize: 10 }}
                                              onClick={() => abrirModalNota(ent)}>
                                              + Nota
                                            </button>
                                          </div>
                                        </div>
                                      ))}

                                      {/* Chequeos / Competencias */}
                                      {chequeos.map((chq) => (
                                        <div key={chq.ID_Chequeo} className="mb-2 p-2 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }}>
                                          <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                              <span style={{ fontSize: 10, color: "var(--accent-blue)", fontWeight: 600 }}>✓ CHEQUEO</span>
                                              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>{formatFechaCorta(chq.Fecha)}{chq.SemanaCiclo && ` · Sem. ${chq.SemanaCiclo}`}</div>
                                              {chq.Observaciones && <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>{chq.Observaciones}</div>}
                                            </div>
                                            <button className="btn btn-sm p-1" style={{ background: "var(--surface)", border: "none", color: "var(--accent-blue)", fontSize: 10 }}
                                              onClick={() => abrirModalResultado(chq)}>
                                              + Resultado
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {/* Botón agregar unidad */}
                                  <button className="btn btn-sm w-100 mt-2" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--accent-green)", fontSize: 11, padding: "3px 6px" }}
                                    onClick={() => abrirSelectorUnidad(micro)}>
                                    <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24" style={{ marginRight: 4 }}><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" /></svg>
                                    Unidad
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ── MODAL MACRO ── */}
      {showModal && (<><div className="modal fade show d-block"><div className="modal-dialog modal-lg"><div className="modal-content bg-dark text-light"><div className="modal-header border-0"><h5>{editando ? "EDITAR MACROCICLO" : "NUEVO MACROCICLO"}</h5><button className="btn-close btn-close-white" onClick={() => { setShowModal(false); resetForm(); }} /></div><form onSubmit={handleSubmit}><div className="modal-body row g-3"><div className="col-12"><label>Atleta</label><select className="form-select" value={formData.ID_Atleta} onChange={(e) => setFormData({ ...formData, ID_Atleta: e.target.value })} required><option value="">Seleccionar atleta</option>{atletas.map(a => (<option key={a.ID_Atleta} value={a.ID_Atleta}>{a.Nombre} {a.Apellido}</option>))}</select></div><div className="col-12"><input className="form-control" placeholder="Nombre del plan" value={formData.Nombre_Plan} onChange={(e) => setFormData({ ...formData, Nombre_Plan: e.target.value })} required /></div><div className="col-md-6"><label>Fecha Inicio</label><input type="date" className="form-control" value={formData.Fecha_Inicio} onChange={(e) => setFormData({ ...formData, Fecha_Inicio: e.target.value })} required /></div><div className="col-md-6"><label>Fecha Fin</label><input type="date" className="form-control" value={formData.Fecha_Fin} onChange={(e) => setFormData({ ...formData, Fecha_Fin: e.target.value })} required /></div><div className="col-md-6"><input className="form-control" placeholder="Objetivo principal" value={formData.Objetivo} onChange={(e) => setFormData({ ...formData, Objetivo: e.target.value })} /></div><div className="col-md-6"><input className="form-control" placeholder="Competencia meta" value={formData.Competencia_Meta} onChange={(e) => setFormData({ ...formData, Competencia_Meta: e.target.value })} /></div><div className="col-12"><textarea className="form-control" placeholder="Descripción" value={formData.Descripcion} onChange={(e) => setFormData({ ...formData, Descripcion: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancelar</button><button type="submit" className="btn btn-warning">{editando ? "Guardar Cambios" : "Crear Macrociclo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL MESO ── */}
      {showModalMeso && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><h5 className="fw-bold" style={{ letterSpacing: 1 }}>{editandoMeso ? "EDITAR MESOCICLO" : "NUEVO MESOCICLO"}</h5><button className="btn-close btn-close-white" onClick={cerrarModalMeso} /></div><form onSubmit={handleSubmitMeso}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>NOMBRE *</label><input className="form-control" style={inputStyle} placeholder="Ej: Mesociclo IV" value={formMeso.Nombre} onChange={(e) => setFormMeso({ ...formMeso, Nombre: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>TIPO</label><select className="form-select" style={inputStyle} value={formMeso.Tipo} onChange={(e) => setFormMeso({ ...formMeso, Tipo: e.target.value })}><option value="">Seleccionar...</option><option>Preparación General</option><option>Preparación Específica</option><option>Pre-competitivo</option><option>Competitivo</option><option>Transitorio</option></select></div><div className="col-md-6"><label style={labelStyle}>PERIODO</label><select className="form-select" style={inputStyle} value={formMeso.Periodo} onChange={(e) => setFormMeso({ ...formMeso, Periodo: e.target.value })}><option value="">Seleccionar...</option><option>Base</option><option>Construcción</option><option>Pre-competencia</option><option>Competencia</option><option>Transición</option></select></div><div className="col-md-6"><label style={labelStyle}>SEMANAS</label><input type="number" className="form-control" style={inputStyle} min={1} max={52} value={formMeso.Semanas} onChange={(e) => setFormMeso({ ...formMeso, Semanas: e.target.value })} /></div><div className="col-md-6"><label style={labelStyle}>FECHA INICIO</label><input type="date" className="form-control" style={inputStyle} value={formMeso.FechaInicio} onChange={(e) => setFormMeso({ ...formMeso, FechaInicio: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>FECHA FIN</label><input type="date" className="form-control" style={inputStyle} value={formMeso.FechaFin} onChange={(e) => setFormMeso({ ...formMeso, FechaFin: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>VOLUMEN (%)</label><input type="number" className="form-control" style={inputStyle} min={0} max={100} value={formMeso.Volumen} onChange={(e) => setFormMeso({ ...formMeso, Volumen: Number(e.target.value) })} /><input type="range" className="form-range mt-2" min={0} max={100} value={formMeso.Volumen} onChange={(e) => setFormMeso({ ...formMeso, Volumen: Number(e.target.value) })} /><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}><span>{formMeso.Volumen}%</span><span>0% - 100%</span></div></div><div className="col-md-6"><label style={labelStyle}>INTENSIDAD (%)</label><input type="number" className="form-control" style={inputStyle} min={0} max={100} value={formMeso.Intensidad} onChange={(e) => setFormMeso({ ...formMeso, Intensidad: Number(e.target.value) })} /><input type="range" className="form-range mt-2" min={0} max={100} value={formMeso.Intensidad} onChange={(e) => setFormMeso({ ...formMeso, Intensidad: Number(e.target.value) })} /><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}><span>{formMeso.Intensidad}%</span><span>0% - 100%</span></div></div><div className="col-12"><label style={labelStyle}>OBJETIVOS</label><textarea className="form-control" style={inputStyle} rows={3} value={formMeso.Objetivos} onChange={(e) => setFormMeso({ ...formMeso, Objetivos: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalMeso}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-orange)", color: "var(--text-primary)" }}>{editandoMeso ? "Guardar Cambios" : "Crear Mesociclo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL MICRO ── */}
      {showModalMicro && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><h5 className="fw-bold" style={{ letterSpacing: 1 }}>{editandoMicro ? "EDITAR MICROCICLO" : "NUEVO MICROCICLO"}</h5><button className="btn-close btn-close-white" onClick={cerrarModalMicro} /></div><form onSubmit={handleSubmitMicro}><div className="modal-body row g-3"><div className="col-12"><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Mesociclo: <strong style={{ color: "var(--text-secondary)" }}>{mesoSeleccionado?.Nombre}</strong></small></div><div className="col-12"><label style={labelStyle}>NOMBRE *</label><input className="form-control" style={inputStyle} placeholder="Ej: Semana 1" value={formMicro.Nombre} onChange={(e) => setFormMicro({ ...formMicro, Nombre: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>TIPO DE CICLO</label><select className="form-select" style={inputStyle} value={formMicro.TipoCiclo} onChange={(e) => setFormMicro({ ...formMicro, TipoCiclo: e.target.value })}><option value="">Seleccionar...</option><option>Ordinario</option><option>De choque</option><option>De recuperación</option><option>De competencia</option><option>De aproximación</option></select></div><div className="col-12"><label style={labelStyle}>ATR</label><select className="form-select" style={inputStyle} value={formMicro.ATR} onChange={(e) => setFormMicro({ ...formMicro, ATR: e.target.value })}><option value="">Seleccionar...</option><option>Bajo</option><option>Moderado</option><option>Alto</option><option>Muy alto</option></select></div><div className="col-md-6"><label style={labelStyle}>FECHA INICIO</label><input type="date" className="form-control" style={inputStyle} value={formMicro.FechaInicio} onChange={(e) => setFormMicro({ ...formMicro, FechaInicio: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>FECHA FIN</label><input type="date" className="form-control" style={inputStyle} value={formMicro.FechaFin} onChange={(e) => setFormMicro({ ...formMicro, FechaFin: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>DESCRIPCIÓN</label><textarea className="form-control" style={inputStyle} rows={2} value={formMicro.Descripcion} onChange={(e) => setFormMicro({ ...formMicro, Descripcion: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalMicro}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-orange)", color: "var(--text-primary)" }}>{editandoMicro ? "Guardar Cambios" : "Crear Microciclo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL SELECTOR TIPO UNIDAD ── */}
      {showModalTipoUnidad && (<><div className="modal fade show d-block"><div className="modal-dialog modal-sm" style={{ maxWidth: 340 }}><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ letterSpacing: 1, fontSize: 15 }}>AGREGAR UNIDAD</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-secondary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => setShowModalTipoUnidad(false)} /></div><div className="modal-body d-flex flex-column gap-3 pt-3">
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }} onClick={() => seleccionarTipo("entrenamiento")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "var(--surface)", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="var(--accent-green)" viewBox="0 0 24 24"><path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.81 6-4.72 7.72L13 18v4h4l-1.22-1.22C18.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.95 2.55 2 6.82 2 12c0 3.76 3.09 7.07 6.22 8.78L7 22h4V2.05z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "var(--accent-green)" }}>Agregar Entrenamiento</div><div style={{ fontSize: 11, color: "var(--text-muted)" }}>Sesión de entrenamiento diario</div></div></div></button>
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }} onClick={() => seleccionarTipo("chequeo")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "var(--surface)", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="var(--accent-blue)" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "var(--accent-blue)" }}>Agregar Chequeo</div><div style={{ fontSize: 11, color: "var(--text-muted)" }}>Control y seguimiento del ciclo</div></div></div></button>
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }} onClick={() => seleccionarTipo("competencia")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "var(--surface)", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="var(--accent-warning)" viewBox="0 0 24 24"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V17H7v2h10v-2h-4v-1.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "var(--accent-warning)" }}>Agregar Competencia</div><div style={{ fontSize: 11, color: "var(--text-muted)" }}>Evento competitivo del ciclo</div></div></div></button>
      </div><div className="modal-footer border-0 pt-0"><button type="button" className="btn btn-secondary btn-sm w-100" onClick={() => setShowModalTipoUnidad(false)}>Cancelar</button></div></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL ENTRENAMIENTO ── */}
      {showModalEntrenamiento && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "var(--accent-green)" }}>AGREGAR ENTRENAMIENTO</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-secondary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => setShowModalEntrenamiento(false)} /></div><form onSubmit={handleSubmitEntrenamiento}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>TIPO DE SESIÓN</label><select className="form-select" style={inputStyle} value={formEntrenamiento.Tipo} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Tipo: e.target.value })}><option value="">Seleccionar...</option><option>Fuerza</option><option>Resistencia</option><option>Velocidad</option><option>Técnica</option><option>Táctica</option><option>Recuperación</option><option>Mixta</option><option>Evaluación</option></select></div><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formEntrenamiento.Fecha} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Fecha: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>HORA INICIO</label><input type="time" className="form-control" style={inputStyle} value={formEntrenamiento.HoraInicio} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, HoraInicio: e.target.value })} /></div><div className="col-md-6"><label style={labelStyle}>UBICACIÓN</label><select className="form-select" style={inputStyle} value={formEntrenamiento.UbicacionEntrenamiento} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, UbicacionEntrenamiento: e.target.value, UbicacionEntrenamientoOtra: e.target.value === "Otro" ? formEntrenamiento.UbicacionEntrenamientoOtra : "" })}>
              <option value="">Seleccionar...</option>
              <option>Pista</option>
              <option>Gimnasio</option>
              <option>Cancha</option>
              <option>Campo</option>
              <option>Casa</option>
              <option>Otro</option>
            </select></div>{formEntrenamiento.UbicacionEntrenamiento === "Otro" && (<div className="col-12"><label style={labelStyle}>UBICACIÓN PERSONALIZADA</label><input className="form-control" style={inputStyle} placeholder="Ingresa la ubicación" value={formEntrenamiento.UbicacionEntrenamientoOtra} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, UbicacionEntrenamientoOtra: e.target.value })} /></div>)}<div className="col-12"><label style={labelStyle}>DESCRIPCIÓN</label><textarea className="form-control" style={inputStyle} rows={3} value={formEntrenamiento.Descripcion} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Descripcion: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => setShowModalEntrenamiento(false)}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-green)", color: "var(--text-primary)" }}>Guardar Entrenamiento</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL CHEQUEO ── */}
      {showModalChequeo && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "var(--accent-blue)" }}>AGREGAR CHEQUEO</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-secondary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => setShowModalChequeo(false)} /></div><form onSubmit={handleSubmitChequeo}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formChequeo.Fecha} onChange={(e) => setFormChequeo({ ...formChequeo, Fecha: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>SEMANA DEL CICLO</label><input type="number" className="form-control" style={inputStyle} min={1} value={formChequeo.SemanaCiclo} onChange={(e) => setFormChequeo({ ...formChequeo, SemanaCiclo: e.target.value })} /></div><div className="col-12"><label style={labelStyle}>OBSERVACIONES</label><textarea className="form-control" style={inputStyle} rows={4} value={formChequeo.Observaciones} onChange={(e) => setFormChequeo({ ...formChequeo, Observaciones: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => setShowModalChequeo(false)}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-blue)", color: "var(--text-primary)" }}>Guardar Chequeo</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL COMPETENCIA ── */}
      {showModalCompetencia && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "var(--accent-warning)" }}>AGREGAR COMPETENCIA</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-secondary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => setShowModalCompetencia(false)} /></div><form onSubmit={handleSubmitCompetencia}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formCompetencia.Fecha} onChange={(e) => setFormCompetencia({ ...formCompetencia, Fecha: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>SEMANA DEL CICLO</label><input type="number" className="form-control" style={inputStyle} min={1} value={formCompetencia.SemanaCiclo} onChange={(e) => setFormCompetencia({ ...formCompetencia, SemanaCiclo: e.target.value })} /></div><div className="col-12"><label style={labelStyle}>OBSERVACIONES</label><textarea className="form-control" style={inputStyle} rows={4} value={formCompetencia.Observaciones} onChange={(e) => setFormCompetencia({ ...formCompetencia, Observaciones: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => setShowModalCompetencia(false)}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-warning)", color: "var(--text-primary)" }}>Guardar Competencia</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL NOTAS (Entrenamiento) ── */}
      {showModalNota && (
        <><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}>
          <div className="modal-header border-0 pb-0">
            <div><h5 className="fw-bold mb-0" style={{ color: "var(--accent-green)" }}>NOTAS DEL ENTRENAMIENTO</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>Tipo: <strong style={{ color: "var(--text-secondary)" }}>{entrenamientoSeleccionado?.Tipo || "—"}</strong> · {formatFechaCorta(entrenamientoSeleccionado?.Fecha)}</small></div>
            <button className="btn-close btn-close-white" onClick={() => setShowModalNota(false)} />
          </div>
          <div className="modal-body">
            {/* Lista de notas existentes */}
            {(notasPorEntrenamiento[entrenamientoSeleccionado?.ID_EntrenamientoDiario] || []).length === 0 ? (
              <div className="text-center py-2" style={{ fontSize: 12, color: "var(--text-muted)" }}>Sin notas aún.</div>
            ) : (
              (notasPorEntrenamiento[entrenamientoSeleccionado?.ID_EntrenamientoDiario] || []).map(nota => (
                <div key={nota.ID_Nota} className="d-flex justify-content-between align-items-start mb-2 p-2 rounded" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)" }}>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>{nota.Nombre}</div>
                    {nota.Descripcion && <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{nota.Descripcion}</div>}
                  </div>
                  <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--accent-danger)" }}
                    onClick={() => handleEliminarNota(nota.ID_Nota, entrenamientoSeleccionado.ID_EntrenamientoDiario)}>
                    <svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg>
                  </button>
                </div>
              ))
            )}
            {/* Formulario nueva nota */}
            <form onSubmit={handleSubmitNota} className="mt-3 row g-2">
              <div className="col-12"><label style={labelStyle}>NUEVA NOTA</label><input className="form-control" style={inputStyle} placeholder="Título de la nota" value={formNota.Nombre} onChange={(e) => setFormNota({ ...formNota, Nombre: e.target.value })} required /></div>
              <div className="col-12"><textarea className="form-control" style={inputStyle} placeholder="Descripción..." rows={2} value={formNota.Descripcion} onChange={(e) => setFormNota({ ...formNota, Descripcion: e.target.value })} /></div>
              <div className="col-12"><button type="submit" className="btn btn-sm w-100" style={{ background: "var(--accent-green)", color: "var(--text-primary)" }}>Agregar Nota</button></div>
            </form>
          </div>
          <div className="modal-footer border-0 pt-0"><button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModalNota(false)}>Cerrar</button></div>
        </div></div></div><div className="modal-backdrop fade show" /></>
      )}

      {/* ── MODAL RESULTADOS (Chequeo/Competencia) ── */}
      {showModalResultado && (
        <><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface)" }}>
          <div className="modal-header border-0 pb-0">
            <div><h5 className="fw-bold mb-0" style={{ color: "var(--accent-blue)" }}>RESULTADOS DEL CHEQUEO</h5><small style={{ color: "var(--text-muted)", fontSize: 11 }}>{formatFechaCorta(chequeoSeleccionado?.Fecha)}{chequeoSeleccionado?.SemanaCiclo && ` · Sem. ${chequeoSeleccionado.SemanaCiclo}`}</small></div>
            <button className="btn-close btn-close-white" onClick={() => setShowModalResultado(false)} />
          </div>
          <div className="modal-body">
            {/* Lista de resultados existentes */}
            {(resultadosPorChequeo[chequeoSeleccionado?.ID_Chequeo] || []).length === 0 ? (
              <div className="text-center py-2" style={{ fontSize: 12, color: "var(--text-muted)" }}>Sin resultados aún.</div>
            ) : (
              <table className="table table-dark table-sm mb-3" style={{ fontSize: 12 }}>
                <thead><tr><th>Atributo</th><th>Valor</th><th>Unidad</th><th></th></tr></thead>
                <tbody>
                  {(resultadosPorChequeo[chequeoSeleccionado?.ID_Chequeo] || []).map(r => (
                    <tr key={r.ID_ResultadoChequeo}>
                      <td>{r.Atributo}</td><td>{r.Valor}</td><td>{r.Unidad}</td>
                      <td><button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--accent-danger)" }} onClick={() => handleEliminarResultado(r.ID_ResultadoChequeo, chequeoSeleccionado.ID_Chequeo)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {/* Formulario nuevo resultado */}
            <form onSubmit={handleSubmitResultado} className="row g-2">
              <div className="col-12"><label style={labelStyle}>NUEVO RESULTADO</label></div>
              <div className="col-12"><input className="form-control" style={inputStyle} placeholder="Atributo (ej: Peso, FC, VO2)" value={formResultado.Atributo} onChange={(e) => setFormResultado({ ...formResultado, Atributo: e.target.value })} required /></div>
              <div className="col-md-6"><input className="form-control" style={inputStyle} placeholder="Valor (ej: 75.5)" value={formResultado.Valor} onChange={(e) => setFormResultado({ ...formResultado, Valor: e.target.value })} required /></div>
              <div className="col-md-6"><input className="form-control" style={inputStyle} placeholder="Unidad (ej: kg, bpm)" value={formResultado.Unidad} onChange={(e) => setFormResultado({ ...formResultado, Unidad: e.target.value })} /></div>
              <div className="col-12"><button type="submit" className="btn btn-sm w-100" style={{ background: "var(--accent-blue)", color: "var(--text-primary)" }}>Agregar Resultado</button></div>
            </form>
          </div>
          <div className="modal-footer border-0 pt-0"><button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModalResultado(false)}>Cerrar</button></div>
        </div></div></div><div className="modal-backdrop fade show" /></>
      )}
    </div>
  );
}

export default MacroCiclos;