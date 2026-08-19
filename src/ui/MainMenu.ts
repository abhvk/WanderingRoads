/**
 * MainMenu
 * ---------
 * RESERVED EXTENSION POINT.
 *
 * A real main menu (new game / continue / settings / credits) needs
 * SaveManager to exist first so "continue" can check for save data — see
 * save/SaveManager.ts. main.ts currently boots straight into gameplay for
 * development convenience. Wire this in once save/load exists:
 *
 *   const mainMenu = new MainMenu(container, saveManager);
 *   mainMenu.onStart(() => game.start());
 */
export interface IMainMenu {
  show(): void;
  hide(): void;
}
