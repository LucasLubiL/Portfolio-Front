import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
  viewChild,
} from '@angular/core';

// Aurora em WebGL (adaptada do componente Aurora da react-bits, MIT).
// Desenha em resolução reduzida (a aurora é desfocada, não perde nada) e para quando sai da tela.

const MAX_CORES = 5;
const MAX_CAMADAS = 3;
const SEGUNDOS_ENTRADA = 2.4;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uStops[${MAX_CORES}];
uniform int uStopCount;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uScale;
uniform float uGlow;
uniform float uBrightness;
uniform int uLayers;
uniform float uFlip;
uniform vec3 uPointer;
uniform float uReveal;
uniform float uOpacity;
out vec4 outColor;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smootherstep(float edge0, float edge1, float x) {
  float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

vec3 oklabToLinear(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(uStopCount - 1);
  int i = int(min(floor(x), float(uStopCount - 2)));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  vec3 lch = mix(uStops[i], uStops[i + 1], f);
  return toSrgb(oklabToLinear(vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z))));
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  float y = 1.0 - frag.y / uResolution.y;
  y = mix(y, 1.0 - y, uFlip);
  float u = frag.x / uResolution.x;
  float X = (frag.x - uResolution.x * 0.5) / uResolution.y;
  float t = uTime;
  float reach = uPointer.z * exp(-pow((X - uPointer.x) / 0.38, 2.0));

  vec3 glow = vec3(0.0);
  float cover = 0.0;
  for (int k = 0; k < ${MAX_CAMADAS}; k++) {
    if (k >= uLayers) break;
    float layer = float(k);
    float seed = layer * 13.7;
    float pace = t * (1.0 - layer * 0.18);
    float warp = snoise(vec2(X * 0.45 * uScale + pace * 0.02 + seed, pace * 0.05 + seed));
    float wave = snoise(vec2(X * 0.75 * uScale + warp * 0.35 - pace * 0.03 + seed, pace * 0.07 - seed)) * 0.72
      + snoise(vec2(X * 1.6 * uScale + warp * 0.5 + pace * 0.04 - seed, pace * 0.1 + seed * 0.5)) * 0.28;
    float hem = uHeight + layer * 0.07 + wave * 0.15 * uAmplitude;
    hem += reach * 0.08 * (layer < 0.5 ? 1.0 : 0.4);
    hem = mix(-0.25, hem, uReveal);

    float soft = (0.04 + uBlend * 0.16) * (1.0 + layer * 0.9);
    float rise = hem - y;
    float low = -soft - uGlow * 0.14;
    float high = 0.26 + soft * 0.6;
    float body = pow(smootherstep(low, high, rise), 1.5 + uGlow * 0.6);
    float lobes = 0.86 + 0.14 * snoise(vec2(X * 0.9 * uScale - pace * 0.025 + seed, y * 0.3 + pace * 0.04));
    float alpha = body * lobes * (layer < 0.5 ? 1.0 : 0.32 / layer);
    alpha = clamp(alpha * (1.0 + reach * 0.25 * smootherstep(0.9, 0.0, abs(y - hem))), 0.0, 1.0);

    vec3 tint = ramp(u + 0.05 * sin(pace * 0.08 + layer * 2.3) + layer * 0.1 + max(rise, 0.0) * 0.05);
    glow = 1.0 - (1.0 - glow) * (1.0 - tint * alpha);
    cover = 1.0 - (1.0 - cover) * (1.0 - alpha);
  }

  float fade = smootherstep(0.0, 0.7, uReveal) * uOpacity;
  float strength = clamp(uBrightness, 0.0, 2.0);
  glow *= fade * min(strength, 1.0);
  cover *= fade * min(strength, 1.0);
  glow = 1.0 - pow(1.0 - glow, vec3(max(strength, 1.0)));
  float dither = (hash(frag) - 0.5) / 255.0;
  outColor = vec4(glow + dither, clamp(cover + dither, 0.0, 1.0));
}`;

const limitar = (valor: number, min: number, max: number) => Math.min(max, Math.max(min, valor));

// Hex (#rrggbb) para OKLCH, para o degradê ficar bonito entre as cores
function hexParaOklch(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  const [r, g, b] = rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lab = [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
  return [lab[0], Math.hypot(lab[1], lab[2]), Math.atan2(lab[2], lab[1])];
}

@Component({
  selector: 'app-aurora',
  template: '<canvas #tela aria-hidden="true"></canvas>',
  styleUrl: './aurora.scss',
})
export class Aurora implements OnDestroy {
  cores = input<string[]>(['#0ea5e9', '#22c55e', '#38bdf8']);
  altura = input(0.45);
  amplitude = input(1);
  mistura = input(0.5);
  brilho = input(1);
  camadas = input(2);
  velocidade = input(1);
  escala = input(1);
  opacidade = input(1);
  deBaixo = input(false);

  private tela = viewChild.required<ElementRef<HTMLCanvasElement>>('tela');
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private limpar: (() => void) | null = null;

  constructor() {
    afterNextRender(() => this.iniciar());
  }

  ngOnDestroy() {
    this.limpar?.();
  }

  private iniciar() {
    const container = this.host.nativeElement as HTMLElement;
    const canvas = this.tela().nativeElement;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    // Sem WebGL2 fica só o brilho em CSS do fundo
    if (!gl) return;

    const programa = this.montarPrograma(gl);
    if (!programa) return;
    const { program, u } = programa;

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const paleta = new Float32Array(MAX_CORES * 3);
    const cores = this.cores().slice(0, MAX_CORES);
    let anterior = 0;
    cores.forEach((cor, i) => {
      const [l, c, h0] = hexParaOklch(cor);
      let h = h0;
      if (i > 0) {
        while (h - anterior > Math.PI) h -= Math.PI * 2;
        while (h - anterior < -Math.PI) h += Math.PI * 2;
      }
      anterior = h;
      paleta.set([l, c, h], i * 3);
    });

    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vista = { largura: 1, altura: 1 };
    const ponteiro = { x: 0, y: 0, dentro: false };
    const estado = { relogio: 0, px: 0, py: 0.5, alcance: 0, entrada: reduzir ? 1 : 0 };
    let quadro = 0;
    let ultimo = 0;
    let visivel = true;

    const desenhar = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(u['uResolution'], canvas.width, canvas.height);
      gl.uniform1f(u['uTime'], estado.relogio);
      gl.uniform3fv(u['uStops'], paleta);
      gl.uniform1i(u['uStopCount'], cores.length);
      gl.uniform1f(u['uAmplitude'], this.amplitude());
      gl.uniform1f(u['uBlend'], this.mistura());
      gl.uniform1f(u['uHeight'], this.altura());
      gl.uniform1f(u['uScale'], this.escala());
      gl.uniform1f(u['uGlow'], 0.6);
      gl.uniform1f(u['uBrightness'], this.brilho());
      gl.uniform1i(u['uLayers'], limitar(this.camadas(), 1, MAX_CAMADAS));
      gl.uniform1f(u['uFlip'], this.deBaixo() ? 1 : 0);
      gl.uniform3f(u['uPointer'], estado.px, estado.py, estado.alcance);
      gl.uniform1f(u['uReveal'], 1 - Math.pow(1 - estado.entrada, 3));
      gl.uniform1f(u['uOpacity'], this.opacidade());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const passo = (agora: number) => {
      quadro = 0;
      if (!visivel || document.hidden) return;
      const dt = ultimo ? limitar((agora - ultimo) / 1000, 0.0005, 0.05) : 1 / 60;
      ultimo = agora;
      estado.relogio += dt * this.velocidade();

      // A aurora sobe um pouco onde o mouse está
      const seguir = 1 - Math.exp(-dt / 0.6);
      if (ponteiro.dentro) {
        const alvoX = (ponteiro.x - vista.largura / 2) / vista.altura;
        const alvoY = this.deBaixo() ? 1 - ponteiro.y / vista.altura : ponteiro.y / vista.altura;
        estado.px += (alvoX - estado.px) * seguir;
        estado.py += (alvoY - estado.py) * seguir;
      }
      estado.alcance +=
        ((ponteiro.dentro ? 1 : 0) - estado.alcance) *
        (1 - Math.exp(-dt / (ponteiro.dentro ? 0.9 : 1.4)));
      if (estado.entrada < 1) estado.entrada = Math.min(1, estado.entrada + dt / SEGUNDOS_ENTRADA);

      desenhar();
      quadro = requestAnimationFrame(passo);
    };

    const acordar = () => {
      if (reduzir) {
        desenhar();
        return;
      }
      if (!quadro && visivel && !document.hidden) quadro = requestAnimationFrame(passo);
    };

    const redimensionar = () => {
      const largura = Math.max(1, container.clientWidth);
      const altura = Math.max(1, container.clientHeight);
      // Resolução reduzida: a aurora é suave, e assim pesa 4x menos
      const escala = window.innerWidth < 768 ? 0.45 : 0.6;
      vista.largura = largura;
      vista.altura = altura;
      canvas.width = Math.max(1, Math.round(largura * escala));
      canvas.height = Math.max(1, Math.round(altura * escala));
      desenhar();
      acordar();
    };

    const aoMover = (evento: PointerEvent) => {
      if (evento.pointerType !== 'mouse') return;
      const caixa = container.getBoundingClientRect();
      ponteiro.x = evento.clientX - caixa.left;
      ponteiro.y = evento.clientY - caixa.top;
      ponteiro.dentro =
        ponteiro.x >= 0 && ponteiro.y >= 0 && ponteiro.x <= caixa.width && ponteiro.y <= caixa.height;
    };
    const aoSair = () => (ponteiro.dentro = false);
    const aoTrocarAba = () => {
      ultimo = 0;
      acordar();
    };

    const observarTamanho = new ResizeObserver(redimensionar);
    observarTamanho.observe(container);
    const observarTela = new IntersectionObserver((entries) => {
      visivel = entries.some((entry) => entry.isIntersecting);
      if (visivel) {
        ultimo = 0;
        acordar();
      }
    });
    observarTela.observe(container);
    window.addEventListener('pointermove', aoMover, { passive: true });
    document.documentElement.addEventListener('pointerleave', aoSair);
    document.addEventListener('visibilitychange', aoTrocarAba);
    redimensionar();

    this.limpar = () => {
      cancelAnimationFrame(quadro);
      observarTamanho.disconnect();
      observarTela.disconnect();
      window.removeEventListener('pointermove', aoMover);
      document.documentElement.removeEventListener('pointerleave', aoSair);
      document.removeEventListener('visibilitychange', aoTrocarAba);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }

  private montarPrograma(gl: WebGL2RenderingContext) {
    const compilar = (tipo: number, fonte: string) => {
      const shader = gl.createShader(tipo);
      if (!shader) return null;
      gl.shaderSource(shader, fonte);
      gl.compileShader(shader);
      if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
      gl.deleteShader(shader);
      return null;
    };

    const vertex = compilar(gl.VERTEX_SHADER, VERTEX);
    const fragment = compilar(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return null;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }

    const u: Record<string, WebGLUniformLocation | null> = {};
    const total = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < total; i++) {
      const info = gl.getActiveUniform(program, i);
      if (info) u[info.name.replace('[0]', '')] = gl.getUniformLocation(program, info.name);
    }
    return { program, u };
  }
}
