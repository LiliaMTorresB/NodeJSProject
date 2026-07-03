const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Ruta al archivo de la base de datos
const dbPath = path.resolve(__dirname, '..', '..', 'prisma', 'dev.db');
const db = new sqlite3.Database(dbPath);

// SOLUCIÓN DEFINITIVA: Forzar la creación de la tabla de inmediato
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS User (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            createdAt TEXT NOT NULL
        )
    `);
});

const JWT_SECRET = process.env.JWT_SECRET || 'llave_secreta_ficha_3314811';

const register = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Correo y contraseña requeridos' });

    db.get('SELECT * FROM User WHERE email = ?', [email], async (err, row) => {
        if (err) return next(err);
        if (row) return res.status(400).json({ message: 'Este correo ya está registrado' });

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const createdAt = new Date().toISOString();

            db.run(
                'INSERT INTO User (email, password, createdAt) VALUES (?, ?, ?)',
                [email, hashedPassword, createdAt],
                function (insertErr) {
                    if (insertErr) return next(insertErr);
                    res.status(201).json({ message: 'Usuario registrado con éxito', userId: this.lastID });
                }
            );
        } catch (cryptoErr) {
            next(cryptoErr);
        }
    });
};

const login = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Por favor rellene todos los campos' });

    db.get('SELECT * FROM User WHERE email = ?', [email], async (err, user) => {
        if (err) return next(err);
        if (!user) return res.status(401).json({ message: 'Credenciales inválidas' });

        try {
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(401).json({ message: 'Credenciales inválidas' });

            const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ message: 'Inicio de sesión exitoso', token, user: { id: user.id, email: user.email } });
        } catch (cryptoErr) {
            next(cryptoErr);
        }
    });
};

module.exports = { register, login };