import { Component, HostListener, OnDestroy, afterNextRender, signal } from '@angular/core';
import { Luz } from '../directives/luz';

@Component({
  selector: 'app-header',
  imports: [Luz],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnDestroy {
  menuOpen = false;
  scrolled = false;

  readonly links = [
    { id: 'home', nome: 'Home' },
    { id: 'sobre', nome: 'Quem sou' },
    { id: 'tecnologias', nome: 'Tecnologias' },
    { id: 'projetos', nome: 'Projetos' },
    { id: 'contato', nome: 'Contato' },
  ];

  // Seção que está na tela agora (destaca o link certo no menu)
  activeSection = signal('home');

  private observer?: IntersectionObserver;

  constructor() {
    // Só roda no navegador, depois que a página foi desenhada
    afterNextRender(() => this.observeSections());
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled = window.scrollY > 16;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.menuOpen) {
      this.closeMenu();
    }
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;

    // Previne scroll quando menu está aberto
    if (this.menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  closeMenu() {
    this.menuOpen = false;
    document.body.style.overflow = '';
  }

  ngOnDestroy() {
    this.observer?.disconnect();
    document.body.style.overflow = '';
  }

  // Observa as seções da página para saber qual está no meio da tela
  private observeSections() {
    const sections = document.querySelectorAll<HTMLElement>('main section[id]');

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id);
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );

    sections.forEach((section) => this.observer!.observe(section));
  }
}
