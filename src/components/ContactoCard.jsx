/**
 * COMPONENTE: TARJETA DE CONTACTO (CARD)
 * Es un componente puro, de presentación.
 * No genera estados propios; recibe los datos a través de Props (Desestructuración directa) 
 * y delega las acciones (Eliminar/Editar) mediante funciones de callback hacia el componente superior.
 */
export default function ContactoCard({ nombre, telefono, correo, etiqueta, onEliminar, onEditar }) {
  return (
    <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-5 flex items-start justify-between text-left transition-all hover:shadow-md">
      
      {/* Contenedor de Información del Contacto */}
      <div className="space-y-1.5 flex-1 pr-4">
        {/* Nombre del Contacto */}
        <h3 className="text-xl font-bold text-purple-900 tracking-tight">{nombre}</h3>
        
        {/* Teléfono */}
        <p className="text-gray-600 text-sm flex items-center gap-2">
          <span className="text-base">📞</span>
          <span className="font-medium text-gray-700">{telefono}</span>
        </p>
        
        {/* Correo (Posee la propiedad Tailwind break-all para evitar desbordes visuales si el texto es muy largo) */}
        <p className="text-gray-600 text-sm flex items-center gap-2">
          <span className="text-base">✉️</span>
          <span className="font-medium text-gray-700 break-all">{correo}</span>
        </p>
        
        {/* Etiqueta Badge (Renderizado Condicional: solo se pinta en el DOM si el campo posee texto) */}
        {etiqueta && (
          <div className="pt-1">
            <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs font-bold px-2.5 py-1 rounded-full border border-gray-200">
              🏷️ {etiqueta}
            </span>
          </div>
        )}
      </div>

      {/* Contenedor Lateral Derecho de Botones de Acción */}
      <div className="flex flex-col sm:flex-row md:flex-col gap-2">
        {/* Botón Editar: Dispara la función onEditar que traslada este objeto completo hacia el formulario */}
        <button
          onClick={onEditar}
          type="button"
          className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-bold text-xs px-3 py-2 rounded-xl transition-colors shadow-xs cursor-pointer text-center"
        >
          Editar
        </button>
        
        {/* Botón Eliminar: Dispara la función asíncrona DELETE en la API remota */}
        <button
          onClick={onEliminar}
          type="button"
          className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-3 py-2 rounded-xl transition-colors shadow-xs cursor-pointer text-center"
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}