/**
 * environment/SkySystem
 * -------------------------
 * NOTE: rendering/Sky.ts already implements the gradient sky dome. This
 * file is reserved only if sky rendering needs to grow beyond a single
 * shader dome (e.g. cloud layers, star field at night, sun/moon disc
 * sprites) — that additional complexity belongs in a dedicated SkySystem
 * composing multiple sky-related meshes, at which point Sky.ts becomes one
 * component of it rather than being replaced.
 */
export {};
