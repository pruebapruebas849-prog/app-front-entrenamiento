import React from 'react';

function Sidebar({ onMenuClick }) {
  return (
    <div className="col-3 col-md-2 bg-dark text-white p-3">
      <h4 className="text-center mb-4 text-warning">
        🏃‍♂️ App Entrenamiento
      </h4>
      <ul className="nav flex-column">
        <li className="nav-item mb-2">
          <button
            className="btn btn-outline-light w-100 d-flex align-items-center"
            onClick={() => onMenuClick("CrearAtletas")}>
            <span className="me-2">👤</span> Crear Atleta
          </button>
        </li>
        <li className="nav-item mb-2">
          <button
            className="btn btn-outline-light w-100 d-flex align-items-center"
            onClick={() => onMenuClick("analisis")}>
            <span className="me-2">📊</span> Estadísticas
          </button>
        </li>
        <li className="nav-item mb-2">
          <button
            className="btn btn-outline-light w-100 d-flex align-items-center"
            onClick={() => onMenuClick("EntrenamientoFlash")}>
            <span className="me-2">⚡</span> Entrenamiento Flash
          </button>
        </li>
        <li className="nav-item mb-2">
          <button
            className="btn btn-outline-light w-100 d-flex align-items-center"
            onClick={() => onMenuClick("PlanTraining")}>
            <span className="me-2">📅</span> Plan de Entrenamiento
          </button>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;