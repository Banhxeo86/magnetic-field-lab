import { Vector2 } from '../utils/vector';

export const PoleType = {
  NORTH: 'N',
  SOUTH: 'S'
} as const;

export class Magnet {
  public id: string;
  public pos: Vector2;
  public angle: number;
  public length: number;
  public strength: number;
  public width: number;

  constructor(x: number, y: number, angle: number = 0, length: number = 100, strength: number = 5000) {
    this.id = Math.random().toString(36).substr(2, 9);
    this.pos = new Vector2(x, y);
    this.angle = angle;
    this.length = length;
    this.strength = strength;
    this.width = 40;
  }

  getNorthPolePos(): Vector2 {
    const offset = Vector2.fromAngle(this.angle).mul(this.length / 2);
    return this.pos.add(offset);
  }

  getSouthPolePos(): Vector2 {
    const offset = Vector2.fromAngle(this.angle).mul(this.length / 2);
    return this.pos.sub(offset);
  }

  getFieldAt(p: Vector2): Vector2 {
    const northPos = this.getNorthPolePos();
    const southPos = this.getSouthPolePos();

    const rN = p.sub(northPos);
    const rS = p.sub(southPos);

    const distNSq = rN.magSq();
    const distSSq = rS.magSq();

    const epsilon = 100;
    const BN = rN.normalize().mul(this.strength / (distNSq + epsilon));
    const BS = rS.normalize().mul(-this.strength / (distSSq + epsilon));

    return BN.add(BS);
  }
}
