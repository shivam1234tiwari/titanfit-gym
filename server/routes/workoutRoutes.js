const express = require('express');
const router = express.Router();
const { logWorkout, getUserWorkouts } = require('../controllers/workoutController');
const { protect } = require('../middleware/authMiddleware');

// Add root route for /api/workouts
router.get('/', protect, getUserWorkouts);

router.post('/log', protect, logWorkout);
router.get('/history', protect, getUserWorkouts);
// GET /api/workouts/overload-suggestions
// Note: 'Workout' ko apne actual workout model path se replace/confirm karein
router.get('/overload-suggestions', protect, async (req, res) => {
  try {
    const workouts = await Workout.find({ user: req.user.id }).sort({ createdAt: -1 });

    // Har exercise ka latest log aur highest 1RM (Personal Record) nikalenge
    const exerciseMap = {};

    for (const log of workouts) {
      const name = (log.exerciseName || log.exercise || '').trim();
      if (!name) continue;

      const weight = Number(log.weight) || 0;
      const reps = Number(log.reps) || 0;
      const sets = Number(log.sets) || 0;

      // Epley Formula for Estimated 1RM
      const estimated1RM = reps > 1 ? Math.round(weight * (1 + reps / 30)) : weight;

      if (!exerciseMap[name]) {
        // Smart Progressive Overload Suggestion Logic
        let suggestion = '';
        let nextWeight = weight;
        let nextReps = reps;

        if (reps >= 10 && weight > 0) {
          // 10+ reps hit ho gaye -> weight +2.5 kg badhao
          nextWeight = weight + 2.5;
          nextReps = Math.max(8, reps - 2);
          suggestion = `Increase weight to ${nextWeight} kg for ${nextReps} reps`;
        } else if (weight > 0) {
          // Weight same rakho, 1 rep extra push karo
          nextWeight = weight;
          nextReps = reps + 1;
          suggestion = `Keep ${nextWeight} kg and aim for ${nextReps} reps`;
        } else {
          suggestion = 'Log weight & reps to unlock overload targets';
        }

        exerciseMap[name] = {
          exercise: name,
          lastWeight: weight,
          lastReps: reps,
          lastSets: sets,
          lastVolume: sets * reps * weight,
          best1RM: estimated1RM,
          suggestedWeight: nextWeight,
          suggestedReps: nextReps,
          suggestion,
          lastLoggedAt: log.createdAt,
        };
      } else if (estimated1RM > exerciseMap[name].best1RM) {
        exerciseMap[name].best1RM = estimated1RM;
      }
    }

    return res.status(200).json({
      success: true,
      data: Object.values(exerciseMap),
    });
  } catch (error) {
    console.error('Overload Engine Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate progressive overload suggestions.',
    });
  }
});

module.exports = router;