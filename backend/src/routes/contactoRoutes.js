const express = require('express');
const router = express.Router();
const contactoController = require('../controllers/contactoController');
const authMiddleware = require('../middlewares/authMiddleware'); // O como se llame tu middleware de proteger rutas

// Todas las rutas de contactos usan el middleware de autenticación
router.use(authMiddleware);

// Mapeo exacto de rutas con el nuevo controlador SQLite nativo
router.get('/', contactoController.listarContactos);
router.post('/', contactoController.crearContacto);
router.put('/:id', contactoController.actualizarContactoPorId);
router.delete('/:id', contactoController.eliminarContactoPorId);

module.exports = router;