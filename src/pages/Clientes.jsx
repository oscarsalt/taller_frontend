import { useEffect, useState } from "react";
import api from "../api/api";
import Layout from "../components/Layout";

function Clientes(){

 const [clientes,setClientes] = useState([]);

 const [nombre,setNombre] = useState("");
 const [telefono,setTelefono] = useState("");
 const [email,setEmail] = useState("");
 const [direccion,setDireccion] = useState("");

 const cargarClientes = () => {

  api.get("/clientes")
  .then(res => setClientes(res.data));

 };

 useEffect(()=>{
  cargarClientes();
 },[]);


 const crearCliente = async () => {

  await api.post("/clientes",{
   nombre,
   telefono,
   email,
   direccion
  });

  cargarClientes();

 };

 const eliminarCliente = async (id) => {

  await api.delete("/clientes/"+id);

  cargarClientes();

 };


 return(

  <Layout>

   <h1>Clientes</h1>

   <h2>Nuevo Cliente</h2>

   <input
    placeholder="Nombre"
    onChange={(e)=>setNombre(e.target.value)}
   />

   <input
    placeholder="Telefono"
    onChange={(e)=>setTelefono(e.target.value)}
   />

   <input
    placeholder="Email"
    onChange={(e)=>setEmail(e.target.value)}
   />

   <input
    placeholder="Direccion"
    onChange={(e)=>setDireccion(e.target.value)}
   />

   <button type="button" onClick={crearCliente}>
    Crear Cliente
    </button>

   <h2>Lista Clientes</h2>

   <table border="1">

    <thead>
     <tr>
      <th>ID</th>
      <th>Nombre</th>
      <th>Telefono</th>
      <th>Email</th>
      <th>Acciones</th>
     </tr>
    </thead>

    <tbody>

    {clientes.map(cliente => (

     <tr key={cliente.id_cliente}>

      <td>{cliente.id_cliente}</td>
      <td>{cliente.nombre}</td>
      <td>{cliente.telefono}</td>
      <td>{cliente.email}</td>

      <td>

       <button
        onClick={()=>eliminarCliente(cliente.id_cliente)}
       >
        Eliminar
       </button>

      </td>

     </tr>

    ))}

    </tbody>

   </table>

  </Layout>

 );

}

export default Clientes;