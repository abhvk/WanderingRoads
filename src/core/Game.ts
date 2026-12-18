import * as THREE from "three";

import { EventBus } from "@core/EventBus";
import { ServiceContainer, ServiceKeys } from "@core/ServiceContainer";
import { GameLoop } from "@core/GameLoop";
import { GameState } from "@core/GameState";
import { DEFAULT_GAME_CONFIG, type GameConfig } from "@core/GameConfig";
import { TimeSystem } from "@core/TimeSystem";
import { AssetManager } from "@core/AssetManager";
import { InputManager } from "@core/InputManager";
import { AudioManager } from "@core/AudioManager";
import { DebugManager } from "@core/DebugManager";
import { PerformanceMonitor } from "@core/PerformanceMonitor";

import { Renderer } from "@rendering/Renderer";
import { SceneManager } from "@rendering/SceneManager";
import { Camera } from "@rendering/Camera";
import { Environment } from "@rendering/Environment";
import { InstancingManager } from "@rendering/InstancingManager";
import { LODManager } from "@rendering/LODManager";

import { PhysicsWorld } from "@/physics/PhysicsWorld";
import { TriggerSystem } from "@/physics/TriggerSystem";

import { World } from "@world/World";

import { VehicleRegistry } from "@vehicles/VehicleRegistry";
import { Vehicle } from "@vehicles/Vehicle";
import { VehicleController } from "@vehicles/VehicleController";
import { VehicleCamera } from "@vehicles/VehicleCamera";

import { Character } from "@character/Character";
import { DEFAULT_CHARACTER_DEFINITION } from "@character/CharacterDefinition";
import { CharacterController } from "@character/CharacterController";
import { ThirdPersonCamera } from "@character/ThirdPersonCamera";
import { TraversalSystem } from "@character/TraversalSystem";
import { InteractionSystem } from "@character/InteractionSystem";
import { InteractionPrompt } from "@character/InteractionPrompt";

import { GameplayManager } from "@/gameplay/GameplayManager";
import { ResourceSystem } from "@/gameplay/ResourceSystem";
import { LocationManager } from "@/locations/LocationManager";

import { UIManager } from "@ui/UIManager";
import { HUD } from "@ui/HUD";
import { PauseMenu } from "@ui/PauseMenu";

import { SaveManager } from "@/save/SaveManager";

import type { GameEventMap } from "@types/GameTypes";

/**
 * Game
 * -----
 *                     GAME
 *                      │
 *         ┌────────────┼────────────┐
 *         ↓            ↓            ↓
 *       WORLD       PLAYER       VEHICLE
 *         │            │            │
 *         ↓            ↓            ↓
 *    GENERATORS     CHARACTER     PHYSICS
 *         │            │            │
 *         └────────────┼────────────┘
 *                      ↓
 *                  GAMEPLAY
 *                      │
 *         ┌────────────┼────────────┐
 *         ↓            ↓            ↓
 *       NPCs        QUESTS       RESOURCES
 *         │            │            │
 *         └────────────┼────────────┘
 *                      ↓
 *                     UI
 *
 * Game orchestrates the systems above — it does NOT implement terrain
 * generation, vehicle physics, or UI rendering itself. Every one of those
 * concerns lives in its own module; this file wires them together and
 * drives the per-frame update order (input -> fixed-step physics/movement
 * -> variable-step visual sync/render).
 */
export class Game {
  private services = new ServiceContainer();
  private eventBus = new EventBus<GameEventMap>();
  private config: GameConfig = DEFAULT_GAME_CONFIG;
  private gameState: GameState;
  private gameLoop: GameLoop;

  private renderer!: Renderer;
  private sceneManager!: SceneManager;
  private camera!: Camera;
  private environment!: Environment;
  private instancing!: InstancingManager;
  private lodManager!: LODManager;

  private physicsWorld!: PhysicsWorld;
  private triggerSystem!: TriggerSystem;

  private assetManager = new AssetManager();
  private inputManager!: InputManager;
  private audioManager = new AudioManager();
  private timeSystem: TimeSystem;
  private debugManager: DebugManager;
  private perfMonitor: PerformanceMonitor | null = null;

  private world!: World;
  private vehicleRegistry = new VehicleRegistry();
  private vehicles: Vehicle[] = [];
  private vehicleController!: VehicleController;
  private vehicleCamera!: VehicleCamera;

  private character!: Character;
  private characterController!: CharacterController;
  private thirdPersonCamera!: ThirdPersonCamera;
  private traversalSystem!: TraversalSystem;
  private interactionSystem!: InteractionSystem;
  private interactionPrompt!: InteractionPrompt;

  private gameplayManager: GameplayManager;
  private resourceSystem: ResourceSystem;
  private locationManager: LocationManager;

  private uiManager!: UIManager;
  private hud!: HUD;
  private pauseMenu!: PauseMenu;

  private saveManager = new SaveManager();

  constructor(private readonly container: HTMLElement) {
    this.gameState = new GameState(this.eventBus);
    this.gameLoop = new GameLoop(this.config.physics.fixedTimeStepSeconds);
    this.timeSystem = new TimeSystem(this.eventBus, this.config.time);
    this.debugManager = new DebugManager(this.config.debug);

    this.gameplayManager = new GameplayManager(this.eventBus);
    this.resourceSystem = new ResourceSystem(this.eventBus);
    this.locationManager = new LocationManager(this.eventBus);

    this.services.register(ServiceKeys.EventBus, this.eventBus);
  }

  async init(): Promise<void> {
    this.setLoadingStatus("Setting up renderer…", 10);
    this.sceneManager = new SceneManager();
    this.camera = new Camera(this.container);
    this.renderer = new Renderer(this.container, this.config.rendering.pixelRatioCap);
    this.instancing = new InstancingManager();
    this.lodManager = new LODManager();
    this.environment = new Environment(
      this.sceneManager.scene,
      this.sceneManager,
      this.config.rendering.shadowMapSize,
      this.config.rendering.fogNear,
      this.config.rendering.fogFar
    );

    this.setLoadingStatus("Booting physics…", 25);
    this.physicsWorld = await PhysicsWorld.create(this.config.physics);
    this.triggerSystem = new TriggerSystem(this.physicsWorld);

    this.setLoadingStatus("Generating world…", 40);
    this.world = new World(this.config.world.seed, this.config.world, this.physicsWorld, this.sceneManager, this.instancing, this.eventBus);

    this.setLoadingStatus("Wiring input…", 55);
    this.inputManager = new InputManager(this.renderer.domElement, this.container);

    this.setLoadingStatus("Spawning character…", 65);
    this.spawnCharacter();

    this.setLoadingStatus("Spawning vehicles…", 75);
    // Several vehicles around the starting area / points of interest
    this.spawnVehicle("car_wanderer", new THREE.Vector3(8, 3, 0));
    this.spawnVehicle("motorcycle_ranger", new THREE.Vector3(-6, 3, 4));
    this.spawnVehicle("truck_hauler", new THREE.Vector3(52, 3, 12));
    this.spawnVehicle("car_wanderer", new THREE.Vector3(-30, 3, 18));

    this.setLoadingStatus("Preparing UI…", 88);
    this.uiManager = new UIManager(this.container, this.eventBus);
    this.hud = new HUD(this.container, this.eventBus);
    this.pauseMenu = new PauseMenu(this.container, this.gameState, this.eventBus);

    if (this.config.debug.enabled) {
      this.perfMonitor = new PerformanceMonitor(this.container);
    }

    this.setLoadingStatus("Ready", 100);
    this.eventBus.emit("game:ready", {});

    this.gameLoop.setFrameCallback((dt) => this.onFrame(dt));
    this.gameLoop.setFixedStepCallback((dt) => this.onFixedStep(dt));
  }

  private spawnCharacter(): void {
    this.character = new Character(this.physicsWorld, DEFAULT_CHARACTER_DEFINITION, new THREE.Vector3(0, 3, -6));
    this.sceneManager.addTo("characters", this.character.mesh);

    this.traversalSystem = new TraversalSystem(this.eventBus);
    this.thirdPersonCamera = new ThirdPersonCamera(this.camera.instance);
    this.interactionSystem = new InteractionSystem(this.eventBus);
    this.interactionPrompt = new InteractionPrompt(this.eventBus, this.container);

    this.characterController = new CharacterController(this.character, this.traversalSystem, this.inputManager, this.thirdPersonCamera);
  }

  private spawnVehicle(definitionId: string, position: THREE.Vector3): Vehicle {
    const definition = this.vehicleRegistry.get(definitionId);
    const vehicle = new Vehicle(definition, this.physicsWorld, position, this.eventBus);
    this.sceneManager.addTo("vehicles", vehicle.mesh);
    this.vehicles.push(vehicle);

    this.interactionSystem.register({
      id: `enter_vehicle:${vehicle.instanceId}`,
      label: `Enter ${vehicle.definition.displayName}`,
      getPosition: () => vehicle.mesh.position,
      radius: 3.5,
      onInteract: () => this.enterVehicle(vehicle)
    });

    if (!this.vehicleController) {
      this.vehicleController = new VehicleController(this.inputManager);
      this.vehicleCamera = new VehicleCamera(this.camera.instance);
    }

    return vehicle;
  }

  private enterVehicle(vehicle: Vehicle): void {
    this.gameState.setMode("driving");
    this.gameState.setActiveVehicleId(vehicle.instanceId);
    this.vehicleController.setActiveVehicle(vehicle);
    this.character.setVisible(false);
    this.eventBus.emit("vehicle:playerEntered", { vehicleId: vehicle.instanceId });
  }

  private exitVehicle(): void {
    const vehicle = this.vehicleController.vehicle;
    if (!vehicle) return;

    const exitPos = vehicle.mesh.position.clone().add(new THREE.Vector3(2.5, 0.5, 0));
    this.character.rigidBody.setTranslation({ x: exitPos.x, y: exitPos.y, z: exitPos.z }, true);
    this.character.setVisible(true);

    this.vehicleController.setActiveVehicle(null);
    this.gameState.setMode("on-foot");
    this.gameState.setActiveVehicleId(null);
    this.eventBus.emit("vehicle:playerExited", { vehicleId: vehicle.instanceId });
  }

  start(): void {
    this.gameLoop.start();
  }

  stop(): void {
    this.gameLoop.stop();
  }

  private onFixedStep(dt: number): void {
    if (this.gameState.paused) return;

    if (this.gameState.mode === "driving" && this.vehicleController.vehicle) {
      this.vehicleController.update(dt);
    } else {
      this.characterController.update(dt);
    }

    this.physicsWorld.step();
    this.triggerSystem.processEvents();
  }

  private onFrame(dt: number): void {
    this.perfMonitor?.begin();
    this.inputManager.update();

    if (this.inputManager.wasJustPressed("pause")) {
      this.gameState.setPaused(!this.gameState.paused);
    }

    if (!this.gameState.paused) {
      this.timeSystem.update(dt);

      const playerPosition = this.getPlayerWorldPosition();
      this.world.update(playerPosition.x, playerPosition.z);
      this.locationManager.update(playerPosition.x, playerPosition.z);
      this.gameplayManager.update(dt);

      if (this.gameState.mode === "driving" && this.vehicleController.vehicle) {
        for (const vehicle of this.vehicles) vehicle.syncVisuals();
        this.vehicleCamera.update(this.vehicleController.vehicle, dt);

        if (this.inputManager.wasJustPressed("enterExitVehicle")) {
          this.exitVehicle();
        }
      } else {
        this.character.syncVisuals();
        for (const vehicle of this.vehicles) vehicle.syncVisuals();
        this.interactionSystem.update(playerPosition, this.inputManager.wasJustPressed("interact"));

        if (this.inputManager.wasJustPressed("enterExitVehicle")) {
          const nearestVehicle = this.findNearestVehicle(playerPosition, 3.5);
          if (nearestVehicle) this.enterVehicle(nearestVehicle);
        }
      }

      this.environment.update(this.timeSystem.sunHeightFactor, dt, playerPosition);
      this.lodManager.update(this.camera.instance);
    }

    // HUD status
    if (this.gameState.mode === "driving" && this.vehicleController.vehicle) {
      const v = this.vehicleController.vehicle;
      this.hud.setStatus({
        mode: "driving",
        vehicleName: v.definition.displayName,
        speedKmh: v.getHorizontalSpeed() * 3.6,
        fuelPct: v.fuel.capacity > 0 ? v.fuel.current / v.fuel.capacity : 0
      });
    } else {
      this.hud.setStatus({ mode: "on-foot" });
    }

    this.renderer.render(this.sceneManager.scene, this.camera.instance);
    this.perfMonitor?.end();
  }

  private getPlayerWorldPosition(): THREE.Vector3 {
    if (this.gameState.mode === "driving" && this.vehicleController.vehicle) {
      return this.vehicleController.vehicle.mesh.position;
    }
    return this.character.mesh.position;
  }

  private findNearestVehicle(position: THREE.Vector3, maxDistance: number): Vehicle | null {
    let nearest: Vehicle | null = null;
    let nearestDist = maxDistance;
    for (const vehicle of this.vehicles) {
      const dist = position.distanceTo(vehicle.mesh.position);
      if (dist < nearestDist) {
        nearest = vehicle;
        nearestDist = dist;
      }
    }
    return nearest;
  }

  private setLoadingStatus(label: string, percent: number): void {
    const statusEl = document.getElementById("loading-status");
    const barEl = document.getElementById("loading-bar-fill");
    if (statusEl) statusEl.textContent = label;
    if (barEl) barEl.style.width = `${percent}%`;
    if (percent >= 100) {
      const screen = document.getElementById("loading-screen");
      if (screen) setTimeout(() => (screen.style.display = "none"), 300);
    }
  }

  save(slot = "default"): void {
    const playerPos = this.getPlayerWorldPosition();
    this.saveManager.save(slot, {
      world: { seed: this.world.seed },
      player: {
        positionX: playerPos.x,
        positionY: playerPos.y,
        positionZ: playerPos.z,
        activeVehicleId: this.gameState.activeVehicleId
      },
      vehicles: this.vehicles.map((v) => ({
        instanceId: v.instanceId,
        definitionId: v.definition.id,
        positionX: v.mesh.position.x,
        positionY: v.mesh.position.y,
        positionZ: v.mesh.position.z,
        fuelCurrent: v.fuel.current,
        healthCurrent: v.definition.health.maxHealth * v.damage.healthPercentage
      })),
      time: { hourOfDay: this.timeSystem.hourOfDay }
    });
    this.uiManager.notify("Game saved", "success");
  }

  dispose(): void {
    this.gameLoop.stop();
    this.inputManager.dispose();
    this.audioManager.dispose();
    this.debugManager.dispose();
    this.perfMonitor?.dispose();
    this.renderer.dispose();
    this.physicsWorld.dispose();
  }
}
