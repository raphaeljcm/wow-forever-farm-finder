// Profession level needed to get each material, as skill: item ids. When it
// comes from several nodes, this is the easiest one. Materials that are left
// out have no fixed level.

const herbSkills: Record<number, number[]> = {
  1: [765, 2447],
  15: [2449, 249399],
  50: [785, 2452],
  70: [2450],
  85: [3820],
  100: [2453],
  115: [3355],
  120: [3369],
  125: [3356],
  150: [3357, 249424],
  160: [3818],
  170: [3821],
  185: [3358],
  195: [3819],
  205: [4625],
  210: [8831, 8153],
  220: [8836],
  230: [8838, 249274],
  235: [8839],
  245: [8845],
  250: [8846],
  260: [13464],
  270: [13463],
  280: [13465],
  285: [13466],
  290: [13467],
  300: [13468, 248821, 248822, 248823],
};

/** Ores, stones, gems and smelted bars. */
const miningSkills: Record<number, number[]> = {
  1: [2770, 2835, 2840, 774, 818, 1210, 249391],
  65: [2771, 2836, 2841, 3576, 1206, 1529, 1705],
  75: [2775, 2842],
  125: [2772, 2838, 3575, 3864, 7909, 249425],
  155: [2776, 3577],
  165: [3859],
  175: [3858, 3860, 7912, 7910],
  230: [7911, 6037, 11370, 11371],
  245: [10620, 12365, 12361, 12799, 12800],
  250: [12359],
  275: [12363, 12364, 249726],
  300: [248815, 251291],
};

/**
 * Skinning depends on the beast: from level 20, its level times five. These
 * are the levels where each leather becomes common, so they are approximate.
 */
const skinningSkills: Record<number, number[]> = {
  1: [2934, 2318, 783],
  100: [2319, 4232],
  150: [4234, 4235],
  200: [4304, 8169],
  250: [8170, 8171],
  300: [248824, 248825],
};

const skillByItem = new Map(
  [herbSkills, miningSkills, skinningSkills].flatMap(group =>
    Object.entries(group).flatMap(([skill, items]) =>
      items.map(item => [item, Number(skill)] as const),
    ),
  ),
);

export const getSkill = (itemId: number) => skillByItem.get(itemId) ?? null;
