import { Component, ElementRef, OnDestroy, afterNextRender, input, signal, viewChild } from '@angular/core';

export interface NoFluxo {
  id: string;
  nome: string;
  detalhe: string;
  logos?: string[];
  icone?: 'ia' | 'usuario';
  principal?: boolean;
}

export interface LigacaoFluxo {
  de: string;
  para: string;
}

interface Caminho {
  id: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  atraso: number;
}

// Diagrama com feixes de luz correndo entre as partes de um sistema
@Component({
  selector: 'app-fluxo',
  templateUrl: './fluxo.html',
  styleUrl: './fluxo.scss',
})
export class Fluxo implements OnDestroy {
  nos = input.required<NoFluxo[]>();
  ligacoes = input.required<LigacaoFluxo[]>();

  caminhos = signal<Caminho[]>([]);

  private palco = viewChild.required<ElementRef<HTMLElement>>('palco');
  private observador?: ResizeObserver;

  constructor() {
    afterNextRender(() => {
      const palco = this.palco().nativeElement;
      this.observador = new ResizeObserver(() => this.desenhar());
      this.observador.observe(palco);
      document.fonts?.ready.then(() => this.desenhar());
    });
  }

  ngOnDestroy() {
    this.observador?.disconnect();
  }

  // Liga o centro do ícone de um nó ao do outro com uma curva suave
  private desenhar() {
    const palco = this.palco().nativeElement;
    const base = palco.getBoundingClientRect();
    const centro = (id: string) => {
      const icone = palco.querySelector<HTMLElement>(`[data-no="${id}"] .no-icone`);
      if (!icone) return null;
      const r = icone.getBoundingClientRect();
      return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
    };

    const caminhos: Caminho[] = [];
    this.ligacoes().forEach((ligacao, i) => {
      const a = centro(ligacao.de);
      const b = centro(ligacao.para);
      if (!a || !b) return;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d =
        Math.abs(dx) >= Math.abs(dy)
          ? `M ${a.x} ${a.y} C ${a.x + dx / 2} ${a.y}, ${a.x + dx / 2} ${b.y}, ${b.x} ${b.y}`
          : `M ${a.x} ${a.y} C ${a.x} ${a.y + dy / 2}, ${b.x} ${a.y + dy / 2}, ${b.x} ${b.y}`;
      caminhos.push({ id: `feixe-${i}`, d, x1: a.x, y1: a.y, x2: b.x, y2: b.y, atraso: i * 0.55 });
    });
    this.caminhos.set(caminhos);
  }
}
