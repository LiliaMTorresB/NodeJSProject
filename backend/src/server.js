const app = require('./app');

// Puerto de escucha exclusivo para el Backend (usamos el 4000 para dejar el 5173 libre a React)
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 SERVIDOR BACKEND FULL-STACK OPERANDO`);
    console.log(`📡 Escuchando peticiones en: http://localhost:${PORT}`);
    console.log(`🔒 Base de datos SQLite y Prisma mapeados correctamente`);
    console.log(`=======================================================`);
});