const cron = require('node-cron');
const User = require('../models/User');

const startExpiryReminderJob = (sendEmail) => {
  // Roz subah 9:00 AM IST par chalega
  cron.schedule('0 9 * * *', async () => {
    try {
      const now = new Date();
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const expiringUsers = await User.find({
        planExpiryDate: { $gte: now, $lte: sevenDaysLater },
        membershipPlan: { $ne: 'Free Trial' },
      }).select('name email membershipPlan planExpiryDate');

      for (const user of expiringUsers) {
        const expiryDate = new Date(user.planExpiryDate).toLocaleDateString('en-IN');
        await sendEmail({
          to: user.email,
          subject: 'TitanFit Gym: Your Membership Expires Soon!',
          html: `
            <p>Hi <b>${user.name}</b>,</p>
            <p>Your <b>${user.membershipPlan}</b> plan expires on <b>${expiryDate}</b>.</p>
            <p>Renew now to keep your QR Gate Pass active without interruption!</p>
          `,
        });
      }
      console.log(`✅ Expiry reminders sent to ${expiringUsers.length} member(s).`);
    } catch (error) {
      console.error('Expiry Cron Error:', error);
    }
  });
};

module.exports = startExpiryReminderJob;
