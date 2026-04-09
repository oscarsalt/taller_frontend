import { Link, useNavigate } from "react-router-dom";
 
function Layout({ children }) {
  const navigate = useNavigate();
 
  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };
 
  return (
    <div style={{ display: "flex" }}>
      <div style={{
        width: "200px",
        background: "#333",
        color: "white",
        minHeight: "100vh",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between"
      }}>
        <div>
          <h2>Taller</h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            <li><Link to="/dashboard" style={{ color: "white" }}>Dashboard</Link></li>
            <li><Link to="/clientes" style={{ color: "white" }}>Clientes</Link></li>
            <li><Link to="/vehiculos" style={{ color: "white" }}>Vehículos</Link></li>
            <li><Link to="/citas" style={{ color: "white" }}>Citas</Link></li>
          </ul>
        </div>
        <button
          onClick={logout}
          style={{ background: "#e74c3c", color: "white", border: "none", padding: "8px", cursor: "pointer" }}
        >
          Cerrar sesión
        </button>
      </div>
      <div style={{ padding: "20px", width: "100%" }}>
        {children}
      </div>
    </div>
  );
}
 
export default Layout;