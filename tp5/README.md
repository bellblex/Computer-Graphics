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

4) 