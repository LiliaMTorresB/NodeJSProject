// Middleware global para interceptar cualquier error que ocurra en los controladores
const errorHandler = (err, req, res, next) => {
    // Imprime el error con una alerta roja en la consola de tu servidor para que puedas debugear
    console.error("🔴 Error Detectado en el Servidor:", err.stack);
    
    // Si el error tiene un estado HTTP asignado (como 400 o 404), lo usa. Si no, por defecto es 500 (Error interno).
    const statusCode = err.status || 500;

    res.status(statusCode).json({
        message: err.message || 'Ocurrió un error interno en el servidor',
        error: process.env.NODE_ENV === 'development' ? err : {} // Solo muestra el detalle completo en desarrollo
    });
};

// ¡La línea clave que faltaba para que Express no falle!
module.exports = errorHandler;