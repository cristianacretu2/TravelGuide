
function valideazaUtilizator() {
    const userIntrodus = document.getElementById("user").value;
    const parolaIntrodusa = document.getElementById("pass").value;
    const elementRezultat = document.getElementById("rezultat-verificare");

    // cerem fisierul json de la server
    fetch('resurse/utilizatori.json')
        .then(response => response.text()) // primim raspunsul TEXT
        .then(text => { // f1
            // convertim in obiect js
            const utilizatori = JSON.parse(text);
            
            // verificam daca exista contul 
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
        })
        
        .catch(err => {
            console.error("Eroare la citire JSON:", err);
            elementRezultat.innerText = "Eroare la verificarea serverului.";
        });
}