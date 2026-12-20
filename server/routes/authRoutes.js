const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Attendance = require('../models/Attendance');

// POST /api/attendance/checkin — Reception QR Scan Verification
router.post('/checkin', async (req, res) => {
  try {
    const { memberId } = req.body;
    if (!memberId) {
      return res.status(400).json({ success: false, message: 'Member ID is required.' });
    }

    const member = await User.findById(memberId).select('-password');
    if (!member) {
      return res.status(404).json({ success: false, message: 'Invalid Member QR Code.' });
    }

    const now = new Date();
    const isExpired = !member.planExpiryDate || new Date(member.planExpiryDate) < now;

    if (isExpired) {
      await Attendance.create({
        user: member._id,
        status: 'DENIED_EXPIRED',
        planAtCheckIn: member.activePlan || 'None',
      });

      return res.status(403).json({
        success: false,
        access: 'DENIED',
        memberName: member.name,
        plan: member.activePlan || 'No Active Plan',
        message: 'Membership Expired! Please renew at reception.',
      });
    }

    const daysLeft = Math.ceil((new Date(member.planExpiryDate) - now) / (1000 * 60 * 60 * 24));
    member.lastCheckIn = now;
    await member.save();

    await Attendance.create({
      user: member._id,
      status: 'GRANTED',
      planAtCheckIn: member.activePlan,
    });

    return res.status(200).json({
      success: true,
      access: 'GRANTED',
      memberName: member.name,
      plan: member.activePlan,
      daysLeft,
      message: `Access Granted! ${daysLeft} day(s) remaining.`,
    });
  } catch (error) {
    console.error('Check-in Error:', error);
    return res.status(500).json({ success: false, message: 'Server error verifying QR code.' });
  }
});

// GET /api/attendance/live-crowd — Last 90 min active check-ins
router.get('/live-crowd', async (req, res) => {
  try {
    const ninetyMinsAgo = new Date(Date.now() - 90 * 60 * 1000);
    const activeMembers = await Attendance.distinct('user', {
      status: 'GRANTED',
      checkInTime: { $gte: ninetyMinsAgo },
    });

    const count = activeMembers.length;
    const level = count < 10 ? 'Low' : count < 25 ? 'Moderate' : 'Peak';

    return res.status(200).json({
      success: true,
      activeCount: count,
      level,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch live crowd.' });
  }
});

// GET /api/attendance/recent — Admin Dashboard recent scans
router.get('/recent', async (req, res) => {
  try {
    const logs = await Attendance.find()
      .populate('user', 'name email activePlan')
      .sort({ checkInTime: -1 })
      .limit(20);

    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch attendance logs.' });
  }
});

module.exports = router;
