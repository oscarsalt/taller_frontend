import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

 
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
 
  const login = async () => {
    setError("");
    try {
      const res = await api.post("/login", { email, password });
 
      if (res.data.token) {
  localStorage.setItem("token", res.data.token);
  const { password: _, ...userSafe } = res.data.user;
  localStorage.setItem("user", JSON.stringify(userSafe));
  navigate("/dashboard");
} else {
  setError(res.data.message || "Credenciales incorrectas");
}
    } catch (e) {
      setError("Error al conectar con el servidor");
    }
  };
 
  return (
    <div>
      <h1>Login Taller</h1>
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button onClick={login}>Login</button>
<p>
  ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
</p>
    </div>
  );
}
 
export default Login;