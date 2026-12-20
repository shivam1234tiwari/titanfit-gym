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
    const currentPlan = member.membershipPlan || 'Free Trial';
    const isExpired = !member.planExpiryDate || new Date(member.planExpiryDate) < now;

    if (isExpired) {
      await Attendance.create({
        user: member._id,
        status: 'DENIED_EXPIRED',
        planAtCheckIn: currentPlan,
      });

      return res.status(403).json({
        success: false,
        access: 'DENIED',
        memberName: member.name,
        plan: currentPlan,
        message: 'Membership Expired! Please renew at reception.',
      });
    }

    const daysLeft = Math.ceil((new Date(member.planExpiryDate) - now) / (1000 * 60 * 60 * 24));
    member.lastCheckIn = now;
    member.attendanceLogs.push({ checkInTime: now, verifiedBy: 'QR Gate Scanner' });
    await member.save();

    await Attendance.create({
      user: member._id,
      status: 'GRANTED',
      planAtCheckIn: currentPlan,
    });

    return res.status(200).json({
      success: true,
      access: 'GRANTED',
      memberName: member.name,
      plan: currentPlan,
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
      .populate('user', 'name email membershipPlan')
      .sort({ checkInTime: -1 })
      .limit(20);

    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Could not fetch attendance logs.' });
  }
});

// GET /api/attendance/at-risk — Admin Retention & Churn Alerts
router.get('/at-risk', async (req, res) => {
  try {
    const now = new Date();
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const members = await User.find({ role: 'member' })
      .select('name email phoneNumber membershipPlan planExpiryDate lastCheckIn assignedTrainer createdAt')
      .populate('assignedTrainer', 'name')
      .sort({ lastCheckIn: 1 });

    const atRisk = [];
    const expiringSoon = [];
    const expired = [];

    for (const member of members) {
      const hasPlan = member.membershipPlan && member.membershipPlan !== 'Free Trial';
      const expiryDate = member.planExpiryDate ? new Date(member.planExpiryDate) : null;
      const lastVisit = member.lastCheckIn ? new Date(member.lastCheckIn) : null;

      // 1. Expired members
      if (hasPlan && (!expiryDate || expiryDate < now)) {
        expired.push({
          ...member.toObject(),
          reason: 'Membership Expired',
        });
        continue;
      }

      // 2. Expiring within next 7 days
      if (hasPlan && expiryDate && expiryDate >= now && expiryDate <= sevenDaysLater) {
        const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
        expiringSoon.push({
          ...member.toObject(),
          daysLeft,
          reason: `Expires in ${daysLeft} day(s)`,
        });
      }

      // 3. Active member absent for 10+ days (or never checked in after 10 days of joining)
      const referenceDate = lastVisit || new Date(member.createdAt);
      if (referenceDate < tenDaysAgo) {
        const daysAbsent = Math.floor((now - referenceDate) / (1000 * 60 * 60 * 24));
        atRisk.push({
          ...member.toObject(),
          daysAbsent,
          reason: lastVisit ? `Absent for ${daysAbsent} days` : `Never checked in (${daysAbsent}d since join)`,
        });
      }
    }

    return res.status(200).json({
      success: true,
      summary: {
        atRiskCount: atRisk.length,
        expiringSoonCount: expiringSoon.length,
        expiredCount: expired.length,
      },
      data: {
        atRisk,
        expiringSoon,
        expired,
      },
    });
  } catch (error) {
    console.error('At-Risk Retention Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load retention alerts.',
    });
  }
});


module.exports = router;
