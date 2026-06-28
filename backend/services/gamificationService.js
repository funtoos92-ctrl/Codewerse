import User from '../models/User.js';
import Streak from '../models/Streak.js';
import Badge from '../models/Badge.js';
import { createNotification } from './notificationService.js';

export const handleChallengeCompletion = async (userId) => {
  try {
    let streak = await Streak.findOne({ userId });
    
    if (!streak) {
      streak = new Streak({ userId, currentStreak: 1, bestStreak: 1, lastActivityDate: new Date() });
    } else {
      const now = new Date();
      const lastActivity = streak.lastActivityDate ? new Date(streak.lastActivityDate) : new Date(0);
      
      const diffMs = now - lastActivity;
      const hoursDiff = diffMs / (1000 * 60 * 60);

      // Same day check (rough estimate using hours, better to use reset at midnight)
      const isSameDay = now.toDateString() === lastActivity.toDateString();

      if (!isSameDay) {
        if (hoursDiff < 48) {
          // Continuous day
          streak.currentStreak += 1;
        } else {
          // Streak broken
          streak.currentStreak = 1;
        }
        
        if (streak.currentStreak > streak.bestStreak) {
          streak.bestStreak = streak.currentStreak;
        }
        
        streak.lastActivityDate = now;
      }
    }
    
    // Add history
    streak.streakHistory.push({ date: new Date(), action: 'challenge_completed' });
    await streak.save();

    await checkBadges(userId, streak);
    
    return streak;
  } catch (error) {
    console.error('Error updating gamification:', error);
  }
};

const checkBadges = async (userId, streak) => {
  const user = await User.findById(userId).populate('earnedBadges.badgeId');
  const allBadges = await Badge.find({});
  
  const earnedBadgeIds = user.earnedBadges.map(b => b.badgeId?._id.toString());
  
  let newlyUnlocked = [];

  for (let badge of allBadges) {
    if (earnedBadgeIds.includes(badge._id.toString())) continue;

    let unlocked = false;
    
    // Streak logic
    if (badge.criteria.metric === 'streak') {
      if (streak.currentStreak >= badge.criteria.value) {
        unlocked = true;
      }
    }
    
    // First blood
    if (badge.criteria.metric === 'submissions') {
      // Assuming handled by the fact that they completed one just now
      unlocked = true; 
    }

    if (unlocked) {
      user.earnedBadges.push({ badgeId: badge._id });
      newlyUnlocked.push(badge);
      
      await createNotification(
        userId, 
        'achievement', 
        `Badge Unlocked: ${badge.name}`, 
        `You earned the ${badge.name} badge! Keep up the good work!`,
        { badgeIcon: badge.icon }
      );
    }
  }

  if (newlyUnlocked.length > 0) {
    await user.save();
  }
};
