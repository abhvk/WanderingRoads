import * as THREE from "three";
import { Vehicle } from "@vehicles/Vehicle";

/**
 * Caravan
 * --------
 * Unlike Car/Motorcycle/Truck, the caravan has genuinely special behavior:
 * it can be attached to/detached from a towing vehicle as an articulated
 * trailer, per the master spec ("Do not fake this as a static mesh
 * permanently. Design the system so articulated vehicles can be added
 * later.").
 *
 * Implementation: rather than welding the trailer rigidly to the tow
 * vehicle, a spring+damper "virtual hitch" pulls this vehicle's front hitch
 * point toward the tow vehicle's rear hitch point each frame, so it trails
 * naturally through turns instead of behaving like one rigid body.
 *
 * This is a first-pass hitch implementation — swap `updateHitch`'s
 * spring-follow for a proper RAPIER.JointData.spherical() joint once
 * trailer sway/jackknifing needs to be physically simulated rather than
 * approximated.
 */
export class Caravan extends Vehicle {
  private towVehicle: Vehicle | null = null;
  private hitchOffsetLocal = new THREE.Vector3(0, 0.3, 2.2); // rear hitch point on the tow vehicle, local space
  private hitchStiffness = 60000;
  private hitchDamping = 4000;

  attachTo(towVehicle: Vehicle): void {
    this.towVehicle = towVehicle;
  }

  detach(): void {
    this.towVehicle = null;
  }

  get isAttached(): boolean {
    return this.towVehicle !== null;
  }

  /** Call after the tow vehicle's physics update, before this caravan's own physics update. */
  updateHitch(deltaSeconds: number): void {
    if (!this.towVehicle) return;

    const towBody = this.towVehicle.physics.rigidBody;
    const towPos = towBody.translation();
    const towRot = towBody.rotation();
    const towQuat = new THREE.Quaternion(towRot.x, towRot.y, towRot.z, towRot.w);

    const hitchWorldPos = this.hitchOffsetLocal.clone().applyQuaternion(towQuat).add(new THREE.Vector3(towPos.x, towPos.y, towPos.z));

    const myBody = this.physics.rigidBody;
    const myFrontLocal = new THREE.Vector3(0, 0.3, this.definition.boundingBox.length / 2);
    const myRot = myBody.rotation();
    const myQuat = new THREE.Quaternion(myRot.x, myRot.y, myRot.z, myRot.w);
    const myPos = myBody.translation();
    const myFrontWorld = myFrontLocal.clone().applyQuaternion(myQuat).add(new THREE.Vector3(myPos.x, myPos.y, myPos.z));

    const delta = hitchWorldPos.clone().sub(myFrontWorld);
    const springForce = delta.multiplyScalar(this.hitchStiffness);

    const linvel = myBody.linvel();
    const towLinvel = towBody.linvel();
    const relativeVel = new THREE.Vector3(linvel.x - towLinvel.x, linvel.y - towLinvel.y, linvel.z - towLinvel.z);
    const damperForce = relativeVel.multiplyScalar(-this.hitchDamping);

    const totalForce = springForce.add(damperForce);
    myBody.applyImpulseAtPoint(
      { x: totalForce.x * deltaSeconds, y: totalForce.y * deltaSeconds, z: totalForce.z * deltaSeconds },
      myFrontWorld,
      true
    );
  }
}
