/**
 * COMPONENTE: FORMULARIO DE CONTACTO
 * Es un componente de presentación con lógica interna controlada.
 * Maneja estados de validación local y reacciona a los cambios en el ciclo de vida de las Props.
 */
import { useState, useEffect } from "react";

export default function FormularioContacto({ onAgregar, contactoEnEdicion, onActualizar, onCancelarEdicion }) {
  
  // Estado local para los campos del formulario (Estructura de objeto controlado)
  const [form, setForm] = useState({
    nombre: "",
    telefono: "",
    correo: "",
    etiqueta: "",
  });

  // Estado local para almacenar mensajes de validación reactivos por campo
  const [errores, setErrores] = useState({ nombre: "", telefono: "", correo: "" });

  // Estados de control UX para flujos visuales
  const [enviando, setEnviando] = useState(false); // Deshabilita el botón mientras se ejecuta la promesa asíncrona
  const [exito, setExito] = useState("");         // Despliega banners temporales de éxito

  /**
   * HOOK EFFECT - ESCUCHA DE PROPS:
   * Cada vez que la prop 'contactoEnEdicion' cambie (porque el usuario presionó 'Editar' en una tarjeta),
   * este hook intercepta la acción y llena el formulario con los datos existentes, o lo limpia si es null.
   */
  useEffect(() => {
    if (contactoEnEdicion) {
      setForm({
        nombre: contactoEnEdicion.nombre || "",
        telefono: contactoEnEdicion.telefono || "",
        correo: contactoEnEdicion.correo || "",
        etiqueta: contactoEnEdicion.etiqueta || "",
      });
    } else {
      setForm({ nombre: "", telefono: "", correo: "", etiqueta: "" }); // Reset de limpieza
    }
    setErrores({ nombre: "", telefono: "", correo: "" }); // Limpia mensajes de alerta viejos
  }, [contactoEnEdicion]); // Dependencia explícita: se ejecuta solo cuando cambia el contacto seleccionado

  // Manejador genérico para Inputs: Modifica dinámicamente propiedades del objeto usando su atributo HTML 'name'
  const onChange = (e) => {
    const { name, value } = e.target; // Desestructuración del evento del DOM
    setForm((prevForm) => ({
      ...prevForm,
      [name]: value, // Sintaxis de propiedad computada de ES6
    }));
  };

  /**
   * FUNCIÓN DE VALIDACIÓN LOCAL (Lógica requerida en el Mini Reto)
   * Analiza los requerimientos obligatorios antes de disparar el envío de red hacia el backend.
   */
  function validarFormulario() {
    const nuevosErrores = { nombre: "", telefono: "", correo: "" };

    // 1. Validación de Presencia (Nombre)
    if (!form.nombre.trim()) nuevosErrores.nombre = "El nombre es obligatorio.";

    // 2. Validación de Longitud (Teléfono - mínimo 7 caracteres exigidos)
    if (!form.telefono.trim()) {
      nuevosErrores.telefono = "El teléfono es obligatorio.";
    } else if (form.telefono.trim().length < 7) {
      nuevosErrores.telefono = "El teléfono debe tener al menos 7 caracteres.";
    }

    // 3. Validación Estructural (Correo - debe poseer el símbolo @ de manera obligatoria)
    if (!form.correo.trim()) {
      nuevosErrores.correo = "El correo es obligatorio.";
    } else if (!form.correo.includes("@")) {
      nuevosErrores.correo = "El correo debe contener @.";
    }

    setErrores(nuevosErrores); // Inyecta las alertas encontradas en el estado local
    
    // Retorna true únicamente si el objeto de errores está completamente vacío
    return !nuevosErrores.nombre && !nuevosErrores.telefono && !nuevosErrores.correo;
  }

  // Manejador del envío del formulario (Submit)
  const onSubmit = async (e) => {
    e.preventDefault(); // Detiene la recarga por defecto nativa de la etiqueta <form> del navegador
    setExito(""); 

    const esValido = validarFormulario();
    if (!esValido) return; // Rompe el flujo si no cumple los requisitos

    try {
      setEnviando(true);
      
      // EVALUACIÓN DE FLUJO EXCLUSIVA: ¿Creando o Editando?
      if (contactoEnEdicion) {
        // Ejecuta la función PUT asíncrona hacia el servidor pasándole el ID y los campos modificados
        await onActualizar(contactoEnEdicion.id, form);
        setExito("¡Contacto actualizado correctamente!");
      } else {
        // Ejecuta la función POST asíncrona convencional para guardar un nuevo registro
        await onAgregar(form);
        setExito("¡Contacto guardado correctamente en el servidor!");
      }
      
      // Limpieza post-envío
      setForm({ nombre: "", telefono: "", correo: "", etiqueta: "" });
      setErrores({ nombre: "", telefono: "", correo: "" });

      // Desvanecimiento automático del banner verde después de 4 segundos usando la API del navegador
      setTimeout(() => setExito(""), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setEnviando(false); // Libera el botón de envío
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Renderizado condicional del banner de éxito */}
      {exito && (
        <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-xl text-emerald-700 font-semibold text-xs text-center">
          ✅ {exito}
        </div>
      )}

      {/* Campo Nombre */}
      <div className="flex flex-col text-left">
        <label className="text-xs font-bold text-gray-700 mb-1">Nombre *</label>
        <input
          type="text"
          name="nombre"
          value={form.nombre}
          onChange={onChange}
          placeholder="Ej: Camila Pérez"
          className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-800"
        />
        {/* Renderizado condicional de error en campo */}
        {errores.nombre && <span className="text-red-500 text-xs font-semibold mt-1 pl-1">⚠️ {errores.nombre}</span>}
      </div>

      {/* Campo Teléfono */}
      <div className="flex flex-col text-left">
        <label className="text-xs font-bold text-gray-700 mb-1">Teléfono *</label>
        <input
          type="text"
          name="telefono"
          value={form.telefono}
          onChange={onChange}
          placeholder="Ej: 3001234567"
          className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-800"
        />
        {errores.telefono && <span className="text-red-500 text-xs font-semibold mt-1 pl-1">⚠️ {errores.telefono}</span>}
      </div>

      {/* Campo Correo */}
      <div className="flex flex-col text-left">
        <label className="text-xs font-bold text-gray-700 mb-1">Correo *</label>
        <input
          type="text"
          name="correo"
          value={form.correo}
          onChange={onChange}
          placeholder="Ej: camila@sena.edu.co"
          className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-800"
        />
        {errores.correo && <span className="text-red-500 text-xs font-semibold mt-1 pl-1">⚠️ {errores.correo}</span>}
      </div>

      {/* Campo Etiqueta */}
      <div className="flex flex-col text-left">
        <label className="text-xs font-bold text-gray-700 mb-1">Etiqueta (opcional)</label>
        <input
          type="text"
          name="etiqueta"
          value={form.etiqueta}
          onChange={onChange}
          placeholder="Ej: Trabajo, Familia"
          className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-gray-800"
        />
      </div>

      {/* Bloque de Acciones Dinámicas */}
      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={enviando}
          className={`w-full py-3 rounded-xl font-bold text-sm text-white tracking-wide transition-all shadow-md ${
            enviando
              ? "bg-purple-400 cursor-not-allowed opacity-80"
              : "bg-purple-600 hover:bg-purple-700 active:scale-95 cursor-pointer"
          }`}
        >
          {/* Cambia el texto del botón principal dependiendo del flujo activo en App.jsx */}
          {enviando ? "Guardando..." : contactoEnEdicion ? "Guardar cambios" : "Agregar contacto"}
        </button>

        {/* Botón de escape: Renderizado condicional que aparece únicamente al estar editando */}
        {contactoEnEdicion && (
          <button
            type="button"
            onClick={onCancelarEdicion} // Llama a la función del padre para volver a null el estado
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
          >
            Cancelar Edición
          </button>
        )}
      </div>
    </form>
  );
}