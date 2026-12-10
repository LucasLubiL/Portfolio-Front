import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';

// Letras (.letra) mudam de peso e largura conforme o mouse chega perto.
// Usa os eixos da fonte variável (wght e wdth) e só roda com o elemento na tela.
@Directive({
  selector: '[appProximidade]',
})
export class Proximidade implements OnDestroy {
  raio = input(190);
  pesoLonge = input(800);
  pesoPerto = input(250);
  larguraLonge = input(100);
  larguraPerto = input(75);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private quadro = 0;
  private mouse = { x: -9999, y: -9999 };
  private limpar: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!temMouse || reduzir) return;

      const el = this.host.nativeElement;
      let visivel = false;

      const mover = (evento: PointerEvent) => {
        this.mouse = { x: evento.clientX, y: evento.clientY };
        if (visivel && !this.quadro) this.quadro = requestAnimationFrame(this.atualizar);
      };

      const observador = new IntersectionObserver((entries) => {
        visivel = entries.some((entry) => entry.isIntersecting);
      });
      observador.observe(el);
      window.addEventListener('pointermove', mover, { passive: true });

      this.limpar = () => {
        cancelAnimationFrame(this.quadro);
        observador.disconnect();
        window.removeEventListener('pointermove', mover);
      };
    });
  }

  ngOnDestroy() {
    this.limpar?.();
  }

  private atualizar = () => {
    this.quadro = 0;
    const letras = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('.letra'));

    // Lê todas as posições antes de escrever, para não travar o navegador
    const caixas = letras.map((letra) => letra.getBoundingClientRect());
    caixas.forEach((caixa, i) => {
      const dx = this.mouse.x - (caixa.left + caixa.width / 2);
      const dy = this.mouse.y - (caixa.top + caixa.height / 2);
      const t = Math.max(0, 1 - Math.hypot(dx, dy) / this.raio());
      const suave = t * t * (3 - 2 * t);
      const peso = this.pesoLonge() + (this.pesoPerto() - this.pesoLonge()) * suave;
      const largura = this.larguraLonge() + (this.larguraPerto() - this.larguraLonge()) * suave;
      letras[i].style.fontVariationSettings = `'wght' ${peso.toFixed(0)}, 'wdth' ${largura.toFixed(1)}`;
    });
  };
}
