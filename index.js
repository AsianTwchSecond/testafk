const mineflayer = require('mineflayer');
const express = require('express');

const app = express();

let bot;

function createBot() {
    bot = mineflayer.createBot({
        host: 'play.leztusasmp.xyz',
        port: 25565,
        username: 'Xacrifizee_',
        auth: 'offline',
        version: false
    });

    bot.on('spawn', () => {
        console.log('Bot joined server');

        setInterval(() => {
            if (!bot.entity) return;

            bot.setControlState('jump', true);

            setTimeout(() => {
                bot.setControlState('jump', false);
            }, 500);

        }, 30000);

        setInterval(() => {
            if (!bot.entity) return;

            const yaw = bot.entity.yaw + Math.PI / 2;
            bot.look(yaw, 0, true);

        }, 60000);
    });

    bot.on('chat', (username, message) => {
        if (username === bot.username) return;

        console.log(`[CHAT] ${username}: ${message}`);
    });

    bot.on('kicked', (reason) => {
        console.log('Kicked:', reason);
    });

    bot.on('error', (err) => {
        console.log('Error:', err);
    });

    bot.on('end', () => {
        console.log('Disconnected. Reconnecting in 10 seconds...');
        setTimeout(createBot, 10000);
    });
}

createBot();

app.get('/', (req, res) => {
    res.send('AFK Bot Online');
});

app.get('/say', (req, res) => {
    const msg = req.query.msg;

    if (!msg) {
        return res.send('Missing msg parameter');
    }

    bot.chat(msg);
    res.send('Message sent');
});

app.get('/cmd', (req, res) => {
    const cmd = req.query.command;

    if (!cmd) {
        return res.send('Missing command parameter');
    }

    bot.chat('/' + cmd);
    res.send('Command executed');
});

app.get('/players', (req, res) => {
    res.json(Object.keys(bot.players));
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Web panel running on ${PORT}`);
});
