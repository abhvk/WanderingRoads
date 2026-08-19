/**
 * RadioStation
 * -------------
 * Data shape for a radio station: a named playlist of original/licensed-
 * for-use track URLs. Per the master spec's "no copyrighted assets"
 * requirement, only original or explicitly-licensed royalty-free tracks
 * should populate public/assets/audio/radio/.
 */
export interface RadioStationDefinition {
  id: string;
  displayName: string;
  trackUrls: string[];
}
