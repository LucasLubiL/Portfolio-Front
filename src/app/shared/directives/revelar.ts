import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';

// Faz o elemento entrar (subir + aparecer) na primeira vez que chega na tela
@Directive({
  selector: '[appRevelar]',
  host: {
    class: 'revelar',
    '[style.--atraso]': 'atraso() + "s"',
  },
})
export class Revelar implements OnDestroy {
  // Atraso em segundos, para entrar em sequência
  atraso = input(0, { alias: 'appRevelar', transform: (valor: unknown) => Number(valor) || 0 });

  private elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visivel');
              this.observer?.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -12% 0px' },
      );
      this.observer.observe(this.elemento.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
