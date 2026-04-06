import { useEffect, useState } from "react";
import { BASE_URL } from "../../services/api";

function Atletas() {
  const [atletas, setAtletas] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const [showFormModal, setShowFormModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [perfil, setPerfil] = useState(null);

  const DISCIPLINAS = [
    "Velocidad",
    "Pruebas Multiples",
    "Saltador",
    "Fondista",
    "Semi Fondo",
    "Lanzador",
    "Marchista",
  ];

  const CATEGORIAS = [
    "Pre Infantil",
    "Sub 14",
    "Sub 16",
    "Sub 18",
    "Sub 20",
    "Sub 23",
    "Mayores",
    "Master",
  ];

  const [formData, setFormData] = useState({
    ID_Atleta: "",
    Nombre: "",
    Apellido: "",
    Fecha_Nacimiento: "",
    Sexo: "",
    Documento: "",
    Tipo_Documento: "CC",
    Email: "",
    Telefono: "",
    Deporte: "Atletismo",
    Disciplina: "",
    Categoria: "",
    Nivel: "",
    Peso: "",
    Talla: "",
    Observaciones: "",
  });

  // 🔹 GET
  const fetchAtletas = () => {
    fetch(`${BASE_URL}/Atletas/RutaAtletas`)
      .then((res) => res.json())
      .then((data) => setAtletas(data.data));
  };

  useEffect(() => {
    fetchAtletas();
  }, []);

  // 🔹 HANDLE CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // 🔹 CREAR / EDITAR
  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = modoEdicion
      ? `${BASE_URL}/Atletas/RutaAtletas/EditarAtleta/${formData.ID_Atleta}`
      : `${BASE_URL}/Atletas/RutaAtletas/RegistrarAtleta`;

    const method = modoEdicion ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        Peso: formData.Peso ? parseFloat(formData.Peso) : null,
        Talla: formData.Talla ? parseFloat(formData.Talla) : null,
      }),
    });

    fetchAtletas();
    setShowFormModal(false);
    setModoEdicion(false);

    setFormData({
      ID_Atleta: "",
      Nombre: "",
      Apellido: "",
      Fecha_Nacimiento: "",
      Sexo: "",
      Documento: "",
      Tipo_Documento: "CC",
      Email: "",
      Telefono: "",
      Deporte: "Atletismo",
      Disciplina: "",
      Categoria: "",
      Nivel: "",
      Peso: "",
      Talla: "",
      Observaciones: "",
    });
  };

  // 🔹 ELIMINAR
  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar atleta?")) return;

    await fetch(`${BASE_URL}/Atletas/RutaAtletas/${id}`, {
      method: "DELETE",
    });

    fetchAtletas();
  };

  // 🔹 EDITAR
  const handleEdit = (a) => {
    setModoEdicion(true);
    setFormData({ ...a, Deporte: "Atletismo" });
    setShowFormModal(true);
  };

  // 🔹 VER PERFIL
  const handleView = async (id) => {
    const res = await fetch(`${BASE_URL}/Atletas/RutaAtletas/${id}`);
    const data = await res.json();

    setPerfil(data.data);
    setShowModal(true);
  };

  return (
    <div className="container mt-4">
      <h2>Gestión de Atletas</h2>

      <div className="row align-items-center mb-3">
        <div className="col-md-6 mb-2 mb-md-0">
          <input
            className="form-control"
            type="search"
            placeholder="Buscar atleta por nombre, apellido, email o categoría..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="col-md-6 text-md-end">
          <button
            className="btn btn-primary"
            onClick={() => {
              setModoEdicion(false);
              setFormData({
                ID_Atleta: "",
                Nombre: "",
                Apellido: "",
                Fecha_Nacimiento: "",
                Sexo: "",
                Documento: "",
                Tipo_Documento: "CC",
                Email: "",
                Telefono: "",
                Deporte: "Atletismo",
                Disciplina: "",
                Categoria: "",
                Nivel: "",
                Peso: "",
                Talla: "",
                Observaciones: "",
              });
              setShowFormModal(true);
            }}>
            + Nuevo Atleta
          </button>
        </div>
      </div>

      {/* TABLA */}

      {/* TABLA */}
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Apellido</th>
            <th>Email</th>
            <th>Deporte</th>
            <th>Categoría</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {atletas
            .filter((a) => {
              const term = searchTerm.trim().toLowerCase();
              if (!term) return true;
              return [
                a.Nombre,
                a.Apellido,
                a.Email,
                a.Deporte,
                a.Categoria,
                a.Documento,
              ]
                .filter(Boolean)
                .some((value) => value.toString().toLowerCase().includes(term));
            })
            .map((a) => (
            <tr key={a.ID_Atleta}>
              <td>{a.ID_Atleta}</td>
              <td>{a.Nombre}</td>
              <td>{a.Apellido}</td>
              <td>{a.Email}</td>
              <td>{a.Deporte}</td>
              <td>{a.Categoria}</td>
              <td>
                <button
                  className="btn btn-info btn-sm me-2"
                  onClick={() => handleView(a.ID_Atleta)}>
                  Ver
                </button>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => handleEdit(a)}>
                  Editar
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(a.ID_Atleta)}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MODAL FORMULARIO */}
      {showFormModal && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg">
              <div className="modal-content nuevo-atleta">
                <div className="modal-header bg-primary text-white border-0">
                  <div>
                    <h5 className="mb-1">{modoEdicion ? "Editar Atleta" : "Nuevo Atleta"}</h5>
                    <small className="text-light">Registro de atletas</small>
                  </div>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setShowFormModal(false)}></button>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="modal-body">
                    <div className="row gx-4 gy-4">
                      <div className="col-lg-6">
                        <div className="form-panel p-4 h-100">
                          <div className="panel-title mb-3">Datos personales</div>
                          <div className="row g-3">
                            <div className="col-md-6">
                              <label className="form-label">Nombre</label>
                              <input
                                className="form-control"
                                placeholder="Nombre"
                                name="Nombre"
                                value={formData.Nombre}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Apellido</label>
                              <input
                                className="form-control"
                                placeholder="Apellido"
                                name="Apellido"
                                value={formData.Apellido}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Fecha de nacimiento</label>
                              <input
                                type="date"
                                className="form-control"
                                name="Fecha_Nacimiento"
                                value={formData.Fecha_Nacimiento}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Sexo</label>
                              <select
                                className="form-select"
                                name="Sexo"
                                value={formData.Sexo}
                                onChange={handleChange}
                                required>
                                <option value="">Selecciona sexo</option>
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                              </select>
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Documento</label>
                              <input
                                className="form-control"
                                placeholder="Documento"
                                name="Documento"
                                value={formData.Documento}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Email</label>
                              <input
                                type="email"
                                className="form-control"
                                placeholder="Email"
                                name="Email"
                                value={formData.Email}
                                onChange={handleChange}
                                required
                              />
                            </div>
                            <div className="col-12">
                              <label className="form-label">Teléfono</label>
                              <input
                                className="form-control"
                                placeholder="Teléfono"
                                name="Telefono"
                                value={formData.Telefono}
                                onChange={handleChange}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-lg-6">
                        <div className="form-panel p-4 h-100">
                          <div className="panel-title mb-3">Datos de Atletismo</div>
                          <div className="row g-3">
                            <div className="col-12">
                              <label className="form-label">Deporte</label>
                              <input
                                className="form-control"
                                name="Deporte"
                                value={formData.Deporte}
                                disabled
                              />
                            </div>
                            <div className="col-12">
                              <label className="form-label">Disciplina</label>
                              <select
                                className="form-select"
                                name="Disciplina"
                                value={formData.Disciplina}
                                onChange={handleChange}
                                required>
                                <option value="">Selecciona disciplina</option>
                                {DISCIPLINAS.map((disciplina) => (
                                  <option key={disciplina} value={disciplina}>
                                    {disciplina}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-12">
                              <label className="form-label">Categoría</label>
                              <select
                                className="form-select"
                                name="Categoria"
                                value={formData.Categoria}
                                onChange={handleChange}
                                required>
                                <option value="">Selecciona categoría</option>
                                {CATEGORIAS.map((categoria) => (
                                  <option key={categoria} value={categoria}>
                                    {categoria}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Nivel</label>
                              <input
                                className="form-control"
                                placeholder="Nivel"
                                name="Nivel"
                                value={formData.Nivel}
                                onChange={handleChange}
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Peso (kg)</label>
                              <input
                                type="number"
                                className="form-control"
                                placeholder="Peso"
                                name="Peso"
                                value={formData.Peso}
                                onChange={handleChange}
                              />
                            </div>
                            <div className="col-md-6">
                              <label className="form-label">Talla (cm)</label>
                              <input
                                type="number"
                                className="form-control"
                                placeholder="Talla"
                                name="Talla"
                                value={formData.Talla}
                                onChange={handleChange}
                              />
                            </div>
                            <div className="col-12">
                              <label className="form-label">Observaciones</label>
                              <textarea
                                className="form-control"
                                placeholder="Observaciones"
                                name="Observaciones"
                                value={formData.Observaciones}
                                onChange={handleChange}
                                rows={4}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer border-0 justify-content-between">
                    <button
                      type="button"
                      className="btn btn-secondary px-4"
                      onClick={() => setShowFormModal(false)}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary px-4">
                      {modoEdicion ? "Actualizar" : "Guardar"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show"></div>
        </>
      )}

      {/* MODAL PERFIL */}
      {showModal && perfil && (
        <>
          <div className="modal fade show d-block">
            <div className="modal-dialog modal-lg">
              <div className="modal-content bg-dark text-light">
                <div className="modal-header border-0">
                  <h5>PERFIL DEL ATLETA</h5>
                  <button
                    className="btn-close btn-close-white"
                    onClick={() => setShowModal(false)}></button>
                </div>

                <div className="modal-body">
                  <h4>
                    {perfil.Nombre} {perfil.Apellido}
                  </h4>
                  <p>
                    {perfil.Deporte} - {perfil.Disciplina}
                  </p>

                  <div className="row text-center">
                    <div className="col">
                      Peso
                      <br />
                      <b>{perfil.Peso}</b>
                    </div>
                    <div className="col">
                      Talla
                      <br />
                      <b>{perfil.Talla}</b>
                    </div>
                    <div className="col">
                      Categoría
                      <br />
                      <b>{perfil.Categoria}</b>
                    </div>
                    <div className="col">
                      Nivel
                      <br />
                      <b>{perfil.Nivel}</b>
                    </div>
                  </div>

                  <hr />

                  <p>
                    <b>Email:</b> {perfil.Email}
                  </p>
                  <p>
                    <b>Teléfono:</b> {perfil.Telefono}
                  </p>
                  <p>
                    <b>Observaciones:</b> {perfil.Observaciones}
                  </p>
                </div>

                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}>
                    Cerrar
                  </button>
                  <button
                    className="btn btn-warning"
                    onClick={() => {
                      setShowModal(false);
                      handleEdit(perfil);
                    }}>
                    Editar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default Atletas;
