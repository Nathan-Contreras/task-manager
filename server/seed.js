const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/User');
const Task = require('./src/models/Task');
const Comment = require('./src/models/Comment');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Conectado a MongoDB para la siembra...');

    // Limpiar base de datos previa
    await User.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});

    // Crear contraseñas encriptadas
    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Crear Usuarios de prueba
    const admin = await User.create({
      name: 'Admin VR',
      email: 'admin@vrinsitu.com',
      password: hashedPassword,
      role: 'Admin'
    });

    const user = await User.create({
      name: 'Developer Test',
      email: 'dev@vrinsitu.com',
      password: hashedPassword,
      role: 'Usuario'
    });

    console.log('>> Usuarios de prueba creados.');

    // 2. Crear Tareas de prueba
    const task1 = await Task.create({
    title: 'Diseñar interfaz Kanban',
    description: 'Crear maquetación en Tailwind con columnas Pendiente, En Proceso, Finalizado',
    status: 'Pendiente',
    priority: 'Alta',
    assignedTo: user._id,
    createdBy: admin._id,
    dueDate: new Date(Date.now() + 86400000 * 3), // En 3 días
    type: 'Tarea'
    });

    const task2 = await Task.create({
    title: 'Reunión de Feedback Backend',
    description: 'Revisar arquitectura en capas y endpoints JWT',
    status: 'En Proceso',
    priority: 'Media',
    assignedTo: admin._id,
    createdBy: admin._id,
    dueDate: new Date(Date.now() + 86400000), // Mañana
    type: 'Reunion'
    });

    const task3 = await Task.create({
    title: 'Validar flujo de autenticación',
    description: 'Comprobar login, persistencia de sesión y cierre seguro.',
    status: 'Finalizado',
    priority: 'Baja',
    assignedTo: user._id,
    createdBy: admin._id,
    dueDate: new Date(Date.now() - 86400000 * 2),
    type: 'Tarea',
    createdAt: new Date(Date.now() - 86400000 * 5),
    startedAt: new Date(Date.now() - 86400000 * 4),
    completedAt: new Date(Date.now() - 86400000 * 2)
    });

    await Task.create({
    title: 'Preparar documentación de API',
    description: 'Documentar endpoints principales para el equipo.',
    status: 'Finalizado',
    priority: 'Media',
    assignedTo: admin._id,
    createdBy: admin._id,
    dueDate: new Date(Date.now() - 86400000 * 4),
    type: 'Tarea',
    createdAt: new Date(Date.now() - 86400000 * 8),
    startedAt: new Date(Date.now() - 86400000 * 7),
    completedAt: new Date(Date.now() - 86400000 * 4)
    });

    await Task.create({
    title: 'Revisar permisos del equipo',
    description: 'Validar roles y accesos del panel administrativo.',
    status: 'En Proceso',
    priority: 'Alta',
    assignedTo: user._id,
    createdBy: admin._id,
    dueDate: new Date(Date.now() + 86400000 * 2),
    type: 'Tarea',
    createdAt: new Date(Date.now() - 86400000 * 2),
    startedAt: new Date(Date.now() - 86400000)
    });

    await Task.create({
    title: 'Definir nomenclatura visual',
    description: 'Alinear nombres de estados, prioridades y etiquetas.',
    status: 'Pendiente',
    priority: 'Baja',
    assignedTo: admin._id,
    createdBy: user._id,
    dueDate: new Date(Date.now() + 86400000 * 5),
    type: 'Tarea',
    createdAt: new Date(Date.now() - 86400000)
    });

    console.log('>> Tareas iniciales creadas.');

    // 3. Crear Comentario de prueba
    await Comment.create({
      task: task1._id,
      user: admin._id,
      text: 'Recuerda utilizar Framer Motion para los efectos de arrastrar!'
    });

    console.log('>> Comentario de prueba creado');
    console.log('>>> Base de datos poblada con éxito <<<');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el Script de Seed:', error);
    process.exit(1);
  }
};
seedDatabase();