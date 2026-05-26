import { CGFobject } from '../lib/CGF.js';

// ─── Pontos de controlo do caminho principal (loop fechado) ───────────────────
// Cada ponto é um nó pelo qual a curva passa. O algoritmo Catmull-Rom garante
// que a curva passa exactamente por cada ponto e que as tangentes são suaves.
// Os pontos x, a, y, z são cruzamentos onde os ramos se ligam ao caminho principal.
export const PATH_CONTROL_POINTS = [
    { x: -45, z: -80 },
    { x: -70, z: -52 },
    { x: -65, z:  0 },
    { x: -60, z:  40 },
    { x: -30, z:  40 },  //x  (cruzamento com BRANCH e BRANCH_AX)
    { x: -50, z:  68 },
    { x:  -5, z:  68 },  //a  (cruzamento com BRANCH_AX)
    { x:  40, z:  45 },
    { x:  65, z:  38 },
    { x:  22, z:  10 },  //y  (cruzamento com BRANCH e BRANCH_XY)
    { x:  72, z: -20 },
    { x:  50, z: -35 },
    { x:  15, z: -75 },
    { x:  -10, z: -70 }, //z  (cruzamento com BRANCH_Z)
];

// ─── Pontos de controlo dos ramos ─────────────────────────────────────────────
// Nos caminhos ABERTOS, o primeiro e o último ponto são "fantasmas": não são
// desenhados, servem apenas para definir a direcção da tangente nos extremos.
// Assim a curva chega/parte suavemente ao cruzamento, alinhada com o caminho principal.

// Ramo x → center → y  (liga os três cruzamentos principais)
export const BRANCH_CONTROL_POINTS = [
    { x: -56, z:  55 },  // fantasma antes de x  (define tangente de entrada em x)
    { x: -30, z:  40 },  // x
    { x: -20, z: -10 },  // center (-20,-10)
    { x:  22, z:  10 },  // y
    { x:  48, z:  -5 },  // fantasma depois de y (define tangente de saída em y)
];

// Ramo a → x
export const BRANCH_AX_CONTROL_POINTS = [
    { x:   8, z:  82 },  // fantasma antes de a
    { x:  -5, z:  68 },  // a
    { x: -30, z:  40 },  // x
    { x: -43, z:  26 },  // fantasma depois de x
];

// Ramo x → y  (caminho directo sem passar pelo center)
export const BRANCH_XY_CONTROL_POINTS = [
    { x: -56, z:  55 },  // fantasma antes de x
    { x: -30, z:  40 },  // x
    { x:  22, z:  10 },  // y
    { x:  48, z:  -5 },  // fantasma depois de y
];

// Ramo center → z
export const BRANCH_Z_CONTROL_POINTS = [
    { x: -25, z:  20 },  // fantasma antes do center
    { x: -20, z: -10 },  // center
    { x: -10, z: -70 },  // z
    { x:  -5, z:-100 },  // fantasma depois de z
];

export class MyPath extends CGFobject {
    // width          → largura da faixa em unidades de mundo
    // stepsPerSegment → quantos pontos intermédios se calculam entre cada par de nós
    //                   (mais steps = curva mais suave, mais triângulos)
    // closed         → true: caminho em loop; false: caminho aberto com fantasmas nas pontas
    constructor(scene, controlPoints = PATH_CONTROL_POINTS, width = 4.0, stepsPerSegment = 24, closed = true, yOffset = 0.03) {
        super(scene);
        this.controlPoints   = controlPoints;
        this.width           = width;
        this.stepsPerSegment = stepsPerSegment;
        this.closed          = closed;
        this.yOffset         = yOffset;
        this.initBuffers();
    }

    // ── Interpolação Catmull-Rom ───────────────────────────────────────────────
    // Dados quatro pontos consecutivos (p0, p1, p2, p3) e um parâmetro t ∈ [0,1],
    // devolve o ponto da curva entre p1 e p2.
    //
    // A fórmula garante:
    //   - t=0 → ponto coincide com p1
    //   - t=1 → ponto coincide com p2
    //   - tangente em p1 ≈ (p2 - p0) / 2   (aponta para onde "vinha" e "vai")
    //   - tangente em p2 ≈ (p3 - p1) / 2
    //
    // Isso produz curvas C1-contínuas: sem "saltos" de direcção nos nós.
    catmullRomPoint(p0, p1, p2, p3, t) {
        const t2 = t * t, t3 = t2 * t;
        return {
            x: 0.5 * ((2*p1.x) + (-p0.x+p2.x)*t + (2*p0.x-5*p1.x+4*p2.x-p3.x)*t2 + (-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
            z: 0.5 * ((2*p1.z) + (-p0.z+p2.z)*t + (2*p0.z-5*p1.z+4*p2.z-p3.z)*t2 + (-p0.z+3*p1.z-3*p2.z+p3.z)*t3),
        };
    }

    initBuffers() {
        this.vertices  = [];
        this.normals   = [];
        this.texCoords = [];
        this.indices   = [];

        const pts   = this.controlPoints;
        const N     = pts.length;
        const S     = this.stepsPerSegment;
        const halfW = this.width * 0.5;

        // ── Passo 1: construir a linha central (centerline) ────────────────────
        // Percorremos todos os segmentos e amostramos S pontos em cada um.
        // O resultado é uma polilinha densa que aproxima a curva suave.
        const centerline = [];

        if (this.closed) {
            // Loop fechado: o módulo (%) faz com que o último nó "ligue" ao primeiro,
            // garantindo continuidade em todo o loop.
            for (let i = 0; i < N; i++) {
                const p0 = pts[(i - 1 + N) % N];
                const p1 = pts[i];
                const p2 = pts[(i + 1) % N];
                const p3 = pts[(i + 2) % N];
                for (let s = 0; s < S; s++) {
                    centerline.push(this.catmullRomPoint(p0, p1, p2, p3, s / S));
                }
            }
        } else {
            // Caminho aberto: só desenhamos os segmentos "reais" pts[1]→…→pts[N-2].
            // pts[0] e pts[N-1] são fantasmas — usados apenas como vizinhos para
            // calcular as tangentes nos extremos, nunca aparecem na centerline.
            for (let i = 1; i <= N - 3; i++) {
                const p0 = pts[i - 1];
                const p1 = pts[i];
                const p2 = pts[i + 1];
                const p3 = pts[i + 2];
                for (let s = 0; s < S; s++) {
                    centerline.push(this.catmullRomPoint(p0, p1, p2, p3, s / S));
                }
            }
            // O loop acima para antes de t=1 no último segmento; adicionamos
            // esse ponto final manualmente para fechar a geometria do ramo.
            centerline.push(this.catmullRomPoint(pts[N-4], pts[N-3], pts[N-2], pts[N-1], 1.0));
        }

        // ── Passo 2: extrudir a centerline numa faixa com largura ──────────────
        // Para cada ponto da centerline calculamos dois vértices: um à esquerda
        // e um à direita, afastados halfW na direcção perpendicular ao caminho.
        //
        //   esquerda (-rx, -rz)          direita (+rx, +rz)
        //        ●────────────────────────────●
        //        |         caminho            |
        //        ●────────────────────────────●
        //
        // A textura (texV) avança proporcionalmente à distância percorrida,
        // de modo a que a estrada não fique esticada nem comprimida.
        const total = centerline.length;
        let texV = 0;

        for (let i = 0; i < total; i++) {
            const cur  = centerline[i];
            let next;
            if (this.closed) {
                next = centerline[(i + 1) % total];
            } else if (i < total - 1) {
                next = centerline[i + 1];
            } else {
                // Último ponto do ramo aberto: extrapola a direcção do segmento anterior
                // para ter um vector tangente onde calcular a perpendicular.
                const prev = centerline[i - 1];
                next = { x: cur.x + (cur.x - prev.x), z: cur.z + (cur.z - prev.z) };
            }

            // Vector tangente (dx, dz) normalizado → comprimento do passo
            const dx  = next.x - cur.x;
            const dz  = next.z - cur.z;
            const len = Math.sqrt(dx*dx + dz*dz) || 1;

            // Vector perpendicular à tangente: roda 90° no plano XZ
            //   tangente = (dx, dz)  →  perpendicular = (-dz, dx)
            const rx = -dz / len;
            const rz =  dx / len;

            // Vértice esquerdo (índice par: 2*i)
            this.vertices.push(cur.x - rx * halfW, this.yOffset, cur.z - rz * halfW);
            this.normals.push(0, 1, 0);
            this.texCoords.push(texV, 0);

            // Vértice direito (índice ímpar: 2*i + 1)
            this.vertices.push(cur.x + rx * halfW, this.yOffset, cur.z + rz * halfW);
            this.normals.push(0, 1, 0);
            this.texCoords.push(texV, 1);

            // Avança a coordenada V da textura pela distância real percorrida,
            // normalizada pela largura para manter a textura quadrada.
            texV += len / this.width;
        }

        // ── Passo 3: ligar os vértices em triângulos (strip) ──────────────────
        // Cada "fatia" da faixa é um quad formado por dois triângulos:
        //
        //   a(2i) ──── c(2i+2)
        //    |  \         |
        //    |    \       |
        //   b(2i+1) ── d(2i+3)
        //
        //   triângulo 1: a, b, c
        //   triângulo 2: b, d, c
        const stripCount = this.closed ? total : total - 1;
        for (let i = 0; i < stripCount; i++) {
            const a = 2 * i;
            const b = 2 * i + 1;
            const c = 2 * (this.closed ? (i + 1) % total : i + 1);
            const d = c + 1;
            this.indices.push(a, b, c);
            this.indices.push(b, d, c);
        }

        // Guardamos a centerline para que MyScene a possa usar em isOnPath()
        // (verificar se flores/erva estão demasiado perto do caminho).
        this.centerline = centerline;

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
