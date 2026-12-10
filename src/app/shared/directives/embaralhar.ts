import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';

// Texto que aparece "decodificando": letras aleatórias até chegar no texto certo
@Directive({
  selector: '[appEmbaralhar]',
})
export class Embaralhar implements OnDestroy {
  texto = input.required<string>({ alias: 'appEmbaralhar' });
  atraso = input(0.3);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private quadro = 0;
  private simbolos = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789<>/{}[]#$%&*+=';

  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement;
      const final = this.texto();
      el.textContent = final;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const inicio = performance.now() + this.atraso() * 1000;
      const porLetra = 28;
      const passo = (agora: number) => {
        const tempo = agora - inicio;
        let saida = '';
        for (let i = 0; i < final.length; i++) {
          const pronta = tempo > i * porLetra + 260;
          const ch = final[i];
          saida += pronta || ch === ' ' ? ch : this.simbolos[(Math.random() * this.simbolos.length) | 0];
        }
        el.textContent = saida;
        if (tempo < final.length * porLetra + 260) this.quadro = requestAnimationFrame(passo);
      };
      this.quadro = requestAnimationFrame(passo);
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.quadro);
  }
}
