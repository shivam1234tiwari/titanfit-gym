const express = require('express');
const router = express.Router();

const MEAL_DATABASE = {
  'Muscle Gain': {
    Veg: {
      150: {
        calories: '2,600 kcal',
        protein: '95g',
        estimatedCost: '₹145/day',
        meals: [
          { time: 'Breakfast', item: 'Moong Dal Chilla (2) + 1 Banana + Peanuts (30g)' },
          { time: 'Lunch', item: 'Soya Chunks Curry (50g) + 3 Wheat Roti + Dal' },
          { time: 'Snack', item: 'Roasted Chana (50g) + Peanut Butter Toast (2)' },
          { time: 'Dinner', item: 'Rajma/Chana + Rice + Curd (100g)' },
        ],
      },
      250: {
        calories: '2,900 kcal',
        protein: '120g',
        estimatedCost: '₹235/day',
        meals: [
          { time: 'Breakfast', item: 'Oats (80g) + Milk + Peanut Butter + 2 Bananas' },
          { time: 'Lunch', item: 'Paneer Bhurji (100g) + 3 Roti + Dal + Salad' },
          { time: 'Snack', item: 'Soya Chunks Stir-fry (50g) + Sprouts Bowl' },
          { time: 'Dinner', item: 'Paneer/Tofu Curry (100g) + Brown/White Rice + Curd' },
        ],
      },
      400: {
        calories: '3,100 kcal',
        protein: '140g',
        estimatedCost: '₹380/day',
        meals: [
          { time: 'Breakfast', item: '1 Scoop Whey + Oats + Milk + Almonds (15g)' },
          { time: 'Lunch', item: 'Paneer Tikka (150g) + 3 Roti + Dal Tadka + Salad' },
          { time: 'Snack', item: 'Greek Yogurt / Hung Curd + Peanut Butter + Banana' },
          { time: 'Dinner', item: 'Tofu/Paneer Masala (150g) + Quinoa/Rice + Veggies' },
        ],
      },
    },
    Egg: {
      150: {
        calories: '2,650 kcal',
        protein: '105g',
        estimatedCost: '₹140/day',
        meals: [
          { time: 'Breakfast', item: '3 Boiled Eggs + 2 Whole Wheat Toast + 1 Banana' },
          { time: 'Lunch', item: 'Soya Chunks (50g) + 3 Roti + Dal' },
          { time: 'Snack', item: 'Roasted Chana (50g) + 2 Egg Whites' },
          { time: 'Dinner', item: 'Egg Bhurji (3 Eggs) + 3 Roti + Salad' },
        ],
      },
      250: {
        calories: '2,950 kcal',
        protein: '130g',
        estimatedCost: '₹230/day',
        meals: [
          { time: 'Breakfast', item: '4 Whole Eggs Omelette + Oats (60g) + Milk' },
          { time: 'Lunch', item: 'Egg Curry (3 Eggs) + Rice + Dal + Salad' },
          { time: 'Snack', item: 'Peanut Butter Banana Sandwich + Roasted Chana' },
          { time: 'Dinner', item: 'Paneer (100g) / Soya + 3 Roti + Curd' },
        ],
      },
      400: {
        calories: '3,150 kcal',
        protein: '150g',
        estimatedCost: '₹370/day',
        meals: [
          { time: 'Breakfast', item: '4 Eggs + 2 Toast + 1 Scoop Whey Shake' },
          { time: 'Lunch', item: 'Egg Masala (4 Eggs) + Brown Rice + Veggies' },
          { time: 'Snack', item: 'Paneer Cubes (100g) + Mixed Nuts' },
          { time: 'Dinner', item: '5 Egg Whites Omelette + 3 Roti + Dal + Curd' },
        ],
      },
    },
    'Non-Veg': {
      150: {
        calories: '2,700 kcal',
        protein: '115g',
        estimatedCost: '₹150/day',
        meals: [
          { time: 'Breakfast', item: '3 Boiled Eggs + Poha / Upma' },
          { time: 'Lunch', item: 'Chicken Curry (150g) + 3 Roti + Rice' },
          { time: 'Snack', item: 'Roasted Chana (50g) + 1 Banana' },
          { time: 'Dinner', item: 'Soya Chunks (50g) + 2 Egg Bhurji + 2 Roti' },
        ],
      },
      250: {
        calories: '2,950 kcal',
        protein: '140g',
        estimatedCost: '₹240/day',
        meals: [
          { time: 'Breakfast', item: '4 Eggs + 2 Whole Wheat Toast + Banana' },
          { time: 'Lunch', item: 'Chicken Breast (200g) + Rice + Dal + Salad' },
          { time: 'Snack', item: 'Peanut Butter Toast + Curd' },
          { time: 'Dinner', item: 'Chicken Keema (150g) + 3 Roti + Green Veggies' },
        ],
      },
      400: {
        calories: '3,200 kcal',
        protein: '165g',
        estimatedCost: '₹390/day',
        meals: [
          { time: 'Breakfast', item: '1 Scoop Whey + Oats + 3 Boiled Eggs' },
          { time: 'Lunch', item: 'Grilled Chicken (250g) + Brown Rice + Broccoli' },
          { time: 'Snack', item: 'Boiled Chicken Salad (100g) + Mixed Nuts' },
          { time: 'Dinner', item: 'Fish / Chicken (200g) + Sweet Potato + Veggies' },
        ],
      },
    },
  },
  'Weight Loss': {
    Veg: {
      150: {
        calories: '1,700 kcal',
        protein: '80g',
        estimatedCost: '₹135/day',
        meals: [
          { time: 'Breakfast', item: 'Poha with Sprouts + Black Coffee/Green Tea' },
          { time: 'Lunch', item: 'Soya Chunks (50g) + 2 Wheat Roti + Salad' },
          { time: 'Snack', item: 'Roasted Makhana / Chana (40g) + Apple' },
          { time: 'Dinner', item: 'Moong Dal Khichdi + Cucumber Raita' },
        ],
      },
      250: {
        calories: '1,800 kcal',
        protein: '100g',
        estimatedCost: '₹220/day',
        meals: [
          { time: 'Breakfast', item: 'Besan Chilla (2) + Low-Fat Paneer (50g)' },
          { time: 'Lunch', item: 'Low-Fat Paneer Curry (100g) + 2 Roti + Green Salad' },
          { time: 'Snack', item: 'Sprouts Chaat + Green Tea' },
          { time: 'Dinner', item: 'Soya Bhurji (50g) + Stir-Fried Veggies + Curd' },
        ],
      },
      400: {
        calories: '1,850 kcal',
        protein: '120g',
        estimatedCost: '₹360/day',
        meals: [
          { time: 'Breakfast', item: '1 Scoop Whey + Chia Seeds + Water/Skim Milk' },
          { time: 'Lunch', item: 'Paneer Tikka (120g) + Salad + 1 Multigrain Roti' },
          { time: 'Snack', item: 'Almonds (15g) + Greek Yogurt' },
          { time: 'Dinner', item: 'Tofu Stir-fry (150g) + Clear Veg Soup' },
        ],
      },
    },
    Egg: {
      150: {
        calories: '1,700 kcal',
        protein: '90g',
        estimatedCost: '₹135/day',
        meals: [
          { time: 'Breakfast', item: '3 Boiled Egg Whites + 1 Whole Egg + Tea' },
          { time: 'Lunch', item: '2 Roti + Dal + Soya Chunks (40g) + Salad' },
          { time: 'Snack', item: 'Roasted Chana (40g) + Cucumber' },
          { time: 'Dinner', item: 'Egg Bhurji (2 Whole + 2 Whites) + Veggies' },
        ],
      },
      250: {
        calories: '1,800 kcal',
        protein: '110g',
        estimatedCost: '₹220/day',
        meals: [
          { time: 'Breakfast', item: '4 Egg Whites + 1 Whole Egg + 1 Toast' },
          { time: 'Lunch', item: 'Egg Curry (3 Eggs) + 2 Roti + Salad' },
          { time: 'Snack', item: 'Sprouts Bowl + Green Tea' },
          { time: 'Dinner', item: 'Low-Fat Paneer (100g) + Sautéed Veggies' },
        ],
      },
      400: {
        calories: '1,850 kcal',
        protein: '130g',
        estimatedCost: '₹355/day',
        meals: [
          { time: 'Breakfast', item: '1 Scoop Whey + 3 Boiled Egg Whites' },
          { time: 'Lunch', item: 'Egg Masala (3 Whites + 2 Whole) + Salad' },
          { time: 'Snack', item: 'Greek Yogurt + Berries/Apple + Almonds' },
          { time: 'Dinner', item: 'Tofu/Paneer Salad (120g) + Veg Soup' },
        ],
      },
    },
    'Non-Veg': {
      150: {
        calories: '1,750 kcal',
        protein: '105g',
        estimatedCost: '₹145/day',
        meals: [
          { time: 'Breakfast', item: '3 Boiled Egg Whites + 1 Whole Egg' },
          { time: 'Lunch', item: 'Chicken Breast (150g) + 2 Roti + Salad' },
          { time: 'Snack', item: 'Roasted Chana (30g) + Black Coffee' },
          { time: 'Dinner', item: 'Clear Chicken Soup + Stir-Fried Veggies' },
        ],
      },
      250: {
        calories: '1,850 kcal',
        protein: '125g',
        estimatedCost: '₹235/day',
        meals: [
          { time: 'Breakfast', item: '4 Egg Whites + 1 Whole Egg Omelette' },
          { time: 'Lunch', item: 'Grilled Chicken (180g) + Salad + 1 Roti' },
          { time: 'Snack', item: 'Boiled Eggs (2 Whites) + Apple' },
          { time: 'Dinner', item: 'Chicken Tikka (150g) + Cucumber Salad' },
        ],
      },
      400: {
        calories: '1,900 kcal',
        protein: '145g',
        estimatedCost: '₹375/day',
        meals: [
          { time: 'Breakfast', item: '1 Scoop Whey + 3 Egg Whites' },
          { time: 'Lunch', item: 'Grilled Chicken Breast (200g) + Quinoa/Salad' },
          { time: 'Snack', item: 'Greek Yogurt + Almonds (10g)' },
          { time: 'Dinner', item: 'Baked Fish / Chicken (180g) + Steamed Broccoli' },
        ],
      },
    },
  },
  Maintenance: {
    Veg: {
      150: {
        calories: '2,200 kcal',
        protein: '75g',
        estimatedCost: '₹130/day',
        meals: [
          { time: 'Breakfast', item: 'Aloo/Poha + Curd (100g) + Peanuts' },
          { time: 'Lunch', item: '3 Roti + Dal + Sabzi + Rice + Salad' },
          { time: 'Snack', item: 'Roasted Chana + Tea/Coffee' },
          { time: 'Dinner', item: 'Soya Curry (40g) + 2 Roti + Dal' },
        ],
      },
      250: {
        calories: '2,250 kcal',
        protein: '95g',
        estimatedCost: '₹220/day',
        meals: [
          { time: 'Breakfast', item: 'Besan Chilla (2) + Curd + Fruit' },
          { time: 'Lunch', item: 'Balanced Thali: 3 Roti + Dal + Paneer (75g) + Salad' },
          { time: 'Snack', item: 'Sprouts + Handful of Almonds' },
          { time: 'Dinner', item: 'Khichdi + Paneer Bhurji (60g) + Raita' },
        ],
      },
      400: {
        calories: '2,300 kcal',
        protein: '115g',
        estimatedCost: '₹350/day',
        meals: [
          { time: 'Breakfast', item: 'Oats + 1 Scoop Whey + Mixed Nuts' },
          { time: 'Lunch', item: 'Paneer (100g) + 2 Multigrain Roti + Dal + Salad' },
          { time: 'Snack', item: 'Greek Yogurt + Seasonal Fruit' },
          { time: 'Dinner', item: 'Tofu Curry (100g) + Brown Rice + Soup' },
        ],
      },
    },
    Egg: {
      150: {
        calories: '2,200 kcal',
        protein: '85g',
        estimatedCost: '₹135/day',
        meals: [
          { time: 'Breakfast', item: '2 Boiled Eggs + 2 Wheat Toast + Tea' },
          { time: 'Lunch', item: '3 Roti + Dal + Sabzi + Salad' },
          { time: 'Snack', item: 'Roasted Chana + Banana' },
          { time: 'Dinner', item: 'Egg Bhurji (2 Eggs) + 2 Roti + Curd' },
        ],
      },
      250: {
        calories: '2,250 kcal',
        protein: '105g',
        estimatedCost: '₹225/day',
        meals: [
          { time: 'Breakfast', item: '3 Eggs Omelette + 2 Whole Wheat Toast' },
          { time: 'Lunch', item: 'Egg Curry (2 Eggs) + Rice + Dal + Salad' },
          { time: 'Snack', item: 'Peanut Butter Toast + Fruit' },
          { time: 'Dinner', item: 'Paneer/Soya Sabzi + 2 Roti + Curd' },
        ],
      },
      400: {
        calories: '2,300 kcal',
        protein: '120g',
        estimatedCost: '₹360/day',
        meals: [
          { time: 'Breakfast', item: '3 Eggs + Oats + Nuts' },
          { time: 'Lunch', item: 'Egg Masala (3 Eggs) + Brown Rice + Salad' },
          { time: 'Snack', item: '1 Scoop Whey / Greek Yogurt + Apple' },
          { time: 'Dinner', item: 'Paneer Tikka (100g) + 2 Roti + Soup' },
        ],
      },
    },
    'Non-Veg': {
      150: {
        calories: '2,250 kcal',
        protein: '95g',
        estimatedCost: '₹145/day',
        meals: [
          { time: 'Breakfast', item: '2 Boiled Eggs + Poha' },
          { time: 'Lunch', item: 'Chicken Curry (120g) + 2 Roti + Rice + Salad' },
          { time: 'Snack', item: 'Roasted Chana + Fruit' },
          { time: 'Dinner', item: 'Dal + 2 Roti + 2 Egg Whites' },
        ],
      },
      250: {
        calories: '2,300 kcal',
        protein: '115g',
        estimatedCost: '₹235/day',
        meals: [
          { time: 'Breakfast', item: '3 Eggs + 2 Whole Wheat Toast' },
          { time: 'Lunch', item: 'Chicken Breast (150g) + Rice + Dal + Salad' },
          { time: 'Snack', item: 'Curd + Roasted Peanuts' },
          { time: 'Dinner', item: 'Chicken/Egg Bhurji + 2 Roti + Veggies' },
        ],
      },
      400: {
        calories: '2,350 kcal',
        protein: '130g',
        estimatedCost: '₹375/day',
        meals: [
          { time: 'Breakfast', item: '3 Eggs + Oats + Milk' },
          { time: 'Lunch', item: 'Grilled Chicken (180g) + Brown Rice + Salad' },
          { time: 'Snack', item: '1 Scoop Whey + Almonds' },
          { time: 'Dinner', item: 'Fish / Chicken (150g) + 2 Roti + Soup' },
        ],
      },
    },
  },
};

// GET /api/diet/indian-plan?goal=Muscle%20Gain&dietType=Veg&budget=250
router.get('/indian-plan', (req, res) => {
  const goal = req.query.goal || 'Muscle Gain';
  const dietType = req.query.dietType || 'Veg';
  const budget = req.query.budget || '250';

  const plan =
    MEAL_DATABASE[goal]?.[dietType]?.[budget] ||
    MEAL_DATABASE['Maintenance'].Veg[250];

  return res.status(200).json({
    success: true,
    goal,
    dietType,
    budget: Number(budget),
    plan,
  });
});

module.exports = router;
