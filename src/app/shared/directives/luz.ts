import { Directive, ElementRef, inject } from '@angular/core';

// Passa a posição do mouse para o CSS (--x e --y), para a luz que segue o cursor
@Directive({
  selector: '[appLuz]',
  host: {
    '(pointermove)': 'mover($event)',
  },
})
export class Luz {
  private elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  mover(evento: PointerEvent) {
    const alvo = this.elemento.nativeElement as HTMLElement;
    const caixa = alvo.getBoundingClientRect();
    alvo.style.setProperty('--x', `${evento.clientX - caixa.left}px`);
    alvo.style.setProperty('--y', `${evento.clientY - caixa.top}px`);
  }
}
