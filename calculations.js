export const FEET_PER_FLOOR = 10.66;
export const STAIRMASTER_STEP_HEIGHT_IN = 8;
export const FEET_PER_STEP = STAIRMASTER_STEP_HEIGHT_IN / 12;
export const minLandmark = 200;
export const maxLandmark = 2500;

export function formatResult(floors) {
  const heightFt = floors * FEET_PER_FLOOR;

  if (heightFt < 200) {
    return `"You climbed the equivalent of a short skyscraper or a very tall monument (under 200 ft). Try a longer workout for a real comparison!"`;
  } else if (heightFt < 800) {
    const ratio = heightFt / 305; // Statue of Liberty as baseline
    const percent = (ratio * 100).toFixed(1);
    return `You climbed about ${percent}% of the height of the Statue of Liberty.`;
  } else if (heightFt < 1200) {
    const ratio = heightFt / 1083; // Eiffel Tower as baseline
    const percent = (ratio * 100).toFixed(1);
    return `You climbed about ${percent}% of the height of the Eiffel Tower.`;
  } else if (heightFt < 1500) {
    const ratio = heightFt / 1451; // Willis Tower
    const percent = (ratio * 100).toFixed(1);
    return `You climbed about ${percent}% of the height of the Willis Tower.`;
  } else {
    const ratio = heightFt / 2073; // tallest in your list
    const percent = (ratio * 100).toFixed(1);
    return `You climbed about ${percent}% of the height of the Shanghai Tower.`;
  }
}
