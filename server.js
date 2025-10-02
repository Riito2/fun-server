const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static('public'));

// Main page
app.get('/', (req,res) => res.sendFile(__dirname + '/public/index.html'));

// Players data
let players = {};

io.on('connection', socket => {
    console.log("New player connected:", socket.id);
    players[socket.id] = { name: "Player" + Math.floor(Math.random()*1000), points:0 };
    
    // Send updated players to all
    io.emit('players', players);

    // Change username
    socket.on('changeName', newName => {
        if(newName.trim() !== '') {
            players[socket.id].name = newName.trim();
            io.emit('players', players);
        }
    });

    // Add point
    socket.on('addPoint', ()=>{
        players[socket.id].points += 1;
        io.emit('players', players);
    });

    // Chat
    socket.on('chatMessage', msg => {
        const name = players[socket.id]?.name || 'Player';
        io.emit('chatMessage', `${name}: ${msg}`);
    });

    // Disconnect
    socket.on('disconnect', ()=>{
        delete players[socket.id];
        io.emit('players', players);
    });
});

http.listen(PORT, ()=>console.log(`Server running on port ${PORT}`));
