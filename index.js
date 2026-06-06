const mineflayer = require('mineflayer');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

let bot = null;
let status = 'Offline';

function startBot() {
    if (bot) return;

    status = 'Connecting...';

    bot = mineflayer.createBot({
        host: 'play.leztusasmp.xyz',
        port: 25565,
        username: 'Xacrifizee_',
        auth: 'offline',
        version: false
    });

    bot.on('spawn', () => {
        status = 'Online';
        console.log('Bot joined server');

        setInterval(() => {
            if (!bot || !bot.entity) return;

            bot.setControlState('jump', true);

            setTimeout(() => {
                if (bot) bot.setControlState('jump', false);
            }, 500);
        }, 30000);
    });

    bot.on('end', () => {
        console.log('Disconnected');

        status = 'Offline';
        bot = null;

        setTimeout(() => {
            console.log('Reconnecting...');
            startBot();
        }, 10000);
    });

    bot.on('error', err => {
        console.log(err);
    });
}

app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html>
<head>
<title>AFK Bot Panel</title>
<meta name="viewport" content="width=device-width, initial-scale=1">

<style>
body{
font-family:Arial;
padding:20px;
max-width:600px;
margin:auto;
}

input,button{
width:100%;
padding:12px;
margin-top:8px;
box-sizing:border-box;
}

h1{
text-align:center;
}

.status{
padding:10px;
background:#eee;
margin-bottom:15px;
}
</style>
</head>
<body>

<h1>AFK Bot Panel</h1>

<div class="status">
Status: <span id="status">Loading...</span>
</div>

<button onclick="joinBot()">Join Server</button>
<button onclick="leaveBot()">Leave Server</button>

<h3>Send Chat Message</h3>
<input id="msg" placeholder="Hello world">
<button onclick="sendMsg()">Send Message</button>

<h3>Run Command</h3>
<input id="cmd" placeholder="spawn">
<button onclick="runCmd()">Execute Command</button>

<script>

async function updateStatus(){
    const r = await fetch('/status');
    document.getElementById('status').innerText = await r.text();
}

async function joinBot(){
    const r = await fetch('/join');
    alert(await r.text());
    updateStatus();
}

async function leaveBot(){
    const r = await fetch('/leave');
    alert(await r.text());
    updateStatus();
}

async function sendMsg(){
    const msg = document.getElementById('msg').value;
    const r = await fetch('/say?msg=' + encodeURIComponent(msg));
    alert(await r.text());
}

async function runCmd(){
    const cmd = document.getElementById('cmd').value;
    const r = await fetch('/cmd?command=' + encodeURIComponent(cmd));
    alert(await r.text());
}

updateStatus();
setInterval(updateStatus, 5000);

</script>

</body>
</html>
`);
});

app.get('/status', (req, res) => {
    res.send(status);
});

app.get('/join', (req, res) => {
    if (bot) {
        return res.send('Bot already running.');
    }

    startBot();
    res.send('Joining server...');
});

app.get('/leave', (req, res) => {
    if (!bot) {
        return res.send('Bot already offline.');
    }

    bot.quit();

    bot = null;
    status = 'Offline';

    res.send('Bot disconnected.');
});

app.get('/say', (req, res) => {
    if (!bot) {
        return res.send('Bot not connected.');
    }

    const msg = req.query.msg;

    if (!msg) {
        return res.send('Enter a message.');
    }

    bot.chat(msg);

    res.send('Message sent.');
});

app.get('/cmd', (req, res) => {
    if (!bot) {
        return res.send('Bot not connected.');
    }

    const command = req.query.command;

    if (!command) {
        return res.send('Enter a command.');
    }

    bot.chat('/' + command);

    res.send('Command executed.');
});

app.listen(PORT, () => {
    console.log('Web panel running on port ' + PORT);
});
