/**
 * SERVICIO DE API - AGENDA ADSO (MIGRADO A NODE.JS & PRISMA)
 * Este archivo actúa como el puente de comunicación Full-Stack entre React y Node.js.
 * Todas las peticiones CRUD ahora incluyen el Token JWT almacenado en el LocalStorage.
 */

// URL Base de tu nuevo servidor en Node.js (Configurado en el puerto 4000)
const API_URL = "http://localhost:4000/api";

// ==========================================
// 🔑 SECCIÓN DE AUTENTICACIÓN (Requerimiento Richard)
// ==========================================

/**
 * METODO POST: Envía las credenciales al servidor para iniciar sesión.
 * Si es exitoso, guarda el token devuelto en el localStorage.
 */
export async function iniciarSesion(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Error al iniciar sesión");
  
  // Guardamos el token de seguridad de forma persistente en el navegador
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
  
  return data;
}

/**
 * METODO POST: Registra un nuevo usuario en la base de datos de Prisma.
 */
export async function registrarUsuario(email, password) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Error en el registro");
  return data;
}

/**
 * FUNCIÓN AUXILIAR: Cierra la sesión limpiando las credenciales de la memoria.
 */
export function cerrarSesion() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}


// ==========================================
// 📇 SECCIÓN DE CONTACTOS PROTEGIDOS (Requerimiento Cristian)
// ==========================================

/**
 * METODO GET: Recupera únicamente los contactos pertenecientes al usuario logueado.
 */
export async function listarContactos() {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/contactos`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}` // Inyección obligatoria del token para el authMiddleware
    }
  });
  if (!res.ok) throw new Error("Error al consultar el servidor");
  return res.json();
}

/**
 * METODO POST: Guarda un contacto asociándolo automáticamente al ID del usuario activo.
 */
export async function crearContacto(nuevoContacto) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/contactos`, {
    method: "POST", 
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(nuevoContacto), 
  });
  if (!res.ok) throw new Error("Error al crear el contacto");
  return res.json(); 
}

/**
 * METODO PUT: Actualiza los campos de un contacto validando la propiedad en el servidor.
 */
export async function actualizarContactoPorId(id, datosActualizados) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/contactos/${id}`, {
    method: "PUT", 
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(datosActualizados), 
  });
  if (!res.ok) throw new Error("Error al actualizar el contacto");
  return res.json(); 
}

/**
 * METODO DELETE: Remueve el contacto de forma física en la BD relacional de SQLite.
 */
export async function eliminarContactoPorId(id) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/contactos/${id}`, {
    method: "DELETE", 
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });
  if (!res.ok) throw new Error("Error al eliminar el contacto");
  return res.json();
}