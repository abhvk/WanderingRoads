import * as THREE from "three";
import type RAPIER from "@dimforge/rapier3d-compat";
import type { PhysicsWorld } from "@/physics/PhysicsWorld";
import type { SceneManager } from "@rendering/SceneManager";
import type { InstancingManager } from "@rendering/InstancingManager";
import type { EventBus } from "@core/EventBus";
import type { GameEventMap } from "@types/GameTypes";
import type { GameConfig } from "@core/GameConfig";
import { DEFAULT_GROUPS } from "@/physics/CollisionLayers";
import { MaterialFactory } from "@rendering/MaterialFactory";

/**
 * World
 * -----
 * Procedural-ish open world: heightfield terrain, dirt roads, settlements,
 * ruins, gas station, scattered props, and trees. Physics colliders match
 * the visual mesh so the character and vehicles stay grounded.
 */
export class World {
  readonly seed: number;
  private groundBody: RAPIER.RigidBody | null = null;
  private groundMesh: THREE.Mesh | null = null;
  private objects: THREE.Object3D[] = [];
  private physicsBodies: RAPIER.RigidBody[] = [];

  // Deterministic-ish PRNG from seed
  private rngState: number;

  constructor(
    seed: number,
    private readonly config: GameConfig["world"],
    private readonly physicsWorld: PhysicsWorld,
    private readonly sceneManager: SceneManager,
    private readonly _instancing: InstancingManager,
    private readonly eventBus: EventBus<GameEventMap>
  ) {
    this.seed = seed;
    this.rngState = seed;
    this.buildTerrain();
    this.buildRoad();
    this.buildSettlement(-35, 20);
    this.buildRuins(40, -30);
    this.buildGasStation(55, 15);
    this.buildAbandonedShacks(10, 45);
    this.scatterTreesAndRocks();
    this.scatterDebris();
  }

  private nextRand(): number {
    // xorshift32
    let x = this.rngState | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.rngState = x;
    return (x >>> 0) / 0xffffffff;
  }

  private randRange(min: number, max: number): number {
    return min + this.nextRand() * (max - min);
  }

  /** Sample terrain height at world XZ (matches visual mesh). */
  sampleHeight(x: number, z: number): number {
    const h =
      Math.sin(x * 0.018) * Math.cos(z * 0.015) * 2.8 +
      Math.sin(x * 0.045 + z * 0.03) * 1.1 +
      Math.sin(x * 0.09) * 0.45 +
      Math.cos(z * 0.07) * 0.35;
    // Flatten a corridor around the main road (z ≈ 0)
    const roadInfluence = Math.exp(-((z * z) / (18 * 18)));
    return h * (1 - roadInfluence * 0.85);
  }

  private buildTerrain(): void {
    const size = this.config.chunkSize * (this.config.viewDistanceChunks * 2 + 2);
    const half = size / 2;
    const res = 96;

    const geo = new THREE.PlaneGeometry(size, size, res, res);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this.sampleHeight(x, z));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    // Vertex colors: greener valleys, browner ridges
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp((y + 1.5) / 5, 0, 1);
      // low = green, high = dry grass / dirt
      const r = 0.35 + t * 0.25;
      const g = 0.48 - t * 0.12;
      const b = 0.22 + t * 0.05;
      colors[i * 3] = r;
      colors[i * 3 + 1] = g;
      colors[i * 3 + 2] = b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false
    });
    this.groundMesh = new THREE.Mesh(geo, mat);
    this.groundMesh.receiveShadow = true;
    this.groundMesh.name = "Terrain";
    this.sceneManager.addTo("terrain", this.groundMesh);

    // Physics: large fixed box under average height (good enough for exploration)
    const RAPIER = this.physicsWorld.RAPIER;
    const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.6, 0);
    this.groundBody = this.physicsWorld.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(half, 0.7, half)
      .setCollisionGroups(DEFAULT_GROUPS.static)
      .setFriction(1.0);
    this.physicsWorld.createCollider(colliderDesc, this.groundBody);
  }

  private buildRoad(): void {
    // Long dirt road along X axis through origin
    const roadLen = 180;
    const roadWidth = 7;
    const geo = new THREE.PlaneGeometry(roadLen, roadWidth, 40, 2);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, this.sampleHeight(x, z) + 0.04);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    const mat = MaterialFactory.prop(0x5a4a38, 0.95, 0);
    const road = new THREE.Mesh(geo, mat);
    road.receiveShadow = true;
    road.name = "DirtRoad";
    this.sceneManager.addTo("terrain", road);
    this.objects.push(road);

    // Road edge markers (simple posts)
    for (let x = -80; x <= 80; x += 12) {
      for (const side of [-1, 1]) {
        const z = side * (roadWidth / 2 + 0.4);
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 1.1, 6),
          MaterialFactory.prop(0x3a3028, 0.9)
        );
        post.position.set(x, this.sampleHeight(x, z) + 0.55, z);
        post.castShadow = true;
        this.sceneManager.addTo("props", post);
        this.objects.push(post);
      }
    }
  }

  private addBuilding(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    roofColor = 0x3a2e24
  ): THREE.Group {
    const group = new THREE.Group();
    const y0 = this.sampleHeight(x, z);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      MaterialFactory.prop(color, 0.88)
    );
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.5, 0.3, d + 0.5),
      MaterialFactory.prop(roofColor, 0.92)
    );
    roof.position.y = h + 0.12;
    roof.castShadow = true;
    group.add(roof);

    // Door
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.7, 0.12),
      MaterialFactory.prop(0x2a2218, 0.9)
    );
    door.position.set(0, 0.85, d / 2 + 0.05);
    group.add(door);

    // Window
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.6, 0.1),
      MaterialFactory.prop(0x88aacc, 0.2, 0.6)
    );
    win.position.set(w * 0.25, h * 0.55, d / 2 + 0.04);
    group.add(win);

    group.position.set(x, y0, z);
    this.sceneManager.addTo("buildings", group);
    this.objects.push(group);

    // Physics
    const RAPIER = this.physicsWorld.RAPIER;
    const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y0 + h / 2, z);
    const rb = this.physicsWorld.createRigidBody(bodyDesc);
    this.physicsBodies.push(rb);
    const col = RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
      .setCollisionGroups(DEFAULT_GROUPS.static)
      .setFriction(0.7);
    this.physicsWorld.createCollider(col, rb);

    return group;
  }

  private buildSettlement(cx: number, cz: number): void {
    // Cluster of buildings
    const layouts = [
      { dx: 0, dz: 0, w: 7, h: 4.2, d: 6, c: 0x8a7a68 },
      { dx: 10, dz: 3, w: 5, h: 3.5, d: 5, c: 0x7a6a5a },
      { dx: -9, dz: 4, w: 6, h: 3.8, d: 5.5, c: 0x6a6a78 },
      { dx: 4, dz: -9, w: 4.5, h: 3.2, d: 4, c: 0x9a8a70 },
      { dx: -6, dz: -8, w: 5.5, h: 4.5, d: 5, c: 0x756850 }
    ];
    for (const l of layouts) {
      this.addBuilding(cx + l.dx, cz + l.dz, l.w, l.h, l.d, l.c);
    }

    // Central well / landmark
    const wellY = this.sampleHeight(cx + 2, cz - 2);
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.3, 1.0, 10),
      MaterialFactory.prop(0x6a6a6a, 0.85)
    );
    well.position.set(cx + 2, wellY + 0.5, cz - 2);
    well.castShadow = true;
    this.sceneManager.addTo("props", well);
    this.objects.push(well);

    // Fence posts around settlement edge
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const fx = cx + Math.cos(a) * 18;
      const fz = cz + Math.sin(a) * 16;
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 1.4, 0.15),
        MaterialFactory.prop(0x4a3a28, 0.9)
      );
      post.position.set(fx, this.sampleHeight(fx, fz) + 0.7, fz);
      post.castShadow = true;
      this.sceneManager.addTo("props", post);
      this.objects.push(post);
    }
  }

  private buildRuins(cx: number, cz: number): void {
    // Broken walls and pillars
    for (let i = 0; i < 6; i++) {
      const dx = this.randRange(-8, 8);
      const dz = this.randRange(-8, 8);
      const h = this.randRange(1.5, 4.5);
      const w = this.randRange(1.2, 3.5);
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 0.5),
        MaterialFactory.prop(0x6a6560, 0.9)
      );
      const x = cx + dx;
      const z = cz + dz;
      wall.position.set(x, this.sampleHeight(x, z) + h / 2, z);
      wall.rotation.y = this.randRange(0, Math.PI);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.sceneManager.addTo("buildings", wall);
      this.objects.push(wall);

      const RAPIER = this.physicsWorld.RAPIER;
      const rb = this.physicsWorld.createRigidBody(
        RAPIER.RigidBodyDesc.fixed().setTranslation(x, this.sampleHeight(x, z) + h / 2, z)
      );
      this.physicsBodies.push(rb);
      this.physicsWorld.createCollider(
        RAPIER.ColliderDesc.cuboid(w / 2, h / 2, 0.25).setCollisionGroups(DEFAULT_GROUPS.static),
        rb
      );
    }

    // Fallen pillar
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.4, 5, 8),
      MaterialFactory.prop(0x7a7570, 0.88)
    );
    pillar.rotation.z = Math.PI / 2.3;
    pillar.position.set(cx + 3, this.sampleHeight(cx + 3, cz - 2) + 0.4, cz - 2);
    pillar.castShadow = true;
    this.sceneManager.addTo("props", pillar);
    this.objects.push(pillar);
  }

  private buildGasStation(cx: number, cz: number): void {
    this.addBuilding(cx, cz, 10, 3.5, 7, 0x4a5a4a, 0x2a3a2a);

    // Canopy
    const canopyY = this.sampleHeight(cx + 8, cz) + 3.8;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(12, 0.25, 8),
      MaterialFactory.prop(0xc8a020, 0.7, 0.15)
    );
    canopy.position.set(cx + 8, canopyY, cz);
    canopy.castShadow = true;
    this.sceneManager.addTo("buildings", canopy);
    this.objects.push(canopy);

    // Support pillars
    for (const [px, pz] of [
      [cx + 3, cz - 3],
      [cx + 3, cz + 3],
      [cx + 13, cz - 3],
      [cx + 13, cz + 3]
    ]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 3.6, 8),
        MaterialFactory.prop(0x888888, 0.5, 0.4)
      );
      post.position.set(px, this.sampleHeight(px, pz) + 1.8, pz);
      post.castShadow = true;
      this.sceneManager.addTo("props", post);
      this.objects.push(post);
    }

    // Fuel pumps
    for (const ox of [6, 10]) {
      const pump = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 1.4, 0.5),
        MaterialFactory.prop(0xcc3333, 0.6, 0.2)
      );
      body.position.y = 0.7;
      body.castShadow = true;
      pump.add(body);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.25, 0.55),
        MaterialFactory.prop(0x222222, 0.5)
      );
      top.position.y = 1.5;
      pump.add(top);
      pump.position.set(cx + ox, this.sampleHeight(cx + ox, cz + 2), cz + 2);
      this.sceneManager.addTo("props", pump);
      this.objects.push(pump);
    }
  }

  private buildAbandonedShacks(cx: number, cz: number): void {
    for (let i = 0; i < 3; i++) {
      const x = cx + this.randRange(-12, 12);
      const z = cz + this.randRange(-10, 10);
      this.addBuilding(
        x,
        z,
        this.randRange(3.5, 5),
        this.randRange(2.5, 3.5),
        this.randRange(3.5, 5),
        0x5a4a3a + Math.floor(this.nextRand() * 0x101010)
      );
    }
  }

  private scatterTreesAndRocks(): void {
    // Simple stylized trees
    for (let i = 0; i < 55; i++) {
      const x = this.randRange(-90, 90);
      const z = this.randRange(-90, 90);
      // Keep road clear
      if (Math.abs(z) < 6 && Math.abs(x) < 90) continue;
      // Keep settlement / gas / ruins clear-ish
      if (Math.hypot(x + 35, z - 20) < 20) continue;
      if (Math.hypot(x - 40, z + 30) < 14) continue;
      if (Math.hypot(x - 55, z - 15) < 16) continue;

      const trunkH = this.randRange(1.6, 3.2);
      const group = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, trunkH, 6),
        MaterialFactory.prop(0x4a3520, 0.95)
      );
      trunk.position.y = trunkH / 2;
      trunk.castShadow = true;
      group.add(trunk);

      const foliage = new THREE.Mesh(
        new THREE.ConeGeometry(this.randRange(1.0, 1.8), this.randRange(2.0, 3.5), 7),
        MaterialFactory.prop(0x3a5a2a + Math.floor(this.nextRand() * 0x102010), 0.9)
      );
      foliage.position.y = trunkH + 1.0;
      foliage.castShadow = true;
      group.add(foliage);

      group.position.set(x, this.sampleHeight(x, z), z);
      this.sceneManager.addTo("props", group);
      this.objects.push(group);
    }

    // Rocks
    for (let i = 0; i < 30; i++) {
      const x = this.randRange(-85, 85);
      const z = this.randRange(-85, 85);
      if (Math.abs(z) < 5) continue;
      const s = this.randRange(0.4, 1.4);
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(s, 0),
        MaterialFactory.prop(0x6a6560, 0.9, 0.05)
      );
      rock.position.set(x, this.sampleHeight(x, z) + s * 0.4, z);
      rock.rotation.set(this.nextRand(), this.nextRand(), this.nextRand());
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.sceneManager.addTo("props", rock);
      this.objects.push(rock);
    }
  }

  private scatterDebris(): void {
    for (let i = 0; i < 25; i++) {
      const x = this.randRange(-70, 70);
      const z = this.randRange(-70, 70);
      if (Math.abs(z) < 4) continue;
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.7, 0.7),
        MaterialFactory.prop(0x8a6a40, 0.85)
      );
      crate.position.set(x, this.sampleHeight(x, z) + 0.35, z);
      crate.rotation.y = this.nextRand() * Math.PI;
      crate.castShadow = true;
      this.sceneManager.addTo("props", crate);
      this.objects.push(crate);
    }
  }

  update(_playerX: number, _playerZ: number): void {
    // Future: chunk streaming
  }

  dispose(): void {
    if (this.groundBody) this.physicsWorld.removeRigidBody(this.groundBody);
    for (const rb of this.physicsBodies) {
      this.physicsWorld.removeRigidBody(rb);
    }
    this.physicsBodies.length = 0;
    if (this.groundMesh) {
      this.groundMesh.geometry.dispose();
      this.sceneManager.removeFrom("terrain", this.groundMesh);
    }
    for (const obj of this.objects) {
      obj.parent?.remove(obj);
    }
    this.objects.length = 0;
  }
}
