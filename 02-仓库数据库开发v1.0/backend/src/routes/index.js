const express = require('express');
const router = express.Router();

const authRoutes = require('./sys/authRoutes');
const userRoutes = require('./sys/userRoutes');
const roleRoutes = require('./sys/roleRoutes');
const logRoutes = require('./sys/logRoutes');
const loginLogRoutes = require('./sys/loginLogRoutes');
const spaceRoutes = require('./space/spaceRoutes');
const itemRoutes = require('./item/itemRoutes');
const exchangeRoutes = require('./exchange/activityRoutes');
const exchangeItemRoutes = require('./exchange/itemRoutes');
const exchangeMaterialRoutes = require('./exchange/materialRoutes');
const planRoutes = require('./plan/planRoutes');
const calendarRoutes = require('./calendar/calendarRoutes');
const exportRoutes = require('./export/exportRoutes');
const uploadRoutes = require('./uploadRoutes');

router.use('/auth', authRoutes);
router.use('/sys/user', userRoutes);
router.use('/sys/role', roleRoutes);
router.use('/sys/log', logRoutes);
router.use('/sys/login-log', loginLogRoutes);
router.use('/space', spaceRoutes);
router.use('/item', itemRoutes);
router.use('/exchange', exchangeRoutes);
router.use('/exchange-item', exchangeItemRoutes);
router.use('/exchange-material', exchangeMaterialRoutes);
router.use('/plan', planRoutes);
router.use('/calendar', calendarRoutes);
router.use('/export', exportRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;