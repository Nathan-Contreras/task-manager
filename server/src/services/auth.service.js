const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (userData) => {
    const { name, email, password, role } = userData;
    
    const userExists = await User.findOne({ email });
    if (userExists) throw new Error('El usuario ya existe');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || 'Usuario'
    });

    return generateTokenResponse(user);
};

const loginUser = async (email, password) => {
    const user = await User.findOne({ email });
    if (!user) throw new Error('Credenciales inválidas');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Credenciales inválidas');

    return generateTokenResponse(user);
};

// Función auxiliar
const generateTokenResponse = (user) => {
    const token = jwt.sign(
        { id: user._id, role: user.role }, // Payload de JWT[cite: 1]
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
    return { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } };
};

module.exports = { registerUser, loginUser };