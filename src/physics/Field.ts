import { Vector2 } from '../utils/vector';
import { Magnet } from './Magnet';

export class Field {
  private magnets: Magnet[] = [];

  addMagnet(m: Magnet) {
    this.magnets.push(m);
  }

  removeMagnet(id: string) {
    this.magnets = this.magnets.filter(m => m.id !== id);
  }

  getMagnets(): Magnet[] {
    return this.magnets;
  }

  calculateTotalFieldAt(p: Vector2): Vector2 {
    let totalField = new Vector2(0, 0);
    for (const magnet of this.magnets) {
      totalField = totalField.add(magnet.getFieldAt(p));
    }
    return totalField;
  }
}
