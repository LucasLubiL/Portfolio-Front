import { Component, ElementRef, OnDestroy, afterNextRender, input, viewChild } from '@angular/core';

// Faixa de texto gigante que corre de lado e acelera com a rolagem da página.
// Só usa transform e para quando sai da tela.
@Component({
  selector: 'app-faixa',
  templateUrl: './faixa.html',
  styleUrl: './faixa.scss',
})
export class Faixa implements OnDestroy {
  texto = input.required<string>();
  velocidade = input(60);

  readonly copias = [0, 1, 2, 3];

  private trilho = viewChild.required<ElementRef<HTMLElement>>('trilho');
  private grupo = viewChild.required<ElementRef<HTMLElement>>('grupo');
  private limpar: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const trilho = this.trilho().nativeElement;
      const grupo = this.grupo().nativeElement;
      let largura = grupo.offsetWidth;
      let x = 0;
      let direcao = -1;
      let extra = 0;
      let ultimoScroll = window.scrollY;
      let ultimo = 0;
      let quadro = 0;
      let visivel = false;

      const passo = (agora: number) => {
        quadro = 0;
        const dt = ultimo ? Math.min(0.05, (agora - ultimo) / 1000) : 1 / 60;
        ultimo = agora;

        // A rolagem dá um empurrão que vai sumindo aos poucos
        const scroll = window.scrollY;
        const delta = scroll - ultimoScroll;
        ultimoScroll = scroll;
        if (delta !== 0) direcao = delta > 0 ? -1 : 1;
        extra = extra * Math.exp(-dt / 0.35) + Math.min(Math.abs(delta) * 18, 1800) * (1 - Math.exp(-dt / 0.35));

        x += direcao * (this.velocidade() + extra) * dt;
        if (largura > 0) {
          x = ((x % largura) + largura) % largura - largura;
        }
        trilho.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;

        if (visivel) quadro = requestAnimationFrame(passo);
      };

      const observarTela = new IntersectionObserver((entries) => {
        visivel = entries.some((entry) => entry.isIntersecting);
        if (visivel && !quadro) {
          ultimo = 0;
          ultimoScroll = window.scrollY;
          quadro = requestAnimationFrame(passo);
        }
      });
      observarTela.observe(trilho.parentElement!);

      const observarTamanho = new ResizeObserver(() => (largura = grupo.offsetWidth));
      observarTamanho.observe(grupo);

      this.limpar = () => {
        cancelAnimationFrame(quadro);
        observarTela.disconnect();
        observarTamanho.disconnect();
      };
    });
  }

  ngOnDestroy() {
    this.limpar?.();
  }
}
