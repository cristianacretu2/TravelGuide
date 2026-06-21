
self.onmessage = function(e) {
    // notificarea primita de la scriptul principal
    console.log("Worker: Am primit un nou produs pentru lista!", e.data);

    //notifica scriptul care  -a creat -> trimite datele inapoi 
    self.postMessage(e.data);
};
