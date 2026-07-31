const jwt = require('jsonwebtoken');

// Verifica que exista un JWT válido
const verifyToken = (req, res, next) => {
    let token = req.headers.authorization;
    if (token && token.startsWith('Bearer')) {
        token = token.split(' ')[1];
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded; // Añadimos los datos del usuario a la request
            next();
        } catch (error) {
            res.status(401).json({ message: 'Token inválido o expirado' });
        }
    } else {
        res.status(401).json({ message: 'No hay token de autenticación' });
    }
};

// Verifica si el usuario tiene rol Admin[cite: 1]
const verifyAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'Admin') {
        next();
    } else {
        res.status(403).json({ message: 'Acceso denegado. Se requiere rol Admin' });
    }
};

module.exports = { verifyToken, verifyAdmin };