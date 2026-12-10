import { Component, ElementRef, OnDestroy, afterNextRender, inject, signal } from '@angular/core';

// Trechos de código do dia a dia (Java, Spring, Angular, SQL) flutuando bem apagados no fundo.
// Só CSS animando transform e opacity; para de animar quando sai da tela.

type Cor = 'a' | 'k' | 's' | 't' | 'p'; // anotação, palavra-chave, texto entre aspas, tipo, resto

interface Trecho {
  partes: [Cor, string][];
  x: number; // posição em % da largura
  y: number; // posição em % da altura
  camada: 1 | 2 | 3; // 1 = perto (mais visível), 3 = longe (mais apagado)
  dur: number; // segundos de um ciclo
  atraso: number; // segundos (negativo: já começa no meio do ciclo)
  celular?: [number, number]; // no celular: [% da largura, px do topo] (a foto fica sempre no mesmo lugar); sem ela, some
  largo?: boolean; // só em telas bem largas (sobra espaço nas laterais)
}

const TRECHOS: Trecho[] = [
  { partes: [['a', '@RestController']], x: 47, y: 21, camada: 1, dur: 16, atraso: -3, celular: [4, 84] },
  {
    partes: [['a', '@GetMapping'], ['p', '('], ['s', '"/api/projetos"'], ['p', ')']],
    x: 40,
    y: 41,
    camada: 2,
    dur: 19,
    atraso: -11,
  },
  {
    partes: [['k', 'SELECT '], ['p', 'nome '], ['k', 'FROM '], ['p', 'docentes '], ['k', 'WHERE '], ['p', 'ativo'], ['p', ';']],
    x: 27,
    y: 10,
    camada: 3,
    dur: 22,
    atraso: -6,
  },
  { partes: [['p', 'ngOnInit(): '], ['k', 'void'], ['p', ' {']], x: 86, y: 11, camada: 2, dur: 18, atraso: -14 },
  {
    partes: [['k', 'this'], ['p', '.http.get<'], ['t', 'Projeto'], ['p', '[]>(url)']],
    x: 50,
    y: 55,
    camada: 3,
    dur: 21,
    atraso: -2,
  },
  {
    partes: [['k', 'return '], ['t', 'ResponseEntity'], ['p', '.ok(dto);']],
    x: 53,
    y: 76,
    camada: 2,
    dur: 17,
    atraso: -8,
  },
  { partes: [['a', '@Autowired']], x: 90, y: 71, camada: 1, dur: 15, atraso: -10, celular: [66, 378] },
  { partes: [['p', '</>']], x: 61, y: 7, camada: 3, dur: 20, atraso: -16, celular: [80, 96] },
  { partes: [['p', '{ }']], x: 95, y: 41, camada: 2, dur: 18, atraso: -5, celular: [5, 290] },
  { partes: [['a', '@Transactional']], x: 1.5, y: 31, camada: 3, dur: 21, atraso: -9, largo: true },
  { partes: [['p', 'mvn spring-boot:run']], x: 1.5, y: 63, camada: 3, dur: 23, atraso: -18, largo: true },
];

@Component({
  selector: 'app-codigo-fundo',
  template: `
    <div class="palco">
      @for (t of trechos; track $index) {
        <code
          class="trecho c{{ t.camada }}"
          [class.tem-celular]="!!t.celular"
          [class.largo]="!!t.largo"
          [style.--x]="t.x + '%'"
          [style.--y]="t.y + '%'"
          [style.--xm]="(t.celular?.[0] ?? 0) + '%'"
          [style.--ym]="(t.celular?.[1] ?? 0) + 'px'"
          [style.--dur]="t.dur + 's'"
          [style.--atraso]="t.atraso + 's'"
          >@for (p of t.partes; track $index) {<span [class]="p[0]">{{ p[1] }}</span>}</code
        >
      }
    </div>
  `,
  styleUrl: './codigo-fundo.scss',
  host: { '[class.pausado]': 'pausado()', 'aria-hidden': 'true' },
})
export class CodigoFundo implements OnDestroy {
  readonly trechos = TRECHOS;
  readonly pausado = signal(false);

  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private observador?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      this.observador = new IntersectionObserver(([entrada]) => this.pausado.set(!entrada.isIntersecting));
      this.observador.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observador?.disconnect();
  }
}
