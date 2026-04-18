# CG 2025/2026

## Group T08G01

## TP 5 Notes

### EXPERIENCES 
1) Ao mexermos no scaleFactor aumentando o seu valor parece que o bule está a "engordar" porque além de aumentar de tamanho os vértices também se deslocam ao longo das suas normais, que é o que dá a impressão de ficar maior. 
O valor é passado seguindo o caminho seguinte:
    - 1 -> captura do movimento do slider na interface 
    - 2 -> comiunicamos esse valor ao shader de maneira uniform com a variável declarada no ficheiro `uScale.ver` : gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition+aVertexNormal*normScale*0.1, 1.0);

*Nota importante* : o facto de passar o valor de forma uniform diz-nos que o valor é o mesmo para todos os vértices daquela camada (todo o bule "engorda" da mesma maneira).

2) Neste caso observamos que só os vértices representados a vermelho é que são afetados pelas mudanças do scale factor que estamos a fazer, está então a controlar a intensidade do relevo do bule.

3) 
- `flat.vert` : este ficheiro não altera o objeto de maneira nenhuma, só permite posiciona-lo no ecrã. Este ficheiro ignora a normal e a textura. 
- `flat.frag` : o WebCGF envia todos os dados da luz, no entanto este ficheiro não vai usar muitas dessas informações, pois possui uma cor constante (azul constante). 
- `uScale.vert` : a "deformação" ligada ao scale acontece neste ficheiro. 
- `uScale.frag` : neste ficheiro estamos simplesmente a definir a cor constante que é um azul puro, não vamos ter nem texturas, nem sombras e nem brilho. 
- `varying.vert` : aqui estamos a preparar os dados para o Fragment Shader, calculamos a posição matendo a lógica do "engordamento" e além disso também envia os dados para o Fragment Shader. 
- `varying.frag` : permite dar print aos objetos de duas formas diferentes em função da sua posição no espaço. 

4) O shader de animação ("Animation example") usa a função `update(t)` da `CGFScene`, que é chamada periodicamente porque no `init()` foi invocado `setUpdatePeriod(50)`, ou seja, o motor chama `update` a cada ~50 ms, passando o tempo atual em milissegundos.

Dentro do `update(t)`, calcula-se `timeFactor = t / 100 % 100`, que faz o valor oscilar entre 0 e ~100 num ciclo de 10 segundos, e passa-o ao shader 6 como uniform.

No **vertex shader** (`texture3anim.vert`): os vértices cuja região correspondente na segunda textura tem componente azul > 0.5 são deslocados ao longo da sua normal com `normScale * 0.1 * sin(timeFactor)`, o seno faz o deslocamento oscilar, criando um efeito de pulsação animada.

No **fragment shader** (`texture3anim.frag`): a textura principal é amostrada com `vTextureCoord + vec2(timeFactor * 0.01, 0.0)`, o que faz a textura deslizar horizontalmente ao longo do tempo. As regiões azuis (filtradas pela segunda textura) ficam com uma cor avermelhada fixa.

5) O shader "Sepia" (`sepia.frag`) transforma a cor original da textura numa tonalidade sépia típica de fotografias antigas. No fragment shader, lê-se a cor original `color` e calcula-se uma nova cor `colorSepia` através de uma multiplicação por uma matriz de pesos:

```
R' = 0.393·R + 0.769·G + 0.189·B
G' = 0.349·R + 0.686·G + 0.168·B
B' = 0.272·R + 0.534·G + 0.131·B
```

Cada canal de saída é uma combinação ponderada dos três canais de entrada. Os pesos fazem com que os tons quentes (vermelho/verde) predominem sobre o azul, produzindo o efeito acastanhado/dourado característico do sépia. O vertex shader usado é o mesmo do "Simple texturing" (`texture1.vert`), pois a geometria não é alterada.

6) O shader "Convolution" (`convolution.frag`) implementa um detetor de arestas usando uma convolução 3×3. Para cada fragmento, amostram-se os 9 píxeis vizinhos numa grelha ao redor do ponto central (com um offset de `2/512` de unidade de textura). A operação aplicada é:

```
cor_final = píxel_central + (soma dos 8 vizinhos) * (-1/8)
```

Em zonas uniformes (sem variação de cor), a soma dos vizinhos aproxima-se de 8 vezes o píxel central, pelo que o resultado é quase zero (escuro). Nas fronteiras entre cores diferentes (arestas), a diferença é grande e o resultado tem valores elevados, destacando os contornos da textura aplicada ao objeto.

### EXERCISES

#### 1. Shaders no Teapot

1) Color change according to the scene shader
![Yellow and Blue Shader on Teapot Position 1](screenshots/Screenshot%202026-04-18%20132607.png)

2) Animation shader to create a back-and-forth translation effect on the XX axis
![Animation Video](screenshots/ezgif-7f3690bde525b344.gif)

1) Grayscale
![Grayscale Shader](screenshots/Screenshot%202026-04-18%20134716.png)


#### 2. Water
![Animation Water Video](screenshots/ezgif-73f46bc41673bac5.gif)

