const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

const profile = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.json({ success: true, data: user });
});

module.exports = { profile };
