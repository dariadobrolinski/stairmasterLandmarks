import { landmarks } from "./landmarks.js";
import { FEET_PER_FLOOR, FEET_PER_STEP, formatResult } from "./calculations.js";

const form = document.getElementById("workout-form");
const result = document.getElementById("result");
const valueLabel = document.getElementById("value-label");
const valueInput = document.getElementById("workout-value");
const inputTypeEls = document.querySelectorAll('input[name="inputType"]');

const LANDMARK_TOLERANCE_FEET = 120;

function getSelectedInputType() {
  const checked = document.querySelector('input[name="inputType"]:checked');
  return checked ? checked.value : "floors";
}

function updateInputLabel() {
  const type = getSelectedInputType();
  valueLabel.textContent = type === "steps" ? "Steps climbed" : "Floors climbed";
  valueInput.placeholder = type === "steps" ? "e.g. 1200" : "e.g. 90";
}

function displayError(message) {
  result.className = "result error";
  result.innerHTML = `<p>${message}</p>`;
}

function displayFallback(message, floors, heightFt) {
  result.className = "result";
  result.innerHTML = `
    <div class="landmark-card">
      <h2>No close landmark match this time</h2>
      <p>${message}</p>
      <div class="stats">
        <div>Floors equivalent: <strong>${floors.toFixed(1)}</strong></div>
        <div>Estimated height: <strong>${heightFt.toFixed(1)} ft</strong></div>
      </div>
    </div>
  `;
}

async function fetchLandmarkImage(wikiTitle) {
  if (!wikiTitle) {
    return "";
  }

  const encodedTitle = encodeURIComponent(wikiTitle);
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedTitle}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return "";
    }
    const data = await response.json();
    return data.thumbnail && data.thumbnail.source ? data.thumbnail.source : "";
  } catch {
    return "";
  }
}

function findClosestLandmark(heightFt) {
  return landmarks.reduce(
    (closest, landmark) => {
      const diff = Math.abs(landmark.heightFt - heightFt);
      if (diff < closest.diff) {
        return { landmark, diff };
      }
      return closest;
    },
    { landmark: null, diff: Number.POSITIVE_INFINITY }
  );
}

async function displayLandmarkMatch(closest, heightFt, floorsEquivalent) {
  const imageUrl = await fetchLandmarkImage(closest.landmark.wikiTitle);
  const differenceText = `${closest.diff.toFixed(1)} ft`;

  result.className = "result";
  result.innerHTML = `
    <article class="landmark-card">
      <h2>${closest.landmark.name}</h2>
      ${imageUrl ? `<img src="${imageUrl}" alt="${closest.landmark.name}" loading="lazy" />` : ""}
      <div class="stats">
        <div>Your climb: <strong>${heightFt.toFixed(1)} ft</strong> (${floorsEquivalent.toFixed(1)} floors)</div>
        <div>Landmark height: <strong>${closest.landmark.heightFt} ft</strong></div>
        <div>Difference: <strong>${differenceText}</strong></div>
      </div>
    </article>
  `;
}

function toHeights(value, inputType) {
  if (inputType === "steps") {
    const heightFt = value * FEET_PER_STEP;
    const floorsEquivalent = heightFt / FEET_PER_FLOOR;
    return { heightFt, floorsEquivalent };
  }

  return {
    heightFt: value * FEET_PER_FLOOR,
    floorsEquivalent: value
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const inputType = getSelectedInputType();
  const rawValue = Number(valueInput.value);

  if (!Number.isFinite(rawValue) || rawValue <= 0) {
    displayError("Please enter a positive number of floors or steps.");
    return;
  }

  const { heightFt, floorsEquivalent } = toHeights(rawValue, inputType);
  const closest = findClosestLandmark(heightFt);

  if (closest.landmark && closest.diff <= LANDMARK_TOLERANCE_FEET) {
    await displayLandmarkMatch(closest, heightFt, floorsEquivalent);
    return;
  }

  displayFallback(formatResult(floorsEquivalent), floorsEquivalent, heightFt);
});

inputTypeEls.forEach((el) => {
  el.addEventListener("change", updateInputLabel);
});

updateInputLabel();
