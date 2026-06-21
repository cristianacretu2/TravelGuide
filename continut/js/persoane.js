
//alert("sunt in persoane.js")

function incarcaPersoane() {
    // se face cerere ajax pt fisierul xml
    fetch('resurse/persoane.xml')
        .then(response => {
            if (!response.ok) throw new Error("Nu s-a putut incarca XML-ul");
            return response.text();
        })
        .then(str => {
            // parsam stringul primit intr un document xml
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(str, "text/xml");
            
            // extragem datele
            const persoane = xmlDoc.getElementsByTagName("persoana");
            
            // construim tabelul 
            let tabelHTML = `
                <table class="tabel-persoane">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nume Complet</th>
                            <th>Vârstă</th>
                            <th>Adresă Completă</th>
                            <th>Engleză</th>
                            <th>Email</th>
                            <th>Telefon</th>
                        </tr>
                    </thead>
                    <tbody>`;

            // parcurgem lista de persoane
            for (let i = 0; i < persoane.length; i++) {
                const p = persoane[i];

                // extragerea datelor 
                const id = p.getAttribute("id");
                const nume = p.getElementsByTagName("nume")[0].textContent;
                const prenume = p.getElementsByTagName("prenume")[0].textContent;
                const varsta = p.getElementsByTagName("varsta")[0].textContent;
                const nivel = p.getElementsByTagName("nivel_engleza")[0].textContent;
                const email = p.getElementsByTagName("email")[0].textContent;
                const tel = p.getElementsByTagName("numar_telefon")[0].textContent;

                // extragerea datelor din adresa 
                const adresaNode = p.getElementsByTagName("adresa")[0];
                const strada = adresaNode.getElementsByTagName("strada")[0].textContent;
                const nr = adresaNode.getElementsByTagName("numar")[0].textContent;
                const oras = adresaNode.getElementsByTagName("localitate")[0].textContent;
                const judet = adresaNode.getElementsByTagName("judet")[0].textContent;

                const adresaCompleta = `Str. ${strada}, Nr. ${nr}, ${oras} (${judet})`;

                // rand nou 
                tabelHTML += `
                    <tr>
                        <td>${id}</td>
                        <td>${nume} ${prenume}</td>
                        <td>${varsta}</td>
                        <td>${adresaCompleta}</td>
                        <td>${nivel}</td>
                        <td><a href="mailto:${email}">${email}</a></td>
                        <td>${tel}</td>
                    </tr>`;
            }

            tabelHTML += `</tbody></table>`;

            // afisare tabel in continut 
            document.getElementById("continut").innerHTML = tabelHTML;
        })
        .catch(err => {
            console.error(err);
            document.getElementById("continut").innerHTML = "Eroare la procesarea listei de persoane.";
        });
}

// tema 3 - lab 7 - punctul c 

function valideazaUtilizator() {
    const userIntrodus = document.getElementById("user").value;
    const parolaIntrodusa = document.getElementById("pass").value;
    const elementRezultat = document.getElementById("rezultat-verificare");

    // pasul 1 cerem fisierul json de la server
    fetch('resurse/utilizatori.json')
        .then(response => response.text()) // primim raspunsul ca text
        .then(text => {
            // pasul 2 convertim textul în obiect js JSON.parse
            const utilizatori = JSON.parse(text);
            
            // pasul 3 cautam perechea parola - user 
            let gasit = false;
            for (let u of utilizatori) {
                if (u.utilizator === userIntrodus && u.parola === parolaIntrodusa) {
                    gasit = true;
                    break;
                }
            }

            // afisam rezultatul 
            if (gasit) {
                elementRezultat.innerText = "Utilizator și parolă corecte!";
                elementRezultat.style.color = "green";
            } else {
                elementRezultat.innerText = "Utilizator sau parolă incorectă.";
                elementRezultat.style.color = "red";
            }

            // verificare
            console.log("a trecut de mesaj ");
        })
        .catch(err => {
            console.error("Eroare la citire JSON:", err);
            elementRezultat.innerText = "Eroare la verificarea serverului.";
        });
}

// tema 3 - lab 7 - punctul d 

function inregistreazaUtilizator() {
    // luam datele din formular, doar cele care ne intereseaza 
    const nume = document.getElementById("NumeUtilizator").value;
    const pass = document.getElementById("Parola").value;

    const dateUtilizator = {
        utilizator: nume,
        parola: pass
    };

    // facem cererea post 
    fetch('/api/utilizatori', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dateUtilizator) // trimitem sub forma de text json 
    })
    .then(response => {
        if (response.ok) {
            alert("Înregistrare reușită!");
        }
    });
}