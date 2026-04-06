import { useState } from "react";
import CrearAtletas from "../components/admin/CrearAtletas";
import PlanEntrenamiento from "../components/admin/PlanEntrenamiento";
import AnalisisDatos from "../components/admin/AnalisisDatos";
import EntrenamientoFlash from "../components/admin/EntrenamientoFlash";
import Sidebar from "../components/common/Sidebar";

function DashboardAdmin() {
  const [contenido, setContenido] = useState(<center><h4>Bienvenida!! Maria Eugenia</h4></center>);

  const handleMenuClick = (opcion) => {
    switch (opcion) {
      case "CrearAtletas":
        setContenido(<CrearAtletas />);
        break;
      case "analisis":
        setContenido(<AnalisisDatos />);
        break;
      case "EntrenamientoFlash":
        setContenido(<EntrenamientoFlash />);
        break;
      case "PlanTraining":
        setContenido(<PlanEntrenamiento />);
        break;
      default:
        setContenido(<h4>Bienvenido al sistema</h4>);
    }
  };

  return (
    <div className="container-fluid vh-100">
      <div className="row h-100">
        <Sidebar onMenuClick={handleMenuClick} />
        <div className="col-9 col-md-10 p-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <div>{contenido}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardAdmin;