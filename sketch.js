let fatias = 20;
let camadas = 6;

let raioMax;

let operacao = "AND";

let entradaAtiva = "P";

let pontos = {};

let ordemCliques = [];

let historicoResultados = [];

let camadaObrigatoria = -1;

let negarGeral = false;

let modoNegacaoManual = false;

let previewMouseX = 0;

let previewMouseY = 0;

let cliqueParaAprenderAtivo = false;

const CAMADA_CENTRAL = 1;

/* =========================================================
   TOUCH / PREVIEW / REGISTROS
========================================================= */

let previewRegistro = null;

function limparPreviewRegistro(){

    previewRegistro = null;
}

function criarPreviewRegistro(numero){

    previewRegistro = {

        numero,

        x:mouseX,

        y:mouseY,

        alpha:255
    };
}

/* =========================================================
   RESPONSIVIDADE TOTAL
========================================================= */

function isMobile(){

    return windowWidth <= 900;
}

function aplicarResponsividadeMobile(){

    let mobile = isMobile();

    /* =========================================
       BODY / SCROLL
    ========================================= */

    document.body.style.overflowY = "auto";

    document.body.style.overflowX = "hidden";

    document.body.style.webkitOverflowScrolling =
    "touch";

    document.documentElement.style.overflowY =
    "auto";

    /* =========================================
       CONTAINER PRINCIPAL
    ========================================= */

    let app =
    document.querySelector(".app-container");

    if(app){

        if(mobile){

            app.style.display = "flex";

            app.style.flexDirection = "column";

            app.style.alignItems = "center";

            app.style.width = "100%";

            app.style.gap = "18px";

            app.style.padding = "12px";

            app.style.boxSizing = "border-box";

        }else{

            app.style.display = "grid";

            app.style.gridTemplateColumns =
            "1fr 320px";

            app.style.alignItems = "start";

            app.style.gap = "28px";

            app.style.padding = "20px";
        }
    }

    /* =========================================
       CANVAS CONTAINER
    ========================================= */

    let canvasContainer =
    document.getElementById(
        "canvas-container"
    );

    if(canvasContainer){

        canvasContainer.style.width =
        mobile
        ?
        "100%"
        :
        "100%";

        canvasContainer.style.display =
        "flex";

        canvasContainer.style.justifyContent =
        "center";

        canvasContainer.style.alignItems =
        "center";

        canvasContainer.style.boxSizing =
        "border-box";

        canvasContainer.style.overflow =
        "visible";
    }

    /* =========================================
       SIDEBAR / CONTROLES
    ========================================= */

    let sidebar =
    document.querySelector(".sidebar");

    if(sidebar){

        sidebar.style.width =
        mobile
        ?
        "100%"
        :
        "320px";

        sidebar.style.maxWidth =
        mobile
        ?
        "100%"
        :
        "320px";

        sidebar.style.boxSizing =
        "border-box";
    }

    /* =========================================
       TÍTULO
    ========================================= */

    let titulo =
    document.querySelector("h1");

    if(titulo){

        titulo.style.fontSize =
        mobile
        ?
        "2rem"
        :
        "3rem";

        titulo.style.lineHeight =
        mobile
        ?
        "2.2rem"
        :
        "3.2rem";

        titulo.style.textAlign =
        "center";

        titulo.style.wordBreak =
        "break-word";

        titulo.style.padding =
        mobile
        ?
        "0 10px"
        :
        "0";
    }

    /* =========================================
       EXPRESSÃO
    ========================================= */

    let expr =
    document.getElementById(
        "expressao-dinamica"
    );

    if(expr){

        expr.style.fontSize =
        mobile
        ?
        "0.95rem"
        :
        "1.05rem";

        expr.style.padding =
        mobile
        ?
        "12px"
        :
        "14px";

        expr.style.lineHeight =
        mobile
        ?
        "1.4rem"
        :
        "1.6rem";

        expr.style.wordBreak =
        "break-word";
    }

    /* =========================================
       BOTÕES
    ========================================= */

    document
    .querySelectorAll("button")
    .forEach(btn=>{

        btn.style.fontSize =
        mobile
        ?
        "0.95rem"
        :
        "1rem";

        btn.style.padding =
        mobile
        ?
        "14px 16px"
        :
        "12px 18px";

        btn.style.minHeight =
        mobile
        ?
        "52px"
        :
        "46px";

        btn.style.borderRadius =
        "12px";

        btn.style.touchAction =
        "manipulation";
    });

    /* =========================================
       LOGS
    ========================================= */

    let logs =
    document.getElementById("log-area");

    if(logs){

        logs.style.fontSize =
        mobile
        ?
        "0.9rem"
        :
        "1rem";

        logs.style.maxHeight =
        mobile
        ?
        "220px"
        :
        "300px";

        logs.style.overflowY =
        "auto";
    }
}

/* =========================================================
   TAMANHO CORRETO DO DIAGRAMA
========================================================= */

function calcularCanvasSize(){

    if(isMobile()){

        return min(

            windowWidth - 20,

            windowHeight * 0.72,

            650
        );
    }

    return min(

        windowWidth * 0.68,

        windowHeight * 0.82,

        980
    );
}

/* =========================================================
   SETUP
========================================================= */

function setup(){

    let canvasSize =
    calcularCanvasSize();

    let canvas =
    createCanvas(canvasSize, canvasSize);

    canvas.parent("canvas-container");

    textAlign(CENTER,CENTER);

    raioMax =
    (width / 2) * 0.86;

    aplicarResponsividadeMobile();

    /* =========================================
       TOUCH REAL
    ========================================= */

    canvas.elt.style.touchAction = "none";

    canvas.elt.addEventListener(
        "touchstart",
        function(e){

            e.preventDefault();

            if(e.touches.length > 0){

                let rect =
                canvas.elt.getBoundingClientRect();

                let scaleX =
                width / rect.width;

                let scaleY =
                height / rect.height;

                let x =
                (e.touches[0].clientX - rect.left)
                * scaleX;

                let y =
                (e.touches[0].clientY - rect.top)
                * scaleY;

                handleInteracao(x,y);
            }
        },
        { passive:false }
    );

    canvas.elt.addEventListener(
        "touchmove",
        function(e){

            e.preventDefault();

            if(e.touches.length > 0){

                let rect =
                canvas.elt.getBoundingClientRect();

                let scaleX =
                width / rect.width;

                let scaleY =
                height / rect.height;

                previewMouseX =
                (e.touches[0].clientX - rect.left)
                * scaleX;

                previewMouseY =
                (e.touches[0].clientY - rect.top)
                * scaleY;
            }
        },
        { passive:false }
    );

    canvas.elt.addEventListener(
        "touchend",
        function(e){

            e.preventDefault();
        },
        { passive:false }
    );

    /* =========================================
       BOTÕES TOUCH IMEDIATO
    ========================================= */

    document
    .querySelectorAll("button")
    .forEach(btn=>{

        btn.addEventListener(

            "touchstart",

            function(e){

                e.preventDefault();

                e.stopPropagation();

                btn.click();
            },

            { passive:false }
        );
    });

    atualizarUI();
}

/* =========================================================
   DRAW
========================================================= */

function draw(){

    background(8);

    translate(width / 2,height / 2);

    desenharResultado();

    desenharPreview();

    desenharPontos();

    desenharGrade();

    desenharPreviewRegistro();
}

/* =========================================================
   PREVIEW REGISTRO
========================================================= */

function desenharPreviewRegistro(){

    if(!previewRegistro){

        return;
    }

    push();

    resetMatrix();

    noStroke();

    fill(
        170,
        100,
        255,
        previewRegistro.alpha
    );

    ellipse(
        previewRegistro.x,
        previewRegistro.y,
        42
    );

    fill(
        255,
        previewRegistro.alpha
    );

    textStyle(BOLD);

    textSize(18);

    text(
        previewRegistro.numero,
        previewRegistro.x,
        previewRegistro.y
    );

    pop();

    previewRegistro.alpha -= 8;

    if(previewRegistro.alpha <= 0){

        limparPreviewRegistro();
    }
}

/* =========================================================
   UI
========================================================= */

function atualizarUI(){

    document
    .querySelectorAll("button")
    .forEach(btn=>{

        btn.classList.remove("active");
    });

    if(modoNegacaoManual){

        let btn =
        document.getElementById("btn¬");

        if(btn){

            btn.classList.add("active");
        }

    }else{

        let el =
        document.getElementById(
            "btn" + entradaAtiva
        );

        if(el){

            el.classList.add("active");
        }
    }

    let op =
    document.getElementById(operacao);

    if(op){

        op.classList.add("active");
    }

    let negBtn =
    document.getElementById(
        "btnNegTudo"
    );

    if(negBtn){

        negBtn.classList.toggle(
            "active",
            negarGeral
        );
    }

    atualizarTexto();
}

function atualizarTexto(){

    let box =
    document.getElementById(
        "expressao-dinamica"
    );

    if(!box) return;

    if(ordemCliques.length === 0){

        box.innerText =
        "Nenhuma expressão ativa";

        return;
    }

    let resultado =
    calcularValorSemanticoExpressao()
    ?
    "V"
    :
    "F";

    box.innerText =
    `${obterStringExpressao()} = ${resultado}`;
}

/* =========================================================
   BOTÕES
========================================================= */

function setEntrada(e){

    entradaAtiva = e;

    atualizarUI();
}

function setOp(op){

    operacao = op;

    atualizarUI();
}

function ativarModoNegacao(){

    modoNegacaoManual =
    !modoNegacaoManual;

    atualizarUI();
}

/* =========================================================
   LIMPEZA
========================================================= */

function limparDiagrama(){

    pontos = {};

    ordemCliques = [];

    camadaObrigatoria = -1;

    negarGeral = false;

    modoNegacaoManual = false;

    entradaAtiva = "P";

    operacao = "AND";

    limparPreviewRegistro();

    atualizarUI();
}

function limparLogs(){

    historicoResultados = [];

    limparPreviewRegistro();

    let logArea =
    document.getElementById("log-area");

    if(logArea){

        logArea.innerHTML =
        "<b>Histórico de Expressões:</b><br>";
    }
}

/* =========================================================
   LÓGICA BASE
========================================================= */

function getValorLogicoFatia(f){

    let ang =
    (TWO_PI / fatias)
    *
    (f + 0.5);

    let x = cos(ang);

    let y = sin(ang);

    if(x >= 0 && y <= 0){

        return true;
    }

    if(x < 0 && y <= 0){

        return false;
    }

    if(x < 0 && y > 0){

        return true;
    }

    return false;
}

function getValorLogicoQuadrante(f){

    let ang =
    (TWO_PI / fatias)
    *
    (f + 0.5);

    let x = cos(ang);

    let y = sin(ang);

    if(x >= 0 && y <= 0){

        return "Q1";
    }

    if(x < 0 && y <= 0){

        return "Q2";
    }

    if(x < 0 && y > 0){

        return "Q3";
    }

    return "Q4";
}

function existeProposicaoNoQuadrante(fatia){

    let quadrante =
    getValorLogicoQuadrante(
        fatia
    );

    for(let id in pontos){

        let q =
        getValorLogicoQuadrante(
            pontos[id].f
        );

        if(q === quadrante){

            return true;
        }
    }

    return false;
}

/* =========================================================
   OPERAÇÕES
========================================================= */

function calcularOperacao(a,b,op){

    switch(op){

        case "AND":
        return a && b;

        case "OR":
        return a || b;

        case "IF":
        return (!a || b);

        case "IFF":
        return a === b;

        case "XOR":
        return a !== b;
    }

    return false;
}

function obterValoresUnarios(id1,fatiaBase){

    let pontoNegado =
    id1.startsWith("¬");

    let valorBase =
    getValorLogicoFatia(
        fatiaBase
    );

    let valorA;
    let valorB;

    if(
        !modoNegacaoManual
        &&
        !pontoNegado
    ){

        valorA = valorBase;
        valorB = valorBase;
    }

    else if(
        !modoNegacaoManual
        &&
        pontoNegado
    ){

        valorA = valorBase;
        valorB = valorBase;
    }

    else if(
        modoNegacaoManual
        &&
        !pontoNegado
    ){

        valorA = valorBase;
        valorB = !valorBase;
    }

    else{

        valorA = valorBase;
        valorB = !valorBase;
    }

    return {

        valorA,
        valorB
    };
}

/* =========================================================
   EXPRESSÃO
========================================================= */

function calcularValorSemanticoExpressao(){

    if(ordemCliques.length === 0){

        return false;
    }

    let id1 =
    ordemCliques[0];

    if(ordemCliques.length === 1){

        let valores =
        obterValoresUnarios(
            id1,
            pontos[id1].f
        );

        let r =
        calcularOperacao(
            valores.valorA,
            valores.valorB,
            operacao
        );

        if(negarGeral){

            r = !r;
        }

        return r;
    }

    let valorA =
    getValorLogicoFatia(
        pontos[id1].f
    );

    if(id1.startsWith("¬")){

        valorA = !valorA;
    }

    let id2 =
    ordemCliques[1];

    let valorB =
    getValorLogicoFatia(
        pontos[id2].f
    );

    if(id2.startsWith("¬")){

        valorB = !valorB;
    }

    let r =
    calcularOperacao(
        valorA,
        valorB,
        operacao
    );

    if(negarGeral){

        r = !r;
    }

    return r;
}

/* =========================================================
   RESULTADO
========================================================= */

function desenharResultado(){

    if(ordemCliques.length < 1){

        return;
    }

    let camadaBase =
    pontos[ordemCliques[0]].c;

    desenharCamada(
        camadaBase,
        false
    );

    if(
        ordemCliques.length >= 2
        &&
        camadaBase > CAMADA_CENTRAL
    ){

        desenharCamada(
            camadaBase - 1,
            true
        );
    }
}

function desenharCamada(
    camada,
    inverterPrimeira
){

    if(camada <= 0){

        return;
    }

    for(let f = 0; f < fatias; f++){

        let r =
        calcularResultadoEstrutural(
            f,
            inverterPrimeira
        );

        fill(
            r
            ?
            color(46,204,113,220)
            :
            color(231,76,60,220)
        );

        noStroke();

        drawCasa(f,camada);
    }
}

function calcularResultadoEstrutural(
    fatiaAtual,
    inverterPrimeira
){

    let id1 =
    ordemCliques[0];

    if(ordemCliques.length === 1){

        let valores =
        obterValoresUnarios(
            id1,
            fatiaAtual
        );

        let r =
        calcularOperacao(
            valores.valorA,
            valores.valorB,
            operacao
        );

        if(negarGeral){

            r = !r;
        }

        return r;
    }

    let id2 =
    ordemCliques[1];

    let valorA =
    getValorLogicoFatia(
        pontos[id1].f
    );

    let valorB =
    getValorLogicoFatia(
        fatiaAtual
    );

    if(id1.startsWith("¬")){

        valorA = !valorA;
    }

    if(id2.startsWith("¬")){

        valorB = !valorB;
    }

    if(inverterPrimeira){

        valorA = !valorA;
    }

    let r =
    calcularOperacao(
        valorA,
        valorB,
        operacao
    );

    if(negarGeral){

        r = !r;
    }

    return r;
}

/* =========================================================
   PREVIEW
========================================================= */

function desenharPreview(){

    if(ordemCliques.length >= 2){

        return;
    }

    if(
        typeof entradaAtiva === "string"
    ){

        for(let id in pontos){

            let nomeBase =
            id.replace("¬","");

            if(nomeBase === entradaAtiva){

                return;
            }
        }
    }

    let mx =
    mouseX - width / 2;

    let my =
    mouseY - height / 2;

    let d =
    dist(mx,my,0,0);

    if(d > raioMax){

        return;
    }

    let camada;

    if(camadaObrigatoria === -1){

        camada =
        ceil(
            d /
            (raioMax / camadas)
        );

    }else{

        camada =
        camadaObrigatoria;
    }

    if(
        camada === CAMADA_CENTRAL
        &&
        ordemCliques.length === 0
    ){

        return;
    }

    let alpha =
    map(
        sin(frameCount * 0.12),
        -1,
        1,
        20,
        120
    );

    noStroke();

    fill(
        125,
        60,
        255,
        alpha
    );

    for(let f = 0; f < fatias; f++){

        if(
            existeProposicaoNoQuadrante(f)
        ){

            continue;
        }

        drawCasa(f,camada);
    }
}

/* =========================================================
   CASA
========================================================= */

function drawCasa(f,c){

    let ang =
    TWO_PI / fatias;

    let a1 =
    ang * f;

    let a2 =
    a1 + ang;

    let r1 =
    (raioMax / camadas)
    *
    (c - 1);

    let r2 =
    (raioMax / camadas)
    *
    c;

    beginShape();

    for(
        let a = a1;
        a <= a2;
        a += 0.01
    ){

        vertex(
            cos(a) * r2,
            sin(a) * r2
        );
    }

    for(
        let a = a2;
        a >= a1;
        a -= 0.01
    ){

        vertex(
            cos(a) * r1,
            sin(a) * r1
        );
    }

    endShape(CLOSE);
}

/* =========================================================
   GRADE
========================================================= */

function desenharGrade(){

    stroke(50);

    strokeWeight(
        isMobile()
        ?
        0.8
        :
        1
    );

    noFill();

    for(let i = 1; i <= camadas; i++){

        ellipse(
            0,
            0,
            (raioMax / camadas)
            *
            i
            *
            2
        );
    }

    for(let i = 0; i < fatias; i++){

        let a =
        TWO_PI / fatias * i;

        line(
            0,
            0,
            cos(a) * raioMax,
            sin(a) * raioMax
        );
    }

    stroke(120);

    strokeWeight(
        isMobile()
        ?
        1.6
        :
        2
    );

    line(-raioMax,0,raioMax,0);

    line(0,-raioMax,0,raioMax);

    fill(255);

    noStroke();

    textStyle(BOLD);

    textSize(
        isMobile()
        ?
        width * 0.08
        :
        width * 0.06
    );

    let off =
    raioMax * 0.84;

    text("V", off,-off);

    text("F",-off,-off);

    text("V",-off, off);

    text("F", off, off);
}

/* =========================================================
   PONTOS
========================================================= */

function desenharPontos(){

    for(let id in pontos){

        let p =
        pontos[id];

        let ang =
        (TWO_PI / fatias)
        *
        (p.f + 0.5);

        let r =
        (raioMax / camadas)
        *
        (p.c - 0.5);

        fill(255);

        noStroke();

        textStyle(BOLD);

        textSize(
            isMobile()
            ?
            width * 0.05
            :
            width * 0.035
        );

        text(
            id,
            cos(ang) * r,
            sin(ang) * r
        );
    }
}

/* =========================================================
   TOUCH / MOUSE
========================================================= */

function mouseMoved(){

    previewMouseX = mouseX;

    previewMouseY = mouseY;
}

function touchMoved(){

    return false;
}

function mousePressed(){

    handleInteracao(
        mouseX,
        mouseY
    );

    return false;
}

function touchStarted(){

    return false;
}

/* =========================================================
   INTERAÇÃO
========================================================= */

function handleInteracao(xIn,yIn){

    let mx =
    xIn - width / 2;

    let my =
    yIn - height / 2;

    let d =
    dist(mx,my,0,0);

    if(d > raioMax || d < 10){

        return;
    }

    let c =
    ceil(
        d /
        (raioMax / camadas)
    );

    if(
        c === CAMADA_CENTRAL
        &&
        ordemCliques.length === 0
    ){

        return;
    }

    let f =
    floor(
        (
            (
                atan2(my,mx)
                +
                TWO_PI
            )
            %
            TWO_PI
        )
        /
        (TWO_PI / fatias)
    );

    if(modoNegacaoManual){

        for(let id in pontos){

            let p =
            pontos[id];

            if(
                p.f === f
                &&
                p.c === c
            ){

                inverterPonto(id);

                atualizarUI();

                return;
            }
        }

        return;
    }

    for(let id in pontos){

        let p =
        pontos[id];

        let nomeBase =
        id.replace("¬","");

        if(
            p.f === f
            &&
            p.c === c
            &&
            nomeBase === entradaAtiva
        ){

            delete pontos[id];

            ordemCliques =
            ordemCliques.filter(
                x => x !== id
            );

            if(ordemCliques.length === 0){

                camadaObrigatoria = -1;
            }

            atualizarUI();

            return;
        }
    }

    for(let id in pontos){

        let nomeBase =
        id.replace("¬","");

        if(nomeBase === entradaAtiva){

            return;
        }
    }

    if(ordemCliques.length === 0){

        camadaObrigatoria = c;
    }

    if(ordemCliques.length === 1){

        if(c !== camadaObrigatoria){

            return;
        }
    }

    if(ordemCliques.length >= 2){

        return;
    }

    if(
        existeProposicaoNoQuadrante(f)
    ){

        return;
    }

    let label =
    entradaAtiva;

    pontos[label] = {f,c};

    ordemCliques.push(label);

    atualizarUI();
}

/* =========================================================
   INVERSÃO
========================================================= */

function inverterPonto(id){

    let p =
    pontos[id];

    if(!p) return;

    delete pontos[id];

    let valorAtual =
    getValorLogicoFatia(
        p.f
    );

    let alvo =
    !valorAtual;

    let novaFatia =
    p.f;

    let encontrou = false;

    for(let i = 1; i <= fatias; i++){

        let direita =
        (p.f + i) % fatias;

        if(
            getValorLogicoFatia(
                direita
            ) === alvo
        ){

            if(
                !existeProposicaoNoQuadrante(
                    direita
                )
            ){

                novaFatia = direita;

                encontrou = true;

                break;
            }
        }

        let esquerda =
        (
            p.f - i + fatias
        )
        %
        fatias;

        if(
            getValorLogicoFatia(
                esquerda
            ) === alvo
        ){

            if(
                !existeProposicaoNoQuadrante(
                    esquerda
                )
            ){

                novaFatia = esquerda;

                encontrou = true;

                break;
            }
        }
    }

    if(!encontrou){

        pontos[id] = p;

        return;
    }

    let novoID =
    id.startsWith("¬")
    ?
    id.substring(1)
    :
    "¬" + id;

    pontos[novoID] = {

        f:novaFatia,

        c:p.c
    };

    let idx =
    ordemCliques.indexOf(id);

    if(idx !== -1){

        ordemCliques[idx] =
        novoID;
    }
}

/* =========================================================
   NEGAÇÃO COMPLETA
========================================================= */

function negarExpressaoInteira(){

    let distribuiuNegacao = false;

    if(operacao === "AND"){

        operacao = "OR";

        [...ordemCliques]
        .forEach(id=>{

            inverterPonto(id);
        });

        distribuiuNegacao = true;
    }

    else if(operacao === "OR"){

        operacao = "AND";

        [...ordemCliques]
        .forEach(id=>{

            inverterPonto(id);
        });

        distribuiuNegacao = true;
    }

    else if(operacao === "IF"){

        operacao = "AND";

        if(ordemCliques[1]){

            inverterPonto(
                ordemCliques[1]
            );
        }

        distribuiuNegacao = true;
    }

    else if(operacao === "IFF"){

        operacao = "XOR";

        distribuiuNegacao = true;
    }

    else if(operacao === "XOR"){

        operacao = "IFF";

        distribuiuNegacao = true;
    }

    if(!distribuiuNegacao){

        negarGeral = !negarGeral;
    }

    atualizarUI();
}

/* =========================================================
   STRING EXPRESSÃO
========================================================= */

function obterStringExpressao(){

    if(ordemCliques.length === 0){

        return "";
    }

    let mapa = {

        AND:"∧",

        OR:"∨",

        IF:"→",

        IFF:"↔",

        XOR:"⊻"
    };

    let p = "";

    let q = "";

    if(ordemCliques.length === 1){

        let id1 =
        ordemCliques[0];

        let pontoNegado =
        id1.startsWith("¬");

        let base =
        pontoNegado
        ?
        id1.substring(1).toLowerCase()
        :
        id1.toLowerCase();

        if(
            !modoNegacaoManual
            &&
            !pontoNegado
        ){

            p = base;
            q = base;
        }

        else if(
            !modoNegacaoManual
            &&
            pontoNegado
        ){

            p = "¬" + base;
            q = "¬" + base;
        }

        else if(
            modoNegacaoManual
            &&
            !pontoNegado
        ){

            p = base;
            q = "¬" + base;
        }

        else {

            p = "¬" + base;
            q = base;
        }

    }else{

        p =
        ordemCliques[0]
        .toLowerCase();

        q =
        ordemCliques[1]
        .toLowerCase();
    }

    let expr =
    `(${p} ${mapa[operacao]} ${q})`;

    if(negarGeral){

        expr = `¬${expr}`;
    }

    return expr;
}

/* =========================================================
   REGISTRO
========================================================= */

function registrarExpressao(){

    if(ordemCliques.length < 1){

        alert(
            "Nenhuma expressão ativa."
        );

        return;
    }

    let expr =
    obterStringExpressao();

    let resultado =
    calcularValorSemanticoExpressao()
    ?
    "V"
    :
    "F";

    let novo = {

        numero:
        historicoResultados.length + 1,

        texto:expr,

        classificacao:resultado
    };

    historicoResultados.push(novo);

    criarPreviewRegistro(
        novo.numero
    );

    let logArea =
    document.getElementById("log-area");

    if(!logArea) return;

    let item =
    document.createElement("div");

    item.className =
    "log-item";

    let cor =
    resultado === "V"
    ?
    "#2ecc71"
    :
    "#e74c3c";

    item.innerHTML =
    `<b>${novo.numero}.</b>
    ${expr}
    =
    <span style="
    color:${cor};
    font-weight:bold;
    ">
    ${resultado}
    </span>`;

    logArea.appendChild(item);

    limparPreviewRegistro();
}

/* =========================================================
   RESIZE
========================================================= */

function windowResized(){

    let canvasSize =
    calcularCanvasSize();

    resizeCanvas(
        canvasSize,
        canvasSize
    );

    raioMax =
    (width / 2) * 0.86;

    aplicarResponsividadeMobile();
}