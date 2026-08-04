const User = require('../models/User');

const updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      activeTeamId: user.activeTeamId ? user.activeTeamId.toString() : null,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { updateProfile };
