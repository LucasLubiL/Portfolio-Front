import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  effect,
  input,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Area, Tecnologia } from '../../pages/home/home.data';

interface Ponto {
  x: number;
  y: number;
  z: number;
}

// Esfera 3D de logos: gira sozinha, dá para arrastar e vira para a área escolhida.
// Só mexe em transform e opacity (roda liso) e para quando sai da tela.
@Component({
  selector: 'app-tech-sphere',
  templateUrl: './tech-sphere.html',
  styleUrl: './tech-sphere.scss',
})
export class TechSphere implements OnDestroy {
  itens = input.required<Tecnologia[]>();
  destaque = input<Area | 'tudo'>('tudo');

  private palco = viewChild.required<ElementRef<HTMLElement>>('palco');
  private icones = viewChildren<ElementRef<HTMLElement>>('icone');

  private pontos: Ponto[] = [];
  private giro = { x: -0.3, y: 0 };
  private velocidade = { x: 0, y: 0 };
  private animacao: { de: Ponto; para: Ponto; inicio: number; duracao: number } | null = null;
  private arrastando = false;
  private ultimoPonteiro = { x: 0, y: 0, t: 0 };
  private mouseSobre = false;
  private raio = 180;
  private visivel = false;
  private quadro = 0;
  private ultimo = 0;
  private reduzir = false;
  private iniciado = false;
  private limpar: (() => void) | null = null;

  constructor() {
    afterNextRender(() => this.iniciar());

    // Quando a área muda, gira a esfera para mostrar os logos dela na frente
    effect(() => {
      const area = this.destaque();
      untracked(() => this.focar(area));
    });
  }

  ngOnDestroy() {
    this.limpar?.();
  }

  private iniciar() {
    this.reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.pontos = this.distribuir();
    const palco = this.palco().nativeElement;

    const medir = () => {
      this.raio = palco.clientWidth * 0.36;
      this.posicionar();
    };

    const agarrar = (evento: PointerEvent) => {
      this.arrastando = true;
      this.animacao = null;
      this.ultimoPonteiro = { x: evento.clientX, y: evento.clientY, t: performance.now() };
      palco.setPointerCapture(evento.pointerId);
      palco.classList.add('arrastando');
      this.acordar();
    };

    const arrastar = (evento: PointerEvent) => {
      if (!this.arrastando) return;
      const agora = performance.now();
      const dx = evento.clientX - this.ultimoPonteiro.x;
      const dy = evento.clientY - this.ultimoPonteiro.y;
      const dt = Math.max(1, agora - this.ultimoPonteiro.t) / 1000;
      this.giro.y += dx * 0.008;
      this.giro.x = Math.max(-1.2, Math.min(1.2, this.giro.x - dy * 0.008));
      this.velocidade = { x: (-dy * 0.008) / dt, y: (dx * 0.008) / dt };
      this.ultimoPonteiro = { x: evento.clientX, y: evento.clientY, t: agora };
      this.posicionar();
    };

    const soltar = () => {
      this.arrastando = false;
      palco.classList.remove('arrastando');
    };

    const entrar = () => (this.mouseSobre = true);
    const sair = () => (this.mouseSobre = false);

    palco.addEventListener('pointerdown', agarrar);
    palco.addEventListener('pointermove', arrastar);
    palco.addEventListener('pointerup', soltar);
    palco.addEventListener('pointercancel', soltar);
    palco.addEventListener('pointerenter', entrar);
    palco.addEventListener('pointerleave', sair);

    const observarTamanho = new ResizeObserver(medir);
    observarTamanho.observe(palco);

    const observarTela = new IntersectionObserver((entries) => {
      this.visivel = entries.some((entry) => entry.isIntersecting);
      if (this.visivel) this.acordar();
    });
    observarTela.observe(palco);

    this.iniciado = true;
    medir();
    this.focar(this.destaque());

    this.limpar = () => {
      cancelAnimationFrame(this.quadro);
      observarTamanho.disconnect();
      observarTela.disconnect();
      palco.removeEventListener('pointerdown', agarrar);
      palco.removeEventListener('pointermove', arrastar);
      palco.removeEventListener('pointerup', soltar);
      palco.removeEventListener('pointercancel', soltar);
      palco.removeEventListener('pointerenter', entrar);
      palco.removeEventListener('pointerleave', sair);
    };
  }

  // Pontos espalhados por igual na esfera (espiral de Fibonacci)
  private fibonacci(total: number): Ponto[] {
    const pontos: Ponto[] = [];
    const passo = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = total === 1 ? 0 : 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const angulo = i * passo;
      pontos.push({ x: Math.cos(angulo) * r, y, z: Math.sin(angulo) * r });
    }
    return pontos;
  }

  // Cada área fica num pedaço da esfera, para virar inteira para a frente quando escolhida
  private distribuir(): Ponto[] {
    const itens = this.itens();
    const pontos = this.fibonacci(itens.length);
    const areas = [...new Set(itens.map((item) => item.area))];
    const centros = this.fibonacci(areas.length);
    const vagas = new Map(areas.map((area) => [area, itens.filter((i) => i.area === area).length]));

    // Pares ponto/área do mais perto ao mais longe; cada ponto vai para a área mais próxima com vaga
    const pares: { ponto: number; area: Area; perto: number }[] = [];
    pontos.forEach((p, ponto) =>
      areas.forEach((area, a) => {
        const c = centros[a];
        pares.push({ ponto, area, perto: p.x * c.x + p.y * c.y + p.z * c.z });
      }),
    );
    pares.sort((a, b) => b.perto - a.perto);

    const pontosDaArea = new Map<Area, Ponto[]>(areas.map((area) => [area, []]));
    const usado = new Set<number>();
    for (const par of pares) {
      if (usado.has(par.ponto) || !vagas.get(par.area)) continue;
      usado.add(par.ponto);
      vagas.set(par.area, vagas.get(par.area)! - 1);
      pontosDaArea.get(par.area)!.push(pontos[par.ponto]);
    }

    return itens.map((item) => pontosDaArea.get(item.area)!.shift()!);
  }

  private focar(area: Area | 'tudo') {
    if (!this.iniciado) return;
    this.posicionar();
    if (area === 'tudo') {
      this.acordar();
      return;
    }

    // Centro dos logos da área escolhida
    const media = { x: 0, y: 0, z: 0 };
    this.itens().forEach((item, i) => {
      if (item.area !== area) return;
      media.x += this.pontos[i].x;
      media.y += this.pontos[i].y;
      media.z += this.pontos[i].z;
    });
    const comprimento = Math.hypot(media.x, media.y, media.z);
    if (comprimento < 0.001) return;

    // Giro que leva esse centro para a frente
    const r = Math.hypot(media.x, media.z);
    let alvoY = Math.atan2(-media.x, media.z);
    const alvoX = Math.atan2(media.y, r);
    let diferenca = alvoY - this.giro.y;
    diferenca = Math.atan2(Math.sin(diferenca), Math.cos(diferenca));
    alvoY = this.giro.y + diferenca;

    this.velocidade = { x: 0, y: 0 };
    this.animacao = {
      de: { x: this.giro.x, y: this.giro.y, z: 0 },
      para: { x: alvoX, y: alvoY, z: 0 },
      inicio: performance.now(),
      duracao: this.reduzir ? 1 : 1100,
    };
    this.acordar();
  }

  private acordar() {
    if (!this.quadro && this.visivel && !this.reduzir) {
      this.ultimo = 0;
      this.quadro = requestAnimationFrame(this.passo);
    } else if (this.reduzir) {
      this.passo(performance.now());
    }
  }

  private passo = (agora: number) => {
    this.quadro = 0;
    const dt = this.ultimo ? Math.min(0.05, (agora - this.ultimo) / 1000) : 1 / 60;
    this.ultimo = agora;
    const tudo = this.destaque() === 'tudo';

    if (this.animacao) {
      const t = Math.min(1, (agora - this.animacao.inicio) / this.animacao.duracao);
      const e = 1 - Math.pow(1 - t, 3);
      this.giro.x = this.animacao.de.x + (this.animacao.para.x - this.animacao.de.x) * e;
      this.giro.y = this.animacao.de.y + (this.animacao.para.y - this.animacao.de.y) * e;
      if (t >= 1) this.animacao = null;
    } else if (!this.arrastando) {
      // Giro automático (mais devagar com o mouse em cima) + inércia depois de soltar
      const base = tudo ? (this.mouseSobre ? 0.08 : 0.22) : 0;
      const amortecer = 1 - Math.exp(-dt / 0.7);
      this.velocidade.y += (base - this.velocidade.y) * amortecer;
      this.velocidade.x += (0 - this.velocidade.x) * amortecer;
      this.giro.y += this.velocidade.y * dt;
      this.giro.x = Math.max(-1.2, Math.min(1.2, this.giro.x + this.velocidade.x * dt));
    }

    this.posicionar();

    const parado =
      !this.animacao &&
      !this.arrastando &&
      !tudo &&
      Math.abs(this.velocidade.x) < 0.001 &&
      Math.abs(this.velocidade.y) < 0.001;
    if (this.visivel && !parado && !this.reduzir) {
      this.quadro = requestAnimationFrame(this.passo);
    }
  };

  private posicionar() {
    const icones = this.icones();
    if (!icones.length || !this.pontos.length) return;
    const area = this.destaque();
    const cosX = Math.cos(this.giro.x);
    const sinX = Math.sin(this.giro.x);
    const cosY = Math.cos(this.giro.y);
    const sinY = Math.sin(this.giro.y);
    const foco = 3.2;

    icones.forEach((ref, i) => {
      const p = this.pontos[i];
      if (!p) return;
      const x1 = p.x * cosY + p.z * sinY;
      const z1 = -p.x * sinY + p.z * cosY;
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;

      const perto = foco / (foco - z2);
      const profundidade = (z2 + 1) / 2;
      const apagado = area !== 'tudo' && this.itens()[i].area !== area;
      const opacidade = (0.1 + 0.9 * profundidade * profundidade) * (apagado ? 0.16 : 1);
      // Ícones da frente maiores, os do fundo menores (sem amontoar)
      const escala = perto * 0.78 * (apagado ? 0.8 : 1);

      const el = ref.nativeElement;
      el.style.transform = `translate3d(${(x1 * this.raio * perto).toFixed(1)}px, ${(y2 * this.raio * perto).toFixed(1)}px, 0) scale(${escala.toFixed(3)})`;
      el.style.opacity = opacidade.toFixed(3);
      el.style.zIndex = String(Math.round(profundidade * 100));
    });
  }
}
