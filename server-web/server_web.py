import socket
import os
import threading
import json
import gzip # pt tema 3

# dictionar pt tema 2 
tipuri_continut = {
    "html" : "text/html",
    "css" : "text/css",
    "js" : "application/js",
    "png" : "image/png",
    "jpg" : "image/jpg",
    "jpeg" : "image/jpeg",
    "gif" : "image/gif",
    "ico" : "image/x-icon",
    "json" : "application/json",
    "xml" : "application/xml"
}

# functie pt a permite procesarea in paralel ( tema 3 )
def proceseaza_client(clientsocket, address):
    print('#########################################################################')
    print (f'S-a conectat un client: {address}')

    try:
        # se proceseaza cererea si se citeste prima linie de text
        cerere = ''
        linieDeStart = ''

        while True:
            data = clientsocket.recv(1024)
            if not data: break
            cerere = cerere + data.decode()

            print ('S-a citit mesajul: \n---------------------------\n' + cerere + '\n---------------------------')
            pozitie = cerere.find('\r\n')

            if (pozitie > -1):
                linieDeStart = cerere[0:pozitie]
                print ('S-a citit linia de start din cerere: ##### ' + linieDeStart + '#####')
                break

        print ('S-a terminat cititrea.')

        # interpretarea sirului de caractere `linieDeStart`
        parti = linieDeStart.split()
        if len(parti) < 2:
            clientsocket.close()
            return

        metoda = parti[0]
        resursa = parti[1]
        versiune = parti[2]

        if resursa == "/api/utilizatori" and metoda == "POST": #   MERGE si a bagat si in json datele 
            # Extragem corpul JSON din cerere
            header_part, corp_json = cerere.split("\r\n\r\n", 1)
            try:
                nou_utilizator = json.loads(corp_json)
                
                # Calea către fișierul JSON
                dir_curent = os.path.dirname(os.path.abspath(__file__))
                cale_json = os.path.join(dir_curent, "..", "continut", "resurse", "utilizatori.json")
                
                # Citim lista existentă, adăugăm și salvăm
                utilizatori = []
                if os.path.exists(cale_json):
                    with open(cale_json, 'r') as f:
                        utilizatori = json.load(f)
                
                utilizatori.append(nou_utilizator)
                
                with open(cale_json, 'w') as f:
                    json.dump(utilizatori, f, indent=4)
                
                # raspuns de succes scurt
                raspuns = (
                    "HTTP/1.1 200 OK\r\n"
                    "Content-Length: 0\r\n"
                    "Connection: close\r\n\r\n")
                clientsocket.sendall(raspuns.encode('utf-8'))
                return
            except Exception as e:
                print(f"Eroare API: {e}")
                clientsocket.sendall("HTTP/1.1 500 Error\r\n\r\n".encode())
                return


        resursa_curata = resursa.split('?')[0]


        if resursa.startswith('/'):
            resursa = resursa[1:]
        
        if resursa == '': # daca cere doar "/", trimitem index.html
            resursa = 'index.html'
            
        

        # tema 2
        extensie = resursa.split(".")[-1]  # ultimul element

        if extensie in tipuri_continut:
            content_type = tipuri_continut[extensie]
        else:
            content_type = "unknown"
        
        # luam calea 
        director_curent = os.path.dirname(os.path.abspath(__file__))
        cale_fisier = os.path.join(director_curent, "..", "continut", resursa)
        cale_fisier = os.path.abspath(cale_fisier)  # transforma în path absolut
        print("calea este " + cale_fisier)

        try:
            with open(cale_fisier, "rb") as f:
                continut = f.read()
            status = "HTTP/1.1 200 OK\r\n"
        except FileNotFoundError:
            # tema 1 logic: Hello world daca nu exista fisierul
            continut = ("Hello world! - " + resursa).encode('utf-8')
            status = "HTTP/1.1 404 Not Found\r\n"
            content_type = "text/html"

        # tema 3: compresie gzip

        if resursa.startswith("/api/"):
            use_gzip = False
        else:
            use_gzip = True

        continut_comprimat = gzip.compress(continut)

        # tema 2 & 3 - trimiterea raspunsului HTTP
        header = status
        header += "Content-Type: " + content_type + "; charset=utf-8\r\n"
        header += "Content-Length: " + str(len(continut_comprimat)) + "\r\n"
        if use_gzip:
            continut = gzip.compress(continut)
            header += "Content-Encoding: gzip\r\n" # necesar pt tema 3
        else:
            continut = continut
        header += "Connection: close\r\n"
        header += "\r\n"

        # trimitem header ul (encodat) + continutul deja comprimat (care e bytes)
        clientsocket.sendall(header.encode('utf-8') + continut_comprimat)

    except Exception as e:
        print(f"Eroare la procesarea clientului: {e}")
    finally:
        clientsocket.close()
        print ('S-a terminat comunicarea cu clientul.')



# creeaza un server socket
serversocket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

# pt eroarea OSError: [Errno 48] Address already in use
serversocket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)

# specifica ca serverul va rula pe portul 5678
serversocket.bind(('', 5678))

# serverul poate accepta conexiuni
serversocket.listen(5)

print ('Serverul asculta potentiali clienti pe portul 5678.')

while True:
    (clientsocket, address) = serversocket.accept()
    # tema 3 procesare in paralel folosind functia definita mai sus
    threading.Thread(target=proceseaza_client, args=(clientsocket, address)).start()