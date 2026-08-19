/**
 * DataRegistry
 * -------------
 * RESERVED — generic keyed-lookup base that VehicleRegistry/ResourceRegistry
 * informally duplicate today (each has its own Map<string, T>). Once a
 * third or fourth registry needs the same get/register/getAll shape
 * (ItemData, NPCData, QuestData, LocationData — see the data/ files below),
 * factor their shared logic into a generic `DataRegistry<T>` base class
 * here rather than copy-pasting the Map wrapper again.
 */
export {};
