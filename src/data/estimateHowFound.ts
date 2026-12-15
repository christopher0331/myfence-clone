/** Choices for the video estimate's "How did you find us?" step. */
export const HOW_FOUND_OPTIONS = [
  { id: "google", label: "Google" },
  { id: "social", label: "Facebook or Instagram" },
  { id: "sign", label: "A yard sign" },
  { id: "neighbor", label: "A neighbor or friend" },
  { id: "drove-by", label: "Drove past our work" },
  { id: "not-sure", label: "I'm not sure" },
] as const;

export type HowFoundId = (typeof HOW_FOUND_OPTIONS)[number]["id"];

export function howFoundLabels(): string[] {
  return HOW_FOUND_OPTIONS.map((option) => option.label);
}
