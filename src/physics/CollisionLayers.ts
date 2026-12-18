/**
 * CollisionLayers
 * ----------------
 * Rapier collision groups as bitmasks.
 * membership + filter form a 32-bit integer used by setCollisionGroups.
 *
 * Layout (high 16 = membership, low 16 = filter):
 *   (membership << 16) | filter
 */

const GROUP_DEFAULT = 0x0001;
const GROUP_CHARACTER = 0x0002;
const GROUP_VEHICLE = 0x0004;
const GROUP_STATIC = 0x0008;
const GROUP_TRIGGER = 0x0010;
const GROUP_SENSOR = 0x0020;

function pack(membership: number, filter: number): number {
  return (membership << 16) | filter;
}

export const DEFAULT_GROUPS = {
  /** Character collides with static world + vehicles, not other characters */
  character: pack(GROUP_CHARACTER, GROUP_STATIC | GROUP_VEHICLE | GROUP_DEFAULT),

  /** Vehicles collide with static, characters, other vehicles */
  vehicle: pack(GROUP_VEHICLE, GROUP_STATIC | GROUP_CHARACTER | GROUP_VEHICLE | GROUP_DEFAULT),

  /** Static world geometry */
  static: pack(GROUP_STATIC, GROUP_CHARACTER | GROUP_VEHICLE | GROUP_DEFAULT | GROUP_SENSOR),

  /** Default dynamic objects */
  default: pack(GROUP_DEFAULT, GROUP_CHARACTER | GROUP_VEHICLE | GROUP_STATIC | GROUP_DEFAULT),

  /** Triggers / sensors that only detect characters & vehicles */
  trigger: pack(GROUP_TRIGGER, GROUP_CHARACTER | GROUP_VEHICLE),

  /** Sensors that still participate in some collision queries */
  sensor: pack(GROUP_SENSOR, GROUP_STATIC | GROUP_CHARACTER | GROUP_VEHICLE)
} as const;
