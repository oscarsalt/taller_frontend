import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Register() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const navigate = useNavigate();

  const registrar = async () => {
    setError("");
    setExito("");

    if (!nombre || !email || !password) {
      setError("Todos los campos son obligatorios");
      return;
    }

    try {
      const res = await api.post("/register", {
        nombre,
        email,
        password,
        rol: "empleado"
      });

      setExito("Usuario creado correctamente. Redirigiendo...");
      setTimeout(() => navigate("/"), 2000);

    } catch (e) {
      if (e.response?.status === 409) {
        setError("Ese email ya está registrado");
      } else {
        setError("Error al conectar con el servidor");
      }
    }
  };

  return (
    <div>
      <h1>Crear cuenta</h1>

      <input
        placeholder="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="Contraseña"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {error && <p style={{ color: "red" }}>{error}</p>}
      {exito && <p style={{ color: "green" }}>{exito}</p>}

      <button onClick={registrar}>Registrarse</button>

      <p>
        ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
      </p>
    </div>
  );
}

export default Register;