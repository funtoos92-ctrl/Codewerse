import cron from 'node-cron';
import User from '../models/User.js';
import Streak from '../models/Streak.js';
import { sendDailyReminder } from '../services/notificationService.js';

export const startCronJobs = () => {
  // Midnight UTC: Reset broken streaks
  cron.schedule('0 0 * * *', async () => {
    console.log('[CRON] Running streak validation check...');
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      const streaks = await Streak.find({ 
        lastActivityDate: { $lt: oneDayAgo },
        currentStreak: { $gt: 0 }
      });

      for (let streak of streaks) {
        streak.currentStreak = 0;
        await streak.save();
        // we can also notify user about streak break
      }
      
      if(streaks.length > 0) {
        console.log(`[CRON] Reset ${streaks.length} broken streaks.`);
      }
    } catch(err) {
      console.error('[CRON Error] Failed to update streaks:', err);
    }
  });

  // 8 AM UTC (Adjust based on user timezone ideally): Send Daily Reminder
  cron.schedule('0 8 * * *', async () => {
    console.log('[CRON] Sending daily reminders...');
    try {
      // Find users who haven't completed a challenge today
      const startOfDay = new Date();
      startOfDay.setUTCHours(0,0,0,0);
      
      const streaks = await Streak.find({
        $or: [
          { lastActivityDate: { $lt: startOfDay } },
          { lastActivityDate: null }
        ]
      }).populate('userId');

      for (let streak of streaks) {
        if (streak.userId && streak.userId.email) {
          await sendDailyReminder(streak.userId);
        }
      }
    } catch(err) {
      console.error('[CRON Error] Failed to send reminders:', err);
    }
  });
  
  console.log('Cron jobs scheduled successfully.');
};
