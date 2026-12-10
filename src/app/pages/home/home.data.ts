// Conteúdo da página: quem sou, tecnologias e projetos
import { LinhaTerminal } from '../../shared/terminal/terminal';
import { LigacaoFluxo, NoFluxo } from '../../shared/fluxo/fluxo';

export type Area = 'linguagens' | 'backend' | 'frontend' | 'banco' | 'ferramentas';

export interface Tecnologia {
  nome: string;
  logo: string;
  area: Area;
}

export interface Projeto {
  titulo: string;
  descricao: string;
  imagem: string;
  alt: string;
  cor: string;
  emProducao?: boolean;
  print?: string;
  endereco?: string;
  detalhes?: { titulo: string; texto: string }[];
  tecnologias: string[];
  link: { texto: string; url: string; github?: boolean };
}

export const AREAS: { id: Area | 'tudo'; nome: string }[] = [
  { id: 'tudo', nome: 'Tudo' },
  { id: 'linguagens', nome: 'Linguagens' },
  { id: 'backend', nome: 'Back-end' },
  { id: 'frontend', nome: 'Front-end' },
  { id: 'banco', nome: 'Banco de dados' },
  { id: 'ferramentas', nome: 'Ferramentas' },
];

const logo = (arquivo: string) => `assets/tech/${arquivo}.svg`;

export const TECNOLOGIAS: Tecnologia[] = [
  { nome: 'Java', logo: logo('java'), area: 'linguagens' },
  { nome: 'JavaScript', logo: logo('javascript'), area: 'linguagens' },
  { nome: 'TypeScript', logo: logo('typescript'), area: 'linguagens' },
  { nome: 'Python', logo: logo('python'), area: 'linguagens' },
  { nome: 'Kotlin', logo: logo('kotlin'), area: 'linguagens' },
  { nome: 'C', logo: logo('c'), area: 'linguagens' },
  { nome: 'C++', logo: logo('cplusplus'), area: 'linguagens' },

  { nome: 'Spring Boot', logo: logo('springboot'), area: 'backend' },
  { nome: 'Spring MVC', logo: logo('spring'), area: 'backend' },
  { nome: 'Spring Security', logo: logo('springsecurity'), area: 'backend' },
  { nome: 'Spring Data JPA', logo: logo('spring'), area: 'backend' },
  { nome: 'Hibernate', logo: logo('hibernate'), area: 'backend' },
  { nome: 'API REST', logo: logo('api'), area: 'backend' },
  { nome: 'Node.js', logo: logo('nodejs'), area: 'backend' },
  { nome: 'Express.js', logo: logo('express'), area: 'backend' },

  { nome: 'Angular', logo: logo('angular'), area: 'frontend' },
  { nome: 'HTML', logo: logo('html'), area: 'frontend' },
  { nome: 'CSS', logo: logo('css'), area: 'frontend' },
  { nome: 'SCSS', logo: logo('sass'), area: 'frontend' },
  { nome: 'Bootstrap', logo: logo('bootstrap'), area: 'frontend' },
  { nome: 'PrimeNG', logo: logo('primeng'), area: 'frontend' },
  { nome: 'Thymeleaf', logo: logo('thymeleaf'), area: 'frontend' },

  { nome: 'SQL', logo: logo('sql'), area: 'banco' },
  { nome: 'MySQL', logo: logo('mysql'), area: 'banco' },
  { nome: 'PostgreSQL', logo: logo('postgresql'), area: 'banco' },
  { nome: 'MongoDB', logo: logo('mongodb'), area: 'banco' },

  { nome: 'Git', logo: logo('git'), area: 'ferramentas' },
  { nome: 'GitHub', logo: logo('github'), area: 'ferramentas' },
  { nome: 'Docker', logo: logo('docker'), area: 'ferramentas' },
  { nome: 'Maven', logo: logo('maven'), area: 'ferramentas' },
  { nome: 'JUnit', logo: logo('junit'), area: 'ferramentas' },
  { nome: 'Postman', logo: logo('postman'), area: 'ferramentas' },
  { nome: 'Nodemon', logo: logo('nodemon'), area: 'ferramentas' },
  { nome: 'Power BI', logo: logo('powerbi'), area: 'ferramentas' },
  { nome: 'Knime', logo: logo('knime'), area: 'ferramentas' },
];

// Fundamentos e métodos (não têm logo)
export const METODOS = [
  'POO (Programação Orientada a Objetos)',
  'Estrutura de Dados',
  'Sistemas Distribuídos',
  'Scrum',
];

export const PROJETOS: Projeto[] = [
  {
    titulo: 'Projeto Pluri',
    descricao:
      'Sistema acadêmico desenvolvido para docentes criarem questões e provas personalizadas de forma eficiente e intuitiva. O projeto está em produção e é usado por professores da instituição.',
    imagem: 'assets/image/pluri-logo-removebg-removebg-preview.png',
    alt: 'Logo do Projeto Pluri',
    cor: '129, 140, 248',
    emProducao: true,
    print: 'assets/image/pluri-sistema.webp',
    endereco: 'pluri.iftm.edu.br',
    detalhes: [
      { titulo: 'Objetivo', texto: 'Facilitar a criação e gestão de avaliações acadêmicas' },
      { titulo: 'Público-alvo', texto: 'Docentes e coordenadores acadêmicos' },
      { titulo: 'Diferencial', texto: 'Provas personalizadas com banco de questões dinâmico' },
    ],
    tecnologias: [
      'Java',
      'JavaScript',
      'TypeScript',
      'Spring Boot',
      'Spring MVC',
      'Spring Security',
      'Spring Data JPA',
      'Hibernate',
      'API REST',
      'Angular',
      'PrimeNG',
      'PostgreSQL',
      'JUnit',
      'Postman',
      'Scrum',
      'Maven',
      'Docker',
    ],
    link: { texto: 'Acessar o Pluri', url: 'https://pluri.iftm.edu.br/login' },
  },
  {
    titulo: 'Agendamento Barbearia',
    descricao:
      'Plataforma de gestão para barbearia que conecta clientes, barbeiros e instituições: permite cadastro, login, agendamento, cancelamento, acompanhamento de agenda e perfis, envio de feedbacks e programa de doação de cabelo com inscrição de instituições e upload de fotos.',
    imagem: 'assets/image/corte.png',
    alt: 'Logo do projeto Agendamento Barbearia',
    cor: '180, 110, 60',
    tecnologias: [
      'Java',
      'JavaScript',
      'HTML',
      'CSS',
      'Spring Boot',
      'Spring MVC',
      'Spring Data JPA',
      'Hibernate',
      'Spring Security',
      'Thymeleaf',
      'PostgreSQL',
      'Maven',
      'JUnit',
    ],
    link: { texto: 'Ver no GitHub', url: 'https://github.com/LucasLubiL/System-Barber', github: true },
  },
  {
    titulo: 'Gastos A Prazo',
    descricao:
      'Sistema para previsão de gastos a prazo usando modelos polinomiais. O usuário informa ano, grau e tipo de polinômio, e o sistema calcula a previsão financeira baseada em dados normalizados no Power BI e processados pelo Knime. Focado na análise de gastos da cidade de Patrocínio-MG.',
    imagem: 'assets/image/gastos.png',
    alt: 'Capa do projeto Gastos A Prazo',
    cor: '110, 60, 220',
    tecnologias: ['Java', 'Spring Boot', 'HTML', 'CSS', 'Bootstrap', 'Thymeleaf', 'Knime', 'Power BI'],
    link: {
      texto: 'Ver no GitHub',
      url: 'https://github.com/LucasLubiL/Value-Forecast-APrazo',
      github: true,
    },
  },
  {
    titulo: 'Service Order Online',
    descricao:
      'Sistema de gerenciamento de ordens de serviço com autenticação e organização para uma empresa com serviços para Sistema e Manutenção de Computadores, separando tarefas e responsabilidades por diferentes perfis.',
    imagem: 'assets/image/order.png',
    alt: 'Logo do OrderBy, projeto Service Order Online',
    cor: '148, 163, 184',
    tecnologias: [
      'HTML',
      'CSS',
      'JavaScript',
      'TypeScript',
      'Node.js',
      'Nodemon',
      'Express.js',
      'PostgreSQL',
      'API REST',
    ],
    link: {
      texto: 'Ver no GitHub',
      url: 'https://github.com/LucasLubiL/System-Order-ESOF3',
      github: true,
    },
  },
];

// Terminal do "Quem sou eu"
export const TERMINAL: LinhaTerminal[] = [
  { comando: 'whoami', saida: 'Lucas Amaral Luciano, 24 anos' },
  { comando: 'cat formacao.txt', saida: 'Análise e Desenvolvimento de Sistemas' },
  { comando: 'ls experiencia/', saida: 'full-stack-java/  suporte-a-usuarios/  pluri-voluntario/' },
  { comando: 'cat foco.txt', saida: 'Arquitetura escalável, boas práticas e integrações com LLMs' },
];

// Diagrama "do banco de dados à tela"
export const FLUXO_NOS: NoFluxo[] = [
  { id: 'banco', nome: 'Banco de dados', detalhe: 'PostgreSQL e MySQL', logos: [logo('postgresql'), logo('mysql')] },
  {
    id: 'api',
    nome: 'API em Java',
    detalhe: 'Spring Boot, segurança e JPA',
    logos: [logo('java'), logo('springboot')],
    principal: true,
  },
  { id: 'ia', nome: 'LLMs', detalhe: 'IA integrada ao sistema', icone: 'ia' },
  { id: 'angular', nome: 'Tela em Angular', detalhe: 'TypeScript e PrimeNG', logos: [logo('angular')] },
  { id: 'usuario', nome: 'Usuário', detalhe: 'Quem usa no dia a dia', icone: 'usuario' },
];

export const FLUXO_LIGACOES: LigacaoFluxo[] = [
  { de: 'banco', para: 'api' },
  { de: 'ia', para: 'api' },
  { de: 'api', para: 'angular' },
  { de: 'angular', para: 'usuario' },
];
