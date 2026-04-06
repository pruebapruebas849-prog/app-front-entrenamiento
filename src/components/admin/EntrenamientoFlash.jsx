import { useEffect, useState } from "react";
import { BASE_URL } from "../../services/api";

const BASE_URL_ENTRENAMIENTO = `${BASE_URL}/EntrenamientoFlash/RutaEntrenamientoFlash`;

const CATEGORIAS = [
  { label: "Fuerza", color: "#c8622a", bg: "#2a1200" },
  { label: "Resistencia", color: "#4a9fd4", bg: "#0a1e35" },
  { label: "Velocidad", color: "#e8a020", bg: "#2e1e00" },
  { label: "Técnica", color: "#3abf7a", bg: "#0a2218" },
  { label: "Flexibilidad", color: "#b06ad4", bg: "#1e0a30" },
  { label: "Coordinación", color: "#d4a040", bg: "#261800" },
  { label: "Mixta", color: "#9aa4b48aa", bg: "#162034" },
  { label: "Recuperación", color: "#40c8c8", bg: "#0a2222" },
  { label: "Evaluación", color: "#d46060", bg: "#220a0a" },
];

const getCat = (label) =>
  CATEGORIAS.find((c) => c.label === label) || { color: "#8594a8", bg: "#172032" };

const ICONOS = {
  Fuerza:
    "M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 6.29 4.86 2 9.14l.72.72L1 11.57 2.43 13l1.43-1.43 6.65 6.65L8.57 19.71l1.43 1.43 1.43-1.43.72.71L14.29 22l1.43-1.43-.72-.71 4.29-4.29.71.71 1.43-1.42-.71-.72 1.43-1.43z",
  Resistencia:
    "M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z",
  Velocidad: "M21 3L3 10.53v.98l6.84 2.65L12.48 21h.98L21 3z",
  Técnica:
    "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z",
  Flexibilidad:
    "M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-5.1 15.86l2.1-9.16 2.55 2.56v6.6h2v-8l-2.6-2.55.72-3.54c1.73 2.04 4.3 3.3 7.18 3.3v-2c-2.38 0-4.43-1.17-5.7-2.94L13.9 4.65c-.41-.6-1.07-.95-1.8-.95-.28 0-.54.05-.79.13L5.5 6.29v5.71h2V7.67l2.12-.79L7.5 16.24l-4.84-.95-.38 1.97 5.11 1.08z",
  Coordinación:
    "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z",
  Mixta:
    "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z",
  Recuperación:
    "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z",
  Evaluación:
    "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14l-5-5 1.41-1.41L12 14.17l7.59-7.59L21 8l-9 9z",
};

const formVacio = { Nombre: "", Descripcion: "", Duracion: "", Categoria: "" };

export default function EntrenamientoFlash() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState(formVacio);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCat, setFiltroCat] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [vista, setVista] = useState("cards");

  const fetch_ = async (url, opts) => fetch(url, opts);

  const cargar = async () => {
    setLoading(true);
    try {
      const r = await fetch_(BASE_URL_ENTRENAMIENTO);
      const d = await r.json();
      setEntrenamientos(d.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirNuevo = () => {
    setEditando(null);
    setFormData(formVacio);
    setShowModal(true);
  };
  const abrirEditar = (x) => {
    setEditando(x);
    setFormData({
      Nombre: x.Nombre || "",
      Descripcion: x.Descripcion || "",
      Duracion: x.Duracion || "",
      Categoria: x.Categoria || "",
    });
    setShowModal(true);
  };
  const cerrarModal = () => {
    setShowModal(false);
    setEditando(null);
    setFormData(formVacio);
  };
  const onChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const obtenerId = (item) =>
    item.id ?? item.ID ?? item.ID_EntrenamientoFlash ?? item.ID_Entrenamiento ?? item.ID_EntrenamientoDiario;

  const guardar = async (e) => {
    e.preventDefault();
    if (!formData.Nombre.trim()) {
      alert("El nombre es obligatorio");
      return;
    }
    setGuardando(true);
    try {
      const id = editando ? obtenerId(editando) : null;
      const url = editando
        ? `${BASE_URL_ENTRENAMIENTO}/EditarEntrenamientoFlash/${id}`
        : `${BASE_URL_ENTRENAMIENTO}/AgregarEntrenamientoFlash`;
      const r = await fetch_(url, {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => null);
        alert(d?.error || d?.message || "No se pudo guardar el entrenamiento flash");
        return;
      }
      await cargar();
      cerrarModal();
    } catch (e) {
      console.error(e);
      alert("Error de conexión al guardar el entrenamiento flash");
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar este entrenamiento flash?")) return;
    try {
      await fetch_(`${BASE_URL_ENTRENAMIENTO}/${id}`, { method: "DELETE" });
      cargar();
    } catch (e) {
      console.error(e);
      alert("Error al eliminar el entrenamiento flash");
    }
  };

  const filtrados = entrenamientos.filter((e) => {
    const q = busqueda.toLowerCase();
    return (
      (!q ||
        e.Nombre?.toLowerCase().includes(q) ||
        e.Categoria?.toLowerCase().includes(q)) &&
      (!filtroCat || e.Categoria === filtroCat)
    );
  });

  const totalMin = entrenamientos.reduce(
    (s, e) => s + (Number(e.Duracion) || 0),
    0,
  );
  const catTop = entrenamientos.length
    ? Object.entries(
        entrenamientos.reduce((a, e) => {
          if (e.Categoria) a[e.Categoria] = (a[e.Categoria] || 0) + 1;
          return a;
        }, {}),
      ).sort((a, b) => b[1] - a[1])[0]?.[0] || "—"
    : "—";

  /* ── estilos comunes ── */
  const inp = {
    background: "var(--surface-strong)",
    border: "1px solid var(--surface-border)",
    color: "var(--text-primary)",
    borderRadius: 7,
    outline: "none",
  };
  const lbl = {
    fontSize: 10,
    color: "var(--text-muted)",
    fontWeight: 700,
    letterSpacing: 1,
    display: "block",
    marginBottom: 5,
  };
  const btnIco = (danger) => ({
    background: danger ? "var(--surface)" : "var(--surface-strong)",
    border: "1px solid var(--surface-border)",
    color: danger ? "var(--accent-danger)" : "var(--text-muted)",
    borderRadius: 6,
    width: 30,
    height: 30,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  });

  return (
    <div
      style={{
        background: "#121a24",
        minHeight: "100vh",
        color: "#ddd",
        padding: "28px 30px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}>
      {/* ── HEADER ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 26,
        }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 46,
              height: 46,
              background: "linear-gradient(135deg,#d97706,#a02808)",
              borderRadius: 11,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
            <svg width="22" height="22" fill="#fff" viewBox="0 0 24 24">
              <path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.81 6-4.72 7.28L13 17v5h5l-1.22-1.22C19.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.95 2.55 2 6.82 2 12c0 3.76 2.09 7.07 5.22 8.78L6 22h5V2.05z" />
            </svg>
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 19,
                fontWeight: 800,
                color: "var(--text-primary)",
                letterSpacing: 0.2,
              }}>
              Entrenamientos Flash
            </h1>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
              {entrenamientos.length} sesiones registradas
            </p>
          </div>
        </div>
        <button
          onClick={abrirNuevo}
          style={{
            background: "var(--accent-warning)",
            color: "#fff",
            border: "none",
            borderRadius: 9,
            padding: "10px 20px",
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}>
          <svg width="14" height="14" fill="#fff" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
          Nuevo Flash
        </button>
      </div>

      {/* ── STATS ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 12,
          marginBottom: 22,
        }}>
        {[
          {
            lbl: "SESIONES",
            val: entrenamientos.length,
            unit: "registros",
            color: "#d97706",
          },
          {
            lbl: "TIEMPO TOTAL",
            val: `${totalMin}`,
            unit: "minutos acumulados",
            color: "#e8a020",
          },
          {
            lbl: "CATEGORÍA TOP",
            val: catTop,
            unit: "más usada",
            color: "#3abf7a",
          },
        ].map((s) => (
          <div
            key={s.lbl}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--surface-border)",
              borderRadius: 10,
              padding: "14px 18px",
            }}>
            <div
              style={{
                fontSize: 10,
                color: "var(--text-secondary)",
                fontWeight: 700,
                letterSpacing: 1,
                marginBottom: 6,
              }}>
              {s.lbl}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: s.color,
                lineHeight: 1,
              }}>
              {s.val}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 5 }}>
              {s.unit}
            </div>
          </div>
        ))}
      </div>

      {/* ── FILTROS ── */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 18,
          alignItems: "center",
          flexWrap: "wrap",
        }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <svg
            style={{
              position: "absolute",
              left: 11,
              top: "50%",
              transform: "translateY(-50%)",
              opacity: 0.35,
              pointerEvents: "none",
            }}
            width="13"
            height="13"
            fill="#fff"
            viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
          <input
            style={{
              ...inp,
              width: "100%",
              padding: "9px 12px 9px 34px",
              fontSize: 13,
              boxSizing: "border-box",
            }}
            placeholder="Buscar por nombre o categoría..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <select
          style={{ ...inp, padding: "9px 12px", fontSize: 13, minWidth: 170 }}
          value={filtroCat}
          onChange={(e) => setFiltroCat(e.target.value)}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => (
            <option key={c.label}>{c.label}</option>
          ))}
        </select>
        <div
          style={{
            display: "flex",
            background: "var(--surface)",
            border: "1px solid var(--surface-border)",
            borderRadius: 8,
            overflow: "hidden",
          }}>
          {["cards", "tabla"].map((v) => (
            <button
              key={v}
              onClick={() => setVista(v)}
              style={{
                background: vista === v ? "var(--surface-strong)" : "transparent",
                border: "none",
                color: vista === v ? "var(--text-primary)" : "var(--text-secondary)",
                padding: "8px 15px",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 600,
              }}>
              {v === "cards" ? "Tarjetas" : "Tabla"}
            </button>
          ))}
        </div>
      </div>

      {/* ── CONTENIDO ── */}
      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: 70,
            color: "#23324a",
            fontSize: 14,
          }}>
          Cargando entrenamientos...
        </div>
      ) : filtrados.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: 70,
            color: "#23334c",
            border: "1px dashed #1e1e1e",
            borderRadius: 14,
            fontSize: 14,
          }}>
          {busqueda || filtroCat
            ? "Sin resultados para los filtros aplicados."
            : "No hay entrenamientos flash. Crea el primero con el botón de arriba."}
        </div>
      ) : vista === "cards" ? (
        /* CARDS */
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(265px,1fr))",
            gap: 14,
          }}>
          {filtrados.map((item) => {
            const cat = getCat(item.Categoria);
            const icon = ICONOS[item.Categoria] || ICONOS.Mixta;
            return (
              <div
                key={obtenerId(item)}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--surface-border)",
                  borderRadius: 13,
                  padding: "16px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 11,
                  transition: "border-color .15s, transform .1s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#2e2e2e";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--surface-border)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}>
                {/* fila superior */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      gap: 11,
                      alignItems: "flex-start",
                    }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        background: cat.bg,
                        border: `1px solid ${cat.color}33`,
                        borderRadius: 9,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}>
                      <svg
                        width="18"
                        height="18"
                        fill={cat.color}
                        viewBox="0 0 24 24">
                        <path d={icon} />
                      </svg>
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          lineHeight: 1.25,
                        }}>
                        {item.Nombre}
                      </div>
                      {item.Categoria && (
                        <span
                          style={{
                            display: "inline-block",
                            marginTop: 5,
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: 0.8,
                            color: cat.color,
                            background: cat.bg,
                            border: `1px solid ${cat.color}33`,
                            borderRadius: 4,
                            padding: "2px 8px",
                          }}>
                          {item.Categoria.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                    <button
                      style={btnIco(false)}
                      onClick={() => abrirEditar(item)}>
                      <svg
                        width="12"
                        height="12"
                        fill="currentColor"
                        viewBox="0 0 24 24">
                        <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                      </svg>
                    </button>
                    <button
                      style={btnIco(true)}
                      onClick={() => eliminar(obtenerId(item))}>
                      <svg
                        width="12"
                        height="12"
                        fill="currentColor"
                        viewBox="0 0 24 24">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* descripción */}
                {item.Descripcion && (
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      color: "var(--text-secondary)",
                      lineHeight: 1.55,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}>
                    {item.Descripcion}
                  </p>
                )}

                {/* footer */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 10,
                    borderTop: "1px solid var(--surface-border)",
                    marginTop: "auto",
                  }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <svg width="13" height="13" fill="var(--text-muted)" viewBox="0 0 24 24">
                      <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" />
                    </svg>
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: item.Duracion ? 600 : 400,
                        color: item.Duracion ? "var(--accent-warning)" : "var(--text-muted)",
                      }}>
                      {item.Duracion ? `${item.Duracion} min` : "Sin duración"}
                    </span>
                  </div>
                  <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                    #{obtenerId(item)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLA */
        <div
          style={{
            background: "#141414",
            border: "1px solid #1e1e1e",
            borderRadius: 12,
            overflow: "hidden",
          }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1.3fr 90px 2fr 80px",
              padding: "9px 18px",
              background: "#101010",
              borderBottom: "1px solid #172032",
            }}>
            {["NOMBRE", "CATEGORÍA", "DURACIÓN", "DESCRIPCIÓN", ""].map(
              (h, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 10,
                    color: "#383838",
                    fontWeight: 700,
                    letterSpacing: 1,
                  }}>
                  {h}
                </div>
              ),
            )}
          </div>
          {filtrados.map((item, idx) => {
            const cat = getCat(item.Categoria);
            return (
              <div
                key={obtenerId(item)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1.3fr 90px 2fr 80px",
                  padding: "11px 18px",
                  borderTop: idx === 0 ? "none" : "1px solid var(--surface-border)",
                  alignItems: "center",
                  background: idx % 2 === 0 ? "var(--surface)" : "var(--surface-strong)",
                }}>
                <div
                  style={{ fontWeight: 600, fontSize: 13, color: "#e0e0e0" }}>
                  {item.Nombre}
                </div>
                <div>
                  {item.Categoria ? (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: 0.6,
                        color: cat.color,
                        background: cat.bg,
                        border: `1px solid ${cat.color}33`,
                        borderRadius: 4,
                        padding: "2px 8px",
                      }}>
                      {item.Categoria.toUpperCase()}
                    </span>
                  ) : (
                    <span style={{ color: "var(--text-muted)" }}>—</span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: item.Duracion ? 600 : 400,
                    color: item.Duracion ? "var(--accent-warning)" : "var(--text-muted)",
                  }}>
                  {item.Duracion ? `${item.Duracion} min` : "—"}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#404040",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    paddingRight: 12,
                  }}>
                  {item.Descripcion || "—"}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    justifyContent: "flex-end",
                  }}>
                  <button
                    style={btnIco(false)}
                    onClick={() => abrirEditar(item)}>
                    <svg
                      width="11"
                      height="11"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                    </svg>
                  </button>
                  <button
                    style={btnIco(true)}
                    onClick={() => eliminar(obtenerId(item))}>
                    <svg
                      width="11"
                      height="11"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL ── */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}>
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--surface-border)",
              borderRadius: 15,
              width: "100%",
              maxWidth: 450,
              padding: "26px 28px",
              position: "relative",
            }}>
            {/* barra acento */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: "var(--accent-warning)",
                borderRadius: "15px 15px 0 0",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 22,
              }}>
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 14,
                    fontWeight: 800,
                    color: "#eee",
                    letterSpacing: 0.5,
                  }}>
                  {editando ? "EDITAR ENTRENAMIENTO" : "NUEVO ENTRENAMIENTO"}
                </h3>
                {editando && (
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--text-muted)" }}>
                    ID: {obtenerId(editando)}
                  </p>
                )}
              </div>
              <button
                onClick={cerrarModal}
                style={{
                  background: "var(--surface-strong)",
                  border: "1px solid var(--surface-border)",
                  color: "var(--text-muted)",
                  borderRadius: 6,
                  width: 30,
                  height: 30,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                }}>
                ×
              </button>
            </div>

            <form onSubmit={guardar}>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 15 }}>
                {/* Nombre */}
                <div>
                  <label style={lbl}>NOMBRE *</label>
                  <input
                    style={{
                      ...inp,
                      width: "100%",
                      padding: "10px 13px",
                      fontSize: 13,
                      boxSizing: "border-box",
                    }}
                    name="Nombre"
                    placeholder="Ej: Sprint 4x10 metros"
                    value={formData.Nombre}
                    onChange={onChange}
                    required
                  />
                </div>

                {/* Categoría + Duración */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}>
                  <div>
                    <label style={lbl}>CATEGORÍA</label>
                    <select
                      style={{
                        ...inp,
                        width: "100%",
                        padding: "10px 13px",
                        fontSize: 13,
                      }}
                      name="Categoria"
                      value={formData.Categoria}
                      onChange={onChange}>
                      <option value="">Sin categoría</option>
                      {CATEGORIAS.map((c) => (
                        <option key={c.label}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>DURACIÓN (min)</label>
                    <input
                      type="number"
                      style={{
                        ...inp,
                        width: "100%",
                        padding: "10px 13px",
                        fontSize: 13,
                        boxSizing: "border-box",
                      }}
                      name="Duracion"
                      placeholder="Ej: 30"
                      min={1}
                      value={formData.Duracion}
                      onChange={onChange}
                    />
                  </div>
                </div>

                {/* Preview categoría */}
                {formData.Categoria &&
                  (() => {
                    const c = getCat(formData.Categoria);
                    return (
                      <div
                        style={{
                          background: c.bg,
                          border: `1px solid ${c.color}30`,
                          borderRadius: 8,
                          padding: "8px 13px",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}>
                        <svg
                          width="14"
                          height="14"
                          fill={c.color}
                          viewBox="0 0 24 24">
                          <path
                            d={ICONOS[formData.Categoria] || ICONOS.Mixta}
                          />
                        </svg>
                        <span
                          style={{
                            fontSize: 12,
                            color: c.color,
                            fontWeight: 700,
                          }}>
                          {formData.Categoria}
                        </span>
                      </div>
                    );
                  })()}

                {/* Descripción */}
                <div>
                  <label style={lbl}>DESCRIPCIÓN</label>
                  <textarea
                    style={{
                      ...inp,
                      width: "100%",
                      padding: "10px 13px",
                      fontSize: 13,
                      resize: "vertical",
                      boxSizing: "border-box",
                    }}
                    name="Descripcion"
                    rows={3}
                    placeholder="Descripción del entrenamiento flash..."
                    value={formData.Descripcion}
                    onChange={onChange}
                  />
                </div>

                {/* Botones */}
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    justifyContent: "flex-end",
                    marginTop: 4,
                  }}>
                  <button
                    type="button"
                    onClick={cerrarModal}
                    style={{
                      background: "transparent",
                      border: "1px solid var(--surface-border)",
                      color: "var(--text-muted)",
                      borderRadius: 8,
                      padding: "9px 18px",
                      fontSize: 13,
                      cursor: "pointer",
                    }}>
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    style={{
                      background: "var(--accent-warning)",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      padding: "9px 22px",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: guardando ? "not-allowed" : "pointer",
                      opacity: guardando ? 0.7 : 1,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}>
                    {guardando ? (
                      "Guardando..."
                    ) : (
                      <>
                        <svg
                          width="13"
                          height="13"
                          fill="#fff"
                          viewBox="0 0 24 24">
                          <path d="M17 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm2 16H5V5h11.17L19 7.83V19zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zM6 6h9v4H6z" />
                        </svg>
                        {editando ? "Guardar Cambios" : "Crear Entrenamiento"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


