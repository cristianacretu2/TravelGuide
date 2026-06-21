// value ot a lua valoarea ca input
// img fara paranteze , apeleaza cand e eventul declansat
// daca e cu paranteze apeleaza atunci fara sa fie eventula declansat

function insereazaRand() {
    const tabel = document.getElementById("tabelTravel");
    const tbody = tabel.getElementsByTagName('tbody')[0];
    const pozitie = parseInt(document.getElementById("insertPos").value);
    const culoare = document.getElementById("tableColor").value;
    const textUtilizator = document.getElementById("cellText").value || "Rand Nou";

    // cream un rand nou, tr
    const randNou = document.createElement("tr");

    // aflam nr de coloane
    const capTabel = tabel.getElementsByTagName('thead')[0];
    const nrColoane = capTabel.getElementsByTagName('tr')[0].getElementsByTagName('th').length;

    // facem coloanele, td
    for (let i = 0; i < nrColoane; i++) {
        const celulaNoua = document.createElement("td");
        celulaNoua.innerText = textUtilizator;
        
        // stil 
        celulaNoua.style.backgroundColor = culoare;
        celulaNoua.style.padding = "10px";
        celulaNoua.contentEditable = "true"; // ca sa poti sa modifici continutul din celula 

        // adaugam celula
        randNou.appendChild(celulaNoua);
    } // avem randul complet

    // adaugam tot randul 
    const randuriExistente = tbody.getElementsByTagName("tr");
    if (pozitie >= randuriExistente.length) {
        tbody.appendChild(randNou);
    } else {
        // navigam intre randuri pt a insera pe pozitia dorita
        tbody.insertBefore(randNou, randuriExistente[pozitie]);
    }
}

function insereazaColoana() {
    const tabel = document.getElementById("tabelTravel");
    const pozitie = parseInt(document.getElementById("insertPos").value);
    const culoare = document.getElementById("tableColor").value;
    const textUtilizator = document.getElementById("cellText").value || "Coloana";

    const toateRandurile = tabel.getElementsByTagName("tr");

    for (let i = 0; i < toateRandurile.length; i++) {
        // daca rnadul e în thead, facem th, altfel td
        const tipCelula = (toateRandurile[i].parentNode.tagName === "THEAD") ? "th" : "td";
        const celulaNoua = document.createElement(tipCelula);
        
        celulaNoua.innerText = textUtilizator;
        celulaNoua.style.backgroundColor = culoare;
        celulaNoua.style.padding = "10px";
        celulaNoua.contentEditable = "true";

        // navigam printre randuri 
        const celuleExistente = toateRandurile[i].getElementsByTagName(tipCelula);
        
        if (pozitie >= celuleExistente.length) {
            toateRandurile[i].appendChild(celulaNoua);
        } else {
            toateRandurile[i].insertBefore(celulaNoua, celuleExistente[pozitie]);
        }
    }
}

let firstPoint = null;

// desenam fundalul si textul 
function drawCanvasBackground() {
    const canvas = document.getElementById('travelCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = "#F0E6F2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "20px Segoe UI";
    ctx.fillStyle = "#61368D";
    
}

function setupCanvasEvents() {
    const canvas = document.getElementById('travelCanvas');
    if (!canvas || canvas.dataset.eventsSet === "true") return; // verificare 
    

    const ctx = canvas.getContext('2d');

    canvas.addEventListener('mousedown', function(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (!firstPoint) {
            firstPoint = { x: x, y: y };
            ctx.fillStyle = "#61368D";
            ctx.fillRect(x - 2, y - 2, 4, 4);
        } else {
            const strokeColor = document.getElementById('colorStroke').value;
            const fillColor = document.getElementById('colorFill').value;

            ctx.strokeStyle = strokeColor;
            ctx.fillStyle = fillColor;
            ctx.lineWidth = 2;

            const width = x - firstPoint.x;
            const height = y - firstPoint.y;

            ctx.beginPath();
            ctx.rect(firstPoint.x, firstPoint.y, width, height);
            ctx.fill();
            ctx.stroke();

            firstPoint = null; // resetam punctul pt urmatorul dreptunghi 
        }
    });

    // marcam ca evenimentele au fost setate
    canvas.dataset.eventsSet = "true";
}

function clearCanvas() {
    const canvas = document.getElementById('travelCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        firstPoint = null; // resetam punctul 
        drawCanvasBackground();
    }
}

let url = window.location.origin;
let loc = window.navigator.geolocation;
let b_name = window.navigator.appName;
let b_version = window.navigator.userAgent;
let os = window.navigator.appVersion;

function InitPage() {

    function actualizeazaTimpul() {
        const dateEl = document.getElementById("current_date");
        if (dateEl) {
            dateEl.innerHTML = "Data si ora curenta sunt " + new Date();
        }
    }

    actualizeazaTimpul();
    setInterval(actualizeazaTimpul, 1000);


    const dateEl = document.getElementById("current_date");
    if (dateEl) {
        dateEl.innerHTML = "Data si ora curenta sunt " + new Date();
    }

    const url = document.getElementById("current_url");
    if (url){
        url.innerHTML = "Adresa URL este " + window.location.href;
    }

    const loc = document.getElementById("location");
    if (loc) {
        loc.innerHTML = "Locatia este " + window.location.hostname;
    }
    
    const b_name = document.getElementById("browser_name");
    if (b_name) {
        b_name.innerHTML = "Numele browserului este " + navigator.appName;
    }

    const b_version = document.getElementById("browser_version");
    if (b_version) {
        b_version.innerHTML = "Versiunea browserului este " + navigator.appVersion;
    }
    
    const os = document.getElementById("operating_system");
    if (os) {
        os.innerHTML = "sistemul de operare este " + navigator.platform;
    }
    

    drawCanvasBackground();
    setupCanvasEvents();

}

window.addEventListener("load", InitPage); // daca initpage era cu () atunci s ar fi apelat chiar daca evenimentul load nu s ar fi declansat
