import { Component, computed, signal } from '@angular/core';
import { Header } from '../../shared/header/header';
import { Footer } from '../../shared/footer/footer';
import { Aurora } from '../../shared/aurora/aurora';
import { TechSphere } from '../../shared/tech-sphere/tech-sphere';
import { Terminal } from '../../shared/terminal/terminal';
import { Fluxo } from '../../shared/fluxo/fluxo';
import { Faixa } from '../../shared/faixa/faixa';
import { Revelar } from '../../shared/directives/revelar';
import { Luz } from '../../shared/directives/luz';
import { Proximidade } from '../../shared/directives/proximidade';
import { Embaralhar } from '../../shared/directives/embaralhar';
import { Inclinar } from '../../shared/directives/inclinar';
import {
  AREAS,
  Area,
  FLUXO_LIGACOES,
  FLUXO_NOS,
  METODOS,
  PROJETOS,
  TECNOLOGIAS,
  TERMINAL,
  Tecnologia,
} from './home.data';

@Component({
  selector: 'app-home',
  imports: [
    Header,
    Footer,
    Aurora,
    TechSphere,
    Terminal,
    Fluxo,
    Faixa,
    Revelar,
    Luz,
    Proximidade,
    Embaralhar,
    Inclinar,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  readonly areas = AREAS;
  readonly tecnologias = TECNOLOGIAS;
  readonly metodos = METODOS;
  readonly terminal = TERMINAL;
  readonly fluxoNos = FLUXO_NOS;
  readonly fluxoLigacoes = FLUXO_LIGACOES;

  // Pluri em destaque; o resto são projetos pessoais
  readonly destaque = PROJETOS.find((p) => p.emProducao)!;
  readonly pessoais = PROJETOS.filter((p) => !p.emProducao);

  // Letras do nome, uma por uma, para o efeito de proximidade do mouse
  readonly nome = ['Lucas', 'Amaral'].map((palavra) => palavra.split(''));

  // Área escolhida na seção de tecnologias
  areaAtiva = signal<Area | 'tudo'>('tudo');

  tecnologiasDaArea = computed(() => {
    const area = this.areaAtiva();
    return area === 'tudo' ? this.tecnologias : this.tecnologias.filter((t) => t.area === area);
  });

  private logos = new Map<string, Tecnologia>(TECNOLOGIAS.map((t) => [t.nome, t]));

  contar(area: Area | 'tudo') {
    return area === 'tudo'
      ? this.tecnologias.length
      : this.tecnologias.filter((t) => t.area === area).length;
  }

  escolherArea(area: Area | 'tudo') {
    this.areaAtiva.set(area);
  }

  logoDe(nome: string) {
    return this.logos.get(nome)?.logo;
  }
}
