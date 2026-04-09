import { useEffect, useState } from "react";
import api from "../api/api";
import "../Dashboard.css";
import Layout from "../components/Layout";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

const COLORES = {
  pendiente:  { bg: "#f39c12", text: "white" },
  en_proceso: { bg: "#2980b9", text: "white" },
  finalizada: { bg: "#27ae60", text: "white" }
};

function obtenerLunes() {
  const hoy = new Date();
  const dia = hoy.getDay();
  const diff = dia === 0 ? -6 : 1 - dia;
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + diff);
  return lunes;
}

function formatFecha(date) {
  return date.toISOString().split("T")[0];
}

function Dashboard() {
  const [data, setData] = useState({});
  const [citasSemana, setCitasSemana] = useState([]);
  const [semanaOffset, setSemanaOffset] = useState(0);

  useEffect(() => {
    cargar();
    cargarSemana();
  }, [semanaOffset]);

  const cargar = async () => {
    const res = await api.get("/dashboard");
    setData(res.data);
  };

 const cargarSemana = async () => {
  const res = await api.get("/dashboard/semana");
  setCitasSemana(Array.isArray(res.data) ? res.data : []);
};

  // Calcular los 7 días de la semana actual
  const lunes = obtenerLunes();
  lunes.setDate(lunes.getDate() + semanaOffset * 7);

  const diasSemana = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(lunes);
    d.setDate(lunes.getDate() + i);
    return d;
  });

  const citasDelDia = (fecha) => {
    const fechaStr = formatFecha(fecha);
    return citasSemana.filter(c => c.fecha === fechaStr);
  };

  const ingresosDelDia = (fecha) => {
    return citasDelDia(fecha).reduce((sum, c) => sum + parseFloat(c.coste || 0), 0);
  };

  const hoyStr = formatFecha(new Date());

  return (
    <Layout>
      <div className="dashboard">
        <h1>Dashboard</h1>

        {/* Tarjetas de estadísticas */}
        <div className="cards">
          <div className="card"><h3>Clientes</h3><p>{data.clientes}</p></div>
          <div className="card"><h3>Vehículos</h3><p>{data.vehiculos}</p></div>
          <div className="card"><h3>Citas</h3><p>{data.citas}</p></div>
          <div className="card"><h3>Citas hoy</h3><p>{data.citas_hoy}</p></div>
          <div className="card"><h3>Ingresos</h3><p>{data.ingresos}€</p></div>
        </div>

        {/* Calendario semanal */}
        <div style={{ marginTop: "30px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "16px" }}>
            <button onClick={() => setSemanaOffset(o => o - 1)}>← Semana anterior</button>
            <h2 style={{ margin: 0 }}>
              {formatFecha(diasSemana[0])} — {formatFecha(diasSemana[6])}
            </h2>
            <button onClick={() => setSemanaOffset(o => o + 1)}>Semana siguiente →</button>
            {semanaOffset !== 0 && (
              <button onClick={() => setSemanaOffset(0)}>Hoy</button>
            )}
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "8px"
          }}>
            {diasSemana.map((dia, i) => {
              const fechaStr = formatFecha(dia);
              const esHoy = fechaStr === hoyStr;
              const citas = citasDelDia(dia);
              const ingresos = ingresosDelDia(dia);

              return (
                <div key={i} style={{
                  border: esHoy ? "2px solid #3498db" : "1px solid #444",
                  borderRadius: "8px",
                  padding: "10px",
                  background: esHoy ? "#1a2a3a" : "#1e1e1e",
                  minHeight: "150px"
                }}>
                  <div style={{ fontWeight: "bold", marginBottom: "4px", color: esHoy ? "#3498db" : "white" }}>
                    {DIAS[i]}
                  </div>
                  <div style={{ fontSize: "12px", color: "#aaa", marginBottom: "8px" }}>
                    {dia.getDate()}/{dia.getMonth() + 1}
                  </div>

                  {citas.length === 0 ? (
                    <p style={{ fontSize: "11px", color: "#666" }}>Sin citas</p>
                  ) : (
                    citas.map(c => (
  <div key={c.id_cita} style={{
    background: COLORES[c.estado]?.bg || "#555",
    color: COLORES[c.estado]?.text || "white",
    borderRadius: "4px",
    padding: "4px 6px",
    marginBottom: "4px",
    fontSize: "11px"
  }}>
    <div style={{ fontWeight: "bold" }}>{c.hora.slice(0, 5)}</div>
    <div>{c.nombre}</div>
  </div>
))
                  )}

                  {citas.length > 0 && (
                    <div style={{
                      marginTop: "6px",
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: "#27ae60",
                      borderTop: "1px solid #444",
                      paddingTop: "4px"
                    }}>
                      Total: {ingresos.toFixed(2)}€
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Leyenda */}
          <div style={{ display: "flex", gap: "16px", marginTop: "12px", fontSize: "12px" }}>
            <span><span style={{ background: "#f39c12", borderRadius: "3px", padding: "2px 8px" }}>&nbsp;</span> Pendiente</span>
            <span><span style={{ background: "#2980b9", borderRadius: "3px", padding: "2px 8px" }}>&nbsp;</span> En proceso</span>
            <span><span style={{ background: "#27ae60", borderRadius: "3px", padding: "2px 8px" }}>&nbsp;</span> Finalizada</span>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;