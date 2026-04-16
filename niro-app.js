const LABELS = {
  neighborhood: {
    hongdae: "Hongdae",
    itaewon: "Itaewon",
    myeongdong: "Myeongdong",
    sharosugil: "Sharosugil"
  },
  time: {
    short: "Quick (1-2 hrs)",
    medium: "Half day (3-5 hrs)",
    long: "Full day (6-10 hrs)",
    day: "Overnight (1+ day)"
  },
  vibe: {
    just_landed: "Just landed",
    low_energy: "Low energy",
    hungry: "Hungry",
    after_drinks: "After drinks",
    solo_wandering: "Solo wandering",
    casual_date: "Casual date"
  },
  intent: {
    eat: "Eat",
    cafe: "Cafe / Dessert",
    explore: "Walk / Explore",
    drink: "Drinks",
    culture: "Culture",
    mixed: "Mixed"
  },
  refinement: {
    quiet: "Quiet",
    trendy: "Trendy",
    date: "Date",
    solo: "Solo",
    low_energy: "Low energy",
    after_drinks: "After drinks"
  }
};

const NEIGHBORHOODS = {
  hongdae: {
    label: "Hongdae",
    keyword: "\uD64D\uB300",
    center: { lat: 37.5563, lng: 126.9236 },
    mapLevel: 4
  },
  itaewon: {
    label: "Itaewon",
    keyword: "\uC774\uD0DC\uC6D0",
    center: { lat: 37.5347, lng: 126.9947 },
    mapLevel: 4
  },
  myeongdong: {
    label: "Myeongdong",
    keyword: "\uBA85\uB3D9",
    center: { lat: 37.5636, lng: 126.9827 },
    mapLevel: 4
  },
  sharosugil: {
    label: "Sharosugil",
    keyword: "\uC0E4\uB85C\uC218\uAE38",
    center: { lat: 37.4782, lng: 126.9529 },
    mapLevel: 4
  }
};

const TIME_BUCKETS = {
  short: {
    radius: 1000,
    expandedRadius: 1600,
    maxRadius: 2200,
    itineraryStops: 2,
    summary: "Quick-stop picks so a short window still feels easy to use well.",
    itineraryTitle: "A quick 2-stop plan",
    itineraryDescription: "Keep it light: one strong stop and one nearby optional add-on."
  },
  medium: {
    radius: 2200,
    expandedRadius: 3000,
    maxRadius: 3800,
    itineraryStops: 3,
    summary: "A half-day set with enough room to settle in and linger a bit.",
    itineraryTitle: "An easy 3-stop stretch",
    itineraryDescription: "Use the extra hours without pretending this is fully route-optimized."
  },
  long: {
    radius: 3600,
    expandedRadius: 4600,
    maxRadius: 5600,
    itineraryStops: 4,
    summary: "A broader set that can carry more of the day without feeling overplanned.",
    itineraryTitle: "A full-day 4-stop flow",
    itineraryDescription: "This is an approximate sequence built from nearby fit, not full routing."
  },
  day: {
    radius: 5500,
    expandedRadius: 6500,
    maxRadius: 7000,
    itineraryStops: 4,
    summary: "A looser overnight arc with stronger anchors and less pressure to rush.",
    itineraryTitle: "A loose overnight arc",
    itineraryDescription: "Treat these as reliable anchors for a longer stretch, not a strict plan."
  }
};

const CATEGORY_META = {
  FD6: { label: "Restaurant", type: "eat" },
  CE7: { label: "Cafe", type: "cafe" },
  AT4: { label: "Attraction", type: "attraction" },
  AD5: { label: "Stay", type: "stay" }
};

const VIBE_COPY = {
  just_landed: "These picks keep the first move easy and low-friction.",
  low_energy: "These picks lean calmer, softer, and easier to slip into.",
  hungry: "These picks solve the food question first, then keep the rest simple.",
  after_drinks: "These picks favor recovery-friendly stops over louder momentum.",
  solo_wandering: "These picks leave room to wander without feeling unstructured.",
  casual_date: "These picks aim for a thoughtful, low-pressure sequence."
};

const ITINERARY_TAILS = {
  just_landed: "Start with the easiest first move and let the rest stay flexible.",
  low_energy: "Nothing here assumes you want a packed or noisy sequence.",
  hungry: "Food usually makes the first stop, then the pace can soften.",
  after_drinks: "Keep the sequence calm and recovery-friendly rather than louder.",
  solo_wandering: "This stays flexible enough to wander off-script if you want to.",
  casual_date: "This keeps the flow pleasant and low-pressure instead of over-scripted."
};

// Retrieval is driven by intent only. Refinement is a rerank-only layer.
const RECOMMENDATION_MODEL = {
  intents: {
    eat: {
      searchCategories: ["FD6", "CE7", "AT4"],
      baseCategoryWeights: { FD6: 44, CE7: 18, AT4: 10, AD5: 2 },
      cardMix: ["FD6", "CE7", "AT4"],
      itineraryMix: ["FD6", "CE7", "AT4", "FD6"],
      allowRepeats: ["FD6"],
      keywords: [
        { query: "\uB9DB\uC9D1", categoryCode: "FD6", tag: "food-first" },
        { query: "\uC2DD\uB2F9", categoryCode: "FD6", tag: "restaurant" },
        { query: "\uAD6D\uBC25", categoryCode: "FD6", tag: "comfort-food" }
      ],
      fallbackKeywords: [
        { query: "\uB9CC\uB450", categoryCode: "FD6", tag: "quick-bite" },
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "post-meal-break" }
      ],
      keywordSignals: ["\uB9DB\uC9D1", "\uC2DD\uB2F9", "\uAD6D\uBC25", "\uCE7C\uAD6D\uC218", "\uBC31\uBC18", "\uB9CC\uB450", "\uACF0\uD0D5", "\uBE0C\uB7F0\uCE58"]
    },
    cafe: {
      searchCategories: ["CE7", "FD6", "AT4"],
      baseCategoryWeights: { CE7: 42, FD6: 14, AT4: 10, AD5: 2 },
      cardMix: ["CE7", "FD6", "AT4"],
      itineraryMix: ["CE7", "FD6", "AT4", "CE7"],
      allowRepeats: ["CE7"],
      keywords: [
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "cafe-first" },
        { query: "\uB514\uC800\uD2B8 \uCE74\uD398", categoryCode: "CE7", tag: "dessert-cafe" },
        { query: "\uBE0C\uB7F0\uCE58", categoryCode: "FD6", tag: "brunch-cafe" }
      ],
      fallbackKeywords: [
        { query: "\uCC28", categoryCode: "CE7", tag: "tea-stop" },
        { query: "\uBCA0\uC774\uCEE4\uB9AC", categoryCode: "CE7", tag: "bakery-stop" }
      ],
      keywordSignals: ["\uCE74\uD398", "\uB514\uC800\uD2B8", "\uBCA0\uC774\uCEE4\uB9AC", "\uBE0C\uB7F0\uCE58", "\uCC28", "\uD2F0", "\uB85C\uC2A4\uD130\uB9AC"]
    },
    explore: {
      searchCategories: ["AT4", "CE7", "FD6"],
      baseCategoryWeights: { AT4: 38, CE7: 18, FD6: 10, AD5: 2 },
      cardMix: ["AT4", "CE7", "FD6"],
      itineraryMix: ["AT4", "CE7", "FD6", "AT4"],
      allowRepeats: [],
      keywords: [
        { query: "\uC0B0\uCC45", categoryCode: "AT4", tag: "walk-first" },
        { query: "\uACF5\uC6D0", categoryCode: "AT4", tag: "park-stop" },
        { query: "\uC804\uC2DC", categoryCode: null, tag: "light-culture" }
      ],
      fallbackKeywords: [
        { query: "\uC11C\uC810", categoryCode: null, tag: "bookish-stop" },
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "soft-anchor" }
      ],
      keywordSignals: ["\uC0B0\uCC45", "\uACF5\uC6D0", "\uC804\uC2DC", "\uAC24\uB7EC\uB9AC", "\uC11C\uC810", "\uC804\uB9DD", "\uBB38\uD654", "\uAC70\uB9AC"]
    },
    drink: {
      searchCategories: ["FD6", "CE7", "AT4"],
      baseCategoryWeights: { FD6: 30, CE7: 18, AT4: 8, AD5: 2 },
      cardMix: ["FD6", "CE7", "AT4"],
      itineraryMix: ["FD6", "CE7", "AT4", "FD6"],
      allowRepeats: ["FD6"],
      keywords: [
        { query: "\uCE75\uD14C\uC77C", categoryCode: null, tag: "cocktail-bar" },
        { query: "\uC640\uC778 \uBC14", categoryCode: null, tag: "wine-bar" },
        { query: "\uD391", categoryCode: null, tag: "pub-stop" }
      ],
      fallbackKeywords: [
        { query: "\uC57C\uC7A5", categoryCode: null, tag: "night-stop" },
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "soft-landing" }
      ],
      keywordSignals: ["\uCE75\uD14C\uC77C", "\uC640\uC778", "\uD391", "\uBC14", "\uB8E8\uD504\uD0D1", "\uBE44\uC5B4"]
    },
    culture: {
      searchCategories: ["AT4", "CE7", "FD6"],
      baseCategoryWeights: { AT4: 40, CE7: 14, FD6: 8, AD5: 2 },
      cardMix: ["AT4", "CE7", "FD6"],
      itineraryMix: ["AT4", "CE7", "FD6", "AT4"],
      allowRepeats: ["AT4"],
      keywords: [
        { query: "\uC804\uC2DC", categoryCode: null, tag: "exhibition" },
        { query: "\uAC24\uB7EC\uB9AC", categoryCode: null, tag: "gallery" },
        { query: "\uC11C\uC810", categoryCode: null, tag: "bookstore" }
      ],
      fallbackKeywords: [
        { query: "\uBB38\uD654", categoryCode: null, tag: "culture-stop" },
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "break-stop" }
      ],
      keywordSignals: ["\uC804\uC2DC", "\uAC24\uB7EC\uB9AC", "\uC11C\uC810", "\uBB38\uD654", "\uC544\uD2B8", "\uBAA8\uC9C0\uC5C4"]
    },
    mixed: {
      searchCategories: ["CE7", "FD6", "AT4"],
      baseCategoryWeights: { CE7: 24, FD6: 24, AT4: 20, AD5: 4 },
      cardMix: ["CE7", "FD6", "AT4"],
      itineraryMix: ["CE7", "FD6", "AT4", "CE7"],
      allowRepeats: [],
      keywords: [
        { query: "\uCE74\uD398", categoryCode: "CE7", tag: "mixed-cafe" },
        { query: "\uC2DD\uB2F9", categoryCode: "FD6", tag: "mixed-food" },
        { query: "\uC0B0\uCC45", categoryCode: "AT4", tag: "mixed-walk" }
      ],
      fallbackKeywords: [
        { query: "\uB514\uC800\uD2B8", categoryCode: "CE7", tag: "dessert-stop" },
        { query: "\uC804\uC2DC", categoryCode: null, tag: "culture-stop" }
      ],
      keywordSignals: ["\uCE74\uD398", "\uC2DD\uB2F9", "\uC0B0\uCC45", "\uB514\uC800\uD2B8", "\uC804\uC2DC", "\uACF5\uC6D0"]
    }
  },
  refinements: {
    quiet: {
      categoryBonuses: { CE7: 6, AT4: 5 },
      typeBonuses: { cafe: 3, attraction: 2 },
      positiveKeywords: ["\uCC28", "\uB514\uC800\uD2B8", "\uBD81\uCE74\uD398", "\uC11C\uC810", "\uC804\uC2DC", "\uAC24\uB7EC\uB9AC", "\uC0B0\uCC45", "\uACF5\uC6D0"],
      negativeKeywords: ["\uD074\uB7FD", "\uB77C\uC6B4\uC9C0", "\uD391", "\uC8FC\uC810", "\uB178\uB798\uBC29"],
      negativePenalty: 10,
      nearbyDistance: null,
      nearbyBonus: 0
    },
    trendy: {
      categoryBonuses: { CE7: 6, FD6: 3 },
      typeBonuses: { cafe: 3 },
      positiveKeywords: ["\uB514\uC800\uD2B8", "\uBCA0\uC774\uCEE4\uB9AC", "\uBE0C\uB7F0\uCE58", "\uB85C\uC2A4\uD130\uB9AC", "\uC2DC\uADF8\uB2C8\uCC98", "\uB8E8\uD504\uD0D1"],
      negativeKeywords: [],
      negativePenalty: 0,
      nearbyDistance: null,
      nearbyBonus: 0
    },
    date: {
      categoryBonuses: { CE7: 4, AT4: 4, FD6: 2 },
      typeBonuses: { cafe: 3, attraction: 3 },
      positiveKeywords: ["\uB514\uC800\uD2B8", "\uBDF0", "\uBE0C\uB7F0\uCE58", "\uC640\uC778", "\uAC24\uB7EC\uB9AC", "\uC804\uC2DC", "\uB8E8\uD504\uD0D1"],
      negativeKeywords: ["\uB178\uB798\uBC29"],
      negativePenalty: 4,
      nearbyDistance: null,
      nearbyBonus: 0
    },
    solo: {
      categoryBonuses: { CE7: 4, AT4: 5 },
      typeBonuses: { cafe: 3, attraction: 3 },
      positiveKeywords: ["\uC11C\uC810", "\uC804\uC2DC", "\uAC24\uB7EC\uB9AC", "\uBD81\uCE74\uD398"],
      negativeKeywords: [],
      negativePenalty: 0,
      nearbyDistance: null,
      nearbyBonus: 0
    },
    low_energy: {
      categoryBonuses: { CE7: 6, FD6: 2 },
      typeBonuses: { cafe: 4, eat: 1 },
      positiveKeywords: ["\uCC28", "\uB514\uC800\uD2B8", "\uBE0C\uB7F0\uCE58", "\uBCA0\uC774\uCEE4\uB9AC", "\uD734\uC2DD"],
      negativeKeywords: ["\uD074\uB7FD", "\uC8FC\uC810", "\uB77C\uC6B4\uC9C0"],
      negativePenalty: 10,
      nearbyDistance: 1200,
      nearbyBonus: 10
    },
    after_drinks: {
      categoryBonuses: { FD6: 7, CE7: 1 },
      typeBonuses: { eat: 6 },
      positiveKeywords: ["\uD574\uC7A5", "\uAD6D\uBC25", "\uC8FD", "\uC124\uB801\uD0D5", "\uC21C\uB313\uAD6D", "\uACF0\uD0D5", "24\uC2DC"],
      negativeKeywords: ["\uD074\uB7FD", "\uB77C\uC6B4\uC9C0"],
      negativePenalty: 12,
      nearbyDistance: 1800,
      nearbyBonus: 4
    }
  }
};

const ANALYTICS_KEY = "niro-live-analytics";
const SAVED_PLAN_KEY = "niro-live-saved-plan";
const STEP_FIELDS = ["neighborhood", "time", "intent"];
const GO_HERE_LABEL = "I\u2019d go here";
const GOOD_PICK_LABEL = "Good pick \u2713";

const dom = {
  flowSection: document.getElementById("flow-section"),
  heroCta: document.getElementById("hero-cta"),
  form: document.getElementById("recommendation-form"),
  stepCount: document.getElementById("step-count"),
  stepProgressFill: document.getElementById("step-progress-fill"),
  selectionPreview: document.getElementById("selection-preview"),
  stepBack: document.getElementById("step-back"),
  stepSubmit: document.getElementById("step-submit"),
  useLocation: document.getElementById("use-location"),
  locationFeedback: document.getElementById("location-feedback"),
  formFeedback: document.getElementById("form-feedback"),
  resultsSection: document.getElementById("results"),
  resultsSummary: document.getElementById("results-summary"),
  resultsNote: document.getElementById("results-note"),
  resultsBrowser: document.getElementById("results-browser"),
  resultsProgressText: document.getElementById("results-progress-text"),
  resultsProgressDots: document.getElementById("results-progress-dots"),
  swipeStage: document.getElementById("swipe-stage"),
  activeResultSlot: document.getElementById("active-result-slot"),
  resultsQueue: document.getElementById("results-queue"),
  resultsStackActions: document.getElementById("results-stack-actions"),
  resultSkip: document.getElementById("result-skip"),
  resultGoodPick: document.getElementById("result-good-pick"),
  resultNext: document.getElementById("result-next"),
  resultsStackEnd: document.getElementById("results-stack-end"),
  itineraryCard: document.getElementById("itinerary-card"),
  resultsMap: document.getElementById("results-map"),
  savePlan: document.getElementById("save-plan"),
  saveFeedback: document.getElementById("save-feedback"),
  steps: Array.from(document.querySelectorAll(".question-step"))
};

const state = {
  currentStep: 0,
  isLoading: false,
  currentPlan: null,
  resultsUi: {
    currentCardIndex: 0,
    hasCompletedStack: false
  },
  useCurrentLocation: false,
  userLocation: null,
  analytics: loadAnalytics(),
  kakao: {
    readyPromise: null,
    placesService: null,
    map: null,
    infoWindow: null,
    userMarker: null,
    markers: new Map(),
    currentPlaces: []
  }
};

bootstrap();

function bootstrap() {
  updateSelectionPreview(getSelection());

  dom.heroCta.addEventListener("click", () => {
    openFlow();
  });

  dom.useLocation.addEventListener("click", () => {
    void useCurrentLocation();
  });

  dom.form.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

     if (event.target.name === "neighborhood") {
      state.useCurrentLocation = false;
      dom.locationFeedback.textContent = "";
    }

    hideResults();
    refreshWizard();

    if (state.currentStep === dom.steps.length - 1 || state.isLoading) return;

    const activeField = STEP_FIELDS[state.currentStep];
    if (event.target.name !== activeField) return;

    window.setTimeout(() => {
      if (state.currentStep < dom.steps.length - 1) {
        goToStep(state.currentStep + 1);
        return;
      }

      void completeFlow();
    }, 150);
  });

  dom.stepBack.addEventListener("click", () => {
    goToStep(state.currentStep - 1);
  });

  dom.stepSubmit.addEventListener("click", () => {
    void completeFlow();
  });

  dom.form.addEventListener("submit", (event) => {
    event.preventDefault();
    void completeFlow();
  });

  dom.savePlan.addEventListener("click", () => {
    saveCurrentPlan();
  });

  dom.resultSkip.addEventListener("click", () => {
    goToNextResultCard();
  });

  dom.resultGoodPick.addEventListener("click", () => {
    handleGoodPickAction(dom.resultGoodPick);
  });

  dom.resultNext.addEventListener("click", () => {
    if (state.resultsUi.hasCompletedStack) {
      restartResultStack();
      return;
    }

    if (state.resultsUi.currentCardIndex >= getCurrentPicks().length - 1) {
      completeResultStack();
      return;
    }

    goToNextResultCard();
  });

  window.addEventListener("resize", () => {
    syncMapLayout();
  });
}

function openFlow() {
  dom.flowSection.hidden = false;
  hideResults();
  goToStep(0);
  dom.flowSection.scrollIntoView({ behavior: "smooth", block: "start" });
  void warmKakaoSdk();
}

function hideResults() {
  dom.resultsSection.hidden = true;
  dom.saveFeedback.textContent = "";
  dom.resultsNote.hidden = true;
  state.resultsUi.currentCardIndex = 0;
  state.resultsUi.hasCompletedStack = false;
}

function goToStep(stepIndex) {
  state.currentStep = Math.max(0, Math.min(stepIndex, dom.steps.length - 1));
  dom.formFeedback.textContent = "";
  refreshWizard();
  dom.steps[state.currentStep].scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function refreshWizard() {
  const selection = getSelection();

  dom.steps.forEach((step, index) => {
    step.classList.toggle("is-active", index === state.currentStep);
  });

  dom.stepCount.textContent = (state.currentStep + 1) + "/" + dom.steps.length;
  dom.stepProgressFill.style.width = (((state.currentStep + 1) / dom.steps.length) * 100) + "%";
  dom.stepBack.hidden = state.currentStep === 0;
  dom.stepSubmit.hidden = state.currentStep !== dom.steps.length - 1;
  dom.stepSubmit.disabled = !selection.intent || state.isLoading;
  updateSelectionPreview(selection);
}

function updateSelectionPreview(selection) {
  const chips = [];
  const moment = normalizeMoment(selection);
  const hasStructuredMoment = Boolean(selection.intent || selection.refinement);

  if (state.useCurrentLocation && state.userLocation) {
    chips.push("Using current location");
  }
  if (selection.neighborhood) chips.push(LABELS.neighborhood[selection.neighborhood]);
  if (selection.time) chips.push(LABELS.time[selection.time]);
  if (selection.vibe) {
    chips.push(LABELS.vibe[selection.vibe]);
  } else if (hasStructuredMoment) {
    if (moment.intent) chips.push(LABELS.intent[moment.intent]);
    if (moment.refinement) chips.push(LABELS.refinement[moment.refinement]);
  }

  if (!chips.length) {
    dom.selectionPreview.innerHTML = '<span class="selection-chip">Nothing selected yet</span>';
    return;
  }

  dom.selectionPreview.innerHTML = chips.map((label) => `<span class="selection-chip">${escapeHtml(label)}</span>`).join("");
}

function getSelection() {
  const formData = new FormData(dom.form);

  return {
    neighborhood: formData.get("neighborhood"),
    time: formData.get("time"),
    vibe: formData.get("vibe"),
    intent: formData.get("intent"),
    refinement: formData.get("refinement")
  };
}

function mapLegacyVibe(vibe) {
  switch (vibe) {
    case "hungry":
      return { intent: "eat", refinement: null };
    case "solo_wandering":
      return { intent: "explore", refinement: "solo" };
    case "low_energy":
      return { intent: "cafe", refinement: "low_energy" };
    case "after_drinks":
      return { intent: "eat", refinement: "after_drinks" };
    case "just_landed":
      return { intent: "mixed", refinement: "low_energy" };
    case "casual_date":
      return { intent: "mixed", refinement: "date" };
    default:
      return { intent: "mixed", refinement: null };
  }
}

function normalizeMoment(selection) {
  // Keep legacy vibe inputs working while the current UI uses intent + refinement.
  const mapped = selection.vibe ? mapLegacyVibe(selection.vibe) : { intent: "mixed", refinement: null };

  return {
    intent: selection.intent || mapped.intent || "mixed",
    refinement: selection.refinement || mapped.refinement || null
  };
}

async function useCurrentLocation() {
  if (!("geolocation" in navigator)) {
    dom.locationFeedback.textContent = "Current location is not available in this browser.";
    return;
  }

  dom.useLocation.disabled = true;
  dom.useLocation.textContent = "Finding your location...";
  dom.locationFeedback.textContent = "";

  try {
    const position = await getCurrentPosition();
    const nearest = findNearestNeighborhood(position.coords.latitude, position.coords.longitude);

    state.userLocation = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      matchedNeighborhood: nearest.key
    };
    state.useCurrentLocation = true;

    const radio = dom.form.querySelector(`input[name="neighborhood"][value="${nearest.key}"]`);
    if (radio instanceof HTMLInputElement) {
      radio.checked = true;
    }

    hideResults();
    refreshWizard();
    dom.locationFeedback.textContent = "Using your location near " + LABELS.neighborhood[nearest.key] + ".";

    if (state.currentStep === 0) {
      goToStep(1);
    }
  } catch (error) {
    dom.locationFeedback.textContent = error instanceof Error
      ? error.message
      : "We could not access your current location.";
  } finally {
    dom.useLocation.disabled = false;
    dom.useLocation.textContent = "Use my current location";
  }
}

function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error("Location access was blocked. You can still choose a neighborhood manually."));
          return;
        }

        reject(new Error("We could not read your location right now."));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  });
}

function findNearestNeighborhood(lat, lng) {
  return Object.entries(NEIGHBORHOODS)
    .map(([key, neighborhood]) => ({
      key,
      distance: getDistanceMeters(lat, lng, neighborhood.center.lat, neighborhood.center.lng)
    }))
    .sort((a, b) => a.distance - b.distance)[0];
}

async function completeFlow() {
  const selection = getSelection();

  if (!selection.neighborhood || !selection.time || !(selection.vibe || selection.intent)) {
    dom.formFeedback.textContent = "Choose your neighborhood, time, and one main plan type to get picks.";
    return;
  }

  state.isLoading = true;
  dom.stepSubmit.disabled = true;
  dom.formFeedback.textContent = "Finding nearby Kakao places...";

  try {
    state.currentPlan = await buildLivePlan(selection);
    incrementMetric("getPicks");
    incrementMetric("plansGenerated");
    dom.formFeedback.textContent = "";
    dom.resultsSection.hidden = false;
    renderResults(state.currentPlan);
    syncMapLayout();
    dom.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    dom.formFeedback.textContent = error instanceof Error
      ? error.message
      : "We could not load Kakao place results right now. Please try again.";
  } finally {
    state.isLoading = false;
    refreshWizard();
  }
}

async function warmKakaoSdk() {
  try {
    await ensureKakaoSdkReady();
  } catch (error) {
    // Surface setup issues only when the user actually asks for results.
  }
}

function ensureKakaoSdkReady() {
  if (state.kakao.readyPromise) return state.kakao.readyPromise;

  const jsKey = (window.NIRO_CONFIG && window.NIRO_CONFIG.kakaoJavaScriptKey) || "";
  if (!jsKey) {
    return Promise.reject(new Error("Kakao Maps is not configured. Set NIRO_KAKAO_JAVASCRIPT_KEY and run the local server."));
  }

  state.kakao.readyPromise = new Promise((resolve, reject) => {
    if (window.kakao && window.kakao.maps && window.kakao.maps.services) {
      state.kakao.placesService = new window.kakao.maps.services.Places();
      resolve(window.kakao);
      return;
    }

    const existingScript = document.querySelector('script[data-kakao-sdk="true"]');
    if (existingScript) {
      existingScript.addEventListener("load", onLoad, { once: true });
      existingScript.addEventListener("error", onError, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&libraries=services&appkey=" + encodeURIComponent(jsKey);
    script.async = true;
    script.dataset.kakaoSdk = "true";
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    document.head.appendChild(script);

    function onLoad() {
      window.kakao.maps.load(() => {
        state.kakao.placesService = new window.kakao.maps.services.Places();
        resolve(window.kakao);
      });
    }

    function onError() {
      reject(new Error("Kakao Maps SDK failed to load."));
    }
  });

  return state.kakao.readyPromise;
}

async function buildLivePlan(selection) {
  await ensureKakaoSdkReady();

  const moment = normalizeMoment(selection);
  const searchState = await searchPlacesForMoment(selection);
  const rankedCandidates = rankCandidates(searchState.candidates, selection);
  const picks = selectFinalPicks(rankedCandidates, selection);

  if (!picks.length) {
    throw new Error("We could not find a strong nearby set right now. Please try another direction or neighborhood.");
  }

  return {
    selection,
    moment,
    picks: picks.map((pick) => ({ ...pick, name: pick.placeName })),
    itinerary: buildItinerary(rankedCandidates, picks, selection),
    note: buildResultsNote(searchState, picks)
  };
}

async function searchPlacesForMoment(selection) {
  const timeConfig = TIME_BUCKETS[selection.time];
  const moment = normalizeMoment(selection);
  const intentPlan = RECOMMENDATION_MODEL.intents[moment.intent];
  // Candidate retrieval stays intent-led so refinement only influences ranking later.
  const primaryCategories = unique(
    [...intentPlan.searchCategories, ...(selection.time === "day" ? ["AD5"] : [])]
  ).filter((code) => code !== "AD5" || selection.time === "day");

  let candidates = await runSearchBatch(selection, {
    radius: timeConfig.radius,
    categoryCodes: primaryCategories,
    keywordSpecs: intentPlan.keywords,
    stage: "primary"
  });

  const meta = {
    usedExpandedRadius: false,
    keywordFallback: false
  };

  if (candidates.length < 12 || !hasCoverage(candidates, intentPlan.cardMix)) {
    meta.usedExpandedRadius = true;

    candidates = dedupeCandidates([
      ...candidates,
      ...await runSearchBatch(selection, {
        radius: timeConfig.expandedRadius,
        categoryCodes: unique([...intentPlan.searchCategories, "FD6", "CE7", "AT4", ...(selection.time === "day" ? ["AD5"] : [])]),
        keywordSpecs: [...intentPlan.keywords, ...intentPlan.fallbackKeywords],
        stage: "expanded"
      })
    ]);
  }

  if (candidates.length < 8 || !hasCoverage(candidates, intentPlan.cardMix.slice(0, 2))) {
    meta.keywordFallback = true;

    candidates = dedupeCandidates([
      ...candidates,
      ...await runSearchBatch(selection, {
        radius: timeConfig.maxRadius,
        categoryCodes: [],
        keywordSpecs: buildGenericFallbackQueries(selection),
        stage: "keyword-fallback"
      })
    ]);
  }

  return {
    candidates,
    ...meta
  };
}

async function runSearchBatch(selection, batch) {
  const neighborhood = NEIGHBORHOODS[selection.neighborhood];
  const anchor = getSearchAnchor(selection);

  const categoryTasks = batch.categoryCodes.map((categoryCode) => {
    return categorySearch(categoryCode, anchor, batch.radius)
      .then((results) => results.map((result) => normalizePlace(result, selection, {
        source: "category",
        radius: batch.radius,
        categoryCode,
        stage: batch.stage
      })));
  });

  const keywordTasks = batch.keywordSpecs.map((spec) => {
    return keywordSearch(neighborhood.keyword + " " + spec.query, anchor, batch.radius, spec.categoryCode)
      .then((results) => results.map((result) => normalizePlace(result, selection, {
        source: "keyword",
        radius: batch.radius,
        categoryCode: spec.categoryCode,
        tag: spec.tag,
        query: spec.query,
        stage: batch.stage
      })));
  });

  const settled = await Promise.all([...categoryTasks, ...keywordTasks]);
  return dedupeCandidates(settled.flat());
}

function categorySearch(categoryCode, center, radius) {
  return new Promise((resolve) => {
    state.kakao.placesService.categorySearch(
      categoryCode,
      (data, status) => {
        if (status === window.kakao.maps.services.Status.OK) {
          resolve(data);
          return;
        }

        resolve([]);
      },
      {
        location: new window.kakao.maps.LatLng(center.lat, center.lng),
        radius,
        sort: window.kakao.maps.services.SortBy.DISTANCE,
        size: 15
      }
    );
  });
}

function keywordSearch(query, center, radius, categoryCode) {
  return new Promise((resolve) => {
    const options = {
      location: new window.kakao.maps.LatLng(center.lat, center.lng),
      radius,
      sort: window.kakao.maps.services.SortBy.DISTANCE,
      size: 15
    };

    if (categoryCode) {
      options.category_group_code = categoryCode;
    }

    state.kakao.placesService.keywordSearch(query, (data, status) => {
      if (status === window.kakao.maps.services.Status.OK) {
        resolve(data);
        return;
      }

      resolve([]);
    }, options);
  });
}

function normalizePlace(raw, selection, meta) {
  const anchor = getSearchAnchor(selection);
  const lat = Number(raw.y);
  const lng = Number(raw.x);
  const distance = raw.distance
    ? Number(raw.distance)
    : Math.round(getDistanceMeters(anchor.lat, anchor.lng, lat, lng));

  const categoryGroupCode = raw.category_group_code || meta.categoryCode || inferCategoryGroup(raw);

  return {
    id: raw.id || buildDedupeKey(raw),
    placeName: raw.place_name || "Unknown place",
    categoryName: raw.category_name || getCategoryLabel(categoryGroupCode, raw.category_name),
    categoryGroupCode,
    categoryLabel: getCategoryLabel(categoryGroupCode, raw.category_name),
    primaryType: getPrimaryType(categoryGroupCode, raw.category_name),
    addressName: raw.address_name || "",
    roadAddressName: raw.road_address_name || "",
    addressLine: raw.road_address_name || raw.address_name || "Address unavailable",
    x: lng,
    y: lat,
    placeUrl: raw.place_url || "",
    phone: raw.phone || "",
    distance,
    source: meta.source,
    stage: meta.stage,
    radius: meta.radius,
    query: meta.query || "",
    tag: meta.tag || "",
    score: 0,
    dedupeKey: buildDedupeKey(raw)
  };
}

function getSearchAnchor(selection) {
  if (state.useCurrentLocation && state.userLocation) {
    return {
      lat: state.userLocation.lat,
      lng: state.userLocation.lng
    };
  }

  return NEIGHBORHOODS[selection.neighborhood].center;
}

function rankCandidates(candidates, selection) {
  return dedupeCandidates(
    candidates
      .map((candidate) => {
        const scoreBreakdown = scoreCandidate(candidate, selection);
        return {
          ...candidate,
          scoreBreakdown,
          score: scoreBreakdown.total
        };
      })
      .sort((a, b) => b.score - a.score || a.distance - b.distance || a.placeName.localeCompare(b.placeName))
  );
}

function scoreCandidate(candidate, selection) {
  const moment = normalizeMoment(selection);
  const intentPlan = RECOMMENDATION_MODEL.intents[moment.intent];
  const timeConfig = TIME_BUCKETS[selection.time];
  const normalizedText = normalizeText(candidate.placeName + " " + candidate.categoryName);

  // Intent decides the main relevance. Refinement only nudges the ranking within that set.
  const baseCategoryScore = intentPlan.baseCategoryWeights[candidate.categoryGroupCode] || 10;
  let distanceScore = getDistanceScore(candidate.distance, timeConfig.radius, timeConfig.maxRadius);
  let keywordMatchScore = getKeywordMatchScore(candidate, normalizedText, intentPlan);
  let refinementBonus = getRefinementBonus(candidate, normalizedText, moment.refinement);

  if (selection.time === "short" && candidate.distance <= 700) distanceScore += 8;
  if (selection.time === "day" && candidate.categoryGroupCode === "AD5") distanceScore += 8;

  return {
    baseCategoryScore,
    distanceScore,
    keywordMatchScore,
    refinementBonus,
    total: baseCategoryScore + distanceScore + keywordMatchScore + refinementBonus
  };
}

function getKeywordMatchScore(candidate, normalizedText, intentPlan) {
  let score = candidate.source === "category" ? 4 : 1;

  if (candidate.roadAddressName) {
    score += 1;
  }

  if (containsAny(normalizedText, intentPlan.keywordSignals || [])) {
    score += 8;
  }

  if (intentPlan.keywords.some((keyword) => keyword.query === candidate.query)) {
    score += 3;
  }

  if (intentPlan.fallbackKeywords.some((keyword) => keyword.query === candidate.query)) {
    score += 1;
  }

  return score;
}

function getRefinementBonus(candidate, normalizedText, refinement) {
  if (!refinement || !RECOMMENDATION_MODEL.refinements[refinement]) return 0;

  const refinementRule = RECOMMENDATION_MODEL.refinements[refinement];
  let score = 0;

  score += refinementRule.categoryBonuses[candidate.categoryGroupCode] || 0;
  score += refinementRule.typeBonuses[candidate.primaryType] || 0;

  if (containsAny(normalizedText, refinementRule.positiveKeywords)) {
    score += 6;
  }

  if (refinementRule.negativeKeywords.length && containsAny(normalizedText, refinementRule.negativeKeywords)) {
    score -= refinementRule.negativePenalty;
  }

  if (refinementRule.nearbyDistance && candidate.distance <= refinementRule.nearbyDistance) {
    score += refinementRule.nearbyBonus;
  }

  return score;
}

function selectFinalPicks(rankedCandidates, selection) {
  const moment = normalizeMoment(selection);
  const intentPlan = RECOMMENDATION_MODEL.intents[moment.intent];
  const selected = [];

  intentPlan.cardMix.forEach((desiredCode) => {
    const match = pickCandidate(
      rankedCandidates,
      selected,
      (candidate) => candidate.categoryGroupCode === desiredCode,
      { allowRepeatedCodes: intentPlan.allowRepeats, allowSameCategory: intentPlan.allowRepeats.includes(desiredCode) }
    );

    if (match) selected.push(match);
  });

  while (selected.length < 3) {
    const fallback = pickCandidate(
      rankedCandidates,
      selected,
      () => true,
      { allowRepeatedCodes: selection.time === "day" ? ["AD5", ...intentPlan.allowRepeats] : intentPlan.allowRepeats, relaxDiversity: selected.length >= 2 }
    );

    if (!fallback) break;
    selected.push(fallback);
  }

  return selected.slice(0, 3);
}

function pickCandidate(candidates, selected, predicate, options = {}) {
  for (const candidate of candidates) {
    if (!predicate(candidate)) continue;
    if (selected.some((item) => isDuplicate(item, candidate))) continue;

    const sameCategoryCount = selected.filter((item) => item.categoryGroupCode === candidate.categoryGroupCode).length;
    const allowSameCategory = Boolean(options.allowSameCategory) ||
      (options.allowRepeatedCodes && options.allowRepeatedCodes.includes(candidate.categoryGroupCode));

    if (!allowSameCategory && !options.relaxDiversity && sameCategoryCount >= 1) continue;
    if (!allowSameCategory && options.relaxDiversity && sameCategoryCount >= 2) continue;

    return candidate;
  }

  return null;
}

function buildItinerary(rankedCandidates, picks, selection) {
  const stopCount = TIME_BUCKETS[selection.time].itineraryStops;
  const moment = normalizeMoment(selection);
  const intentPlan = RECOMMENDATION_MODEL.intents[moment.intent];
  const pool = dedupeCandidates([...picks, ...rankedCandidates]);
  const itinerary = [];

  intentPlan.itineraryMix.forEach((desiredCode) => {
    if (itinerary.length >= stopCount) return;

    const match = pickCandidate(
      pool,
      itinerary,
      (candidate) => candidate.categoryGroupCode === desiredCode,
      { allowRepeatedCodes: selection.time === "day" ? ["AD5", ...intentPlan.allowRepeats] : intentPlan.allowRepeats }
    );

    if (match) itinerary.push(match);
  });

  while (itinerary.length < stopCount) {
    const fallback = pickCandidate(
      pool,
      itinerary,
      () => true,
      { allowRepeatedCodes: selection.time === "day" ? ["AD5", ...intentPlan.allowRepeats] : intentPlan.allowRepeats, relaxDiversity: true }
    );

    if (!fallback) break;
    itinerary.push(fallback);
  }

  return orderItinerary(itinerary, selection);
}

function orderItinerary(stops, selection) {
  const moment = normalizeMoment(selection);
  const priority = RECOMMENDATION_MODEL.intents[moment.intent].itineraryMix;

  return [...stops].sort((a, b) => {
    // Intent relevance sets the itinerary spine, then refinement tidies the order, then distance.
    const orderDelta = priority.indexOf(a.categoryGroupCode) - priority.indexOf(b.categoryGroupCode);
    if (orderDelta !== 0) return orderDelta;
    const refinementDelta = (b.scoreBreakdown?.refinementBonus || 0) - (a.scoreBreakdown?.refinementBonus || 0);
    if (refinementDelta !== 0) return refinementDelta;
    return a.distance - b.distance;
  });
}

function renderResults(plan) {
  const timeConfig = TIME_BUCKETS[plan.selection.time];

  dom.resultsSummary.innerHTML =
    "<strong>" + buildContextLine(plan.selection) + "</strong>. " +
    escapeHtml(timeConfig.summary + " " + getMomentSummaryText(plan.selection, plan.moment));

  dom.resultsNote.textContent = plan.note;
  dom.resultsNote.hidden = !plan.note;
  state.kakao.currentPlaces = plan.picks;
  renderMap(plan.picks, plan.selection.neighborhood);
  state.resultsUi.currentCardIndex = 0;
  state.resultsUi.hasCompletedStack = false;
  renderSwipeLiteResults(plan);
  renderItinerary(plan.itinerary, plan.selection.time, plan.selection);

  if (plan.picks[0]) {
    setActivePlace(plan.picks[0].id, { panToMarker: false, scrollCard: false });
  }
}

function renderSwipeLiteResults(plan) {
  const picks = plan.picks;
  const currentIndex = Math.min(state.resultsUi.currentCardIndex, Math.max(picks.length - 1, 0));
  const activePick = picks[currentIndex];

  renderResultsProgress(picks.length, currentIndex, state.resultsUi.hasCompletedStack);

  if (state.resultsUi.hasCompletedStack) {
    dom.swipeStage.hidden = true;
    dom.resultsStackActions.hidden = true;
    dom.resultsStackEnd.hidden = false;
    dom.resultsStackEnd.innerHTML = renderStackEnd(plan);

    dom.resultsStackEnd.querySelector('[data-stack-action="restart"]')?.addEventListener("click", () => {
      restartResultStack();
    });
    dom.resultsStackEnd.querySelector('[data-stack-action="save"]')?.addEventListener("click", () => {
      saveCurrentPlan();
    });
    dom.resultsStackEnd.querySelectorAll(".summary-item").forEach((button) => {
      button.addEventListener("click", () => {
        goToResultCard(Number(button.dataset.index), { panToMarker: true });
      });
    });
    return;
  }

  dom.swipeStage.hidden = false;
  dom.resultsStackActions.hidden = false;
  dom.resultsStackEnd.hidden = true;
  dom.resultsStackEnd.innerHTML = "";

  dom.activeResultSlot.innerHTML = activePick ? renderActiveCard(activePick, plan.selection) : "";
  dom.resultsQueue.innerHTML = renderQueuePreview(picks, currentIndex);

  dom.activeResultSlot.querySelector(".result-card")?.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof HTMLAnchorElement || target instanceof HTMLButtonElement) return;
    setActivePlace(activePick.id, { panToMarker: true, scrollCard: false });
  });

  dom.resultsQueue.querySelectorAll(".queue-item").forEach((button) => {
    button.addEventListener("click", () => {
      goToResultCard(Number(button.dataset.index), { panToMarker: true });
    });
  });

  dom.resultSkip.textContent = currentIndex === picks.length - 1 ? "Finish" : "Skip";
  dom.resultNext.textContent = currentIndex === picks.length - 1 ? "See all picks" : "Next";
  dom.resultGoodPick.textContent = "Good pick";
  dom.resultGoodPick.dataset.defaultLabel = "Good pick";
  dom.resultGoodPick.disabled = false;
}

function renderResultsProgress(total, currentIndex, hasCompletedStack) {
  if (hasCompletedStack) {
    dom.resultsProgressText.textContent = "You've seen all " + total + " picks.";
  } else {
    dom.resultsProgressText.textContent = "Pick " + (currentIndex + 1) + " of " + total;
  }

  dom.resultsProgressDots.innerHTML = Array.from({ length: total }, (_, index) => {
    const classNames = ["results-progress-dot"];
    if (hasCompletedStack || index < currentIndex) classNames.push("is-complete");
    if (!hasCompletedStack && index === currentIndex) classNames.push("is-active");
    return `<span class="${classNames.join(" ")}"></span>`;
  }).join("");
}

function renderActiveCard(pick, selection) {
  const phoneLine = pick.phone ? `<p class="card-contact">Phone: ${escapeHtml(pick.phone)}</p>` : "";
  const kakaoLink = pick.placeUrl
    ? `<a class="card-link" href="${escapeHtml(pick.placeUrl)}" target="_blank" rel="noopener noreferrer">Open in Kakao Map</a>`
    : "";

  return `
    <article class="result-card swipe-card is-emphasized place-linked" data-place-id="${escapeHtml(pick.id)}">
      <div class="card-topline">
        <div>
          <div class="category-pill">${escapeHtml(pick.categoryLabel)}</div>
          <h3>${escapeHtml(pick.placeName)}</h3>
        </div>
        <div class="meta-pill">${pick.distance ? pick.distance + "m away" : "Nearby"}</div>
      </div>
      <p class="card-address">${escapeHtml(pick.addressLine)}</p>
      ${phoneLine}
      <p class="why"><strong>Why this fits now:</strong> ${escapeHtml(buildWhyText(pick, selection))}</p>
      <div class="card-badges">
        <span class="badge-pill">${escapeHtml(getConfidenceLabel(pick, selection))}</span>
      </div>
      <div class="trust-cue">
        <span class="trust-label">Refined fit</span>
        <span>${escapeHtml(buildTrustText(pick, selection))}</span>
      </div>
      <div class="card-actions">
        ${kakaoLink}
      </div>
    </article>
  `;
}

function renderQueuePreview(picks, currentCardIndex) {
  return `
    <p class="results-queue-title">Browse the picks</p>
    <div class="queue-list">
      ${picks.map((pick, index) => {
        const classNames = ["queue-item", "place-linked"];
        if (index === currentCardIndex) classNames.push("is-active");
        if (index < currentCardIndex) classNames.push("is-seen");

        return `
          <button class="${classNames.join(" ")}" type="button" data-index="${index}" data-place-id="${escapeHtml(pick.id)}">
            <span class="queue-item-top">
              <span class="queue-item-title">${escapeHtml(pick.placeName)}</span>
              <span class="queue-item-meta">${escapeHtml(pick.categoryLabel)}</span>
            </span>
            <span class="queue-item-meta">${pick.distance ? escapeHtml(pick.distance + "m away") : "Nearby"}</span>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderStackEndLegacy(plan) {
  return `
    <h3>You’ve seen all ${plan.picks.length} picks.</h3>
    <p class="stack-end-copy">You can review the stack again, keep the plan, or jump back into any pick below.</p>
    <div class="stack-end-actions">
      <button class="button button-ghost" type="button" data-stack-action="restart">View all again</button>
      <button class="button button-secondary" type="button" data-stack-action="save">Keep this plan</button>
    </div>
    <div class="summary-list">
      ${plan.picks.map((pick, index) => `
        <button class="summary-item place-linked" type="button" data-index="${index}" data-place-id="${escapeHtml(pick.id)}">
          <span class="summary-item-top">
            <span class="summary-item-title">${escapeHtml(pick.placeName)}</span>
            <span class="summary-item-meta">${escapeHtml(pick.categoryLabel)}</span>
          </span>
          <span class="summary-item-meta">${escapeHtml(pick.addressLine)}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function renderStackEnd(plan) {
  return `
    <h3>You have seen all ${plan.picks.length} picks.</h3>
    <p class="stack-end-copy">You can review the stack again, keep the plan, or jump back into any pick below.</p>
    <div class="stack-end-actions">
      <button class="button button-ghost" type="button" data-stack-action="restart">View all again</button>
      <button class="button button-secondary" type="button" data-stack-action="save">Keep this plan</button>
    </div>
    <div class="summary-list">
      ${plan.picks.map((pick, index) => `
        <button class="summary-item place-linked" type="button" data-index="${index}" data-place-id="${escapeHtml(pick.id)}">
          <span class="summary-item-top">
            <span class="summary-item-title">${escapeHtml(pick.placeName)}</span>
            <span class="summary-item-meta">${escapeHtml(pick.categoryLabel)}</span>
          </span>
          <span class="summary-item-meta">${escapeHtml(pick.addressLine)}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function getCurrentPicks() {
  return state.currentPlan ? state.currentPlan.picks : [];
}

function goToResultCard(index, options = {}) {
  const picks = getCurrentPicks();
  if (!picks.length) return;

  const safeIndex = Math.max(0, Math.min(index, picks.length - 1));
  state.resultsUi.currentCardIndex = safeIndex;
  state.resultsUi.hasCompletedStack = false;
  renderSwipeLiteResults(state.currentPlan);
  setActivePlace(picks[safeIndex].id, { panToMarker: options.panToMarker !== false, scrollCard: false });
}

function goToNextResultCard() {
  const picks = getCurrentPicks();
  if (!picks.length) return;

  if (state.resultsUi.currentCardIndex >= picks.length - 1) {
    completeResultStack();
    return;
  }

  goToResultCard(state.resultsUi.currentCardIndex + 1, { panToMarker: true });
}

function completeResultStack() {
  const picks = getCurrentPicks();
  if (!picks.length) return;

  state.resultsUi.hasCompletedStack = true;
  renderSwipeLiteResults(state.currentPlan);
  setActivePlace(picks[Math.min(state.resultsUi.currentCardIndex, picks.length - 1)].id, { panToMarker: false, scrollCard: false });
}

function restartResultStack() {
  const picks = getCurrentPicks();
  if (!picks.length) return;
  goToResultCard(0, { panToMarker: false });
}

function renderItinerary(stops, timeKey, selection) {
  const timeConfig = TIME_BUCKETS[timeKey];

  dom.itineraryCard.innerHTML = `
    <div class="itinerary-kicker">Mini-itinerary</div>
    <h3>${escapeHtml(timeConfig.itineraryTitle)}</h3>
    <p>${escapeHtml(timeConfig.itineraryDescription + " " + getItineraryTail(selection))}</p>
    <div class="itinerary-stops">
      ${stops.map((pick, index) => `
        <div class="itinerary-stop">
          <span class="stop-index">${index + 1}</span>
          <div>
            <span class="stop-name">${escapeHtml(getItineraryLabel(index, timeKey) + " " + pick.placeName)}</span>
            <span class="stop-meta">${escapeHtml(pick.categoryLabel)} / ${pick.distance ? pick.distance + "m" : "Nearby"}</span>
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderMap(places, neighborhoodKey) {
  if (!(window.kakao && window.kakao.maps)) return;

  const selection = state.currentPlan ? state.currentPlan.selection : { neighborhood: neighborhoodKey };
  const anchor = getSearchAnchor(selection);
  const center = new window.kakao.maps.LatLng(anchor.lat, anchor.lng);

  if (!state.kakao.map) {
    state.kakao.map = new window.kakao.maps.Map(dom.resultsMap, {
      center,
      level: NEIGHBORHOODS[neighborhoodKey].mapLevel
    });
    state.kakao.infoWindow = new window.kakao.maps.InfoWindow({ zIndex: 2 });
  } else {
    state.kakao.map.relayout();
    state.kakao.map.setCenter(center);
  }

  clearMarkers();
  state.kakao.currentPlaces = places;
  const bounds = new window.kakao.maps.LatLngBounds();
  let visiblePointCount = 0;

  places.forEach((place) => {
    const position = new window.kakao.maps.LatLng(place.y, place.x);
    const marker = new window.kakao.maps.Marker({
      position,
      title: place.placeName,
      image: createMarkerImage(false)
    });

    marker.setMap(state.kakao.map);
    state.kakao.markers.set(place.id, marker);
    bounds.extend(position);
    visiblePointCount += 1;

    window.kakao.maps.event.addListener(marker, "click", () => {
      const placeIndex = state.kakao.currentPlaces.findIndex((item) => item.id === place.id);
      if (placeIndex !== -1) {
        goToResultCard(placeIndex, { panToMarker: false });
        return;
      }

      setActivePlace(place.id, { panToMarker: true, scrollCard: true });
    });
  });

  if (state.useCurrentLocation && state.userLocation) {
    const userPosition = new window.kakao.maps.LatLng(state.userLocation.lat, state.userLocation.lng);
    state.kakao.userMarker = new window.kakao.maps.Marker({
      position: userPosition,
      title: "Your location",
      image: createUserMarkerImage()
    });
    state.kakao.userMarker.setMap(state.kakao.map);
    bounds.extend(userPosition);
    visiblePointCount += 1;

    window.kakao.maps.event.addListener(state.kakao.userMarker, "click", () => {
      state.kakao.infoWindow.setContent(
        '<div style="padding:8px 10px;font-size:12px;line-height:1.4;">Your location</div>'
      );
      state.kakao.infoWindow.open(state.kakao.map, state.kakao.userMarker);
      state.kakao.map.panTo(userPosition);
    });
  }

  if (visiblePointCount === 1 && places.length === 1) {
    state.kakao.map.setCenter(new window.kakao.maps.LatLng(places[0].y, places[0].x));
    state.kakao.map.setLevel(4);
  } else if (visiblePointCount > 1) {
    state.kakao.map.setBounds(bounds);
  }

  syncMapLayout();
}

function clearMarkers() {
  state.kakao.markers.forEach((marker) => marker.setMap(null));
  state.kakao.markers.clear();
  if (state.kakao.userMarker) {
    state.kakao.userMarker.setMap(null);
    state.kakao.userMarker = null;
  }
  if (state.kakao.infoWindow) state.kakao.infoWindow.close();
}

function setActivePlace(placeId, options = {}) {
  document.querySelectorAll(".place-linked[data-place-id]").forEach((node) => {
    node.classList.toggle("is-active", node.dataset.placeId === placeId);
  });

  state.kakao.markers.forEach((marker, markerId) => {
    marker.setImage(createMarkerImage(markerId === placeId));
    marker.setZIndex(markerId === placeId ? 3 : 1);
  });

  const place = state.kakao.currentPlaces.find((item) => item.id === placeId);
  const marker = state.kakao.markers.get(placeId);
  if (!place || !marker) return;

  state.kakao.infoWindow.setContent(
    '<div style="padding:8px 10px;font-size:12px;line-height:1.4;">' +
    escapeHtml(place.placeName) +
    "<br>" +
    escapeHtml(place.categoryLabel) +
    "</div>"
  );
  state.kakao.infoWindow.open(state.kakao.map, marker);

  if (options.panToMarker) {
    state.kakao.map.panTo(marker.getPosition());
  }

  if (options.scrollCard) {
    const card = document.querySelector(`.place-linked[data-place-id="${placeId}"]`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function createMarkerImage(isActive) {
  const fill = isActive ? "%23154d4a" : "%231f6b67";
  const svg = "data:image/svg+xml;charset=UTF-8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='36' height='48' viewBox='0 0 36 48'>" +
    "<path fill='" + fill + "' d='M18 2C10.27 2 4 8.27 4 16c0 10.27 14 28 14 28s14-17.73 14-28C32 8.27 25.73 2 18 2z'/>" +
    "<circle fill='white' cx='18' cy='16' r='6'/>" +
    "</svg>";

  return new window.kakao.maps.MarkerImage(
    svg,
    new window.kakao.maps.Size(36, 48),
    { offset: new window.kakao.maps.Point(18, 46) }
  );
}

function createUserMarkerImage() {
  const svg = "data:image/svg+xml;charset=UTF-8," +
    "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 28 28'>" +
    "<circle cx='14' cy='14' r='9' fill='%23c9704d' fill-opacity='0.18'/>" +
    "<circle cx='14' cy='14' r='5' fill='%23c9704d'/>" +
    "<circle cx='14' cy='14' r='2' fill='white'/>" +
    "</svg>";

  return new window.kakao.maps.MarkerImage(
    svg,
    new window.kakao.maps.Size(28, 28),
    { offset: new window.kakao.maps.Point(14, 14) }
  );
}

function syncMapLayout() {
  if (!(state.kakao.map && !dom.resultsSection.hidden)) return;

  window.requestAnimationFrame(() => {
    state.kakao.map.relayout();

    const bounds = new window.kakao.maps.LatLngBounds();
    state.kakao.currentPlaces.forEach((place) => {
      bounds.extend(new window.kakao.maps.LatLng(place.y, place.x));
    });

    if (state.useCurrentLocation && state.userLocation) {
      bounds.extend(new window.kakao.maps.LatLng(state.userLocation.lat, state.userLocation.lng));
    }

    if (state.currentPlan && state.currentPlan.picks.length === 1 && !(state.useCurrentLocation && state.userLocation)) {
      state.kakao.map.setCenter(new window.kakao.maps.LatLng(
        state.kakao.currentPlaces[0].y,
        state.kakao.currentPlaces[0].x
      ));
      state.kakao.map.setLevel(4);
      return;
    }

    if (state.kakao.currentPlaces.length > 0) {
      state.kakao.map.setBounds(bounds);
    }
  });
}

function saveCurrentPlan() {
  if (!state.currentPlan) return;

  incrementMetric("savePlan");

  localStorage.setItem(SAVED_PLAN_KEY, JSON.stringify({
    selection: state.currentPlan.selection,
    pickNames: state.currentPlan.picks.map((pick) => pick.placeName)
  }));

  dom.saveFeedback.textContent = "Saved on this device for this prototype.";
}

function handleGoodPickAction(button) {
  const picks = getCurrentPicks();
  if (!picks.length) return;

  const activePick = picks[state.resultsUi.currentCardIndex];
  if (!activePick) return;

  handleGoHereClick(button);
  setActivePlace(activePick.id, { panToMarker: true, scrollCard: false });

  window.setTimeout(() => {
    if (state.resultsUi.currentCardIndex >= picks.length - 1) {
      completeResultStack();
      return;
    }

    goToNextResultCard();
  }, 320);
}

function handleGoHereClick(button) {
  incrementMetric("goHere");
  button.textContent = GOOD_PICK_LABEL;
  button.disabled = true;
  button.classList.add("is-confirmed");

  window.setTimeout(() => {
    button.textContent = button.dataset.defaultLabel || GO_HERE_LABEL;
    button.disabled = false;
    button.classList.remove("is-confirmed");
  }, 1400);
}

function buildResultsNote(searchState, picks) {
  if (!picks.length) return "We could not find a strong nearby set right now. Try another moment.";
  if (searchState.keywordFallback || searchState.usedExpandedRadius || picks.length < 3) {
    return "We found a lighter set of nearby picks for this moment.";
  }

  return "";
}

function buildContextLine(selection) {
  const moment = normalizeMoment(selection);
  const locationPrefix = state.useCurrentLocation && state.userLocation
    ? "Built near your location in "
    : "Built for ";

  return locationPrefix +
    LABELS.neighborhood[selection.neighborhood] +
    " \u00B7 " +
    LABELS.time[selection.time] +
    " \u00B7 " +
    (selection.vibe ? LABELS.vibe[selection.vibe] : formatMomentLabel(moment));
}

function formatMomentLabel(moment) {
  return [LABELS.intent[moment.intent], moment.refinement ? LABELS.refinement[moment.refinement] : null]
    .filter(Boolean)
    .join(" / ");
}

function getMomentSummaryText(selection, moment = normalizeMoment(selection)) {
  if (selection.vibe && VIBE_COPY[selection.vibe]) {
    return VIBE_COPY[selection.vibe];
  }

  const pieces = [];
  if (moment.intent === "eat") pieces.push("These picks start with food-first relevance.");
  else if (moment.intent === "cafe") pieces.push("These picks lean toward easy cafe anchors.");
  else if (moment.intent === "explore") pieces.push("These picks keep room for a lighter explore flow.");
  else if (moment.intent === "drink") pieces.push("These picks keep the night loose without overplanning.");
  else if (moment.intent === "culture") pieces.push("These picks prioritize lighter culture-led stops.");
  else pieces.push("These picks balance a few sensible ways to spend the moment.");

  if (moment.refinement === "quiet") pieces.push("They are re-ranked toward softer, less noisy options.");
  if (moment.refinement === "trendy") pieces.push("They are re-ranked toward more current-feeling stops.");
  if (moment.refinement === "date") pieces.push("They are re-ranked toward a calmer, more atmosphere-friendly mix.");
  if (moment.refinement === "solo") pieces.push("They are re-ranked toward places that feel easy to use alone.");
  if (moment.refinement === "low_energy") pieces.push("They are re-ranked toward closer, easier, lower-effort stops.");
  if (moment.refinement === "after_drinks") pieces.push("They are re-ranked toward calmer recovery-friendly choices.");

  return pieces.join(" ");
}

function getItineraryTail(selection) {
  if (selection.vibe && ITINERARY_TAILS[selection.vibe]) {
    return ITINERARY_TAILS[selection.vibe];
  }

  const moment = normalizeMoment(selection);
  if (moment.refinement === "after_drinks") return "Keep the sequence calm and recovery-friendly rather than louder.";
  if (moment.refinement === "low_energy") return "Nothing here assumes you want a packed or noisy sequence.";
  if (moment.refinement === "solo") return "This stays flexible enough to wander off-script if you want to.";
  if (moment.refinement === "date") return "This keeps the flow pleasant and low-pressure instead of over-scripted.";
  if (moment.refinement === "quiet") return "The sequence is tilted toward quieter, easier stops.";
  if (moment.intent === "eat") return "Food usually makes the first stop, then the pace can soften.";
  return "This stays light enough to adjust as the moment changes.";
}

function buildWhyText(pick, selection) {
  const moment = normalizeMoment(selection);
  const neighborhoodLabel = state.useCurrentLocation && state.userLocation
    ? "your location in " + LABELS.neighborhood[selection.neighborhood]
    : LABELS.neighborhood[selection.neighborhood];
  const distanceTone = pick.distance <= 700
    ? "Very close to " + neighborhoodLabel
    : pick.distance <= 1500
      ? "Within easy reach of " + neighborhoodLabel
      : "A workable stop from " + neighborhoodLabel;

  if (moment.intent === "eat" && pick.primaryType === "eat") {
    return distanceTone + " and strong as a food-first stop.";
  }

  if (selection.vibe === "just_landed" && (pick.primaryType === "cafe" || pick.primaryType === "eat")) {
    return distanceTone + " and easy to start with when you want a low-friction first move.";
  }

  if (moment.refinement === "low_energy") {
    return distanceTone + " and easier than committing to something louder or farther out.";
  }

  if (moment.refinement === "after_drinks" && pick.primaryType === "eat") {
    return distanceTone + " and useful if recovery matters more than momentum.";
  }

  if (moment.refinement === "quiet") {
    return distanceTone + " and easier than committing to something louder.";
  }

  if (moment.refinement === "trendy") {
    return distanceTone + " and a stronger fit if you want something more current-feeling.";
  }

  if (moment.refinement === "solo") {
    return distanceTone + " and flexible enough to drop into without overplanning.";
  }

  if (moment.refinement === "date") {
    return distanceTone + " and works for a calm, low-pressure sequence.";
  }

  return distanceTone + " and a sensible fit for this moment.";
}

function buildTrustText(pick, selection) {
  const moment = normalizeMoment(selection);
  if (state.useCurrentLocation && state.userLocation && pick.distance <= 600) {
    return "Easy first stop if you want something close to where you are.";
  }
  if (pick.distance <= 600) return "Easy first stop if you want something close by.";
  if (moment.refinement === "solo") return "Works well if you want a flexible solo stop.";
  if (moment.refinement === "date") return "Comfortable choice if you want the plan to stay easy.";
  if (moment.refinement === "after_drinks") return "Good when you want the next move to feel calmer.";
  return "Low-pressure choice for this part of the neighborhood.";
}

function getConfidenceLabel(pick, selection) {
  const moment = normalizeMoment(selection);
  if (pick.distance <= 700) return "Easy first stop";
  if (moment.refinement === "low_energy") return "Low-pressure choice";
  if (moment.refinement === "solo") return "Good solo stop";
  if (moment.refinement === "date") return "Comfortable date move";
  return "Good nearby fit";
}

function getItineraryLabel(index, timeKey) {
  const labelsByTime = {
    short: ["Start at", "Optional next stop:"],
    medium: ["Start at", "Then move to", "Finish with"],
    long: ["Start at", "Then move to", "Later, head to", "Optional finish:"],
    day: ["Start at", "Then move to", "Later, keep", "Optional overnight anchor:"]
  };

  return labelsByTime[timeKey][index] || "Then";
}

function buildGenericFallbackQueries(selection) {
  const queries = [
    { query: "\uCE74\uD398", categoryCode: "CE7", tag: "broad-cafe" },
    { query: "\uC2DD\uB2F9", categoryCode: "FD6", tag: "broad-food" },
    { query: "\uACF5\uC6D0", categoryCode: "AT4", tag: "broad-attraction" },
    { query: "\uC804\uC2DC", categoryCode: null, tag: "broad-culture" }
  ];

  if (selection.time === "day") {
    queries.push({ query: "\uC219\uC18C", categoryCode: "AD5", tag: "broad-stay" });
  }

  return queries;
}

function hasCoverage(candidates, desiredCodes) {
  return desiredCodes.every((code) => candidates.some((candidate) => candidate.categoryGroupCode === code));
}

function dedupeCandidates(candidates) {
  const seen = new Map();

  candidates.forEach((candidate) => {
    const key = candidate.dedupeKey || candidate.id;
    const existing = seen.get(key);
    if (!existing || candidate.score > existing.score) {
      seen.set(key, candidate);
    }
  });

  return Array.from(seen.values());
}

function isDuplicate(a, b) {
  if (a.id === b.id || a.dedupeKey === b.dedupeKey) return true;
  return normalizeText(a.placeName) === normalizeText(b.placeName) && Math.abs(a.distance - b.distance) < 120;
}

function inferCategoryGroup(raw) {
  const text = normalizeText(raw.category_name || "");

  if (containsAny(text, ["\uC219\uBC15", "\uD638\uD154", "\uAC8C\uC2A4\uD2B8\uD558\uC6B0\uC2A4"])) return "AD5";
  if (containsAny(text, ["\uCE74\uD398", "\uCEE4\uD53C", "\uB514\uC800\uD2B8"])) return "CE7";
  if (containsAny(text, ["\uAD00\uAD11", "\uACF5\uC6D0", "\uC804\uC2DC", "\uBB38\uD654"])) return "AT4";
  return "FD6";
}

function getCategoryLabel(categoryGroupCode, categoryName) {
  if (CATEGORY_META[categoryGroupCode]) return CATEGORY_META[categoryGroupCode].label;

  const text = normalizeText(categoryName || "");
  if (containsAny(text, ["\uCE74\uD398", "\uB514\uC800\uD2B8"])) return "Cafe";
  if (containsAny(text, ["\uC219\uBC15", "\uD638\uD154"])) return "Stay";
  if (containsAny(text, ["\uACF5\uC6D0", "\uC804\uC2DC", "\uAD00\uAD11"])) return "Attraction";
  return "Restaurant";
}

function getPrimaryType(categoryGroupCode, categoryName) {
  if (CATEGORY_META[categoryGroupCode]) return CATEGORY_META[categoryGroupCode].type;

  const text = normalizeText(categoryName || "");
  if (containsAny(text, ["\uCE74\uD398", "\uB514\uC800\uD2B8"])) return "cafe";
  if (containsAny(text, ["\uC219\uBC15", "\uD638\uD154"])) return "stay";
  if (containsAny(text, ["\uACF5\uC6D0", "\uC804\uC2DC", "\uAD00\uAD11"])) return "attraction";
  return "eat";
}

function getDistanceScore(distance, baseRadius, maxRadius) {
  if (!distance) return 0;
  const softMax = Math.max(baseRadius, maxRadius);
  const normalized = Math.max(0, 1 - (distance / softMax));
  return Math.round(normalized * 32);
}

function buildDedupeKey(raw) {
  return normalizeText((raw.place_name || "") + "|" + (raw.road_address_name || raw.address_name || ""));
}

function normalizeText(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9\u3131-\u318e\uac00-\ud7a3]/g, "");
}

function containsAny(haystack, needles) {
  return needles.some((needle) => haystack.includes(needle));
}

function unique(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function loadAnalytics() {
  const fallback = { getPicks: 0, savePlan: 0, goHere: 0, plansGenerated: 0 };

  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    if (!raw) return fallback;

    return {
      ...fallback,
      ...JSON.parse(raw)
    };
  } catch (error) {
    return fallback;
  }
}

function incrementMetric(metric) {
  state.analytics[metric] = (state.analytics[metric] || 0) + 1;
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(state.analytics));
}
