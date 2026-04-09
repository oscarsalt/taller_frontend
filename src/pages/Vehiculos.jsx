import { useEffect, useState } from "react";
import api from "../api/api";
import Layout from "../components/Layout";
 
function Vehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [id_cliente, setIdCliente] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [matricula, setMatricula] = useState("");
  const [anio, setAnio] = useState("");
 
  const cargarVehiculos = () => {
    api.get("/vehiculos").then(res => setVehiculos(res.data));
  };
 
  const cargarClientes = () => {
    api.get("/clientes").then(res => setClientes(res.data));
  };
 
  useEffect(() => {
    cargarVehiculos();
    cargarClientes();
  }, []);
 
  const crearVehiculo = async () => {
    await api.post("/vehiculos", { id_cliente, marca, modelo, matricula, anio });
    cargarVehiculos();
  };
 
  const eliminarVehiculo = async (id) => {
    await api.delete("/vehiculos/" + id);
    cargarVehiculos();
  };
 
  // Función auxiliar para obtener el nombre del cliente por id
  const nombreCliente = (id) => {
    const c = clientes.find(c => c.id_cliente == id);
    return c ? c.nombre : id;
  };
 
  return (
    <Layout>
      <h1>Vehículos</h1>
      <h2>Nuevo Vehículo</h2>
      <select onChange={(e) => setIdCliente(e.target.value)}>
        <option value="">Seleccionar cliente</option>
        {clientes.map(c => (
          <option key={c.id_cliente} value={c.id_cliente}>{c.nombre}</option>
        ))}
      </select>
      <input placeholder="Marca" onChange={(e) => setMarca(e.target.value)} />
      <input placeholder="Modelo" onChange={(e) => setModelo(e.target.value)} />
      <input placeholder="Matrícula" onChange={(e) => setMatricula(e.target.value)} />
      <input placeholder="Año" onChange={(e) => setAnio(e.target.value)} />
      <button onClick={crearVehiculo}>Crear Vehículo</button>
 
      <h2>Lista Vehículos</h2>
      <table border="1">
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Marca</th>
            <th>Modelo</th>
            <th>Matrícula</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {vehiculos.map(v => (
            <tr key={v.id_vehiculo}>
              <td>{v.id_vehiculo}</td>
              <td>{nombreCliente(v.id_cliente)}</td>
              <td>{v.marca}</td>
              <td>{v.modelo}</td>
              <td>{v.matricula}</td>
              <td>
                <button onClick={() => eliminarVehiculo(v.id_vehiculo)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Layout>
  );
}
 
export default Vehiculos;