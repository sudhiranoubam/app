/**
 * Body Composition, Asia-Pacific BMI & Mifflin-St Jeor Calculation Engine
 *
 * Standards implemented:
 * - WHO / WPRO Asia-Pacific BMI classification (2000)
 * - Mifflin-St Jeor Resting Metabolic Rate / BMR equation (1990)
 * - US Navy Circumference Body Fat % equation (Hodgdon & Beckett, 1984)
 * - Deurenberg BMI-Age-Sex Body Fat % estimation (1991)
 * - IDF / WHO Asia-Pacific central obesity waist thresholds (M < 90 cm, F < 80 cm)
 * - 21-Day Program healthy reference ranges & projected goals
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BodyCompCalc = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ACTIVITY_LEVELS = [
    {
      id: 'sedentary',
      label: 'Sedentary',
      factor: 1.2,
      description: 'Desk-based lifestyle, little to no structured exercise',
    },
    {
      id: 'light',
      label: 'Lightly Active',
      factor: 1.375,
      description: 'Light exercise or sports 1–3 days/week',
    },
    {
      id: 'moderate',
      label: 'Moderately Active',
      factor: 1.55,
      description: 'Moderate exercise 3–5 days/week',
    },
    {
      id: 'very',
      label: 'Very Active',
      factor: 1.725,
      description: 'Hard training or physical activity 6–7 days/week',
    },
    {
      id: 'extra',
      label: 'Extra Active',
      factor: 1.9,
      description: 'Intense daily training or physically demanding occupation',
    },
  ];

  const GOALS = [
    { id: 'loss', label: 'Fat Loss (-500 kcal)', delta: -500, proteinPerKgLbm: 2.1, fatShare: 0.25 },
    { id: 'mild_loss', label: 'Mild Deficit (-300 kcal)', delta: -300, proteinPerKgLbm: 2.0, fatShare: 0.27 },
    { id: 'maintain', label: 'Maintenance (TDEE)', delta: 0, proteinPerKgLbm: 1.8, fatShare: 0.28 },
    { id: 'gain', label: 'Lean Gain (+300 kcal)', delta: 300, proteinPerKgLbm: 2.0, fatShare: 0.25 },
  ];

  const ASIA_PACIFIC_BMI_BANDS = [
    {
      id: 'underweight',
      formCategory: 'underweight',
      label: 'Underweight',
      rangeLabel: '< 18.5',
      min: 0,
      max: 18.5,
      tone: 'info',
      summary: 'Below healthy Asia-Pacific reference range',
    },
    {
      id: 'normal',
      formCategory: 'maintenance',
      label: 'Maintenance (Normal)',
      rangeLabel: '18.5 – 22.9',
      min: 18.5,
      max: 23.0,
      tone: 'optimal',
      summary: 'Optimal Asia-Pacific cardiometabolic risk range',
    },
    {
      id: 'overweight',
      formCategory: 'overweight',
      label: 'Overweight',
      rangeLabel: '23.0 – 24.9',
      min: 23.0,
      max: 25.0,
      tone: 'caution',
      summary: 'Elevated risk threshold for Asian populations',
    },
    {
      id: 'obese_1',
      formCategory: 'obese',
      label: 'Obese Class I',
      rangeLabel: '25.0 – 29.9',
      min: 25.0,
      max: 30.0,
      tone: 'elevated',
      summary: 'High cardiometabolic & visceral adiposity risk',
    },
    {
      id: 'obese_2',
      formCategory: 'obese',
      label: 'Obese Class II',
      rangeLabel: '≥ 30.0',
      min: 30.0,
      max: null,
      tone: 'high',
      summary: 'Very high clinical obesity classification',
    },
  ];

  function round(value, decimals = 1) {
    if (!Number.isFinite(value)) return null;
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  // Unit conversions
  function lbsToKg(lbs) {
    return lbs * 0.45359237;
  }

  function kgToLbs(kg) {
    return kg / 0.45359237;
  }

  function inchesToCm(inches) {
    return inches * 2.54;
  }

  function cmToInches(cm) {
    return cm / 2.54;
  }

  function ftInToCm(feet, inches) {
    return inchesToCm((Number(feet) || 0) * 12 + (Number(inches) || 0));
  }

  function cmToFtIn(cm) {
    const totalInches = cmToInches(cm);
    const feet = Math.floor(totalInches / 12);
    const inches = round(totalInches - feet * 12, 1);
    if (inches >= 12) {
      return { feet: feet + 1, inches: 0 };
    }
    return { feet, inches };
  }

  /**
   * Asia-Pacific BMI calculation and classification
   */
  function calculateAsiaPacificBMI(weightKg, heightCm) {
    if (!(weightKg > 0) || !(heightCm > 0)) return null;
    const heightM = heightCm / 100;
    const rawBmi = weightKg / (heightM * heightM);
    const bmi = round(rawBmi, 1);

    const band =
      ASIA_PACIFIC_BMI_BANDS.find((b) => bmi < b.max) ||
      ASIA_PACIFIC_BMI_BANDS[ASIA_PACIFIC_BMI_BANDS.length - 1];

    let globalWhoLabel = 'Normal';
    if (bmi < 18.5) globalWhoLabel = 'Underweight';
    else if (bmi < 25.0) globalWhoLabel = 'Normal';
    else if (bmi < 30.0) globalWhoLabel = 'Overweight';
    else globalWhoLabel = 'Obese';

    const healthyWeightMinKg = 18.5 * heightM * heightM;
    const healthyWeightMaxKg = 22.9 * heightM * heightM;
    const scalePercent = clamp(((bmi - 14) / (36 - 14)) * 100, 2, 98);

    return {
      bmi,
      rawBmi,
      category: band,
      globalWhoLabel,
      healthyWeightMinKg: round(healthyWeightMinKg, 1),
      healthyWeightMaxKg: round(healthyWeightMaxKg, 1),
      scalePercent: round(scalePercent, 1),
    };
  }

  /**
   * Mifflin-St Jeor BMR Equation (1990)
   */
  function calculateMifflinStJeorBMR(weightKg, heightCm, age, sex) {
    if (!(weightKg > 0) || !(heightCm > 0) || !(age > 0)) return null;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    const offset = sex === 'female' ? -161 : 5;
    return Math.round(base + offset);
  }

  /**
   * US Navy Body Fat % Equation (cm constants)
   */
  function calculateUSNavyBodyFat(sex, heightCm, waistCm, neckCm, hipCm) {
    if (!(heightCm > 0) || !(waistCm > 0) || !(neckCm > 0)) return null;

    if (sex === 'female') {
      if (!(hipCm > 0)) return null;
      const diff = waistCm + hipCm - neckCm;
      if (diff <= 0) return null;
      const density =
        1.29579 -
        0.35004 * Math.log10(diff) +
        0.221 * Math.log10(heightCm);
      const bf = 495 / density - 450;
      return round(clamp(bf, 3, 65), 1);
    }

    const diff = waistCm - neckCm;
    if (diff <= 0) return null;
    const density =
      1.0324 -
      0.19077 * Math.log10(diff) +
      0.15456 * Math.log10(heightCm);
    const bf = 495 / density - 450;
    return round(clamp(bf, 3, 65), 1);
  }

  /**
   * Deurenberg BMI-based Body Fat % fallback estimate
   */
  function calculateDeurenbergBodyFat(bmi, age, sex) {
    if (!(bmi > 0) || !(age > 0)) return null;
    const sexFlag = sex === 'female' ? 0 : 1;
    const bf = 1.2 * bmi + 0.23 * age - 10.8 * sexFlag - 5.4;
    return round(clamp(bf, 4, 65), 1);
  }

  /**
   * ACE Body Fat % Classification
   */
  function classifyBodyFat(bfPercent, sex) {
    if (!Number.isFinite(bfPercent)) return null;
    if (sex === 'female') {
      if (bfPercent < 14) return { label: 'Essential Fat', tone: 'info' };
      if (bfPercent < 21) return { label: 'Athletic', tone: 'optimal' };
      if (bfPercent < 25) return { label: 'Fitness', tone: 'optimal' };
      if (bfPercent < 32) return { label: 'Average', tone: 'caution' };
      return { label: 'Elevated / Obese', tone: 'elevated' };
    }
    if (bfPercent < 6) return { label: 'Essential Fat', tone: 'info' };
    if (bfPercent < 14) return { label: 'Athletic', tone: 'optimal' };
    if (bfPercent < 18) return { label: 'Fitness', tone: 'optimal' };
    if (bfPercent < 25) return { label: 'Average', tone: 'caution' };
    return { label: 'Elevated / Obese', tone: 'elevated' };
  }

  /**
   * Central adiposity metrics (Asia-Pacific waist cutoff & WHtR & WHR)
   */
  function calculateCentralAdiposity(sex, heightCm, waistCm, hipCm) {
    const result = {
      waistCm: waistCm > 0 ? round(waistCm, 1) : null,
      waistThresholdCm: sex === 'female' ? 80 : 90,
      waistStatus: null,
      whtr: null,
      whtrStatus: null,
      whr: null,
      whrThreshold: sex === 'female' ? 0.85 : 0.9,
      whrStatus: null,
    };

    if (waistCm > 0) {
      if (waistCm >= result.waistThresholdCm) {
        result.waistStatus = {
          label: `Elevated (≥ ${result.waistThresholdCm} cm)`,
          tone: 'elevated',
        };
      } else {
        result.waistStatus = {
          label: `Optimal (< ${result.waistThresholdCm} cm)`,
          tone: 'optimal',
        };
      }

      if (heightCm > 0) {
        const whtr = waistCm / heightCm;
        result.whtr = round(whtr, 2);
        if (whtr < 0.4) {
          result.whtrStatus = { label: 'Low (< 0.40)', tone: 'info' };
        } else if (whtr < 0.5) {
          result.whtrStatus = { label: 'Healthy (< 0.50)', tone: 'optimal' };
        } else if (whtr < 0.6) {
          result.whtrStatus = { label: 'Increased Risk (0.50–0.59)', tone: 'caution' };
        } else {
          result.whtrStatus = { label: 'High Risk (≥ 0.60)', tone: 'elevated' };
        }
      }

      if (hipCm > 0) {
        const whr = waistCm / hipCm;
        result.whr = round(whr, 2);
        result.whrStatus =
          whr >= result.whrThreshold
            ? { label: `Elevated (≥ ${result.whrThreshold})`, tone: 'elevated' }
            : { label: `Normal (< ${result.whrThreshold})`, tone: 'optimal' };
      }
    }

    return result;
  }

  /**
   * Healthy Reference Ranges for the 14-row Personal Health Data sheet
   */
  function getHealthyRanges(sex, bmiData) {
    const isFemale = sex === 'female';
    return {
      waistCmMax: isFemale ? 80 : 90,
      whrMax: isFemale ? 0.85 : 0.9,
      weightMinKg: bmiData ? bmiData.healthyWeightMinKg : null,
      weightMaxKg: bmiData ? bmiData.healthyWeightMaxKg : null,
      bodyFatRange: isFemale ? '18.0 – 28.0 %' : '10.0 – 20.0 %',
      visceralFatRange: '1 – 9 % (Low)',
      skeletalMuscleRange: isFemale ? '26.0 – 32.0 %' : '33.0 – 39.0 %',
      bodyAgeRange: '≤ Chronological Age',
      bmiRange: '18.5 – 22.9',
      pulseRange: '60 – 100 /Min',
      bpRange: '< 120 / 80 mmHg',
    };
  }

  /**
   * Projected 21-Day Program Goals based on calorie target & baseline metrics
   */
  function calculate21DayGoals(input, base) {
    if (!base.isValid) return null;

    // 1 kg body weight change ~ 7700 kcal cumulative delta
const goalType = String(input.goal || input.goalType || input.mode || '').toLowerCase();
const isGain = goalType.includes('gain') || goalType.includes('bulk') || goalType.includes('surplus');
const isLoss = goalType.includes('loss') || goalType.includes('cut') || goalType.includes('deficit');

const expectedWeightChangeKg = isGain ? 1.5 : isLoss ? -3.0 : 0;
const projectedWeightKg = round(Math.max(base.weightKg + expectedWeightChangeKg, 35), 1);
    const heightM = base.heightCm / 100;
    const projectedBmi = heightM > 0 ? round(projectedWeightKg / (heightM * heightM), 1) : null;

    // Rough waist projection (~0.8 cm per kg lost, bounded realistically)
    let projectedWaistCm = null;
    if (base.central.waistCm) {
      const waistChange = expectedWeightChangeKg * 0.8;
      projectedWaistCm = round(Math.max(base.central.waistCm + waistChange, 50), 1);
    }

    let projectedBodyFatPct = null;
    if (base.bodyFatPercent !== null) {
      const bfShift =
        expectedWeightChangeKg < 0
          ? clamp(expectedWeightChangeKg * 0.7, -3.0, 0)
          : clamp(expectedWeightChangeKg * 0.25, 0, 1.5);
      projectedBodyFatPct = round(clamp(base.bodyFatPercent + bfShift, 4, 60), 1);
    }

    return {
      weightKg: projectedWeightKg,
      bmi: projectedBmi,
      waistCm: projectedWaistCm,
      bodyFatPercent: projectedBodyFatPct,
      bodyAge: base.age ? `${base.age} yrs` : null,
      restingMetabolism: base.bmr,
    };
  }

  /**
   * Complete Client Assessment Calculator
   */
  function calculateAssessment(input) {
    const sex = input.sex === 'female' ? 'female' : 'male';
    const age = Number(input.age);
    const weightKg = Number(input.weightKg);
    const heightCm = Number(input.heightCm);
    const activityId = input.activityId || 'moderate';
    const goalId = input.goalId || 'maintain';
    const bfMethod = input.bfMethod || 'navy';

    const bmiData = calculateAsiaPacificBMI(weightKg, heightCm);
    const bmr = calculateMifflinStJeorBMR(weightKg, heightCm, age, sex);

    const activity =
      ACTIVITY_LEVELS.find((a) => a.id === activityId) || ACTIVITY_LEVELS[2];
    const tdee = bmr ? Math.round(bmr * activity.factor) : null;

    const goal = GOALS.find((g) => g.id === goalId) || GOALS[2];
    const minSafeCalories = sex === 'female' ? 1200 : 1500;
    const rawTargetCalories = tdee ? tdee + goal.delta : null;
    const targetCalories = rawTargetCalories
      ? Math.max(rawTargetCalories, minSafeCalories)
      : null;
    const hitSafetyFloor = Boolean(rawTargetCalories && rawTargetCalories < minSafeCalories);

    let bodyFatPercent = null;
    let bodyFatSource = null;

    if (bfMethod === 'manual' && Number(input.manualBodyFat) > 0) {
      bodyFatPercent = round(clamp(Number(input.manualBodyFat), 3, 65), 1);
      bodyFatSource = 'Direct Measurement (BIA / DEXA / Caliper)';
    } else if (bfMethod === 'navy') {
      const navyBf = calculateUSNavyBodyFat(
        sex,
        heightCm,
        Number(input.waistCm),
        Number(input.neckCm),
        Number(input.hipCm)
      );
      if (navyBf !== null) {
        bodyFatPercent = navyBf;
        bodyFatSource = 'US Navy Circumference Formula';
      }
    }

    if (bodyFatPercent === null && bfMethod === 'deurenberg' && bmiData) {
      bodyFatPercent = calculateDeurenbergBodyFat(bmiData.rawBmi, age, sex);
      bodyFatSource = 'Deurenberg BMI Estimate';
    }

    let fatMassKg = null;
    let leanMassKg = null;
    let ffmi = null;
    let bodyFatCategory = null;

    if (bodyFatPercent !== null && weightKg > 0) {
      fatMassKg = round(weightKg * (bodyFatPercent / 100), 1);
      leanMassKg = round(weightKg - fatMassKg, 1);
      const heightM = heightCm / 100;
      if (heightM > 0) {
        ffmi = round(leanMassKg / (heightM * heightM), 1);
      }
      bodyFatCategory = classifyBodyFat(bodyFatPercent, sex);
    }

    const central = calculateCentralAdiposity(
      sex,
      heightCm,
      Number(input.waistCm),
      Number(input.hipCm)
    );

    let macros = null;
    if (targetCalories) {
      const refLeanKg = leanMassKg || weightKg * (sex === 'female' ? 0.72 : 0.8);
      const proteinGrams = Math.round(
        clamp(refLeanKg * goal.proteinPerKgLbm, weightKg * 1.2, weightKg * 2.4)
      );
      const proteinCals = proteinGrams * 4;
      const fatCals = Math.round(targetCalories * goal.fatShare);
      const fatGrams = Math.round(fatCals / 9);
      const remainingCals = Math.max(targetCalories - proteinCals - fatGrams * 9, 0);
      const carbGrams = Math.round(remainingCals / 4);

      macros = {
        proteinGrams,
        fatGrams,
        carbGrams,
        proteinPct: Math.round((proteinCals / targetCalories) * 100),
        fatPct: Math.round(((fatGrams * 9) / targetCalories) * 100),
        carbPct: Math.max(
          0,
          100 -
            Math.round((proteinCals / targetCalories) * 100) -
            Math.round(((fatGrams * 9) / targetCalories) * 100)
        ),
      };
    }

    const healthyRanges = getHealthyRanges(sex, bmiData);

    const base = {
      isValid: Boolean(bmiData && bmr),
      sex,
      age: age > 0 ? age : null,
      weightKg: weightKg > 0 ? round(weightKg, 1) : null,
      heightCm: heightCm > 0 ? round(heightCm, 1) : null,
      hipCm: Number(input.hipCm) > 0 ? round(Number(input.hipCm), 1) : null,
      bmiData,
      bmr,
      activity,
      tdee,
      goal,
      targetCalories,
      hitSafetyFloor,
      minSafeCalories,
      bodyFatPercent,
      bodyFatSource,
      bodyFatCategory,
      fatMassKg,
      leanMassKg,
      ffmi,
      central,
      macros,
      healthyRanges,
    };

    base.goals21Day = calculate21DayGoals(input, base);
    return base;
  }

  return {
    ACTIVITY_LEVELS,
    GOALS,
    ASIA_PACIFIC_BMI_BANDS,
    round,
    lbsToKg,
    kgToLbs,
    inchesToCm,
    cmToInches,
    ftInToCm,
    cmToFtIn,
    calculateAsiaPacificBMI,
    calculateMifflinStJeorBMR,
    calculateUSNavyBodyFat,
    calculateDeurenbergBodyFat,
    classifyBodyFat,
    calculateCentralAdiposity,
    getHealthyRanges,
    calculateAssessment,
  };
});
