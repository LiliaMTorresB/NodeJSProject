/**
 * COMPONENTE PRINCIPAL - APP
 * Actúa como el orquestador o contenedor inteligente del proyecto.
 * Centraliza la "Fuente de la Verdad" (estados) y distribuye los datos mediante Props.
 */
import { useEffect, useState } from "react";
import { listarContactos, crearContacto, eliminarContactoPorId, actualizarContactoPorId } from "./api.js";
import FormularioContacto from "./components/FormularioContacto";
import ContactoCard from "./components/ContactoCard";

export default function App() {
  // --- ESTADOS NATIVOS DE REACT ---
  const [contactos, setContactos] = useState([]); // Almacena la colección original de contactos del backend
  const [cargando, setCargando] = useState(true); // Controla el estado visual de carga asíncrona de la UI
  const [error, setError] = useState("");         // Almacena hilos de texto con errores amigables para el usuario
  
  // ESTADOS V8: Controlan los inputs de filtrado y ordenamiento interactivo (Mini Reto)
  const [busqueda, setBusqueda] = useState("");   // Captura cada pulsación del teclado en el buscador
  const [ordenAsc, setOrdenAsc] = useState(true); // Booleano: true = Orden A-Z, false = Orden Z-A

  // ESTADO UPDATE: Controla qué contacto seleccionó el usuario para modificar
  const [contactoEnEdicion, setContactoEnEdicion] = useState(null); // Inicia en null (modo creación)

  // --- EFECTOS COLATERALES (SIDE EFFECTS) ---
  // El hook useEffect maneja operaciones externas al ciclo básico de renderizado de React
  useEffect(() => {
    async function cargarContactos() {
      try {
        setError(""); // Resetea errores previos
        const data = await listarContactos(); // Petición HTTP GET asíncrona
        setContactos(data); // Inyección de datos en el estado, disparando el re-renderizado
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar los contactos. Verifica que el servidor esté encendido.");
      } finally {
        setCargando(false); // Apaga el spinner/animación pase lo que pase
      }
    }
    cargarContactos();
  }, []); // El array de dependencias vacío [] garantiza que solo se ejecute al montar el componente

  // --- MANEJADORES DE ACCIONES (HANDLERS) ---

  // Guarda un nuevo contacto en el servidor y muta el estado local de forma segura
  const agregarContacto = async (nuevo) => {
    try {
      const creado = await crearContacto(nuevo); // Petición POST
      // Uso del callback de actualización segura de estado (operador spread) para evitar mutaciones directas
      setContactos((prev) => [...prev, creado]);
    } catch (err) {
      console.error(err);
      setError("Fallo en la comunicación al registrar el contacto.");
      throw err; // Lanza el error para evitar que el formulario se limpie si falla la API
    }
  };

  // Actualiza los campos modificados en la DB y actualiza reactivamente la UI
  const actualizarContacto = async (id, datosModificados) => {
    try {
      const actualizado = await actualizarContactoPorId(id, datosModificados); // Petición PUT
      // Mapeamos el arreglo: reemplazamos el contacto viejo con el objeto nuevo que devolvió la API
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
      // Inmutable: Filtra el arreglo local excluyendo el id destruido
      setContactos((prev) => prev.filter((c) => c.id !== id));
      if (contactoEnEdicion?.id === id) setContactoEnEdicion(null); // Resetea el formulario si se borró lo que se editaba
    } catch (err) {
      console.error(err);
      setError("No se pudo remover el contacto. Revisa la estabilidad del servidor.");
    }
  };

  // --- PROCESAMIENTO INTERMEDIO DE DATOS (TRANSFORMACIONES EN MEMORIA) ---
  // NOTA EVALUACIÓN: No modificamos el estado 'contactos'. Creamos variables intermedias.

  // 1ra Transformación: Filtrado reactivo basado en el estado 'busqueda'
  const contactosFiltrados = contactos.filter((contacto) => {
    const termino = busqueda.toLowerCase();
    const nombre = contacto.nombre.toLowerCase();
    const telefono = (contacto.telefono || "").toLowerCase();
    const correo = (contacto.correo || "").toLowerCase();

    // Retorna true si el término coincide en cualquiera de los tres campos de texto
    return nombre.includes(termino) || telefono.includes(termino) || correo.includes(termino);
  });

  // 2da Transformación: Ordenamiento alfabético A-Z / Z-A por el campo 'nombre'
  // Usamos [...contactosFiltrados] para crear una copia superficial ya que .sort() muta el array por referencia
  const contactosOrdenados = [...contactosFiltrados].sort((a, b) => {
    const nombreA = a.nombre.toLowerCase();
    const nombreB = b.nombre.toLowerCase();

    if (nombreA < nombreB) return ordenAsc ? -1 : 1; // Alternación ternaria dinámica
    if (nombreA > nombreB) return ordenAsc ? 1 : -1;
    return 0; // Son idénticos
  });

  return (
    <div className="min-h-screen w-full bg-menta-pastel p-4 flex flex-col items-center font-sans">
      
      {/* Encabezado Principal de la Interfaz */}
      <header className="w-full max-w-4xl bg-transparent mt-6 mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-black text-morado tracking-tight drop-shadow-sm uppercase">
          Agenda ADSO
        </h1>
        <p className="text-sm md:text-md font-bold text-gray-600 mt-2">
          Desarrollo Web ReactJS  Ficha 3314811
        </p>
      </header>

      {/* Grid del Layout de la Aplicación */}
      <main className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 items-start px-2">
        
        {/* Columna Izquierda: Formulario Dinámico (Pasa estados de edición como props) */}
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

          {/* Barra de Búsqueda con vinculación bidireccional (Controlled Input) */}
          <div className="flex flex-col sm:flex-row gap-3 w-full bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
            <input
              type="text"
              placeholder="Buscar por nombre, teléfono o correo..."
              value={busqueda} // Enlace del valor al estado
              onChange={(e) => setBusqueda(e.target.value)} // Evento que muta el estado de búsqueda
              className="w-full sm:flex-1 p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-morado text-gray-800"
            />
            {/* Botón que alterna el booleano de ordenamiento con una función de callback negada */}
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

          {/* CONTROL DEL FLUJO DE RENDERIZADO (EVALUACIÓN DE ESTADOS ASÍNCRONOS) */}
          {cargando ? (
            <div className="text-center py-10 font-bold text-morado animate-bounce">
              Cargando conexiones con el servidor...
            </div>
          ) : contactosOrdenados.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100 text-gray-500 font-medium">
              No se encontraron contactos que coincidan con la búsqueda.
            </div>
          ) : (
            // Lista Dinámica: Iteramos nuestro arreglo final transformado usando .map()
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contactosOrdenados.map((contacto) => (
                <ContactoCard
                  key={contacto.id} // Prop 'key' obligatoria para que React identifique elementos de manera óptima
                  id={contacto.id}
                  nombre={contacto.nombre}
                  telefono={contacto.telefono}
                  correo={contacto.correo}
                  etiqueta={contacto.etiqueta}
                  onEliminar={() => eliminarContacto(contacto.id)}
                  onEditar={() => setContactoEnEdicion(contacto)} // Carga los datos de esta tarjeta en el formulario
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer Estático */}
      <footer className="w-full max-w-4xl mt-auto pt-12 pb-6 text-center text-xs font-semibold text-gray-500 tracking-wide">
        <div className="border-t border-gray-300/40 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 px-4">
          <p>Instructor: Cristian Acevedo</p>
          <p className="text-morado font-bold">Aprendiz: Lilia Torres</p>
        </div>
      </footer>
    </div>
  );
}