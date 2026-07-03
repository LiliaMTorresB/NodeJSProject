const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '..', '..', 'prisma', 'dev.db');
const db = new sqlite3.Database(dbPath);

// SOLUCIÓN PRECISA: Si la tabla no existe o Prisma no la sincronizó, se crea automáticamente.
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS contacto (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        telefono TEXT NOT NULL,
        correo TEXT NOT NULL,
        etiqueta TEXT,
        createdAt TEXT,
        userId INTEGER
    )`);
});

const listarContactos = (req, res, next) => {
    const userId = req.user.id; 

    db.all('SELECT * FROM contacto WHERE userId = ?', [userId], (err, rows) => {
        if (err) return next(err);
        res.json(rows);
    });
};

const crearContacto = (req, res, next) => {
    const userId = req.user.id;
    const { nombre, telefono, correo, etiqueta } = req.body;

    if (!nombre || !telefono || !correo) {
        return res.status(400).json({ message: 'Nombre, teléfono y correo son obligatorios' });
    }

    const createdAt = new Date().toISOString();

    db.run(
        'INSERT INTO contacto (nombre, telefono, correo, etiqueta, createdAt, userId) VALUES (?, ?, ?, ?, ?, ?)',
        [nombre, telefono, correo, etiqueta || null, createdAt, userId],
        function (err) {
            if (err) return next(err);
            res.status(201).json({ id: this.lastID, nombre, telefono, correo, etiqueta, userId });
        }
    );
};

const actualizarContactoPorId = (req, res, next) => {
    const { id } = req.params;
    const { nombre, telefono, correo, etiqueta } = req.body;

    db.run(
        'UPDATE contacto SET nombre = ?, telefono = ?, correo = ?, etiqueta = ? WHERE id = ?',
        [nombre, telefono, correo, etiqueta || null, id],
        function (err) {
            if (err) return next(err);
            res.json({ message: 'Contacto actualizado con éxito' });
        }
    );
};

const eliminarContactoPorId = (req, res, next) => {
    const { id } = req.params;

    db.run('DELETE FROM contacto WHERE id = ?', [id], function (err) {
        if (err) return next(err);
        res.json({ message: 'Contacto eliminado con éxito' });
    });
};

module.exports = {
    listarContactos,
    crearContacto,
    actualizarContactoPorId,
    eliminarContactoPorId
};