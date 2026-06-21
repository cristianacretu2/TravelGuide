//console.log("CUMPARATURI JS RULEAZA");
//alert("CUMPARATURI JS START");

// clase pt tema 3 lab 8 - storage 

// clasa de baza din care vor fi extinse celelalte 2
class StorageBase {
    save(produs) {
        throw new Error("Metoda save trebuie implementata");
    }

    getAll() {
        throw new Error("Metoda getAll trebuie implementata");
    }
}

// clasa pt localstorage
class LocalStorageStore extends StorageBase {

    save(produs) {
        return new Promise((resolve, reject) => {
            try {
                let produse = JSON.parse(localStorage.getItem("listaCumparaturi")) || [];
                produse.push(produs);
                localStorage.setItem("listaCumparaturi", JSON.stringify(produse));
                resolve(produs);
            } catch (err) {
                reject(err);
            }
        });
    }

    getAll() {
        return JSON.parse(localStorage.getItem("listaCumparaturi")) || [];
    }
}

// clasa pt indexedDB
class IndexedDBStore extends StorageBase {
    constructor() {
        super();
        this.dbName = "CumparaturiDB";
        this.storeName = "produse";
        this.db = null;
    }

    openDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, 1);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName, { keyPath: "id" });
                }
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };

            request.onerror = (e) => reject(e);
        });
    }

    async save(produs) {
        if (!this.db) await this.openDB();

        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, "readwrite");
            const store = tx.objectStore(this.storeName);

            const request = store.put(produs);

            request.onsuccess = () => resolve(produs);
            request.onerror = (e) => reject(e);
        });
    }

    async getAll() {
        if (!this.db) await this.openDB();

        return new Promise((resolve, reject) => {
            const tx = this.db.transaction(this.storeName, "readonly");
            const store = tx.objectStore(this.storeName);

            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = (e) => reject(e);
        });
    }
}

// alegem tipul de storage dorit de utilizator

let storage = new LocalStorageStore(); // default 
 
document.getElementById("storage").addEventListener("change", (e) => {
    if (e.target.value === "local") {
        storage = new LocalStorageStore();
    } else {
        storage = new IndexedDBStore();
    }
});

//alert("sunt in cumparaturi.js");
//console.log("cumapraturi.js");

// initializare worker 
const myWorker = new Worker('./js/worker.js');


// definim clasa produs, in care facem doar constructorul acesteia 
class Produs {

    constructor(id, nume, cantitate, unitate_de_masura) {

        this.id = id;
        this.nume = nume;
        this.cantitate = cantitate;
        this.unitate_de_masura = unitate_de_masura;
    }
}


// cand worker trimite notificare, actualizam lista 
myWorker.onmessage = (e) => {
    console.log("Script principal: Worker a transmis mesaj, trebuie actualizata lista");
    
}

// facem functie pt a salva in localStorage (promises si arrowfunction)

/*const salveazaLista = (produs) => { // f1

    return new Promise ( (resolve, reject) => { // f2

        try {
            // luam lista actuala 
            let produse = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];

            // adaugam produsul nou 
            produse.push(produs);

            // salvam la loc
            localStorage.setItem('listaCumparaturi', JSON.stringify(produse));

            resolve(produs); // trimitem produsul in .then 

        }

        catch(error) {
            reject("eroare la salvare in storage" + error);
        }

    }); // end f2

}; // end f1 */



 /*const afiseazaTabel = () => {
    const corpTabel = document.getElementById('corpTabel');
    const produse = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
    
    corpTabel.innerHTML = ""; // curatam tabelul inainte sa il afisam din nou

    produse.forEach(p => {
        const row = corpTabel.insertRow();
        row.innerHTML = `<td>${p.id}</td><td>${p.nume}</td><td>${p.cantitate}</td><td>${p.unitate_de_masura}</td>`;
    });

}; */

const afiseazaTabel = () => {
    const corpTabel = document.getElementById('corpTabel');
    corpTabel.innerHTML = "";

    storage.getAll().then(produse => {
        produse.forEach(p => {
            const row = corpTabel.insertRow();
            row.innerHTML = `
                <td>${p.id}</td>
                <td>${p.nume}</td>
                <td>${p.cantitate}</td>
                <td>${p.unitate_de_masura}</td>
            `;
        });
    });
};

const adaugaRandInTabel = (produs) => {
    const corpTabel = document.getElementById('corpTabel');

    const row = corpTabel.insertRow();
    row.innerHTML = `
        <td>${produs.id}</td>
        <td>${produs.nume}</td>
        <td>${produs.cantitate}</td>
        <td>${produs.unitate_de_masura}</td>
    `;
};

// evenimentul de submit al formularului 
document.getElementById('formCumparaturi').addEventListener('submit', async (e) => { // f1
    e.preventDefault();

    const nume = document.getElementById('NumeProdus').value;
    const cantitate = document.getElementById('CantitateProdus').value;
    const unitate = document.getElementById('UnitateDeMasura').value;

    // calculam id
    const produseExistente = await storage.getAll();
    const idNou = produseExistente.length + 1;

    const produsNou = new Produs(idNou, nume, cantitate, unitate);

    storage.save(produsNou)
    .then((produsSalvat) => {

        myWorker.postMessage(produsSalvat);
        adaugaRandInTabel(produsSalvat);
        document.getElementById('formCumparaturi').reset();
        
    })
    .catch(console.error);

});

// afisare 
window.addEventListener("DOMContentLoaded", afiseazaTabel);