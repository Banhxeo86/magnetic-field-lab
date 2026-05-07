import './style.css'
import { Vector2 } from './utils/vector'
import { Field } from './physics/Field'
import { Magnet } from './physics/Magnet'
import { ParticleSystem } from './physics/ParticleSystem'
import { curriculumMissions } from './education/Curriculum'
import type { Mission } from './education/Curriculum'

class Compass {
  public pos: Vector2;
  public angle: number = 0;
  public id: string;

  constructor(x: number, y: number) {
    this.pos = new Vector2(x, y);
    this.id = Math.random().toString(36).substr(2, 9);
  }

  update(field: Field) {
    const b = field.calculateTotalFieldAt(this.pos);
    if (b.mag() > 0.01) {
      this.angle = b.heading();
    }
  }
}

class App {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private field: Field;
  private particleSystem: ParticleSystem;
  private magnets: Magnet[] = [];
  private compasses: Compass[] = [];
  
  private isDragging: boolean = false;
  private isRotating: boolean = false;
  private draggedObject: Magnet | Compass | null = null;
  private dragOffset: Vector2 = new Vector2(0, 0);

  private showFieldLines: boolean = false;
  private showHeatmap: boolean = false;
  private particleDensity: number = 400;

  // Curriculum State
  private currentMissionIndex: number = 0;
  private missions: Mission[] = curriculumMissions;

  constructor() {
    this.canvas = document.getElementById('simulationCanvas') as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.field = new Field();
    
    this.resize();
    
    // Initial Magnets for better interaction
    const m1 = new Magnet(window.innerWidth / 2 - 150, window.innerHeight / 2);
    const m2 = new Magnet(window.innerWidth / 2 + 150, window.innerHeight / 2);
    this.field.addMagnet(m1);
    this.field.addMagnet(m2);
    this.magnets = this.field.getMagnets();

    this.particleSystem = new ParticleSystem(this.field, this.particleDensity, this.canvas.width, this.canvas.height);

    this.initEvents();
    this.updateMissionUI();
    this.animate();

    // Show initial concept alert
    this.showConceptAlert(this.missions[0].concept);
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private initEvents() {
    window.addEventListener('resize', () => this.resize());

    const startDrag = (x: number, y: number) => {
      const mousePos = new Vector2(x, y);
      
      // Check compasses
      for (const c of this.compasses) {
        if (mousePos.dist(c.pos) < 30) {
          this.isDragging = true;
          this.isRotating = false;
          this.draggedObject = c;
          this.dragOffset = c.pos.sub(mousePos);
          return;
        }
      }

      // Check magnets
      for (const m of this.magnets) {
        const distToCenter = mousePos.dist(m.pos);
        const distToN = mousePos.dist(m.getNorthPolePos());
        const distToS = mousePos.dist(m.getSouthPolePos());

        if (distToN < 30 || distToS < 30) {
          // Rotate mode
          this.isRotating = true;
          this.isDragging = false;
          this.draggedObject = m;
          return;
        } else if (distToCenter < 50) {
          // Move mode
          this.isDragging = true;
          this.isRotating = false;
          this.draggedObject = m;
          this.dragOffset = m.pos.sub(mousePos);
          return;
        }
      }
    };

    const moveDrag = (x: number, y: number) => {
      if (!this.draggedObject) return;
      
      const mousePos = new Vector2(x, y);

      if (this.isDragging) {
        this.draggedObject.pos = mousePos.add(this.dragOffset);
      } else if (this.isRotating && this.draggedObject instanceof Magnet) {
        const dx = x - this.draggedObject.pos.x;
        const dy = y - this.draggedObject.pos.y;
        this.draggedObject.angle = Math.atan2(dy, dx);
      }
    };

    const endDrag = () => {
      this.isDragging = false;
      this.isRotating = false;
      this.draggedObject = null;
    };

    this.canvas.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('mouseup', endDrag);

    this.canvas.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      startDrag(touch.clientX, touch.clientY);
    }, { passive: false });
    window.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      moveDrag(touch.clientX, touch.clientY);
    }, { passive: false });
    window.addEventListener('touchend', endDrag);

    // Educational Events
    document.getElementById('prevMission')?.addEventListener('click', () => {
      if (this.currentMissionIndex > 0) {
        this.currentMissionIndex--;
        this.updateMissionUI();
      }
    });

    document.getElementById('nextMission')?.addEventListener('click', () => {
      if (this.currentMissionIndex < this.missions.length - 1) {
        this.currentMissionIndex++;
        this.updateMissionUI();
      }
    });

    // Control Events
    document.getElementById('resetParticles')?.addEventListener('click', () => {
      this.particleSystem.reset(this.canvas.width, this.canvas.height);
      this.showConceptAlert("철 가루를 흔들어서 재배치했습니다. 자석 근처의 변화를 보세요!");
    });

    document.getElementById('addMagnet')?.addEventListener('click', () => {
      const pos = this.getRandomSafePosition();
      const m = new Magnet(pos.x, pos.y);
      this.field.addMagnet(m);
      this.magnets = this.field.getMagnets();
    });

    document.getElementById('addCompass')?.addEventListener('click', () => {
      const pos = this.getRandomSafePosition();
      const c = new Compass(pos.x, pos.y);
      this.compasses.push(c);
    });

    document.getElementById('toggleLines')?.addEventListener('change', (e) => {
      this.showFieldLines = (e.target as HTMLInputElement).checked;
    });

    document.getElementById('toggleHeatmap')?.addEventListener('change', (e) => {
      this.showHeatmap = (e.target as HTMLInputElement).checked;
    });

    document.getElementById('densityRange')?.addEventListener('input', (e) => {
      this.particleDensity = parseInt((e.target as HTMLInputElement).value);
      this.particleSystem = new ParticleSystem(this.field, this.particleDensity, this.canvas.width, this.canvas.height);
    });

    document.getElementById('strengthRange')?.addEventListener('input', (e) => {
      const strength = parseInt((e.target as HTMLInputElement).value);
      for (const m of this.magnets) {
        m.strength = strength;
      }
    });
  }

  private getRandomSafePosition(): Vector2 {
    const paddingLeft = 350; // Clear mission panel
    const paddingRight = 100;
    const paddingTop = 150; // Clear header/alert
    const paddingBottom = 250; // Clear controls

    const minX = paddingLeft;
    const maxX = this.canvas.width - paddingRight;
    const minY = paddingTop;
    const maxY = this.canvas.height - paddingBottom;

    // Fallback if screen is too small
    if (maxX <= minX || maxY <= minY) {
      return new Vector2(this.canvas.width / 2, this.canvas.height / 2);
    }

    return new Vector2(
      minX + Math.random() * (maxX - minX),
      minY + Math.random() * (maxY - minY)
    );
  }

  private updateMissionUI() {
    const mission = this.missions[this.currentMissionIndex];
    document.getElementById('missionTitle')!.innerText = mission.title;
    document.getElementById('missionDesc')!.innerText = mission.description;
    document.getElementById('missionProgress')!.innerText = `${this.currentMissionIndex + 1} / ${this.missions.length}`;
    this.showConceptAlert(mission.concept);
  }

  private showConceptAlert(text: string) {
    const alert = document.getElementById('conceptAlert')!;
    const conceptText = document.getElementById('conceptText')!;
    conceptText.innerText = text;
    alert.classList.add('show');
    
    // Auto hide after 5 seconds
    setTimeout(() => {
      alert.classList.remove('show');
    }, 5000);
  }

  private drawMagnet(m: Magnet) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(m.pos.x, m.pos.y);
    ctx.rotate(m.angle);

    const w = m.length;
    const h = m.width;

    const gradient = ctx.createLinearGradient(-w/2, 0, w/2, 0);
    gradient.addColorStop(0, '#ff3b30');
    gradient.addColorStop(0.45, '#ff3b30');
    gradient.addColorStop(0.5, '#333');
    gradient.addColorStop(0.55, '#007aff');
    gradient.addColorStop(1, '#007aff');

    ctx.fillStyle = gradient;
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    
    const r = 8;
    ctx.beginPath();
    ctx.roundRect(-w/2, -h/2, w, h, r);
    ctx.fill();

    const shine = ctx.createLinearGradient(0, -h/2, 0, h/2);
    shine.addColorStop(0, 'rgba(255,255,255,0.2)');
    shine.addColorStop(0.5, 'rgba(255,255,255,0)');
    shine.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = shine;
    ctx.fill();

    ctx.fillStyle = 'white';
    ctx.font = 'bold 16px Outfit';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', -w/4, 0);
    ctx.fillText('S', w/4, 0);

    // Rotation Handles (Poles)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(-w/2, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w/2, 0, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  private drawCompass(c: Compass) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(c.pos.x, c.pos.y);
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.rotate(c.angle);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(0, -5);
    ctx.lineTo(20, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    
    const needleGradient = ctx.createLinearGradient(-20, 0, 20, 0);
    needleGradient.addColorStop(0, '#007aff');
    needleGradient.addColorStop(0.5, '#eee');
    needleGradient.addColorStop(1, '#ff3b30');
    ctx.fillStyle = needleGradient;
    ctx.fill();
    ctx.restore();
  }

  private drawInteractionLabels() {
    for (let i = 0; i < this.magnets.length; i++) {
      for (let j = i + 1; j < this.magnets.length; j++) {
        const m1 = this.magnets[i];
        const m2 = this.magnets[j];
        const dist = m1.pos.dist(m2.pos);

        if (dist < 250) {
          // Find closest poles
          const poles1 = [m1.getNorthPolePos(), m1.getSouthPolePos()];
          const poles2 = [m2.getNorthPolePos(), m2.getSouthPolePos()];
          let minDist = Infinity;
          let p1Idx = 0, p2Idx = 0;

          for(let a=0; a<2; a++) {
            for(let b=0; b<2; b++) {
              const d = poles1[a].dist(poles2[b]);
              if (d < minDist) {
                minDist = d;
                p1Idx = a; p2Idx = b;
              }
            }
          }

          const midPoint = poles1[p1Idx].add(poles2[p2Idx]).mul(0.5);
          const isSamePole = p1Idx === p2Idx; // 0=N, 1=S. Actually p1Idx==p2Idx means N-N or S-S
          
          this.ctx.save();
          this.ctx.font = 'bold 14px Noto Sans KR';
          this.ctx.textAlign = 'center';
          
          if (isSamePole) {
            this.ctx.fillStyle = '#ffcc00';
            this.ctx.fillText('밀어내는 힘 (척력)', midPoint.x, midPoint.y - 20);
            this.drawForceArrow(poles1[p1Idx], poles2[p2Idx], false);
          } else {
            this.ctx.fillStyle = '#00ffcc';
            this.ctx.fillText('당기는 힘 (인력)', midPoint.x, midPoint.y - 20);
            this.drawForceArrow(poles1[p1Idx], poles2[p2Idx], true);
          }
          this.ctx.restore();
        }
      }
    }
  }

  private drawForceArrow(p1: Vector2, p2: Vector2, attractive: boolean) {
    this.ctx.strokeStyle = attractive ? '#00ffcc' : '#ffcc00';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);

    this.ctx.beginPath();
    this.ctx.moveTo(p1.x, p1.y);
    this.ctx.lineTo(p2.x, p2.y);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
  }

  private drawHeatmap() {
    const step = 30;
    for (let x = 0; x < this.canvas.width; x += step) {
      for (let y = 0; y < this.canvas.height; y += step) {
        const b = this.field.calculateTotalFieldAt(new Vector2(x, y)).mag();
        const intensity = Math.min(b * 0.15, 0.6);
        if (intensity > 0.05) {
          const r = Math.floor(intensity * 100);
          const g = Math.floor(100 + intensity * 155);
          const bVal = 255;
          this.ctx.fillStyle = `rgba(${r}, ${g}, ${bVal}, ${intensity})`;
          this.ctx.fillRect(x, y, step, step);
        }
      }
    }
  }

  private drawFieldLines() {
    const step = 50;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x < this.canvas.width; x += step) {
      for (let y = 0; y < this.canvas.height; y += step) {
        const p = new Vector2(x, y);
        const b = this.field.calculateTotalFieldAt(p);
        if (b.mag() > 0.1) {
          const arrow = b.normalize().mul(15);
          this.ctx.beginPath();
          this.ctx.moveTo(x, y);
          this.ctx.lineTo(x + arrow.x, y + arrow.y);
          this.ctx.stroke();
        }
      }
    }
  }

  private animate() {
    this.ctx.fillStyle = '#05070a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.showHeatmap) this.drawHeatmap();
    if (this.showFieldLines) this.drawFieldLines();

    this.particleSystem.update();
    for (const p of this.particleSystem.particles) {
      this.ctx.save();
      this.ctx.translate(p.pos.x, p.pos.y);
      this.ctx.rotate(p.angle);
      const b = this.field.calculateTotalFieldAt(p.pos).mag();
      const brightness = Math.min(180 + b * 5, 255);
      this.ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.9)`;
      this.ctx.beginPath();
      this.ctx.roundRect(-p.length/2, -p.width/2, p.length, p.width, 1);
      this.ctx.fill();
      if (b > 3) {
        this.ctx.shadowBlur = Math.min(b * 0.8, 15);
        this.ctx.shadowColor = 'rgba(255,255,255,0.6)';
      }
      this.ctx.restore();
    }

    for (const c of this.compasses) {
      c.update(this.field);
      this.drawCompass(c);
    }

    for (const m of this.magnets) {
      this.drawMagnet(m);
    }

    this.drawInteractionLabels();

    requestAnimationFrame(() => this.animate());
  }
}

new App();
