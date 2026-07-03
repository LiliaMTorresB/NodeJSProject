const express = require('express');
const cors = require('cors');

// Importación de los enrutadores modulares
const authRoutes = require('./routes/authRoutes');
const contactoRoutes = require('./routes/contactoRoutes');

// Importación del middleware de manejo de errores global
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// --- MIDDLEWARES GLOBALES ---
app.use(cors()); // Permite el acceso de origen cruzado para conectar con tu Frontend en Vite
app.use(express.json()); // Configura Express para poder leer cuerpos de peticiones en formato JSON

// --- MONTAJE DE RUTAS ---
app.use('/api/auth', authRoutes);         // Endpoints de registro y login
app.use('/api/contactos', contactoRoutes); // Endpoints protegidos para tu Agenda ADSO

// --- MANEJADOR DE ERRORES CENTRALIZADO ---
app.use(errorHandler); // Intercepta cualquier fallo en los controladores para que no se caiga el proceso

module.exports = app;