(function () {
  'use strict';

  const Calc = window.BodyCompCalc;
  if (!Calc) return;

  const state = {
    unit: 'metric', // 'metric' | 'imperial'
    sex: 'male', // 'male' | 'female'
    bfMethod: 'navy', // 'navy' | 'manual' | 'deurenberg'
  };

  const el = {
    form: document.getElementById('assessment-form'),
    clientName: document.getElementById('client-name'),
    assessmentDate: document.getElementById('assessment-date'),
    clientDob: document.getElementById('client-dob'),
    batchNumber: document.getElementById('batch-number'),
    healthBuddy: document.getElementById('health-buddy'),
    clinicName: document.getElementById('clinic-name'),
    clientWhatsapp: document.getElementById('client-whatsapp'),
    clientEmail: document.getElementById('client-email'),
    clientAddress: document.getElementById('client-address'),

    age: document.getElementById('age'),
    weight: document.getElementById('weight'),
    weightUnitLabel: document.getElementById('weight-unit-label'),
    goalWeightUnit: document.getElementById('goal-weight-unit'),
    heightMetricWrap: document.getElementById('height-metric-wrap'),
    heightImperialWrap: document.getElementById('height-imperial-wrap'),
    heightCm: document.getElementById('height-cm'),
    heightFt: document.getElementById('height-ft'),
    heightIn: document.getElementById('height-in'),

    bfNavyFields: document.getElementById('bf-navy-fields'),
    bfManualFields: document.getElementById('bf-manual-fields'),
    bfDeurenbergNote: document.getElementById('bf-deurenberg-note'),
    waist: document.getElementById('waist'),
    hip: document.getElementById('hip'),
    neck: document.getElementById('neck'),
    hipReqTag: document.getElementById('hip-req-tag'),
    manualBf: document.getElementById('manual-bf'),
    waistManual: document.getElementById('waist-manual'),
    hipManual: document.getElementById('hip-manual'),
    waistDeurenberg: document.getElementById('waist-deurenberg'),
    hipDeurenberg: document.getElementById('hip-deurenberg'),

    visceralFat: document.getElementById('visceral-fat'),
    skeletalMuscle: document.getElementById('skeletal-muscle'),
    bodyAge: document.getElementById('body-age'),
    pulseRate: document.getElementById('pulse-rate'),
    bloodPressure: document.getElementById('blood-pressure'),
    medicalIssue: document.getElementById('medical-issue'),

    activityLevel: document.getElementById('activity-level'),
    activityDescription: document.getElementById('activity-description'),
    goalSelect: document.getElementById('goal-select'),
    goalWeightOverride: document.getElementById('goal-weight-override'),
    goalWaistOverride: document.getElementById('goal-waist-override'),

    btnSample: document.getElementById('btn-sample'),
    btnReset: document.getElementById('btn-reset'),
    btnCopy: document.getElementById('btn-copy'),
    btnPrint: document.getElementById('btn-print'),
    copyToast: document.getElementById('copy-toast'),

    // Sheet Header
    cardClinic: document.getElementById('card-clinic-display'),
    cardName: document.getElementById('card-name'),
    cardAge: document.getElementById('card-age'),
    cardDob: document.getElementById('card-dob'),
    cardGender: document.getElementById('card-gender'),
    cardAddress: document.getElementById('card-address'),
    cardEmail: document.getElementById('card-email'),
    cardWhatsapp: document.getElementById('card-whatsapp'),
    cardBatch: document.getElementById('card-batch'),
    cardBuddy: document.getElementById('card-buddy'),

    cardEmpty: document.getElementById('card-empty-state'),
    cardContent: document.getElementById('card-content'),

    // Table Cells
    tblPreDate: document.getElementById('tbl-pre-date'),
    tPreHeight: document.getElementById('t-pre-height'),
    tGoalHeight: document.getElementById('t-goal-height'),
    tRangeHeight: document.getElementById('t-range-height'),

    tPreWaist: document.getElementById('t-pre-waist'),
    tGoalWaist: document.getElementById('t-goal-waist'),
    tRangeWaist: document.getElementById('t-range-waist'),

    tPreHip: document.getElementById('t-pre-hip'),
    tGoalHip: document.getElementById('t-goal-hip'),

    tPreWhr: document.getElementById('t-pre-whr'),
    tGoalWhr: document.getElementById('t-goal-whr'),
    tRangeWhr: document.getElementById('t-range-whr'),

    tPreWeight: document.getElementById('t-pre-weight'),
    tGoalWeight: document.getElementById('t-goal-weight'),
    tRangeWeight: document.getElementById('t-range-weight'),

    tPreBf: document.getElementById('t-pre-bf'),
    tGoalBf: document.getElementById('t-goal-bf'),
    tRangeBf: document.getElementById('t-range-bf'),

    tPreVisceral: document.getElementById('t-pre-visceral'),
    tRangeVisceral: document.getElementById('t-range-visceral'),
    tPreMuscle: document.getElementById('t-pre-muscle'),
    tRangeMuscle: document.getElementById('t-range-muscle'),

    tPreBodyage: document.getElementById('t-pre-bodyage'),
    tGoalBodyage: document.getElementById('t-goal-bodyage'),
    tRangeBodyage: document.getElementById('t-range-bodyage'),

    tPreBmr: document.getElementById('t-pre-bmr'),
    tGoalBmr: document.getElementById('t-goal-bmr'),
    tRangeBmr: document.getElementById('t-range-bmr'),

    tPreBmi: document.getElementById('t-pre-bmi'),
    tGoalBmi: document.getElementById('t-goal-bmi'),

    chkUnderweight: document.getElementById('chk-underweight'),
    chkMaintenance: document.getElementById('chk-maintenance'),
    chkOverweight: document.getElementById('chk-overweight'),
    chkObese: document.getElementById('chk-obese'),

    tPrePulse: document.getElementById('t-pre-pulse'),
    tPreBp: document.getElementById('t-pre-bp'),
    tMedicalIssue: document.getElementById('t-medical-issue'),

    // Insights Strip
    cardBmiBadge: document.getElementById('card-bmi-badge'),
    cardBmiMarker: document.getElementById('card-bmi-marker'),
    cardWhoComparison: document.getElementById('card-who-comparison'),
    cardBfSource: document.getElementById('card-bf-source'),
    cardLbm: document.getElementById('card-lbm'),
    cardFm: document.getElementById('card-fm'),
    cardFfmi: document.getElementById('card-ffmi'),
    cardWhtr: document.getElementById('card-whtr'),

    cardBmr: document.getElementById('card-bmr'),
    cardActivityLabel: document.getElementById('card-activity-label'),
    cardTdee: document.getElementById('card-tdee'),
    cardGoalLabel: document.getElementById('card-goal-label'),
    cardTargetKcal: document.getElementById('card-target-kcal'),
    cardMacrosInline: document.getElementById('card-macros-inline'),
    cardSafetyBanner: document.getElementById('card-safety-banner'),
    cardFloorVal: document.getElementById('card-floor-val'),
  };

  let latestAssessment = null;

  function initSelects() {
    el.activityLevel.innerHTML = Calc.ACTIVITY_LEVELS.map(
      (a) => `<option value="${a.id}">${a.label} (${a.factor}×)</option>`
    ).join('');
    el.activityLevel.value = 'moderate';

    el.goalSelect.innerHTML = Calc.GOALS.map(
      (g) => `<option value="${g.id}">${g.label}</option>`
    ).join('');
    el.goalSelect.value = 'maintain';
  }

  function setTodayDate() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    el.assessmentDate.value = `${yyyy}-${mm}-${dd}`;
  }

  function formatShortDate(isoStr) {
    if (!isoStr) return 'Date';
    const parts = isoStr.split('-');
    if (parts.length !== 3) return isoStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function formatNumber(n) {
    return Number(n).toLocaleString('en-US');
  }

  function formatWeight(kg) {
    if (kg === null || kg === undefined) return '—';
    if (state.unit === 'imperial') {
      return `${Calc.round(Calc.kgToLbs(kg), 1)} lbs`;
    }
    return `${Calc.round(kg, 1)} kg`;
  }

  function formatCircumference(cm) {
    if (cm === null || cm === undefined) return '—';
    if (state.unit === 'imperial') {
      return `${Calc.round(Calc.cmToInches(cm), 1)} in`;
    }
    return `${Calc.round(cm, 1)} cm`;
  }

  function formatHeightDisplay(heightCm) {
    if (!(heightCm > 0)) return '—';
    if (state.unit === 'imperial') {
      const { feet, inches } = Calc.cmToFtIn(heightCm);
      return `${feet}' ${inches}"`;
    }
    return `${Calc.round(heightCm, 1)} cm`;
  }

  function setToneClass(node, tone, baseClass) {
    node.className = baseClass;
    if (tone) node.classList.add(`tone-${tone}`);
  }

  function getActiveWaistRaw() {
    if (state.bfMethod === 'navy') return el.waist.value;
    if (state.bfMethod === 'manual') return el.waistManual.value;
    return el.waistDeurenberg.value;
  }

  function getActiveHipRaw() {
    if (state.bfMethod === 'navy') return el.hip.value;
    if (state.bfMethod === 'manual') return el.hipManual.value;
    return el.hipDeurenberg.value;
  }

  function syncFieldGroup(sourceInput, group) {
    const val = sourceInput.value;
    group.forEach((input) => {
      if (input !== sourceInput) input.value = val;
    });
  }

  function syncAgeFromDob() {
    const dobStr = el.clientDob.value;
    if (!dobStr) return;
    const parts = dobStr.split('-');
    if (parts.length !== 3) return;
    const dob = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const ref = el.assessmentDate.value ? new Date(el.assessmentDate.value) : new Date();
    let age = ref.getFullYear() - dob.getFullYear();
    const mDiff = ref.getMonth() - dob.getMonth();
    if (mDiff < 0 || (mDiff === 0 && ref.getDate() < dob.getDate())) {
      age--;
    }
    if (age >= 10 && age <= 115) {
      el.age.value = age;
    }
  }

  function readInputsInMetric() {
    const isImp = state.unit === 'imperial';

    const rawWeight = parseFloat(el.weight.value);
    const weightKg = Number.isFinite(rawWeight)
      ? isImp
        ? Calc.lbsToKg(rawWeight)
        : rawWeight
      : 0;

    let heightCm = 0;
    if (isImp) {
      const ft = parseFloat(el.heightFt.value) || 0;
      const inc = parseFloat(el.heightIn.value) || 0;
      heightCm = Calc.ftInToCm(ft, inc);
    } else {
      heightCm = parseFloat(el.heightCm.value) || 0;
    }

    const toCm = (raw) => {
      const v = parseFloat(raw);
      if (!Number.isFinite(v) || v <= 0) return 0;
      return isImp ? Calc.inchesToCm(v) : v;
    };

    return {
      sex: state.sex,
      age: parseFloat(el.age.value) || 0,
      weightKg,
      heightCm,
      waistCm: toCm(getActiveWaistRaw()),
      hipCm: toCm(getActiveHipRaw()),
      neckCm: toCm(el.neck.value),
      manualBodyFat: parseFloat(el.manualBf.value) || 0,
      bfMethod: state.bfMethod,
      activityId: el.activityLevel.value,
      goalId: el.goalSelect.value,
    };
  }

  function updateGhostUnits() {
    const isImp = state.unit === 'imperial';
    document.querySelectorAll('[data-unit-ghost]').forEach((node) => {
      const type = node.dataset.unitGhost;
      if (type === 'height') node.textContent = isImp ? 'in' : 'cm';
      if (type === 'circ') node.textContent = isImp ? 'in' : 'cm';
      if (type === 'weight') node.textContent = isImp ? 'lbs' : 'kg';
    });
  }

  function switchUnit(nextUnit) {
    if (nextUnit === state.unit) return;
    const prevUnit = state.unit;
    state.unit = nextUnit;

    document.querySelectorAll('[data-unit]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.unit === nextUnit);
    });

    const toImp = nextUnit === 'imperial';
    el.weightUnitLabel.textContent = toImp ? 'lbs' : 'kg';
    el.goalWeightUnit.textContent = toImp ? 'lbs' : 'kg';
    document.querySelectorAll('.circ-unit-label').forEach((span) => {
      span.textContent = toImp ? 'in' : 'cm';
    });

    el.heightMetricWrap.classList.toggle('hidden', toImp);
    el.heightImperialWrap.classList.toggle('hidden', !toImp);

    const convertNum = (input, fn) => {
      const v = parseFloat(input.value);
      if (Number.isFinite(v) && v > 0) input.value = Calc.round(fn(v), 1);
    };

    convertNum(el.weight, toImp ? Calc.kgToLbs : Calc.lbsToKg);
    convertNum(el.goalWeightOverride, toImp ? Calc.kgToLbs : Calc.lbsToKg);

    if (prevUnit === 'metric' && toImp) {
      const h = parseFloat(el.heightCm.value);
      if (Number.isFinite(h) && h > 0) {
        const { feet, inches } = Calc.cmToFtIn(h);
        el.heightFt.value = feet;
        el.heightIn.value = inches;
      }
    } else if (prevUnit === 'imperial' && !toImp) {
      const ft = parseFloat(el.heightFt.value) || 0;
      const inc = parseFloat(el.heightIn.value) || 0;
      const hCm = Calc.ftInToCm(ft, inc);
      if (hCm > 0) el.heightCm.value = Calc.round(hCm, 1);
    }

    [
      el.waist,
      el.waistManual,
      el.waistDeurenberg,
      el.hip,
      el.hipManual,
      el.hipDeurenberg,
      el.neck,
      el.goalWaistOverride,
    ].forEach((input) => {
      convertNum(input, toImp ? Calc.cmToInches : Calc.inchesToCm);
    });

    updateGhostUnits();
    render();
  }

  function switchSex(nextSex) {
    state.sex = nextSex;
    document.querySelectorAll('[data-sex]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sex === nextSex);
    });
    el.hipReqTag.textContent = nextSex === 'female' ? 'req' : 'opt';
    render();
  }

  function switchBfMethod(nextMethod) {
    state.bfMethod = nextMethod;
    document.querySelectorAll('[data-bf-method]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.bfMethod === nextMethod);
    });
    el.bfNavyFields.classList.toggle('hidden', nextMethod !== 'navy');
    el.bfManualFields.classList.toggle('hidden', nextMethod !== 'manual');
    el.bfDeurenbergNote.classList.toggle('hidden', nextMethod !== 'deurenberg');
    render();
  }

  function render() {
    const metricInput = readInputsInMetric();
    const res = Calc.calculateAssessment(metricInput);
    latestAssessment = res;

    el.activityDescription.textContent = res.activity.description;

    // Sheet Header Metadata
    const clinic = el.clinicName.value.trim();
    el.cardClinic.textContent = clinic;
    el.cardClinic.classList.toggle('hidden', !clinic);

    el.cardName.textContent = el.clientName.value.trim() || '................................................';
    el.cardAge.textContent = res.age ? `${res.age} yrs` : '........';
    el.cardDob.textContent = el.clientDob.value ? formatShortDate(el.clientDob.value) : '..../..../........';
    el.cardGender.innerHTML =
      res.sex === 'female'
        ? '<span class="gender-opt">M</span> / <span class="gender-opt selected">F</span>'
        : '<span class="gender-opt selected">M</span> / <span class="gender-opt">F</span>';

    el.cardAddress.textContent = el.clientAddress.value.trim() || '................................';
    el.cardEmail.textContent = el.clientEmail.value.trim() || '........................';
    el.cardWhatsapp.textContent = el.clientWhatsapp.value.trim() || '....................';
    el.cardBatch.textContent = el.batchNumber.value.trim() || 'MN................';
    el.cardBuddy.textContent = el.healthBuddy.value.trim() || '................................';

    el.tblPreDate.textContent = el.assessmentDate.value
      ? formatShortDate(el.assessmentDate.value)
      : 'Date';

    if (!res.isValid) {
      el.cardEmpty.classList.remove('hidden');
      el.cardContent.classList.add('hidden');
      return;
    }

    el.cardEmpty.classList.add('hidden');
    el.cardContent.classList.remove('hidden');

    const { bmiData, central, healthyRanges, goals21Day } = res;
    const isImp = state.unit === 'imperial';

    // 21-Day Overrides if provided
    const overrideWeightRaw = parseFloat(el.goalWeightOverride.value);
    const goalWeightKg =
      Number.isFinite(overrideWeightRaw) && overrideWeightRaw > 0
        ? isImp
          ? Calc.lbsToKg(overrideWeightRaw)
          : overrideWeightRaw
        : goals21Day.weightKg;

    const overrideWaistRaw = parseFloat(el.goalWaistOverride.value);
    const goalWaistCm =
      Number.isFinite(overrideWaistRaw) && overrideWaistRaw > 0
        ? isImp
          ? Calc.inchesToCm(overrideWaistRaw)
          : overrideWaistRaw
        : goals21Day.waistCm;

    const heightM = res.heightCm / 100;
    const goalBmi = heightM > 0 ? Calc.round(goalWeightKg / (heightM * heightM), 1) : null;
    const goalWhr =
      goalWaistCm && res.hipCm ? Calc.round(goalWaistCm / res.hipCm, 2) : null;

    // Row 1: Height
    const hDisplay = formatHeightDisplay(res.heightCm);
    el.tPreHeight.textContent = hDisplay;
    el.tGoalHeight.textContent = hDisplay;
    el.tRangeHeight.textContent = '—';

    // Row 2: Waist Circumference
    el.tPreWaist.textContent = central.waistCm ? formatCircumference(central.waistCm) : '—';
    el.tGoalWaist.textContent = goalWaistCm ? formatCircumference(goalWaistCm) : '—';
    el.tRangeWaist.textContent = `< ${formatCircumference(healthyRanges.waistCmMax)}`;

    // Row 3: Hip Circumference
    el.tPreHip.textContent = res.hipCm ? formatCircumference(res.hipCm) : '—';
    el.tGoalHip.textContent = res.hipCm ? formatCircumference(res.hipCm) : '—';

    // Row 4: WHR
    el.tPreWhr.textContent = central.whr !== null ? central.whr.toFixed(2) : '—';
    el.tGoalWhr.textContent = goalWhr !== null ? goalWhr.toFixed(2) : '—';
    el.tRangeWhr.textContent = `< ${healthyRanges.whrMax.toFixed(2)}`;

    // Row 5: Weight
    el.tPreWeight.textContent = formatWeight(res.weightKg);
    el.tGoalWeight.textContent = formatWeight(goalWeightKg);
    el.tRangeWeight.textContent = `${formatWeight(healthyRanges.weightMinKg)} – ${formatWeight(healthyRanges.weightMaxKg)}`;

    // Row 6: Body Fat %
    el.tPreBf.textContent = res.bodyFatPercent !== null ? `${res.bodyFatPercent.toFixed(1)} %` : '—';
    el.tGoalBf.textContent =
      goals21Day.bodyFatPercent !== null ? `${goals21Day.bodyFatPercent.toFixed(1)} %` : '—';
    el.tRangeBf.textContent = healthyRanges.bodyFatRange;

    // Row 7: Visceral Fat %
    const vf = parseFloat(el.visceralFat.value);
    el.tPreVisceral.textContent = Number.isFinite(vf) && vf > 0 ? `${Calc.round(vf, 1)} %` : '—';
    el.tRangeVisceral.textContent = healthyRanges.visceralFatRange;

    // Row 8: Skeletal Muscle %
    const sm = parseFloat(el.skeletalMuscle.value);
    el.tPreMuscle.textContent = Number.isFinite(sm) && sm > 0 ? `${Calc.round(sm, 1)} %` : '—';
    el.tRangeMuscle.textContent = healthyRanges.skeletalMuscleRange;

    // Row 9: Body age
    const ba = parseFloat(el.bodyAge.value);
    el.tPreBodyage.textContent = Number.isFinite(ba) && ba > 0 ? `${Math.round(ba)} yrs` : '—';
    el.tGoalBodyage.textContent = `≤ ${res.age} yrs`;
    el.tRangeBodyage.textContent = `≤ ${res.age} yrs`;

    // Row 10: Resting Metabolism (Mifflin-St Jeor)
    el.tPreBmr.textContent = `${formatNumber(res.bmr)} Kcal`;
    const goalBmr = Calc.calculateMifflinStJeorBMR(goalWeightKg, res.heightCm, res.age, res.sex);
    el.tGoalBmr.textContent = goalBmr ? `${formatNumber(goalBmr)} Kcal` : '—';
    el.tRangeBmr.textContent = `${formatNumber(res.bmr)} Kcal`;

    // Row 11: BMI + Checkboxes
    el.tPreBmi.textContent = `${bmiData.bmi.toFixed(1)}`;
    el.tGoalBmi.textContent = goalBmi ? `${goalBmi.toFixed(1)}` : '—';

    const cat = bmiData.category.formCategory;
    el.chkUnderweight.classList.toggle('checked', cat === 'underweight');
    el.chkMaintenance.classList.toggle('checked', cat === 'maintenance');
    el.chkOverweight.classList.toggle('checked', cat === 'overweight');
    el.chkObese.classList.toggle('checked', cat === 'obese');

    // Row 12: Pulse Rate
    const pulse = parseFloat(el.pulseRate.value);
    el.tPrePulse.textContent = Number.isFinite(pulse) && pulse > 0 ? `${Math.round(pulse)} /Min` : '—';

    // Row 13: Blood Pressure
    const bp = el.bloodPressure.value.trim();
    el.tPreBp.textContent = bp ? `${bp} mmHg` : '—';

    // Row 14: Medical Issue
    const med = el.medicalIssue.value.trim();
    el.tMedicalIssue.textContent = med || 'None reported';

    // Insights Strip
    el.cardBmiBadge.textContent = `${bmiData.category.label} (${bmiData.category.rangeLabel})`;
    setToneClass(el.cardBmiBadge, bmiData.category.tone, 'badge');
    el.cardBmiMarker.style.left = `${bmiData.scalePercent}%`;

    const differsFromWho =
      (bmiData.category.id === 'overweight' || bmiData.category.id === 'obese_1') &&
      bmiData.globalWhoLabel !== bmiData.category.label;
    el.cardWhoComparison.textContent = differsFromWho
      ? `WHO Global: ${bmiData.globalWhoLabel} · Flagged earlier under Asia-Pacific cutoffs`
      : `WHO Global Reference: ${bmiData.globalWhoLabel} (< 25.0 threshold)`;

    el.cardBfSource.textContent = res.bodyFatSource || 'Pending';
    el.cardLbm.textContent = res.leanMassKg !== null ? formatWeight(res.leanMassKg) : '—';
    el.cardFm.textContent = res.fatMassKg !== null ? formatWeight(res.fatMassKg) : '—';
    el.cardFfmi.textContent = res.ffmi !== null ? `${res.ffmi.toFixed(1)} kg/m²` : '—';
    el.cardWhtr.textContent =
      central.whtr !== null
        ? `${central.whtr.toFixed(2)} (${central.whtr < 0.5 ? 'Healthy' : 'Elevated'})`
        : '—';

    el.cardBmr.textContent = `${formatNumber(res.bmr)} kcal`;
    el.cardActivityLabel.textContent = `TDEE (${res.activity.factor}×)`;
    el.cardTdee.textContent = `${formatNumber(res.tdee)} kcal`;
    el.cardGoalLabel.textContent = res.goal.label;
    el.cardTargetKcal.textContent = `${formatNumber(res.targetCalories)} kcal`;

    if (res.macros) {
      el.cardMacrosInline.textContent = `${res.macros.proteinGrams}g / ${res.macros.carbGrams}g / ${res.macros.fatGrams}g`;
    }

    el.cardSafetyBanner.classList.toggle('hidden', !res.hitSafetyFloor);
    el.cardFloorVal.textContent = formatNumber(res.minSafeCalories);
  }

  function loadSampleClient() {
    if (state.unit !== 'metric') switchUnit('metric');
    switchSex('male');
    switchBfMethod('navy');

    el.clientName.value = 'Rohan Deshmukh';
    el.clinicName.value = '21-Day Preventive Wellness Program';
    setTodayDate();
    el.clientDob.value = '1992-05-14';
    el.batchNumber.value = 'MN-2026-042';
    el.healthBuddy.value = 'Dr. Ananya Rao';
    el.clientWhatsapp.value = '+91 98204 51234';
    el.clientEmail.value = 'rohan.d@example.com';
    el.clientAddress.value = 'Indiranagar, Bengaluru';

    el.age.value = '34';
    el.weight.value = '74.5';
    el.heightCm.value = '173';
    el.waist.value = '88';
    el.waistManual.value = '88';
    el.waistDeurenberg.value = '88';
    el.hip.value = '97';
    el.hipManual.value = '97';
    el.hipDeurenberg.value = '97';
    el.neck.value = '38';

    el.visceralFat.value = '9.5';
    el.skeletalMuscle.value = '34.2';
    el.bodyAge.value = '36';
    el.pulseRate.value = '74';
    el.bloodPressure.value = '122/80';
    el.medicalIssue.value = 'Mild borderline fasting glucose; cleared for brisk walking & 3x/wk resistance training.';

    el.activityLevel.value = 'light';
    el.goalSelect.value = 'mild_loss';
    el.goalWeightOverride.value = '';
    el.goalWaistOverride.value = '';

    render();
  }

  function resetAll() {
    [
      el.clientName,
      el.clinicName,
      el.clientDob,
      el.batchNumber,
      el.healthBuddy,
      el.clientWhatsapp,
      el.clientEmail,
      el.clientAddress,
      el.age,
      el.weight,
      el.heightCm,
      el.heightFt,
      el.heightIn,
      el.waist,
      el.waistManual,
      el.waistDeurenberg,
      el.hip,
      el.hipManual,
      el.hipDeurenberg,
      el.neck,
      el.manualBf,
      el.visceralFat,
      el.skeletalMuscle,
      el.bodyAge,
      el.pulseRate,
      el.bloodPressure,
      el.medicalIssue,
      el.goalWeightOverride,
      el.goalWaistOverride,
    ].forEach((input) => {
      input.value = '';
    });
    setTodayDate();
    el.activityLevel.value = 'moderate';
    el.goalSelect.value = 'maintain';
    render();
  }

  function buildPlainTextSummary() {
    const r = latestAssessment;
    if (!r || !r.isValid) return '';

    const lines = [
      `PERSONAL HEALTH DATA FOR TRACKING`,
      `Name: ${el.clientName.value.trim() || 'Client'} | Age: ${r.age} yrs | Gender: ${r.sex === 'female' ? 'F' : 'M'} | Date: ${formatShortDate(el.assessmentDate.value)}`,
      `Batch: ${el.batchNumber.value.trim() || '—'} | Health Buddy: ${el.healthBuddy.value.trim() || '—'}`,
      ``,
      `PRE-INTERVENTION -> 21-DAY GOAL`,
      `1. Height: ${formatHeightDisplay(r.heightCm)}`,
      `2. Waist: ${r.central.waistCm ? formatCircumference(r.central.waistCm) : '—'} (Healthy < ${formatCircumference(r.healthyRanges.waistCmMax)})`,
      `3. Hip: ${r.hipCm ? formatCircumference(r.hipCm) : '—'} | 4. WHR: ${r.central.whr !== null ? r.central.whr.toFixed(2) : '—'}`,
      `5. Weight: ${formatWeight(r.weightKg)} -> Goal: ${formatWeight(r.goals21Day.weightKg)} (Healthy: ${formatWeight(r.healthyRanges.weightMinKg)} - ${formatWeight(r.healthyRanges.weightMaxKg)})`,
      `6. Body Fat %: ${r.bodyFatPercent !== null ? r.bodyFatPercent.toFixed(1) + '%' : '—'} | Lean Mass: ${r.leanMassKg !== null ? formatWeight(r.leanMassKg) : '—'}`,
      `10. Resting Metabolism (Mifflin-St Jeor): ${formatNumber(r.bmr)} Kcal | TDEE: ${formatNumber(r.tdee)} Kcal | Target: ${formatNumber(r.targetCalories)} Kcal`,
      `11. Asia-Pacific BMI: ${r.bmiData.bmi.toFixed(1)} (${r.bmiData.category.label}, ${r.bmiData.category.rangeLabel})`,
      `Macros: ${r.macros.proteinGrams}g P / ${r.macros.carbGrams}g C / ${r.macros.fatGrams}g F`,
    ];

    const med = el.medicalIssue.value.trim();
    if (med) lines.push(`14. Medical Issue/Event: ${med}`);
    return lines.join('\n');
  }

  function showToast(msg) {
    el.copyToast.textContent = msg;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.copyToast.textContent = '';
    }, 2500);
  }

  function copySummary() {
    const text = buildPlainTextSummary();
    if (!text) {
      showToast('Enter client metrics first');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast('Tracking summary copied'),
        () => showToast('Copy failed — use Print')
      );
    } else {
      showToast('Clipboard unavailable in this context');
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-unit]').forEach((btn) => {
      btn.addEventListener('click', () => switchUnit(btn.dataset.unit));
    });

    document.querySelectorAll('[data-sex]').forEach((btn) => {
      btn.addEventListener('click', () => switchSex(btn.dataset.sex));
    });

    document.querySelectorAll('[data-bf-method]').forEach((btn) => {
      btn.addEventListener('click', () => switchBfMethod(btn.dataset.bfMethod));
    });

    const waistGroup = [el.waist, el.waistManual, el.waistDeurenberg];
    waistGroup.forEach((input) => {
      input.addEventListener('input', () => syncFieldGroup(input, waistGroup));
    });

    const hipGroup = [el.hip, el.hipManual, el.hipDeurenberg];
    hipGroup.forEach((input) => {
      input.addEventListener('input', () => syncFieldGroup(input, hipGroup));
    });

    el.clientDob.addEventListener('change', syncAgeFromDob);
    el.form.addEventListener('input', render);
    el.form.addEventListener('change', render);

    el.btnSample.addEventListener('click', loadSampleClient);
    el.btnReset.addEventListener('click', resetAll);
    el.btnCopy.addEventListener('click', copySummary);
    el.btnPrint.addEventListener('click', () => window.print());
  }

  initSelects();
  setTodayDate();
  updateGhostUnits();
  bindEvents();
  render();
})();
window.addEventListener('message', (event) => {
    const allowedOrigins = [
      window.location.origin,
      'https://app.coachsudhir.in',
      'https://coachsudhir.in'
    ];
    if (!allowedOrigins.includes(event.origin)) return;

    const data = event.data || {};
    if (data.source !== 'hwhl-admin-console') return;

    if (data.type === 'LOAD_MEMBER' && data.member) {
      const m = data.member;
      if (el.clientName) el.clientName.value = m.name || '';
      if (el.batchNumber) el.batchNumber.value = m.batch || m.batchNumber || 'Batch 26';
      if (el.healthBuddy) el.healthBuddy.value = m.healthBuddy || m.buddyName || '';
      if (el.clientWhatsapp) el.clientWhatsapp.value = m.whatsapp || m.phone || '';
      if (el.clientEmail) el.clientEmail.value = m.email || '';
      if (el.clientAddress) el.clientAddress.value = m.address || '';

      const s = data.savedSheet;
      if (s) {
        if (s.unit && s.unit !== state.unit) switchUnit(s.unit);
        if (s.sex && s.sex !== state.sex) switchSex(s.sex);
        if (s.bfMethod && s.bfMethod !== state.bfMethod) switchBfMethod(s.bfMethod);
        if (s.assessmentDate && el.assessmentDate) el.assessmentDate.value = s.assessmentDate;
        if (s.age && el.age) el.age.value = s.age;
        if (s.weightKg && el.weight) {
          el.weight.value = state.unit === 'imperial' ? Calc.round(Calc.kgToLbs(s.weightKg), 1) : s.weightKg;
        }
        if (s.heightCm && el.heightCm) el.heightCm.value = s.heightCm;
        if (s.waistCm && el.waist) el.waist.value = s.waistCm;
        if (s.hipCm && el.hip) el.hip.value = s.hipCm;
        if (s.neckCm && el.neck) el.neck.value = s.neckCm;
        if (s.visceralFat && el.visceralFat) el.visceralFat.value = s.visceralFat;
        if (s.skeletalMuscle && el.skeletalMuscle) el.skeletalMuscle.value = s.skeletalMuscle;
        if (s.bodyAge && el.bodyAge) el.bodyAge.value = s.bodyAge;
        if (s.pulseRate && el.pulseRate) el.pulseRate.value = s.pulseRate;
        if (s.bloodPressure && el.bloodPressure) el.bloodPressure.value = s.bloodPressure;
        if (s.medicalIssue && el.medicalIssue) el.medicalIssue.value = s.medicalIssue;
        if (s.activityId && el.activityLevel) el.activityLevel.value = s.activityId;
        if (s.goalId && el.goalSelect) el.goalSelect.value = s.goalId;
      }
      render();
    } else if (data.type === 'REQUEST_SAVE') {
      const metric = readInputsInMetric();
      window.parent.postMessage({
        source: 'hwhl-bca-sheet',
        type: 'SAVE_PAYLOAD',
        memberId: data.memberId,
        sheet: {
          unit: state.unit,
          sex: state.sex,
          bfMethod: state.bfMethod,
          assessmentDate: el.assessmentDate ? el.assessmentDate.value : '',
          age: metric.age,
          weightKg: metric.weightKg,
          heightCm: metric.heightCm,
          waistCm: metric.waistCm,
          hipCm: metric.hipCm,
          neckCm: metric.neckCm,
          visceralFat: el.visceralFat ? parseFloat(el.visceralFat.value) || null : null,
          skeletalMuscle: el.skeletalMuscle ? parseFloat(el.skeletalMuscle.value) || null : null,
          bodyAge: el.bodyAge ? parseFloat(el.bodyAge.value) || null : null,
          pulseRate: el.pulseRate ? parseFloat(el.pulseRate.value) || null : null,
          bloodPressure: el.bloodPressure ? el.bloodPressure.value.trim() : '',
          medicalIssue: el.medicalIssue ? el.medicalIssue.value.trim() : '',
          activityId: metric.activityId,
          goalId: metric.goalId,
          summaryText: buildPlainTextSummary(),
          assessment: latestAssessment
        }
      }, event.origin);
    } else if (data.type === 'PRINT_SHEET') {
      window.print();
    }
  });
