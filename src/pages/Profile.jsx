import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { useTheme } from "../context/ThemeContext";
import { showFormFeedback } from "../services/formFeedback";
import "../styles/profile.css"; // Ruta hacia los estilos de perfil

function Profile() {
  const navigate = useNavigate();

  // 1. Estado del Modo Oscuro
  const { theme, toggleTheme } = useTheme();

  // 2. Cargar datos del usuario logueado en tiempo real
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = JSON.parse(localStorage.getItem("currentUser"));
    return savedUser || { nombre: "Alejandro", correo: "alejo@mail.com", email: "alejo@mail.com", telefono: "", avatar_url: "", role: "user" };
  });

  // 3. Estados de los campos del formulario
  const [nombre, setNombre] = useState(currentUser.nombre || "");
  const [correo, setCorreo] = useState(currentUser.correo || currentUser.email || "");
  const [telefono, setTelefono] = useState(currentUser.telefono || "");
  const [avatarPreview, setAvatarPreview] = useState(currentUser.avatar_url || "");
  const [avatarFile, setAvatarFile] = useState(null);

  // Proteger ruta
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
      navigate("/login");
    }
  }, [navigate]);

  const handleToggleTheme = () => {
    toggleTheme();
  };

  // Manejar la selección de avatar y mostrar una vista previa antes de subirlo.
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Guardar los cambios actualizados
  const handleGuardarCambios = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('correo', correo);
    formData.append('telefono', telefono);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    try {
      const userId = currentUser.idUsuario || currentUser.id;
      const response = await fetch(`/api/usuarios/${userId}`, {
        method: 'PUT',
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || 'Error al actualizar perfil');
      }

      const updatedUser = result.data;
      const usuarioActualizado = {
        ...currentUser,
        nombre,
        correo,
        email: correo,
        telefono,
        avatar_url: updatedUser.avatar_url || currentUser.avatar_url,
      };
      setCurrentUser(usuarioActualizado);
      localStorage.setItem('currentUser', JSON.stringify(usuarioActualizado));

      showFormFeedback('Perfil actualizado con éxito.', 'success');
    } catch (error) {
      console.error(error);
      showFormFeedback(error.message || 'No se pudo actualizar el perfil.', 'error');
    }
  };

  const logout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <div className={`profile-page ${theme === "dark" ? "dark" : ""}`}>
      
      {/* NAVBAR FIJO BLANCO TOTALMENTE HOMOLOGADO */}
      <nav className="login-nav">
        <div className="login-nav-inner">
          <h2 className="login-logo">RentStyle</h2>
          <div className="login-nav-links">
            <button className="theme-toggle-nav" onClick={handleToggleTheme} aria-label="Cambiar tema">
              <div className="theme-icon-nav"></div>
            </button>
            <Link to="/dashboarduser">Catálogo</Link>
            <Link to="/cart">Carrito</Link>
            <Link to="/citas">Citas</Link>
            <Link to="/profile" className="active-link">Perfil</Link>
            <button onClick={logout} className="logout-btn-nav">Cerrar sesión</button>
          </div>
        </div>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main className="profile-container">
        <div className="profile-card">
          
          <form onSubmit={handleGuardarCambios} className="profile-form">
            <h2>Perfil</h2>

            {/* Zona del Avatar estilizada */}
            <div className="avatar-wrapper">
              <div className="avatar-circle">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="avatar-img" />
                ) : (
                  <div className="avatar-placeholder">
                    {/* ICONO SVG DE PERSONITA EN GRIS DE TU EQUIPO */}
                    <svg 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1.5" 
                      className="avatar-svg-icon"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                    </svg>
                  </div>
                )}
                {/* Botón flotante estilizado para subir archivo */}
                <label htmlFor="avatar-upload" className="avatar-upload-label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                    <circle cx="12" cy="13" r="4"></circle>
                  </svg>
                </label>
              </div>
              <input type="file" id="avatar-upload" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
              <span className="role-tag">{currentUser.role || "user"}</span>
            </div>

            {/* Campos de Texto */}
            <div className="form-group">
              <label htmlFor="nombre">Nombre</label>
              <input type="text" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </div>

            <div className="form-group">
              <label htmlFor="correo">Correo</label>
              <input type="email" id="correo" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
            </div>

            <div className="form-group">
              <label htmlFor="telefono">Teléfono</label>
              <input type="tel" id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ""))} placeholder="3001234567" />
            </div>

            <button type="submit" className="save-profile-btn">Guardar Cambios</button>
          </form>

        </div>
      </main>

      {/* FOOTER FIJO BLANCO */}
      <Footer />
    </div>
  );
}

export default Profile;