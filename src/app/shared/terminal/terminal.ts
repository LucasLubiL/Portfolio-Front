import { Component, ElementRef, OnDestroy, afterNextRender, inject, input, signal } from '@angular/core';

export interface LinhaTerminal {
  comando: string;
  saida: string;
}

// Terminal que digita os comandos sozinho quando aparece na tela
@Component({
  selector: 'app-terminal',
  templateUrl: './terminal.html',
  styleUrl: './terminal.scss',
})
export class Terminal implements OnDestroy {
  linhas = input.required<LinhaTerminal[]>();
  titulo = input('lucas@dev: ~');
  prompt = input('lucas@dev:~$');

  // Quantas letras de cada comando já foram digitadas e quais saídas já apareceram
  digitado = signal<number[]>([]);
  saidas = signal<boolean[]>([]);
  atual = signal(0);
  terminou = signal(false);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private timer = 0;
  private observador?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const total = this.linhas().length;
      this.digitado.set(new Array(total).fill(0));
      this.saidas.set(new Array(total).fill(false));

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.mostrarTudo();
        return;
      }

      this.observador = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            this.observador?.disconnect();
            this.timer = window.setTimeout(() => this.digitar(0, 0), 400);
          }
        },
        { threshold: 0.35 },
      );
      this.observador.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
    this.observador?.disconnect();
  }

  private digitar(linha: number, letra: number) {
    const linhas = this.linhas();
    if (linha >= linhas.length) {
      this.terminou.set(true);
      return;
    }
    this.atual.set(linha);
    const comando = linhas[linha].comando;

    if (letra <= comando.length) {
      this.digitado.update((d) => d.map((v, i) => (i === linha ? letra : v)));
      // Ritmo de digitação com pequena variação, como uma pessoa
      this.timer = window.setTimeout(() => this.digitar(linha, letra + 1), 38 + Math.random() * 45);
      return;
    }

    // Comando completo: mostra a saída e passa para o próximo
    this.timer = window.setTimeout(() => {
      this.saidas.update((s) => s.map((v, i) => (i === linha ? true : v)));
      this.timer = window.setTimeout(() => this.digitar(linha + 1, 0), 520);
    }, 260);
  }

  private mostrarTudo() {
    this.digitado.set(this.linhas().map((l) => l.comando.length));
    this.saidas.set(this.linhas().map(() => true));
    this.atual.set(this.linhas().length);
    this.terminou.set(true);
  }
}
