const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'llave_secreta_ficha_3314811';

const protect = (req, res, next) => {
    // 1. Obtener el token que viaja en las cabeceras HTTP de tu fetch de React
    const authHeader = req.headers.authorization;

    // Verificar que la cabecera exista y empiece con la palabra estructurada 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No autorizado, token ausente o inválido' });
    }

    try {
        // 2. Separar la palabra 'Bearer' del string del token real
        const token = authHeader.split(' ')[1];

        // 3. Verificar y decodificar el contenido del token
        const decoded = jwt.verify(token, JWT_SECRET);

        // 4. Adjuntar los datos del usuario decodificado a la petición actual (req)
        req.user = decoded; 

        // Dar el pase al siguiente controlador en la ruta
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token de acceso vencido o corrupto' });
    }
};

module.exports = protect;