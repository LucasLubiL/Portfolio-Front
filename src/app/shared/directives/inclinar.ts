import { Directive, ElementRef, inject, input } from '@angular/core';

// Inclina o elemento em 3D na direção do mouse (--rx e --ry em graus)
@Directive({
  selector: '[appInclinar]',
  host: {
    '(pointermove)': 'mover($event)',
    '(pointerleave)': 'soltar()',
  },
})
export class Inclinar {
  maximo = input(7, { alias: 'appInclinar', transform: (v: unknown) => Number(v) || 7 });

  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  mover(evento: PointerEvent) {
    if (evento.pointerType !== 'mouse') return;
    const el = this.host.nativeElement;
    const r = el.getBoundingClientRect();
    const px = (evento.clientX - r.left) / r.width - 0.5;
    const py = (evento.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(px * this.maximo() * 2).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-py * this.maximo() * 2).toFixed(2)}deg`);
  }

  soltar() {
    const el = this.host.nativeElement;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
  }
}
