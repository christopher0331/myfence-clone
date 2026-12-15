/** How-found choices, matching the Seattle Fence estimate step. */
export const HOW_FOUND_OPTIONS = [
  { id: "google", label: "Google" },
  { id: "sign", label: "Yard sign" },
  { id: "neighbor", label: "Friend or neighbor" },
  { id: "nextdoor", label: "Nextdoor" },
  { id: "other", label: "Other" },
] as const;

export type HowFoundId = (typeof HOW_FOUND_OPTIONS)[number]["id"];

export function howFoundLabels(): string[] {
  return HOW_FOUND_OPTIONS.map((option) => option.label);
}
