import { useEffect, useState } from "react";
import api from "../api/api";
import Layout from "../components/Layout";

function Citas() {
  const [citas, setCitas] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [id_cliente, setIdCliente] = useState("");
  const [id_vehiculo, setIdVehiculo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [estado, setEstado] = useState("pendiente");
  const [descripcion, setDescripcion] = useState("");
  const [mano_obra, setManoObra] = useState("");
  const [piezas, setPiezas] = useState("");
  const [otros, setOtros] = useState("");
  const [busqueda, setBusqueda] = useState("");

  const cargarCitas = async () => {
    const res = await api.get("/citas");
    setCitas(Array.isArray(res.data) ? res.data : []);
  };

  const cargarVehiculos = async () => {
    try {
      const res = await api.get("/vehiculos");
      setVehiculos(res.data);
    } catch (e) {
      console.error("Error cargando vehiculos:", e);
    }
  };

  useEffect(() => {
    cargarCitas();
    cargarVehiculos();
  }, []);

  const totalConIVA = (mo, pi, ot) => {
    const subtotal = (parseFloat(mo) || 0) + (parseFloat(pi) || 0) + (parseFloat(ot) || 0);
    return (subtotal * 1.21).toFixed(2);
  };

  const crearCita = async () => {
    await api.post("/citas", {
      id_cliente,
      id_vehiculo,
      fecha,
      hora,
      estado,
      descripcion,
      mano_obra: parseFloat(mano_obra) || 0,
      piezas:    parseFloat(piezas)    || 0,
      otros:     parseFloat(otros)     || 0,
    });
    cargarCitas();
  };

  const eliminarCita = async (id) => {
    await api.delete("/citas/" + id);
    cargarCitas();
  };

  const actualizarEstado = async (id, nuevoEstado) => {
    await api.post("/citas/update/" + id, { estado: nuevoEstado });
    cargarCitas();
  };

  const actualizarDesglose = async (id, campo, valor, cita) => {
    const nuevoDesglose = {
      mano_obra: parseFloat(campo === "mano_obra" ? valor : cita.mano_obra) || 0,
      piezas:    parseFloat(campo === "piezas"    ? valor : cita.piezas)    || 0,
      otros:     parseFloat(campo === "otros"     ? valor : cita.otros)     || 0,
    };
    await api.post("/citas/desglose/" + id, nuevoDesglose);
    cargarCitas();
  };

  const subirPDF = async (id, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await api.post("/citas/upload/" + id, formData);
    cargarCitas();
  };

  const citasFiltradas = citas.filter((c) => {
    const texto = busqueda.toLowerCase();
    return (
      c.nombre?.toLowerCase().includes(texto) ||
      c.marca?.toLowerCase().includes(texto) ||
      c.modelo?.toLowerCase().includes(texto) ||
      c.matricula?.toLowerCase().includes(texto) ||
      c.fecha?.includes(texto) ||
      c.estado?.toLowerCase().includes(texto) ||
      c.descripcion?.toLowerCase().includes(texto)
    );
  });

  const baseURL = import.meta.env.VITE_API_URL || "http://localhost/taller-manager/api";

  return (
    <Layout>
      <h1>Citas</h1>

      <h2>Nueva cita</h2>
      <select
        onChange={(e) => {
          const vehiculo = vehiculos.find((v) => v.id_vehiculo == e.target.value);
          setIdVehiculo(e.target.value);
          if (vehiculo) setIdCliente(vehiculo.id_cliente);
        }}
      >
        <option value="">Seleccionar vehiculo</option>
        {Array.isArray(vehiculos) &&
          vehiculos.map((v) => (
            <option key={v.id_vehiculo} value={v.id_vehiculo}>
              {v.marca} {v.modelo} - {v.matricula}
            </option>
          ))}
      </select>
      <br /><br />
      <input type="date" onChange={(e) => setFecha(e.target.value)} />
      <br /><br />
      <input type="time" onChange={(e) => setHora(e.target.value)} />
      <br /><br />
      <input placeholder="Descripcion" onChange={(e) => setDescripcion(e.target.value)} />
      <br /><br />
      <input
        type="number"
        placeholder="Mano de obra (euros)"
        value={mano_obra}
        onChange={(e) => setManoObra(e.target.value)}
      />
      <br /><br />
      <input
        type="number"
        placeholder="Piezas / Recambios (euros)"
        value={piezas}
        onChange={(e) => setPiezas(e.target.value)}
      />
      <br /><br />
      <input
        type="number"
        placeholder="Otros conceptos (euros)"
        value={otros}
        onChange={(e) => setOtros(e.target.value)}
      />
      <br /><br />
      <p style={{ fontWeight: "bold" }}>
        Total con IVA (21%): {totalConIVA(mano_obra, piezas, otros)}€
      </p>
      <button onClick={crearCita}>Crear cita</button>

      <h2>Lista de citas</h2>
      <input
        type="text"
        placeholder="Buscar por cliente, vehiculo, fecha, estado..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        style={{ width: "100%", padding: "8px", marginBottom: "12px", boxSizing: "border-box" }}
      />

      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>Vehiculo</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Estado</th>
            <th>Descripcion</th>
            <th>Mano obra (euros)</th>
            <th>Piezas (euros)</th>
            <th>Otros (euros)</th>
            <th>Total con IVA</th>
            <th>Presupuesto PDF</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {citasFiltradas.map((c) => (
            <tr key={c.id_cita}>
              <td>{c.id_cita}</td>
              <td>
                {c.marca} {c.modelo} - {c.matricula}
                <br />
                {c.nombre}
              </td>
              <td>{c.fecha}</td>
              <td>{c.hora}</td>
              <td>
                <select
                  value={c.estado}
                  onChange={(e) => actualizarEstado(c.id_cita, e.target.value)}
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En proceso</option>
                  <option value="finalizada">Finalizada</option>
                </select>
              </td>
              <td>{c.descripcion}</td>
              <td>
                <input
                  type="number"
                  defaultValue={c.mano_obra}
                  style={{ width: "80px" }}
                  onBlur={(e) => actualizarDesglose(c.id_cita, "mano_obra", e.target.value, c)}
                />
              </td>
              <td>
                <input
                  type="number"
                  defaultValue={c.piezas}
                  style={{ width: "80px" }}
                  onBlur={(e) => actualizarDesglose(c.id_cita, "piezas", e.target.value, c)}
                />
              </td>
              <td>
                <input
                  type="number"
                  defaultValue={c.otros}
                  style={{ width: "80px" }}
                  onBlur={(e) => actualizarDesglose(c.id_cita, "otros", e.target.value, c)}
                />
              </td>
              <td style={{ fontWeight: "bold" }}>
                {parseFloat(c.coste).toFixed(2)}€
              </td>
              <td>
                {c.presupuesto ? (
                  <div>
                    <a href={baseURL + "/" + c.presupuesto} target="_blank" rel="noreferrer">
                      Ver PDF
                    </a>
                    <br />
                    <label style={{ cursor: "pointer", color: "#aaa", fontSize: "12px" }}>
                      Cambiar PDF
                      <input
                        type="file"
                        accept=".pdf"
                        style={{ display: "none" }}
                        onChange={(e) => subirPDF(c.id_cita, e.target.files[0])}
                      />
                    </label>
                  </div>
                ) : (
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => subirPDF(c.id_cita, e.target.files[0])}
                  />
                )}
              </td>
              <td>
                <button onClick={() => eliminarCita(c.id_cita)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}

export default Citas;