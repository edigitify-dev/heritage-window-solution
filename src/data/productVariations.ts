// TEMPORARY finishes. verified:false means these are neutral stand-ins taken from the site palette,
// NOT real Heritage finishes. Replace with real names, colours and texture files
// (see ASSET_REQUIREMENTS.md) before launch. `map` can point to a real swatch texture later.
export type Finish = { id: string; label: string; hex: string; map?: string; verified: boolean };

export const finishes: Finish[] = [
  { id: "finish-1", label: "Finish 1", hex: "#d8cab2", verified: false },
  { id: "finish-2", label: "Finish 2", hex: "#b39a76", verified: false },
  { id: "finish-3", label: "Finish 3", hex: "#8c7a66", verified: false },
  { id: "finish-4", label: "Finish 4", hex: "#4b4138", verified: false },
];
