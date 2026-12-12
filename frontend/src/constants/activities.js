export const ACTIVITY_CONFIG = {
  "Walking Upstairs": {
    id: 0,
    label: "Walking Upstairs",
    shortLabel: "Upstairs",
    color: "#6366F1", // Indigo
    bgClass: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
    barColor: "#6366F1",
    iconName: "TrendingUp",
    description: "Incline motion with rhythmic leg propulsion and elevated acceleration magnitude.",
  },
  "Walking Downstairs": {
    id: 1,
    label: "Walking Downstairs",
    shortLabel: "Downstairs",
    color: "#06B6D4", // Cyan
    bgClass: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    barColor: "#06B6D4",
    iconName: "TrendingDown",
    description: "Controlled descent with repeated downward acceleration peaks.",
  },
  "Walking": {
    id: 2,
    label: "Walking",
    shortLabel: "Walking",
    color: "#10B981", // Emerald
    bgClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    barColor: "#10B981",
    iconName: "Footprints",
    description: "Steady ambulatory gait pattern with periodic tri-axial cyclic waveforms.",
  },
  "Sitting": {
    id: 3,
    label: "Sitting",
    shortLabel: "Sitting",
    color: "#F59E0B", // Amber
    bgClass: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    barColor: "#F59E0B",
    iconName: "Armchair",
    description: "Static stationary posture with minimal gyroscope variance and steady 1g gravitational vector.",
  },
  "Standing": {
    id: 4,
    label: "Standing",
    shortLabel: "Standing",
    color: "#3B82F6", // Blue
    bgClass: "bg-blue-500/10 text-blue-400 border-blue-500/30",
    barColor: "#3B82F6",
    iconName: "User",
    description: "Upright stationary posture with subtle postural sway fluctuations.",
  },
  "Jogging": {
    id: 5,
    label: "Jogging",
    shortLabel: "Jogging",
    color: "#EF4444", // Red (Bosch themed)
    bgClass: "bg-rose-500/10 text-rose-400 border-rose-500/30",
    barColor: "#EF4444",
    iconName: "Flame",
    description: "High-intensity dynamic cadence with large acceleration and angular velocity swings.",
  },
};

export const ALL_ACTIVITIES = [
  "Walking Upstairs",
  "Walking Downstairs",
  "Walking",
  "Sitting",
  "Standing",
  "Jogging"
];

