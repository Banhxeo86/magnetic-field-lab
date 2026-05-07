import { Vector2 } from '../utils/vector';
import { Field } from './Field';

export class Particle {
  public pos: Vector2;
  public vel: Vector2;
  public acc: Vector2;
  public angle: number;
  public length: number = 8;
  public width: number = 3;
  public mass: number = 1;

  constructor(x: number, y: number) {
    this.pos = new Vector2(x, y);
    this.vel = new Vector2(0, 0);
    this.acc = new Vector2(0, 0);
    this.angle = Math.random() * Math.PI * 2;
  }

  applyForce(f: Vector2) {
    this.acc = this.acc.add(f.div(this.mass));
  }

  update(field: Field) {
    const bField = field.calculateTotalFieldAt(this.pos);
    const bMag = bField.mag();

    if (bMag > 0.01) {
      const targetAngle = bField.heading();
      let diff = targetAngle - this.angle;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.angle += diff * 0.15;

      for (const m of field.getMagnets()) {
        const nPos = m.getNorthPolePos();
        const sPos = m.getSouthPolePos();
        const distN = this.pos.dist(nPos);
        const distS = this.pos.dist(sPos);
        const closestPole = distN < distS ? nPos : sPos;
        const d = Math.min(distN, distS);
        
        if (d < 150) {
          const attraction = closestPole.sub(this.pos).normalize().mul(0.5 * (m.strength / 5000) / (d/10 + 1));
          this.applyForce(attraction);
        }
      }
    }

    this.vel = this.vel.add(this.acc).mul(0.8);
    this.pos = this.pos.add(this.vel);
    this.acc = new Vector2(0, 0);
  }
}

export class ParticleSystem {
  public particles: Particle[] = [];
  private field: Field;
  private cellSize: number = 20;
  private grid: Map<string, Particle[]> = new Map();

  constructor(field: Field, count: number, _width: number, _height: number) {
    this.field = field;
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(Math.random() * _width, Math.random() * _height));
    }
  }

  private getGridKey(x: number, y: number): string {
    const gx = Math.floor(x / this.cellSize);
    const gy = Math.floor(y / this.cellSize);
    return `${gx},${gy}`;
  }

  update() {
    // Rebuild spatial grid
    this.grid.clear();
    for (const p of this.particles) {
      const key = this.getGridKey(p.pos.x, p.pos.y);
      if (!this.grid.has(key)) this.grid.set(key, []);
      this.grid.get(key)!.push(p);
    }

    for (const p of this.particles) {
      // Spatial Partitioning check
      const gx = Math.floor(p.pos.x / this.cellSize);
      const gy = Math.floor(p.pos.y / this.cellSize);

      for (let x = gx - 1; x <= gx + 1; x++) {
        for (let y = gy - 1; y <= gy + 1; y++) {
          const neighbors = this.grid.get(`${x},${y}`);
          if (!neighbors) continue;

          for (const other of neighbors) {
            if (p === other) continue;
            const d = p.pos.dist(other.pos);
            if (d < 12) {
              const repulsion = p.pos.sub(other.pos).normalize().mul(1.0 / (d + 1));
              p.applyForce(repulsion);

              const angleDiff = Math.abs(p.angle - other.angle);
              if (angleDiff < 0.5 || angleDiff > Math.PI - 0.5) {
                const attraction = other.pos.sub(p.pos).normalize().mul(0.2);
                p.applyForce(attraction);
              }
            }
          }
        }
      }
      p.update(this.field);
    }
  }

  reset(width: number, height: number) {
    for (const p of this.particles) {
      p.pos = new Vector2(Math.random() * width, Math.random() * height);
      p.vel = new Vector2(0, 0);
    }
  }
}
