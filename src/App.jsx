/**
 * COMPONENTE PRINCIPAL - APP (MIGRADO A APB FULL-STACK)
 * Actúa como el orquestador o contenedor inteligente del proyecto.
 * Centraliza la "Fuente de la Verdad" (estados) y maneja el control de acceso de sesión.
 */
import { useEffect, useState } from "react";
import { listarContactos, crearContacto, eliminarContactoPorId, actualizarContactoPorId, cerrarSesion } from "./api.js";
import FormularioContacto from "./components/FormularioContacto";
import ContactoCard from "./components/ContactoCard";
import Login from "./components/Login"; // <-- Importamos tu nuevo componente de autenticación

export default function App() {
  // --- ESTADO DE AUTENTICACIÓN (Richard) ---
  const [user, setUser] = useState(null); // Almacena el objeto del usuario activo { id, email }

  // --- ESTADOS NATIVOS DE REACT (Cristian) ---
  const [contactos, setContactos] = useState([]); // Almacena la colección original de contactos del backend
  const [cargando, setCargando] = useState(true); // Controla el estado visual de carga asíncrona de la UI
  const [error, setError] = useState("");         // Almacena hilos de texto con errores amigables para el usuario
  
  // ESTADOS V8: Controlan los inputs de filtrado y ordenamiento interactivo
  const [busqueda, setBusqueda] = useState("");   // Captura cada pulsación del teclado en el buscador
  const [ordenAsc, setOrdenAsc] = useState(true); // Booleano: true = Orden A-Z, false = Orden Z-A

  // ESTADO UPDATE: Controla qué contacto seleccionó el usuario para modificar
  const [contactoEnEdicion, setContactoEnEdicion] = useState(null); // Inicia en null (modo creación)

  // --- EFECTO 1: VERIFICAR SESIÓN ACTIVA AL INICIAR LA APP ---
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("user");
    if (usuarioGuardado) {
      setUser(JSON.parse(usuarioGuardado));
    }
  }, []);

  // --- EFECTO 2: CARGAR CONTACTOS SOLO SI EL USUARIO ESTÁ LOGUEADO ---
  useEffect(() => {
    // Si no hay usuario logueado, no intentamos consultar la API protegida
    if (!user) return;

    async function cargarContactos() {
      try {
        setCargando(true);
        setError(""); // Resetea errores previos
        const data = await listarContactos(); // Petición HTTP GET asíncrona con Token JWT
        setContactos(data); // Inyección de datos en el estado, disparando el re-renderizado
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar tus contactos. Verifica la conexión con el servidor.");
      } finally {
        setCargando(false); // Apaga el spinner/animación pase lo que pase
      }
    }
    cargarContactos();
  }, [user]); // Se vuelve a disparar inmediatamente si el estado 'user' cambia (Login/Logout)

  // --- MANEJADORES DE ACCIONES (HANDLERS) ---

  const handleLogout = () => {
    cerrarSesion();
    setContactos([]); // Limpiamos el estado por seguridad
    setUser(null);    // Devuelve al aprendiz a la pantalla de Login automáticamente
  };

  // Guarda un nuevo contacto en el servidor y muta el estado local de forma segura
  const agregarContacto = async (nuevo) => {
    try {
      const creado = await crearContacto(nuevo); // Petición POST
      setContactos((prev) => [...prev, creado]);
    } catch (err) {
      console.error(err);
      setError("Fallo en la comunicación al registrar el contacto.");
      throw err; 
    }
  };

  // Actualiza los campos modificados en la DB y actualiza reactivamente la UI
  const actualizarContacto = async (id, datosModificados) => {
    try {
      const actualizado = await actualizarContactoPorId(id, datosModificados); // Petición PUT
      setContactos((prev) => prev.map((c) => (c.id === id ? actualizado : c)));
      setContactoEnEdicion(null); // Cambia el formulario de vuelta a Modo Creación
    } catch (err) {
      console.error(err);
      setError("No se pudo guardar la actualización en la base de datos.");
      throw err;
    }
  };

  // Remueve el contacto por su ID y limpia el estado de edición si coincide
  const eliminarContacto = async (id) => {
    try {
      await eliminarContactoPorId(id); // Petición DELETE
      setContactos((prev) => prev.filter((c) => c.id !== id));
      if (contactoEnEdicion?.id === id) setContactoEnEdicion(null); 
    } catch (err) {
      console.error(err);
      setError("No se pudo remover el contacto. Revisa la estabilidad del servidor.");
    }
  };

  // --- PROCESAMIENTO INTERMEDIO DE DATOS (TRANSFORMACIONES EN MEMORIA) ---
  const contactosFiltrados = contactos.filter((contacto) => {
    const termino = busqueda.toLowerCase();
    const nombre = contacto.nombre.toLowerCase();
    const telefono = (contacto.telefono || "").toLowerCase();
    const correo = (contacto.correo || "").toLowerCase();

    return nombre.includes(termino) || telefono.includes(termino) || correo.includes(termino);
  });

  const contactosOrdenados = [...contactosFiltrados].sort((a, b) => {
    const nombreA = a.nombre.toLowerCase();
    const nombreB = b.nombre.toLowerCase();

    if (nombreA < nombreB) return ordenAsc ? -1 : 1; 
    if (nombreA > nombreB) return ordenAsc ? 1 : -1;
    return 0; 
  });

  // 🚪 GUARDARRAÍL DE SEGURIDAD INTERNA: Si no hay login, cortamos el renderizado y mostramos el formulario de Login
  if (!user) {
    return <Login onLoginSuccess={(userData) => setUser(userData)} />;
  }

  // 📑 INTERFAZ COMPLETA DE LA AGENDA DESBLOQUEADA
  return (
    <div className="min-h-screen w-full bg-menta-pastel p-4 flex flex-col items-center font-sans">
      
      {/* Encabezado Principal de la Interfaz con Control de Perfil */}
      <header className="w-full max-w-4xl bg-white mt-6 mb-8 p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-3xl md:text-4xl font-black text-morado tracking-tight uppercase">
            Agenda ADSO
          </h1>
          <p className="text-xs font-bold text-gray-500 mt-0.5">
            Desarrollo Web ReactJS & NodeJS
          </p>
        </div>
        
        {/* Barra de estado de usuario y botón de salida requerida por Richard */}
        <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border border-gray-200">
          <span className="text-xs md:text-sm font-semibold text-gray-700">
            👤 {user.email}
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-3 py-1.5 rounded-lg active:scale-95 transition-all cursor-pointer"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Grid del Layout de la Aplicación */}
      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 items-start px-2">
        
        {/* Columna Izquierda: Formulario Dinámico */}
        <section className="md:col-span-1 bg-white p-5 rounded-2xl shadow-md border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            {contactoEnEdicion ? "✏️ Editar Contacto" : "👤 Nuevo Contacto"}
          </h2>
          <FormularioContacto 
            onAgregar={agregarContacto} 
            contactoEnEdicion={contactoEnEdicion}
            onActualizar={actualizarContacto}
            onCancelarEdicion={() => setContactoEnEdicion(null)}
          />
        </section>

        {/* Columna Derecha: Controles de Búsqueda y Lista de Tarjetas */}
        <section className="md:col-span-2 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-gray-800 mb-1 flex items-center gap-2 px-2">
            📇 Contactos Guardados
          </h2>

          {/* Barra de Búsqueda con vinculación bidireccional */}
          <div className="flex flex-col sm:flex-row gap-3 w-full bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
            <input
              type="text"
              placeholder="Buscar por nombre, teléfono o correo..."
              value={busqueda} 
              onChange={(e) => setBusqueda(e.target.value)} 
              className="w-full sm:flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-morado text-gray-800"
            />
            <button
              type="button"
              onClick={() => setOrdenAsc((prev) => !prev)}
              className="bg-purple-100 text-purple-700 font-bold text-sm px-4 py-2.5 rounded-xl border border-purple-200 hover:bg-purple-200 active:scale-95 transition-all text-nowrap cursor-pointer"
            >
              {ordenAsc ? "🔤 Ordenar Z-A" : "🔤 Ordenar A-Z"}
            </button>
          </div>

          {/* Renderizado condicional del Banner de error global */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-red-700 font-semibold text-sm text-center animate-pulse">
              ⚠️ {error}
            </div>
          )}

          {/* CONTROL DEL FLUJO DE RENDERIZADO */}
          {cargando ? (
            <div className="text-center py-10 font-bold text-morado animate-bounce">
              Cargando conexiones con el servidor de Prisma...
            </div>
          ) : contactosOrdenados.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-500 font-medium">
              No se encontraron contactos que coincidan con la búsqueda.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contactosOrdenados.map((contacto) => (
                <ContactoCard
                  key={contacto.id} 
                  id={contacto.id}
                  nombre={contacto.nombre}
                  telefono={contacto.telefono}
                  correo={contacto.correo}
                  etiqueta={contacto.etiqueta}
                  onEliminar={() => eliminarContacto(contacto.id)}
                  onEditar={() => setContactoEnEdicion(contacto)} 
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer Estático */}
      <footer className="w-full max-w-4xl mt-auto pt-12 pb-6 text-center text-xs font-semibold text-gray-500 tracking-wide">
        <div className="border-t border-gray-300/40 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 px-4">
          <p>Instructores: Cristian Acevedo & Richard</p>
          <p className="text-morado font-bold">Aprendiz: Lilia Torres</p>
        </div>
      </footer>
    </div>
  );
}