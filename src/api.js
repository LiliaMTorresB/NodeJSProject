/**
 * SERVICIO DE API - AGENDA ADSO
 * Este archivo centraliza todas las peticiones HTTP externas utilizando Fetch API de JavaScript.
 * Al conectarse con json-server, actúa como el puente de persistencia de datos.
 */


// URL Base del servidor local donde corre la base de datos simulada
const API_URL = "http://localhost:3000/contactos";


/**
 * METODO GET: Lee y recupera todos los contactos almacenados en el archivo db.json.
 * Es una función asíncrona que retorna una Promesa con el arreglo de objetos.
 */
export async function listarContactos() {
  const res = await fetch(API_URL); // Realiza la petición GET por defecto
  if (!res.ok) throw new Error("Error al consultar el servidor");
  return res.json(); // Convierte los datos binarios/texto (JSON) en un objeto nativo de JS
}


/**
 * METODO POST: Envía un objeto nuevo para ser guardado persistentemente en el servidor.
 * Recibe el parámetro 'nuevoContacto' desde el formulario de React.
 */
export async function crearContacto(nuevoContacto) {
  const res = await fetch(API_URL, {
    method: "POST", // Especifica que insertará un nuevo registro
    headers: {
      "Content-Type": "application/json", // Cabecera obligatoria para indicar que enviamos un JSON
    },
    body: JSON.stringify(nuevoContacto), // Convierte el objeto de JS a texto plano JSON para la red
  });
  if (!res.ok) throw new Error("Error al crear el contacto");
  return res.json(); // Retorna el objeto creado, incluyendo el 'id' único generado por el servidor
}


/**
 * METODO PUT: Reemplaza por completo los datos de un contacto existente utilizando su ID.
 * Es el núcleo del flujo de actualización (Update) requerido para solucionar datos erróneos.
 */
export async function actualizarContactoPorId(id, datosActualizados) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT", // Método HTTP para actualización completa del recurso
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosActualizados), // Envía los datos modificados del formulario
  });
  if (!res.ok) throw new Error("Error al actualizar el contacto");
  return res.json(); // Retorna el contacto actualizado con sus nuevos datos
}


/**
 * METODO DELETE: Remueve un registro específico de la base de datos simulada usando su ID único.
 */
export async function eliminarContactoPorId(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE", // Método HTTP para destrucción/eliminación del recurso
  });
  if (!res.ok) throw new Error("Error al eliminar el contacto");
  return res.json();
}