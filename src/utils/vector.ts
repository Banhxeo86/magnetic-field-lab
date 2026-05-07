export class Vector2 {
  public x: number;
  public y: number;

  constructor(x: number = 0, y: number = 0) {
    this.x = x;
    this.y = y;
  }

  add(v: Vector2): Vector2 {
    return new Vector2(this.x + v.x, this.y + v.y);
  }

  sub(v: Vector2): Vector2 {
    return new Vector2(this.x - v.x, this.y - v.y);
  }

  mul(s: number): Vector2 {
    return new Vector2(this.x * s, this.y * s);
  }

  div(s: number): Vector2 {
    return s !== 0 ? new Vector2(this.x / s, this.y / s) : new Vector2();
  }

  magSq(): number {
    return this.x * this.x + this.y * this.y;
  }

  mag(): number {
    return Math.sqrt(this.magSq());
  }

  normalize(): Vector2 {
    const m = this.mag();
    return m > 0 ? this.div(m) : new Vector2();
  }

  dot(v: Vector2): number {
    return this.x * v.x + this.y * v.y;
  }

  dist(v: Vector2): number {
    return this.sub(v).mag();
  }

  setMag(m: number): Vector2 {
    return this.normalize().mul(m);
  }

  static fromAngle(angle: number): Vector2 {
    return new Vector2(Math.cos(angle), Math.sin(angle));
  }

  heading(): number {
    return Math.atan2(this.y, this.x);
  }

  copy(): Vector2 {
    return new Vector2(this.x, this.y);
  }
}
