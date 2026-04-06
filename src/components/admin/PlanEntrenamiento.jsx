import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";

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
  const [showModalConsultaEntrenamiento, setShowModalConsultaEntrenamiento] = useState(false);
  const [showModalConsultaChequeo, setShowModalConsultaChequeo] = useState(false);
  const [editandoEntrenamiento, setEditandoEntrenamiento] = useState(null);
  const [editandoChequeo, setEditandoChequeo] = useState(null);
  const [modalChequeoMode, setModalChequeoMode] = useState("chequeo");
  const [entrenamientoConsulta, setEntrenamientoConsulta] = useState(null);
  const [chequeoConsulta, setChequeoConsulta] = useState(null);

  // Modales de notas
  const [showModalNota, setShowModalNota] = useState(false);
  const [entrenamientoSeleccionado, setEntrenamientoSeleccionado] = useState(null);
  const [showModalResultado, setShowModalResultado] = useState(false);
  const [chequeoSeleccionado, setChequeoSeleccionado] = useState(null);

  const [filtroAtleta, setFiltroAtleta] = useState("");

  const [formData, setFormData] = useState({ ID_Atleta: "", Nombre_Plan: "", Fecha_Inicio: "", Fecha_Fin: "", Objetivo: "", Competencia_Meta: "", Descripcion: "" });
  const [formMeso, setFormMeso] = useState({ Nombre: "", Tipo: "", Periodo: "", Semanas: 4, Volumen: 50, Intensidad: 50, Objetivos: "", FechaInicio: "", FechaFin: "" });
  const [formMicro, setFormMicro] = useState({ Nombre: "", Descripcion: "", TipoCiclo: "", ATR: "", FechaInicio: "", FechaFin: "" });
  const [formEntrenamiento, setFormEntrenamiento] = useState({ Fecha: "", HoraInicio: "", Tipo: "", Descripcion: "", Sitio: "", SitioOtro: "" });
  const [formChequeo, setFormChequeo] = useState({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
  const [formCompetencia, setFormCompetencia] = useState({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
  const [formNota, setFormNota] = useState({ Nombre: "", Descripcion: "" });
  const [formResultado, setFormResultado] = useState({ Atributo: "", Valor: "", Unidad: "" });

  const [showFlashPanel, setShowFlashPanel] = useState(false);
  const [flashOptions, setFlashOptions] = useState([]);
  const [flashSeleccionados, setFlashSeleccionados] = useState({});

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

  const fetchEntrenamientosFlash = () => {
    fetch(`${BASE_URL}/EntrenamientoFlash/RutaEntrenamientoFlash`)
      .then(r => r.json())
      .then(d => setFlashOptions(d.data || []))
      .catch(() => setFlashOptions([]));
  };

  const nombreFlash = (item) => item.Nombre || item.Descripcion || item.Titulo || item.Tipo || item.ID || "Entrenamiento Flash";
  const idFlash = (item) => item.id ?? item.ID ?? item.ID_EntrenamientoFlash ?? item.ID_Entrenamiento ?? item.ID_EntrenamientoDiario;

  const toggleFlashSeleccionado = (item) => {
    const id = idFlash(item);
    setFlashSeleccionados(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const agregarFlashADescripcion = () => {
    const seleccionados = flashOptions.filter(item => flashSeleccionados[idFlash(item)]);
    if (!seleccionados.length) {
      alert("Selecciona al menos un entrenamiento flash");
      return;
    }
    const nuevosTextos = seleccionados.map(item => {
      const duracion = item.Duracion ? ` · ${item.Duracion} min` : "";
      return `- ${nombreFlash(item)}${duracion}`;
    });
    if (showModalEntrenamiento) {
      setFormEntrenamiento(prev => ({
        ...prev,
        Descripcion: [prev.Descripcion.trim(), ...nuevosTextos].filter(Boolean).join("\n")
      }));
    } else if (showModalChequeo) {
      setFormChequeo(prev => ({
        ...prev,
        Observaciones: [prev.Observaciones.trim(), ...nuevosTextos].filter(Boolean).join("\n")
      }));
    } else if (showModalCompetencia) {
      setFormCompetencia(prev => ({
        ...prev,
        Observaciones: [prev.Observaciones.trim(), ...nuevosTextos].filter(Boolean).join("\n")
      }));
    }
    setShowFlashPanel(false);
    setFlashSeleccionados({});
  };

  const formatFechaCompleta = (f) => { if (!f) return ""; const d = new Date(f); const dia = d.toLocaleDateString("es-CO", { weekday: "long" }); const fecha = d.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" }); return `${dia}, ${fecha}`; };
  const ajustarFecha = (fechaStr) => { if (!fechaStr) return ""; const d = new Date(fechaStr); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; };
  const safeFileName = (value) => value?.toString().replace(/[^a-z0-9-_]/gi, "_").replace(/_+/g, "_").slice(0, 80) || "export";
  const addPDFText = (doc, lines, startY = 40, fontSize = 11, color = [0, 0, 0]) => {
    let y = startY;
    const maxHeight = 270;
    const lineHeight = 6;
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    lines.forEach(line => {
      if (typeof line === "object" && line.type === "fecha") {
        const d = new Date(line.fecha);
        const dia = d.toLocaleDateString("es-CO", { weekday: "long" });
        const fecha = d.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });
        doc.setFont("helvetica", "normal");
        doc.text(line.label, 15, y);
        const labelWidth = doc.getTextWidth(line.label);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(fontSize + 2);
        doc.text(dia, 15 + labelWidth, y);
        const diaWidth = doc.getTextWidth(dia);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        doc.text(", " + fecha, 15 + labelWidth + diaWidth, y);
        y += lineHeight;
      } else if (typeof line === "object" && line.type === "periodo") {
        const d1 = new Date(line.fechaInicio);
        const dia1 = d1.toLocaleDateString("es-CO", { weekday: "long" });
        const fecha1 = d1.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });
        const d2 = new Date(line.fechaFin);
        const dia2 = d2.toLocaleDateString("es-CO", { weekday: "long" });
        const fecha2 = d2.toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });
        doc.setFont("helvetica", "normal");
        doc.text(line.label, 15, y);
        let x = 15 + doc.getTextWidth(line.label);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(fontSize + 2);
        doc.text(dia1, x, y);
        x += doc.getTextWidth(dia1);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        doc.text(", " + fecha1, x, y);
        x += doc.getTextWidth(", " + fecha1);
        doc.text(" - ", x, y);
        x += doc.getTextWidth(" - ");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(fontSize + 2);
        doc.text(dia2, x, y);
        x += doc.getTextWidth(dia2);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(fontSize);
        doc.text(", " + fecha2, x, y);
        y += lineHeight;
      } else if (typeof line === "string") {
        const split = doc.splitTextToSize(line, 175);
        split.forEach(text => {
          if (y > maxHeight) { doc.addPage(); y = 20; }
          doc.text(text, 15, y);
          y += lineHeight;
        });
      }
    });
    return y;
  };
  const crearPDFProfesional = (title, sections, fileName) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Encabezado
    doc.setFillColor(70, 130, 180); // Azul acero
    doc.rect(0, 0, pageWidth, 25, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("PLAN DE ENTRENAMIENTO", pageWidth / 2, 15, { align: "center" });
    doc.setFontSize(12);
    doc.text(title, pageWidth / 2, 22, { align: "center" });

    // Fecha de generación
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Generado el: ${new Date().toLocaleDateString("es-CO")}`, 15, pageHeight - 10);

    let y = 35;
    sections.forEach(section => {
      if (section.title) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(70, 130, 180);
        doc.text(section.title, 15, y);
        y += 8;
        doc.line(15, y, pageWidth - 15, y);
        y += 5;
      }
      if (section.lines) {
        y = addPDFText(doc, section.lines, y, section.fontSize || 11, section.color || [0, 0, 0]);
        y += 5;
      }
    });

    doc.save(fileName);
  };
  const obtenerDescripcionUnidad = (unidad, tipoLabel) => {
    const lines = [];
    if (tipoLabel === "ENTRENAMIENTO") {
      lines.push(`Tipo de Sesión: ${unidad.Tipo || "Entrenamiento"}`);
      lines.push({ type: "fecha", label: "Fecha:", fecha: unidad.Fecha });
      if (unidad.HoraInicio) lines.push(`Horario: ${unidad.HoraInicio}`);
      if (unidad.Sitio) lines.push(`Sitio: ${unidad.Sitio}`);
      lines.push(`Descripción:`);
      lines.push(`${unidad.Descripcion || "Sin descripción"}`);
    } else {
      const label = unidad.Tipo?.toUpperCase() === "COMPETENCIA" ? "Competencia" : "Chequeo";
      lines.push(`Tipo: ${label}`);
      lines.push({ type: "fecha", label: "Fecha:", fecha: unidad.Fecha });
      if (unidad.SemanaCiclo) lines.push(`Semana del Ciclo: ${unidad.SemanaCiclo}`);
      lines.push(`Observaciones:`);
      lines.push(`${unidad.Observaciones || "Sin observaciones"}`);
    }
    return lines;
  };
  const downloadUnidadPDF = (unidad, micro, tipoLabel, macro, meso) => {
    const actividad = unidad.Tipo || tipoLabel;
    const title = `Unidad: ${actividad}`;
    const sections = [
      {
        title: "INFORMACIÓN GENERAL",
        lines: [
          `Macro Ciclo: ${macro?.Nombre || "—"}`,
          `Mesociclo: ${meso?.Nombre || "—"}`,
          `Microciclo: ${micro.Nombre || "—"}`,
          { type: "periodo", label: "Período:", fechaInicio: micro.FechaInicio, fechaFin: micro.FechaFin },
          `Tipo de Ciclo: ${micro.TipoCiclo || "—"}`
        ]
      },
      {
        title: "DETALLES DE LA UNIDAD",
        lines: obtenerDescripcionUnidad(unidad, tipoLabel)
      }
    ];
    const atletaNombre = nombreAtleta(macro?.Atleta_FK);
    const fileName = `${safeFileName(atletaNombre)}_${safeFileName(micro.Nombre)}_${safeFileName(tipoLabel)}_${safeFileName(unidad.ID_EntrenamientoDiario || unidad.ID_Chequeo || "unidad")}.pdf`;
    crearPDFProfesional(title, sections, fileName);
  };
  const downloadMicrocicloPDF = (micro, meso, macro, unidades = {}) => {
    const entrenamientos = unidades.entrenamientos || [];
    const chequeos = unidades.chequeos || [];
    const sections = [
      {
        title: "INFORMACIÓN DEL MICROCICLO",
        lines: [
          `Macro Ciclo: ${macro?.Nombre || "—"}`,
          `Mesociclo: ${meso?.Nombre || "—"}`,
          `Microciclo: ${micro.Nombre || "—"}`,
          { type: "periodo", label: "Período:", fechaInicio: micro.FechaInicio, fechaFin: micro.FechaFin },
          `Tipo de Ciclo: ${micro.TipoCiclo || "—"}`,
          `Descripción: ${micro.Descripcion || "Sin descripción"}`
        ]
      }
    ];

    if (entrenamientos.length > 0) {
      const entLines = [];
      entrenamientos.forEach((ent, index) => {
        entLines.push(`${index + 1}. ${ent.Tipo || "Entrenamiento"}`);
        entLines.push({ type: "fecha", label: "   Fecha:", fecha: ent.Fecha });
        if (ent.HoraInicio) entLines.push(`   Hora: ${ent.HoraInicio}`);
        if (ent.Sitio) entLines.push(`   Sitio: ${ent.Sitio}`);
        entLines.push(`   Descripción: ${ent.Descripcion || "Sin descripción"}`);
        entLines.push(""); // Espacio
      });
      sections.push({
        title: `ENTRENAMIENTOS (${entrenamientos.length})`,
        lines: entLines
      });
    }

    if (chequeos.length > 0) {
      const chqLines = [];
      chequeos.forEach((chq, index) => {
        const label = chq.Tipo?.toUpperCase() === "COMPETENCIA" ? "Competencia" : "Chequeo";
        chqLines.push(`${index + 1}. ${label}`);
        chqLines.push(`   Fecha: ${formatFechaCompleta(chq.Fecha)}`);
        if (chq.SemanaCiclo) chqLines.push(`   Semana: ${chq.SemanaCiclo}`);
        chqLines.push(`   Observaciones: ${chq.Observaciones || "Sin observaciones"}`);
        chqLines.push(""); // Espacio
      });
      sections.push({
        title: `CHEQUEOS / COMPETENCIAS (${chequeos.length})`,
        lines: chqLines
      });
    }

    const atletaNombre = nombreAtleta(macro?.Atleta_FK);
    const fileName = `${safeFileName(atletaNombre)}_${safeFileName(micro.Nombre)}_microciclo.pdf`;
    crearPDFProfesional(`Microciclo: ${micro.Nombre}`, sections, fileName);
  };

  useEffect(() => { fetchMacros(); fetchAtletas(); }, []);
  useEffect(() => { macros.forEach(m => fetchMesociclosPorMacro(m.ID_MacroCiclo)); }, [macros]);

  // ─── HELPERS ──────────────────────────────────────────
  const nombreAtleta = (id) => { const a = atletas.find(a => a.ID_Atleta === id); return a ? `${a.Nombre} ${a.Apellido}` : `Atleta ${id}`; };
  const formatFecha = (f) => { if (!f) return ""; return new Date(f).toLocaleDateString("es-CO", { month: "short", year: "numeric" }); };
  const formatFechaCorta = (f) => { if (!f) return ""; return new Date(f).toLocaleDateString("es-CO", { day: "2-digit", month: "short" }); };
  const estadoBadge = (item) => {
    const hoy = new Date(), ini = new Date(item.FechaInicio), fin = new Date(item.FechaFin);
    if (hoy < ini) return { label: "PENDIENTE", color: "#7d8fa3", dot: "#9aa4b4" };
    if (hoy > fin) return { label: "COMPLETADO", color: "#1a6b3a", dot: "#2ecc71" };
    return { label: "EN CURSO", color: "#7a4a00", dot: "#f2b151" };
  };
  const toggleExpandido = (id) => setExpandidos(prev => ({ ...prev, [id]: !prev[id] }));
  const toggleMicroExpandido = (id) => setMicroExpandido(prev => ({ ...prev, [id]: !prev[id] }));

  const resetForm = () => { setFormData({ ID_Atleta: "", Nombre_Plan: "", Fecha_Inicio: "", Fecha_Fin: "", Objetivo: "", Competencia_Meta: "", Descripcion: "" }); setEditando(null); };
  const resetFormMeso = () => setFormMeso({ Nombre: "", Tipo: "", Periodo: "", Semanas: 4, Volumen: 50, Intensidad: 50, Objetivos: "", FechaInicio: "", FechaFin: "" });
  const resetFormMicro = () => setFormMicro({ Nombre: "", Descripcion: "", TipoCiclo: "", ATR: "Transformación", FechaInicio: "", FechaFin: "" });

  // ─── MACRO ────────────────────────────────────────────
  const abrirEditar = (m) => { setEditando(m); setFormData({ ID_Atleta: m.Atleta_FK, Nombre_Plan: m.Nombre, Fecha_Inicio: m.FechaInicio?.slice(0, 10), Fecha_Fin: m.FechaFin?.slice(0, 10), Objetivo: m.Objetivo_Principal, Competencia_Meta: m.Competencia_Meta, Descripcion: m.Descripcion }); setShowModal(true); };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.ID_Atleta) { alert("Selecciona un atleta"); return; }
    const payload = { Nombre: formData.Nombre_Plan, FechaInicio: ajustarFecha(formData.Fecha_Inicio), FechaFin: ajustarFecha(formData.Fecha_Fin), Objetivo_Principal: formData.Objetivo, Competencia_Meta: formData.Competencia_Meta, Descripcion: formData.Descripcion, Atleta_FK: formData.ID_Atleta };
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
      Periodo: "", // Enviando vacío temporalmente
      Semanas: formMeso.Semanas,
      Volumen: Number(formMeso.Volumen) || 0,
      Intensidad: Number(formMeso.Intensidad) || 0,
      Objetivos: formMeso.Objetivos,
      FechaInicio: ajustarFecha(formMeso.FechaInicio),
      FechaFin: ajustarFecha(formMeso.FechaFin)
    };
    const url = editandoMeso ? `${BASE_URL}/MesoCiclo/RutaMesoCiclo/EditarMesoCiclo/${editandoMeso.ID_MesoCiclo}` : `${BASE_URL}/MesoCiclo/RutaMesoCiclo/CrearMesoCiclo`;
    try { const res = await fetch(url, { method: editandoMeso ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }); if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; } fetchMesociclosPorMacro(macroSeleccionado.ID_MacroCiclo); setShowModalMeso(false); setEditandoMeso(null); resetFormMeso(); } catch (err) { console.error(err); }
  };
  const handleEliminarMeso = async (ID_MesoCiclo, macroId) => { if (!window.confirm("¿Eliminar este mesociclo?")) return; try { await fetch(`${BASE_URL}/MesoCiclo/RutaMesoCiclo/${ID_MesoCiclo}`, { method: "DELETE" }); fetchMesociclosPorMacro(macroId); } catch (err) { console.error(err); } };
  const cerrarModalMeso = () => { setShowModalMeso(false); setEditandoMeso(null); resetFormMeso(); };

  // ─── MICRO ────────────────────────────────────────────
  const abrirModalMicro = (meso, macro) => { setMesoSeleccionado({ ...meso, MacroCiclo_FK: macro.ID_MacroCiclo }); setEditandoMicro(null); resetFormMicro(); setShowModalMicro(true); };
  const abrirEditarMicro = (micro, meso, macro) => { setEditandoMicro(micro); setMesoSeleccionado({ ...meso, MacroCiclo_FK: macro.ID_MacroCiclo }); setFormMicro({ Nombre: micro.Nombre || "", Descripcion: micro.Descripcion || "", TipoCiclo: micro.TipoCiclo || "", ATR: micro.ATR || "Transformación", FechaInicio: micro.FechaInicio?.slice(0, 10) || "", FechaFin: micro.FechaFin?.slice(0, 10) || "" }); setShowModalMicro(true); };
  const handleSubmitMicro = async (e) => {
    e.preventDefault();
    const payload = {
      MesoCiclo_FK: mesoSeleccionado.ID_MesoCiclo,
      MacroCiclo_FK: mesoSeleccionado.MacroCiclo_FK,
      Nombre: formMicro.Nombre,
      Descripcion: formMicro.Descripcion,
      TipoCiclo: formMicro.TipoCiclo,
      ATR: formMicro.ATR,
      FechaInicio: ajustarFecha(formMicro.FechaInicio),
      FechaFin: ajustarFecha(formMicro.FechaFin)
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
    setEditandoEntrenamiento(null);
    setEditandoChequeo(null);
    setModalChequeoMode("chequeo");
    if (tipo === "entrenamiento") {
      setFormEntrenamiento({ Fecha: "", HoraInicio: "", Tipo: "", Descripcion: "", Sitio: "", SitioOtro: "" });
      setShowModalEntrenamiento(true);
      setShowFlashPanel(false);
    } else if (tipo === "chequeo") {
      setFormChequeo({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
      setShowModalChequeo(true);
      setShowFlashPanel(false);
    } else if (tipo === "competencia") {
      setFormCompetencia({ Fecha: "", SemanaCiclo: "", Observaciones: "" });
      setShowModalCompetencia(true);
      setShowFlashPanel(false);
    }
  };

  // ─── ENTRENAMIENTO ────────────────────────────────────
  const abrirEditarEntrenamiento = (entrenamiento, micro) => {
    setEditandoEntrenamiento(entrenamiento);
    const sitioActual = entrenamiento.Sitio || "";
    const sitiosDefinidos = ["Gimnasio", "Pista", "Campo", "Casa"];
    const sitioSeleccionado = sitiosDefinidos.includes(sitioActual) ? sitioActual : (sitioActual ? "Otro" : "");
    setFormEntrenamiento({
      Fecha: entrenamiento.Fecha?.slice(0, 10) || "",
      HoraInicio: entrenamiento.HoraInicio || "",
      Tipo: entrenamiento.Tipo || "",
      Descripcion: entrenamiento.Descripcion || "",
      Sitio: sitioSeleccionado,
      SitioOtro: sitioSeleccionado === "Otro" ? sitioActual : ""
    });
    setMicroSeleccionado(micro);
    setShowModalEntrenamiento(true);
    setShowFlashPanel(false);
  };

  const abrirConsultaEntrenamiento = (entrenamiento, micro) => {
    setEntrenamientoConsulta(entrenamiento);
    setMicroSeleccionado(micro || null);
    fetchNotasPorEntrenamiento(entrenamiento.ID_EntrenamientoDiario);
    setShowModalConsultaEntrenamiento(true);
  };

  const cerrarModalConsultaEntrenamiento = () => {
    setShowModalConsultaEntrenamiento(false);
    setEntrenamientoConsulta(null);
  };

  const abrirConsultaChequeo = (chequeo, micro) => {
    setChequeoConsulta(chequeo);
    setMicroSeleccionado(micro || null);
    fetchResultadosPorChequeo(chequeo.ID_Chequeo);
    setShowModalConsultaChequeo(true);
  };

  const cerrarModalConsultaChequeo = () => {
    setShowModalConsultaChequeo(false);
    setChequeoConsulta(null);
  };

  const handleEliminarEntrenamiento = async (id, microId) => {
    if (!window.confirm("¿Eliminar esta unidad de entrenamiento?")) return;
    try {
      await fetch(`${BASE_URL}/EntrenamientoDiario/RutaEntrenamientoDiario/${id}`, { method: "DELETE" });
      if (microId) fetchUnidadesPorMicro(microId);
      cerrarModalConsultaEntrenamiento();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEliminarChequeo = async (id, microId) => {
    if (!window.confirm("¿Eliminar este chequeo?")) return;
    try {
      await fetch(`${BASE_URL}/Chequeo/RutaChequeo/${id}`, { method: "DELETE" });
      if (microId) fetchUnidadesPorMicro(microId);
      cerrarModalConsultaChequeo();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitEntrenamiento = async (e) => {
    e.preventDefault();
    const { Sitio, SitioOtro, ...rest } = formEntrenamiento;
    const payload = {
      MicroCiclo_FK: microSeleccionado.ID_MicroCiclo,
      ...rest,
      Sitio: Sitio === "Otro" ? SitioOtro : Sitio,
      Fecha: ajustarFecha(formEntrenamiento.Fecha)
    };
    const url = editandoEntrenamiento
      ? `${BASE_URL}/EntrenamientoDiario/RutaEntrenamientoDiario/EditarEntrenamientoDiario/${editandoEntrenamiento.ID_EntrenamientoDiario}`
      : `${BASE_URL}/EntrenamientoDiario/RutaEntrenamientoDiario/AgregarEntrenamientoDiario`;
    try {
      const res = await fetch(url, { method: editandoEntrenamiento ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalEntrenamiento(false);
      setEditandoEntrenamiento(null);
    } catch (err) { console.error(err); }
  };

  const abrirEditarChequeo = (chequeo, micro, mode = "chequeo") => {
    setEditandoChequeo(chequeo);
    setModalChequeoMode(mode);
    const formValues = { Fecha: chequeo.Fecha?.slice(0, 10) || "", SemanaCiclo: chequeo.SemanaCiclo || "", Observaciones: chequeo.Observaciones || "" };
    if (mode === "competencia") {
      setFormCompetencia(formValues);
      setShowModalCompetencia(true);
    } else {
      setFormChequeo(formValues);
      setShowModalChequeo(true);
    }
    setMicroSeleccionado(micro);
    setShowFlashPanel(false);
  };

  const handleSubmitChequeo = async (e) => {
    e.preventDefault();
    const payload = { MicroCiclo_FK: microSeleccionado.ID_MicroCiclo, ...formChequeo, Fecha: ajustarFecha(formChequeo.Fecha) };
    const url = editandoChequeo
      ? `${BASE_URL}/Chequeo/RutaChequeo/EditarChequeo/${editandoChequeo.ID_Chequeo}`
      : `${BASE_URL}/Chequeo/RutaChequeo/AgregarChequeo`;
    try {
      const res = await fetch(url, { method: editandoChequeo ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalChequeo(false);
      setEditandoChequeo(null);
      setModalChequeoMode("chequeo");
    } catch (err) { console.error(err); }
  };

  // ─── COMPETENCIA ──────────────────────────────────────
  const handleSubmitCompetencia = async (e) => {
    e.preventDefault();
    const payload = { MicroCiclo_FK: microSeleccionado.ID_MicroCiclo, ...formCompetencia, Fecha: ajustarFecha(formCompetencia.Fecha) };
    const url = editandoChequeo
      ? `${BASE_URL}/Chequeo/RutaChequeo/EditarChequeo/${editandoChequeo.ID_Chequeo}`
      : `${BASE_URL}/Chequeo/RutaChequeo/AgregarChequeo`;
    try {
      const res = await fetch(url, { method: editandoChequeo ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) { const d = await res.json(); alert(d.message || "Error"); return; }
      fetchUnidadesPorMicro(microSeleccionado.ID_MicroCiclo);
      setShowModalCompetencia(false);
      setEditandoChequeo(null);
      setModalChequeoMode("chequeo");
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
  const inputStyle = { background: "var(--surface)", border: "1px solid var(--surface-border)", color: "var(--text-primary)" };
  const labelStyle = { fontSize: 11, color: "var(--text-primary)", fontWeight: 600 };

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
            <div className="d-flex align-items-center justify-content-between px-3 py-2" style={{ background: "var(--surface-muted)" }}>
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
                <span className="badge px-3 py-2" style={{ background: "#1a6b3a" }}>ACTIVO</span>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-primary)", fontSize: 13 }} onClick={() => abrirModalMeso(m)}>+ Mesociclo</button>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-primary)" }} onClick={() => abrirEditar(m)}><svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "#e35f60" }} onClick={() => handleEliminar(m.ID_MacroCiclo)}><svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
              </div>
            </div>

            <div style={{ background: "var(--surface)" }}>
              {mesos.length === 0 ? (
                <div className="px-3 py-3 text-center" style={{ fontSize: 13, color: "#7d8fa3" }}>No hay mesociclos aún. Añade el primero.</div>
              ) : mesos.map((meso) => {
                const estado = estadoBadge(meso);
                const abierto = expandidos[meso.ID_MesoCiclo];
                const micros = microciclos[meso.ID_MesoCiclo] || [];
                return (
                  <div key={meso.ID_MesoCiclo} style={{ borderTop: "1px solid #1f324f" }}>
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
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-primary)", fontSize: 12 }} onClick={() => abrirModalMicro(meso, m)}>+ Micro</button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "var(--text-primary)" }} onClick={() => abrirEditarMeso(meso)}><svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "#e35f60" }} onClick={() => handleEliminarMeso(meso.ID_MesoCiclo, m.ID_MacroCiclo)}><svg width="13" height="13" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
                        <button className="btn btn-sm" style={{ background: "transparent", border: "none", color: "var(--text-muted)" }} onClick={() => toggleExpandido(meso.ID_MesoCiclo)}>
                          <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24" style={{ transform: abierto ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s" }}><path d="M7 10l5 5 5-5z" /></svg>
                        </button>
                      </div>
                    </div>

                    {abierto && (
                      <div className="px-3 pb-3">
                        {micros.length === 0 ? (
                          <div className="text-center py-3" style={{ fontSize: 13, color: "#7d8fa3", border: "1px dashed #23334c", borderRadius: 6 }}>No hay microciclos aún. Usa "+ Micro" para agregar el primero.</div>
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
                                <div key={micro.ID_MicroCiclo} className="rounded p-2" style={{ background: "var(--surface-muted)", border: "1px solid var(--surface-border)", minWidth: 200, flex: "0 0 auto" }}>
                                  {/* Cabecera micro */}
                                  <div className="d-flex justify-content-between align-items-start mb-1">
                                    <span style={{ color: "#f2b151", fontSize: 12, fontWeight: 600 }}>{micro.Nombre}</span>
                                    <div className="d-flex gap-1">
                                      <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--text-primary)" }} onClick={() => abrirEditarMicro(micro, meso, m)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg></button>
                                      <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "var(--text-primary)" }} onClick={() => downloadMicrocicloPDF(micro, meso, m, unidades)} title="Descargar microciclo"><svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24"><path d="M5 20h14v-2H5v2zm7-18L5.33 9h3.67v4h6V9h3.67L12 2z" /></svg></button>
                                      <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "#e35f60" }} onClick={() => handleEliminarMicro(micro.ID_MicroCiclo, meso.ID_MesoCiclo)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button>
                                    </div>
                                  </div>
                                  <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{formatFecha(micro.FechaInicio)} – {formatFecha(micro.FechaFin)}</div>
                                  {micro.TipoCiclo && <div style={{ fontSize: 10, color: "#7d8fa3", marginTop: 2 }}>{micro.TipoCiclo}</div>}
                                  <span className="badge mt-2 px-1" style={{ background: estadoMicro.color, fontSize: 10 }}>{estadoMicro.label}</span>

                                  {/* Resumen unidades */}
                                  {totalUnidades > 0 && (
                                    <button className="btn btn-sm w-100 mt-2 d-flex justify-content-between align-items-center"
                                      style={{ background: "#1f324f", border: "1px solid var(--surface-border)", color: "var(--text-primary)", fontSize: 11, padding: "3px 8px" }}
                                      onClick={() => toggleMicroExpandido(micro.ID_MicroCiclo)}>
                                      <span>{totalUnidades} unidad{totalUnidades !== 1 ? "es" : ""}</span>
                                      <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24" style={{ transform: expandidoMicro ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .2s" }}><path d="M7 10l5 5 5-5z" /></svg>
                                    </button>
                                  )}

                                  {/* Lista de unidades expandida */}
                                  {expandidoMicro && (
                                    <div className="mt-2" style={{ borderTop: "1px solid #23334c", paddingTop: 8 }}>

                                      {/* Entrenamientos */}
                                      {entrenamientos.map((ent) => (
                                        <div key={ent.ID_EntrenamientoDiario} className="mb-2 p-2 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}>
                                          <div className="d-flex justify-content-between align-items-start gap-2">
                                            <div style={{ flex: 1 }}>
                                              <span style={{ fontSize: 10, color: "#4caf50", fontWeight: 600 }}>🏋 ENTRENAMIENTO</span>
                                              <div style={{ fontSize: 11, color: "var(--text-primary)" }}>{ent.Tipo || "—"}</div>
                                              <div style={{ fontSize: 10, color: "var(--text-secondary)" }}>{formatFechaCorta(ent.Fecha)}{ent.HoraInicio && ` · ${ent.HoraInicio}`}</div>
                                            </div>
                                            <div className="d-flex flex-column gap-1 align-items-end">
                                              <button className="btn btn-sm p-1" style={{ background: "#1f3d35", border: "none", color: "#4caf50", fontSize: 10 }} onClick={() => abrirConsultaEntrenamiento(ent, micro)}>
                                                Consultar
                                              </button>
                                              <button className="btn btn-sm p-1" style={{ background: "#1f3d35", border: "none", color: "#4caf50", fontSize: 10 }} onClick={() => abrirEditarEntrenamiento(ent, micro)}>
                                                Editar
                                              </button>
                                              <button className="btn btn-sm p-1" style={{ background: "#1f3d35", border: "none", color: "#4caf50", fontSize: 10 }} onClick={() => abrirModalNota(ent)}>
                                                + Nota
                                              </button>
                                              <button className="btn btn-sm p-1" style={{ background: "#1f3d35", border: "none", color: "#4caf50", fontSize: 10 }} onClick={() => downloadUnidadPDF(ent, micro, "ENTRENAMIENTO", m, meso)}>
                                                PDF
                                              </button>
                                            </div>
                                          </div>
                                        </div>
                                      ))}

                                      {/* Chequeos / Competencias */}
                                      {chequeos.map((chq) => {
                                        const tipo = chq.Tipo ? chq.Tipo.toUpperCase() : "CHEQUEO";
                                        return (
                                          <div key={chq.ID_Chequeo} className="mb-2 p-2 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}>
                                            <div className="d-flex justify-content-between align-items-start gap-2">
                                              <div style={{ flex: 1 }}>
                                                <span style={{ fontSize: 10, color: "#5b9bd5", fontWeight: 600 }}>✓ {tipo}</span>
                                                <div style={{ fontSize: 10, color: "var(--text-secondary)" }}>{formatFechaCorta(chq.Fecha)}{chq.SemanaCiclo && ` · Sem. ${chq.SemanaCiclo}`}</div>
                                              </div>
                                              <div className="d-flex flex-column gap-1 align-items-end">                                                <button className="btn btn-sm p-1" style={{ background: "#16385e", border: "none", color: "#5b9bd5", fontSize: 10 }} onClick={() => abrirConsultaChequeo(chq, micro)}>
                                                  Consultar
                                                </button>                                                <button className="btn btn-sm p-1" style={{ background: "#16385e", border: "none", color: "#5b9bd5", fontSize: 10 }} onClick={() => abrirEditarChequeo(chq, micro, tipo === "COMPETENCIA" ? "competencia" : "chequeo")}>
                                                  Editar
                                                </button>
                                                <button className="btn btn-sm p-1" style={{ background: "#16385e", border: "none", color: "#5b9bd5", fontSize: 10 }} onClick={() => abrirModalResultado(chq)}>
                                                  + Resultado
                                                </button>
                                                <button className="btn btn-sm p-1" style={{ background: "#16385e", border: "none", color: "#5b9bd5", fontSize: 10 }} onClick={() => downloadUnidadPDF(chq, micro, tipo, m, meso)}>
                                                  PDF
                                                </button>
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}

                                  {/* Botón agregar unidad */}
                                  <button className="btn btn-sm w-100 mt-2" style={{ background: "transparent", border: "1px solid var(--surface-border)", color: "#4caf50", fontSize: 11, padding: "3px 6px" }}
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
      {showModalMeso && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><h5 className="fw-bold" style={{ letterSpacing: 1 }}>{editandoMeso ? "EDITAR MESOCICLO" : "NUEVO MESOCICLO"}</h5><button className="btn-close btn-close-white" onClick={cerrarModalMeso} /></div><form onSubmit={handleSubmitMeso}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>NOMBRE *</label><input className="form-control" style={inputStyle} placeholder="Ej: Mesociclo IV" value={formMeso.Nombre} onChange={(e) => setFormMeso({ ...formMeso, Nombre: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>TIPO</label><select className="form-select" style={inputStyle} value={formMeso.Tipo} onChange={(e) => setFormMeso({ ...formMeso, Tipo: e.target.value })}><option value="">Seleccionar...</option><option>Preparación General</option><option>Preparación Específica</option><option>Pre-competitivo</option><option>Competitivo</option><option>Transitorio</option></select></div>
                {/* Campo PERIODO comentado temporalmente - se envía vacío al backend */}
                {/* <div className="col-md-6"><label style={labelStyle}>PERIODO</label><select className="form-select" style={inputStyle} value={formMeso.Periodo} onChange={(e) => setFormMeso({ ...formMeso, Periodo: e.target.value })}><option value="">Seleccionar...</option><option>Base</option><option>Construcción</option><option>Pre-competencia</option><option>Competencia</option><option>Transición</option></select></div> */}
                <div className="col-md-6"><label style={labelStyle}>SEMANAS</label><input type="number" className="form-control" style={inputStyle} min={1} max={52} value={formMeso.Semanas} onChange={(e) => setFormMeso({ ...formMeso, Semanas: e.target.value })} /></div><div className="col-md-6"><label style={labelStyle}>FECHA INICIO</label><input type="date" className="form-control" style={inputStyle} value={formMeso.FechaInicio} onChange={(e) => setFormMeso({ ...formMeso, FechaInicio: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>FECHA FIN</label><input type="date" className="form-control" style={inputStyle} value={formMeso.FechaFin} onChange={(e) => setFormMeso({ ...formMeso, FechaFin: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>VOLUMEN (%)</label><input type="number" className="form-control" style={inputStyle} min={0} max={100} value={formMeso.Volumen} onChange={(e) => setFormMeso({ ...formMeso, Volumen: Number(e.target.value) })} /><input type="range" className="form-range mt-2" min={0} max={100} value={formMeso.Volumen} onChange={(e) => setFormMeso({ ...formMeso, Volumen: Number(e.target.value) })} /><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}><span>{formMeso.Volumen}%</span><span>0% - 100%</span></div></div><div className="col-md-6"><label style={labelStyle}>INTENSIDAD (%)</label><input type="number" className="form-control" style={inputStyle} min={0} max={100} value={formMeso.Intensidad} onChange={(e) => setFormMeso({ ...formMeso, Intensidad: Number(e.target.value) })} /><input type="range" className="form-range mt-2" min={0} max={100} value={formMeso.Intensidad} onChange={(e) => setFormMeso({ ...formMeso, Intensidad: Number(e.target.value) })} /><div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}><span>{formMeso.Intensidad}%</span><span>0% - 100%</span></div></div><div className="col-12"><label style={labelStyle}>OBJETIVOS</label><textarea className="form-control" style={inputStyle} rows={3} value={formMeso.Objetivos} onChange={(e) => setFormMeso({ ...formMeso, Objetivos: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalMeso}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-orange)", color: "var(--text-primary)" }}>{editandoMeso ? "Guardar Cambios" : "Crear Mesociclo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL MICRO ── */}
      {showModalMicro && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><h5 className="fw-bold" style={{ letterSpacing: 1 }}>{editandoMicro ? "EDITAR MICROCICLO" : "NUEVO MICROCICLO"}</h5><button className="btn-close btn-close-white" onClick={cerrarModalMicro} /></div><form onSubmit={handleSubmitMicro}><div className="modal-body row g-3"><div className="col-12"><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Mesociclo: <strong style={{ color: "var(--text-primary)" }}>{mesoSeleccionado?.Nombre}</strong></small></div><div className="col-12"><label style={labelStyle}>NOMBRE *</label><input className="form-control" style={inputStyle} placeholder="Ej: Semana 1" value={formMicro.Nombre} onChange={(e) => setFormMicro({ ...formMicro, Nombre: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>TIPO DE CICLO</label><select className="form-select" style={inputStyle} value={formMicro.TipoCiclo} onChange={(e) => setFormMicro({ ...formMicro, TipoCiclo: e.target.value })}><option value="">Seleccionar...</option><option>introductorio</option><option>Básico (Desarrollador)</option><option>Básico (estabilizador)</option><option>Preparatorio de control</option><option>Pre competitivo</option><option>Competitivo</option></select></div><div className="col-12"><label style={labelStyle}>ATR</label><select className="form-select" style={inputStyle} value={formMicro.ATR} onChange={(e) => setFormMicro({ ...formMicro, ATR: e.target.value })}><option value="Acumulación">Acumulación</option><option value="Transformación">Transformación</option><option value="Realización">Realización</option></select></div><div className="col-md-6"><label style={labelStyle}>FECHA INICIO</label><input type="date" className="form-control" style={inputStyle} value={formMicro.FechaInicio} onChange={(e) => setFormMicro({ ...formMicro, FechaInicio: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>FECHA FIN</label><input type="date" className="form-control" style={inputStyle} value={formMicro.FechaFin} onChange={(e) => setFormMicro({ ...formMicro, FechaFin: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>DESCRIPCIÓN</label><textarea className="form-control" style={inputStyle} rows={2} value={formMicro.Descripcion} onChange={(e) => setFormMicro({ ...formMicro, Descripcion: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalMicro}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-orange)", color: "var(--text-primary)" }}>{editandoMicro ? "Guardar Cambios" : "Crear Microciclo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL SELECTOR TIPO UNIDAD ── */}
      {showModalTipoUnidad && (<><div className="modal fade show d-block"><div className="modal-dialog modal-sm" style={{ maxWidth: 340 }}><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ letterSpacing: 1, fontSize: 15 }}>AGREGAR UNIDAD</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => setShowModalTipoUnidad(false)} /></div><div className="modal-body d-flex flex-column gap-3 pt-3">
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }} onClick={() => seleccionarTipo("entrenamiento")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "#1f3d35", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="#4caf50" viewBox="0 0 24 24"><path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.81 6-4.72 7.72L13 18v4h4l-1.22-1.22C18.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.95 2.55 2 6.82 2 12c0 3.76 3.09 7.07 6.22 8.78L7 22h4V2.05z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "#4caf50" }}>Agregar Entrenamiento</div><div style={{ fontSize: 11, color: "var(--text-secondary)" }}>Sesión de entrenamiento diario</div></div></div></button>
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }} onClick={() => seleccionarTipo("chequeo")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "#16385e", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="#5b9bd5" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "#5b9bd5" }}>Agregar Chequeo</div><div style={{ fontSize: 11, color: "var(--text-secondary)" }}>Control y seguimiento del ciclo</div></div></div></button>
        <button className="btn text-start p-3 rounded" style={{ background: "var(--surface)", border: "1px solid #5c3f16" }} onClick={() => seleccionarTipo("competencia")}><div className="d-flex align-items-center gap-3"><div className="d-flex align-items-center justify-content-center rounded" style={{ background: "#5c3f16", width: 38, height: 38, flexShrink: 0 }}><svg width="18" height="18" fill="#f2b151" viewBox="0 0 24 24"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V17H7v2h10v-2h-4v-1.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" /></svg></div><div><div className="fw-semibold" style={{ fontSize: 13, color: "#f2b151" }}>Agregar Competencia</div><div style={{ fontSize: 11, color: "var(--text-secondary)" }}>Evento competitivo del ciclo</div></div></div></button>
      </div><div className="modal-footer border-0 pt-0"><button type="button" className="btn btn-secondary btn-sm w-100" onClick={() => setShowModalTipoUnidad(false)}>Cancelar</button></div></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL ENTRENAMIENTO ── */}
      {showModalEntrenamiento && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "#4caf50" }}>{editandoEntrenamiento ? "EDITAR ENTRENAMIENTO" : formEntrenamiento.Tipo === "Flash" ? "AGREGAR ENTRENAMIENTO FLASH" : "AGREGAR ENTRENAMIENTO"}</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => { setShowModalEntrenamiento(false); setEditandoEntrenamiento(null); setShowFlashPanel(false); }} /></div><form onSubmit={handleSubmitEntrenamiento}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>TIPO DE SESIÓN</label><select className="form-select" style={inputStyle} value={formEntrenamiento.Tipo} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Tipo: e.target.value })}><option value="">Seleccionar...</option><option>Fuerza</option><option>Resistencia</option><option>Velocidad</option><option>Técnica</option><option>Táctica</option><option>Recuperación</option><option>Mixta</option><option>Evaluación</option><option>Flash</option></select></div><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formEntrenamiento.Fecha} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Fecha: e.target.value })} required /></div><div className="col-md-6"><label style={labelStyle}>HORA INICIO</label><input type="time" className="form-control" style={inputStyle} value={formEntrenamiento.HoraInicio} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, HoraInicio: e.target.value })} /></div><div className="col-md-6"><label style={labelStyle}>SITIO</label><select className="form-select" style={inputStyle} value={formEntrenamiento.Sitio} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Sitio: e.target.value })}><option value="">Seleccionar...</option><option>Pista Atletica UTP</option><option>Pista Atletica Sta Rosa</option><option>Parque Olaya Herrera</option><option>Casa Profe Maria</option><option>UCAD Villa Olimpica</option><option>Gimnasio</option><option>Otro</option></select></div>
{formEntrenamiento.Sitio === "Otro" && (
  <div className="col-12"><label style={labelStyle}>ESPECIFICAR SITIO</label><input className="form-control" style={inputStyle} placeholder="Escribe el sitio" value={formEntrenamiento.SitioOtro} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, SitioOtro: e.target.value })} /></div>
)}
<div className="col-12">
  <button
    type="button"
    className="btn btn-outline-light btn-sm w-100"
    style={{ borderColor: "#4caf50", color: "#4caf50" }}
    onClick={() => {
      setShowFlashPanel(prev => !prev);
      if (!flashOptions.length) fetchEntrenamientosFlash();
    }}>
    Agregar Entrenamiento Flash
  </button>
</div>
{showFlashPanel && (
  <div className="col-12" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)", borderRadius: 12, padding: 14 }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-green)", marginBottom: 10 }}>Selecciona entrenamientos flash</div>
    {flashOptions.length === 0 ? (
      <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Cargando o sin entrenamientos flash disponibles...</div>
    ) : (
      flashOptions.map(item => {
        const itemId = idFlash(item);
        return (
          <label key={itemId} className="d-flex align-items-start mb-2" style={{ gap: 10, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={!!flashSeleccionados[itemId]}
              onChange={() => toggleFlashSeleccionado(item)}
              style={{ marginTop: 4 }}
            />
            <div>
              <div style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 600 }}>{nombreFlash(item)}</div>
              {item.Descripcion && <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{item.Descripcion.slice(0, 80)}</div>}
            </div>
          </label>
        );
      })
    )}
    <div className="d-flex gap-2 mt-2">
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowFlashPanel(false)}>Cerrar panel</button>
      <button type="button" className="btn btn-sm" style={{ background: "var(--accent-green)", color: "var(--text-primary)" }} onClick={agregarFlashADescripcion}>Agregar seleccionados</button>
    </div>
  </div>
)}
<div className="col-12"><label style={labelStyle}>DESCRIPCIÓN</label><textarea className="form-control" style={inputStyle} rows={3} value={formEntrenamiento.Descripcion} onChange={(e) => setFormEntrenamiento({ ...formEntrenamiento, Descripcion: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => { setShowModalEntrenamiento(false); setEditandoEntrenamiento(null); setShowFlashPanel(false); }}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-green)", color: "var(--text-primary)" }}>{editandoEntrenamiento ? "Guardar Cambios" : "Guardar Entrenamiento"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL CONSULTA ENTRENAMIENTO ── */}
      {showModalConsultaEntrenamiento && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "#4caf50" }}>CONSULTAR ENTRENAMIENTO</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={cerrarModalConsultaEntrenamiento} /></div><div className="modal-body row g-3"><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 8 }}>Tipo</div><div style={{ color: "var(--text-primary)", fontSize: 14, marginBottom: 10 }}>{entrenamientoConsulta?.Tipo || "—"}</div></div><div className="col-md-6"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Fecha</div><div style={{ color: "var(--text-primary)", fontSize: 14 }}>{formatFecha(entrenamientoConsulta?.Fecha)}</div></div><div className="col-md-6"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Sitio</div><div style={{ color: "var(--text-primary)", fontSize: 14 }}>{entrenamientoConsulta?.Sitio || "—"}</div></div><div className="col-md-6"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Hora</div><div style={{ color: "var(--text-primary)", fontSize: 14 }}>{entrenamientoConsulta?.HoraInicio || "—"}</div></div><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Descripción</div><div style={{ color: "#ddd", fontSize: 13, whiteSpace: "pre-line", lineHeight: 1.5, minHeight: 40 }}>{entrenamientoConsulta?.Descripcion || "Sin descripción"}</div></div><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 6 }}>Notas relacionadas</div>{notasPorEntrenamiento[entrenamientoConsulta?.ID_EntrenamientoDiario] === undefined ? (<div style={{ color: "var(--text-muted)", fontSize: 12 }}>Cargando notas...</div>) : (notasPorEntrenamiento[entrenamientoConsulta?.ID_EntrenamientoDiario] || []).length === 0 ? (<div style={{ color: "var(--text-muted)", fontSize: 12 }}>Sin notas asociadas.</div>) : ((notasPorEntrenamiento[entrenamientoConsulta?.ID_EntrenamientoDiario] || []).map((nota) => (<div key={nota.ID_Nota} className="mb-2 p-2 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}><div className="d-flex justify-content-between align-items-start gap-2"><div><div style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 600 }}>{nota.Nombre}</div>{nota.Descripcion && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{nota.Descripcion}</div>}</div><button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "#e35f60" }} onClick={() => handleEliminarNota(nota.ID_Nota, entrenamientoConsulta.ID_EntrenamientoDiario)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button></div></div>)))} </div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalConsultaEntrenamiento}>Cerrar</button><button type="button" className="btn btn-danger" onClick={() => handleEliminarEntrenamiento(entrenamientoConsulta?.ID_EntrenamientoDiario, microSeleccionado?.ID_MicroCiclo || entrenamientoConsulta?.MicroCiclo_FK)}>Eliminar unidad</button></div></div></div></div><div className="modal-backdrop fade show" /></>) }

      {/* ── MODAL CONSULTA CHEQUEO ── */}
      {showModalConsultaChequeo && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "#5b9bd5" }}>CONSULTAR CHEQUEO</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={cerrarModalConsultaChequeo} /></div><div className="modal-body row g-3"><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 8 }}>Tipo</div><div style={{ color: "var(--text-primary)", fontSize: 14, marginBottom: 10 }}>{chequeoConsulta?.Tipo ? chequeoConsulta.Tipo.toUpperCase() : "CHEQUEO"}</div></div><div className="col-md-6"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Fecha</div><div style={{ color: "var(--text-primary)", fontSize: 14 }}>{formatFecha(chequeoConsulta?.Fecha)}</div></div><div className="col-md-6"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Semana</div><div style={{ color: "var(--text-primary)", fontSize: 14 }}>{chequeoConsulta?.SemanaCiclo || "—"}</div></div><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 4 }}>Observaciones</div><div style={{ color: "#ddd", fontSize: 13, whiteSpace: "pre-line", lineHeight: 1.5, minHeight: 40 }}>{chequeoConsulta?.Observaciones || "Sin observaciones"}</div></div><div className="col-12"><div style={{ fontSize: 12, color: "var(--text-primary)", marginBottom: 6 }}>Resultados relacionados</div>{resultadosPorChequeo[chequeoConsulta?.ID_Chequeo] === undefined ? (<div style={{ color: "var(--text-muted)", fontSize: 12 }}>Cargando resultados...</div>) : (resultadosPorChequeo[chequeoConsulta?.ID_Chequeo] || []).length === 0 ? (<div style={{ color: "var(--text-muted)", fontSize: 12 }}>Sin resultados asociados.</div>) : ((resultadosPorChequeo[chequeoConsulta?.ID_Chequeo] || []).map((resultado) => (<div key={resultado.ID_ResultadoChequeo} className="mb-2 p-2 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}><div style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 600 }}>{resultado.Atributo}</div><div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{resultado.Valor}{resultado.Unidad ? ` ${resultado.Unidad}` : ""}</div></div>)))} </div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={cerrarModalConsultaChequeo}>Cerrar</button><button type="button" className="btn btn-danger" onClick={() => handleEliminarChequeo(chequeoConsulta?.ID_Chequeo, microSeleccionado?.ID_MicroCiclo || chequeoConsulta?.MicroCiclo_FK)}>Eliminar unidad</button></div></div></div></div><div className="modal-backdrop fade show" /></>) }

      {/* ── MODAL CHEQUEO ── */}
      {showModalChequeo && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "#5b9bd5" }}>{editandoChequeo && modalChequeoMode === "chequeo" ? "EDITAR CHEQUEO" : "AGREGAR CHEQUEO"}</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => { setShowModalChequeo(false); setEditandoChequeo(null); setModalChequeoMode("chequeo"); setShowFlashPanel(false); }} /></div><form onSubmit={handleSubmitChequeo}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formChequeo.Fecha} onChange={(e) => setFormChequeo({ ...formChequeo, Fecha: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>SEMANA DEL CICLO</label><input type="number" className="form-control" style={inputStyle} min={1} value={formChequeo.SemanaCiclo} onChange={(e) => setFormChequeo({ ...formChequeo, SemanaCiclo: e.target.value })} /></div>
<div className="col-12">
  <button
    type="button"
    className="btn btn-outline-light btn-sm w-100"
    style={{ borderColor: "#5b9bd5", color: "#5b9bd5" }}
    onClick={() => {
      setShowFlashPanel(prev => !prev);
      if (!flashOptions.length) fetchEntrenamientosFlash();
    }}>
    Agregar Entrenamiento Flash
  </button>
</div>
{showFlashPanel && (
  <div className="col-12" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)", borderRadius: 12, padding: 14 }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-blue)", marginBottom: 10 }}>Selecciona entrenamientos flash</div>
    {flashOptions.length === 0 ? (
      <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Cargando o sin entrenamientos flash disponibles...</div>
    ) : (
      flashOptions.map(item => {
        const itemId = idFlash(item);
        return (
          <label key={itemId} className="d-flex align-items-start mb-2" style={{ gap: 10, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={!!flashSeleccionados[itemId]}
              onChange={() => toggleFlashSeleccionado(item)}
              style={{ marginTop: 4 }}
            />
            <div>
              <div style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 600 }}>{nombreFlash(item)}</div>
              {item.Descripcion && <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{item.Descripcion.slice(0, 80)}</div>}
            </div>
          </label>
        );
      })
    )}
    <div className="d-flex gap-2 mt-2">
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowFlashPanel(false)}>Cerrar panel</button>
      <button type="button" className="btn btn-sm" style={{ background: "var(--accent-blue)", color: "#151e2c" }} onClick={agregarFlashADescripcion}>Agregar seleccionados</button>
    </div>
  </div>
)}
<div className="col-12"><label style={labelStyle}>OBSERVACIONES</label><textarea className="form-control" style={inputStyle} rows={4} value={formChequeo.Observaciones} onChange={(e) => setFormChequeo({ ...formChequeo, Observaciones: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => { setShowModalChequeo(false); setEditandoChequeo(null); setModalChequeoMode("chequeo"); setShowFlashPanel(false); }}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-blue)", color: "var(--text-primary)" }}>{editandoChequeo && modalChequeoMode === "chequeo" ? "Guardar Cambios" : "Guardar Chequeo"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL COMPETENCIA ── */}
      {showModalCompetencia && (<><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}><div className="modal-header border-0 pb-0"><div><h5 className="fw-bold mb-0" style={{ color: "#f2b151" }}>{editandoChequeo && modalChequeoMode === "competencia" ? "EDITAR COMPETENCIA" : "AGREGAR COMPETENCIA"}</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Microciclo: <strong style={{ color: "var(--text-primary)" }}>{microSeleccionado?.Nombre}</strong></small></div><button className="btn-close btn-close-white" onClick={() => { setShowModalCompetencia(false); setEditandoChequeo(null); setModalChequeoMode("chequeo"); setShowFlashPanel(false); }} /></div><form onSubmit={handleSubmitCompetencia}><div className="modal-body row g-3"><div className="col-12"><label style={labelStyle}>FECHA *</label><input type="date" className="form-control" style={inputStyle} value={formCompetencia.Fecha} onChange={(e) => setFormCompetencia({ ...formCompetencia, Fecha: e.target.value })} required /></div><div className="col-12"><label style={labelStyle}>SEMANA DEL CICLO</label><input type="number" className="form-control" style={inputStyle} min={1} value={formCompetencia.SemanaCiclo} onChange={(e) => setFormCompetencia({ ...formCompetencia, SemanaCiclo: e.target.value })} /></div>
<div className="col-12">
  <button
    type="button"
    className="btn btn-outline-light btn-sm w-100"
    style={{ borderColor: "#f2b151", color: "#f2b151" }}
    onClick={() => {
      setShowFlashPanel(prev => !prev);
      if (!flashOptions.length) fetchEntrenamientosFlash();
    }}>
    Agregar Entrenamiento Flash
  </button>
</div>
{showFlashPanel && (
  <div className="col-12" style={{ background: "var(--surface-strong)", border: "1px solid var(--surface-border)", borderRadius: 12, padding: 14 }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--accent-warning)", marginBottom: 10 }}>Selecciona entrenamientos flash</div>
    {flashOptions.length === 0 ? (
      <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Cargando o sin entrenamientos flash disponibles...</div>
    ) : (
      flashOptions.map(item => {
        const itemId = idFlash(item);
        return (
          <label key={itemId} className="d-flex align-items-start mb-2" style={{ gap: 10, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={!!flashSeleccionados[itemId]}
              onChange={() => toggleFlashSeleccionado(item)}
              style={{ marginTop: 4 }}
            />
            <div>
              <div style={{ color: "var(--text-primary)", fontSize: 13, fontWeight: 600 }}>{nombreFlash(item)}</div>
              {item.Descripcion && <div style={{ color: "var(--text-muted)", fontSize: 11 }}>{item.Descripcion.slice(0, 80)}</div>}
            </div>
          </label>
        );
      })
    )}
    <div className="d-flex gap-2 mt-2">
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowFlashPanel(false)}>Cerrar panel</button>
      <button type="button" className="btn btn-sm" style={{ background: "var(--accent-warning)", color: "#151e2c" }} onClick={agregarFlashADescripcion}>Agregar seleccionados</button>
    </div>
  </div>
)}
<div className="col-12"><label style={labelStyle}>OBSERVACIONES</label><textarea className="form-control" style={inputStyle} rows={4} value={formCompetencia.Observaciones} onChange={(e) => setFormCompetencia({ ...formCompetencia, Observaciones: e.target.value })} /></div></div><div className="modal-footer border-0"><button type="button" className="btn btn-secondary" onClick={() => { setShowModalCompetencia(false); setEditandoChequeo(null); setModalChequeoMode("chequeo"); setShowFlashPanel(false); }}>Cancelar</button><button type="submit" className="btn" style={{ background: "var(--accent-warning)", color: "var(--text-primary)" }}>{editandoChequeo && modalChequeoMode === "competencia" ? "Guardar Cambios" : "Guardar Competencia"}</button></div></form></div></div></div><div className="modal-backdrop fade show" /></>)}

      {/* ── MODAL NOTAS (Entrenamiento) ── */}
      {showModalNota && (
        <><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}>
          <div className="modal-header border-0 pb-0">
            <div><h5 className="fw-bold mb-0" style={{ color: "#4caf50" }}>NOTAS DEL ENTRENAMIENTO</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>Tipo: <strong style={{ color: "var(--text-primary)" }}>{entrenamientoSeleccionado?.Tipo || "—"}</strong> · {formatFechaCorta(entrenamientoSeleccionado?.Fecha)}</small></div>
            <button className="btn-close btn-close-white" onClick={() => setShowModalNota(false)} />
          </div>
          <div className="modal-body">
            {/* Lista de notas existentes */}
            {(notasPorEntrenamiento[entrenamientoSeleccionado?.ID_EntrenamientoDiario] || []).length === 0 ? (
              <div className="text-center py-2" style={{ fontSize: 12, color: "#7d8fa3" }}>Sin notas aún.</div>
            ) : (
              (notasPorEntrenamiento[entrenamientoSeleccionado?.ID_EntrenamientoDiario] || []).map(nota => (
                <div key={nota.ID_Nota} className="d-flex justify-content-between align-items-start mb-2 p-2 rounded" style={{ background: "var(--surface)", border: "1px solid var(--surface-border)" }}>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--text-primary)", fontWeight: 600 }}>{nota.Nombre}</div>
                    {nota.Descripcion && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{nota.Descripcion}</div>}
                  </div>
                  <button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "#e35f60" }}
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
        <><div className="modal fade show d-block"><div className="modal-dialog"><div className="modal-content text-light" style={{ background: "var(--surface-muted)" }}>
          <div className="modal-header border-0 pb-0">
            <div><h5 className="fw-bold mb-0" style={{ color: "#5b9bd5" }}>RESULTADOS DEL CHEQUEO</h5><small style={{ color: "var(--text-secondary)", fontSize: 11 }}>{formatFechaCorta(chequeoSeleccionado?.Fecha)}{chequeoSeleccionado?.SemanaCiclo && ` · Sem. ${chequeoSeleccionado.SemanaCiclo}`}</small></div>
            <button className="btn-close btn-close-white" onClick={() => setShowModalResultado(false)} />
          </div>
          <div className="modal-body">
            {/* Lista de resultados existentes */}
            {(resultadosPorChequeo[chequeoSeleccionado?.ID_Chequeo] || []).length === 0 ? (
              <div className="text-center py-2" style={{ fontSize: 12, color: "#7d8fa3" }}>Sin resultados aún.</div>
            ) : (
              <table className="table table-dark table-sm mb-3" style={{ fontSize: 12 }}>
                <thead><tr><th>Atributo</th><th>Valor</th><th>Unidad</th><th></th></tr></thead>
                <tbody>
                  {(resultadosPorChequeo[chequeoSeleccionado?.ID_Chequeo] || []).map(r => (
                    <tr key={r.ID_ResultadoChequeo}>
                      <td>{r.Atributo}</td><td>{r.Valor}</td><td>{r.Unidad}</td>
                      <td><button className="btn btn-sm p-0 px-1" style={{ background: "transparent", border: "none", color: "#e35f60" }} onClick={() => handleEliminarResultado(r.ID_ResultadoChequeo, chequeoSeleccionado.ID_Chequeo)}><svg width="11" height="11" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg></button></td>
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

