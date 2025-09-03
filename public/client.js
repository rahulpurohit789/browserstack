const socket = new WebSocket('ws://localhost:3000');

socket.onopen = function (event) {
    console.log('WebSocket is open now.');
}

socket.onmessage = (message) =>{
    const logview = document.getElementById('logview');
    logview.textContent += message.data + '\n';
    logview.scrollTop = logview.scrollHeight;
};


socket.onclose =  function (event){
    console.log('WebSocket is closed now.');
    
}