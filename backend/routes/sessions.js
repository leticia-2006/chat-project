const express = require('express');
const router = express.Router();
const db = require('../db');
//const { getIO } = require('../socket');
//const io = getIO();
// All sessions
router.get('/all', async (req, res) => {
    try {
        console.log('Fetching all sessions...');
        const [rows] = await db.query('SELECT * FROM clients');
        console.log('Rows:', rows);
        res.json(rows);
    } catch (err) {
        console.error('Error in /all route:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Group sessions
router.get('/group', async (req, res) => {
    try {
        console.log('Fetching group sessions...');
        const [rows] = await db.query('SELECT * FROM clients WHERE group_id=1');
        console.log('Group Rows:', rows);
        res.json(rows);
    } catch (err) {
        console.error('Error in /group route:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Unread sessions
router.get('/unread', async (req, res) => {
    try {
        console.log('Fetching unread sessions...');
        const [rows] = await db.query("SELECT * FROM clients WHERE status='unread'");
        console.log('Unread Rows:', rows);
        res.json(rows);
    } catch (err) {
        console.error('Error in /unread route:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Unreplied sessions
router.get('/unreplied', async (req, res) => {
    try {
        console.log('Fetching unreplied sessions...');
        const [rows] = await db.query("SELECT * FROM clients WHERE status='unreplied'");
        console.log('Unreplied Rows:', rows);
        res.json(rows);
    } catch (err) {
        console.error('Error in /unreplied route:', err);
        res.status(500).json({ message: 'Server error' });
    }
});
router.post('/add-tag', async (req, res) => {
    const { clientId, tag } = req.body;
    try {
        await db.query('INSERT INTO client_tags (client_id, tag) VALUES (?, ?)', [clientId, tag]);
        res.json({ message: 'Tag added successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// إضافة Note
router.post('/add-note', async (req, res) => {
    const { clientId, note } = req.body;
    try {
        await db.query('INSERT INTO client_notes (client_id, note) VALUES (?, ?)', [clientId, note]);
        res.json({ message: 'Note added successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// جلب Tags و Notes لكل عميل
router.get('/:clientId/details', async (req, res) => {
    const { clientId } = req.params;
    try {
        const [tags] = await db.query('SELECT tag FROM client_tags WHERE client_id = ?', [clientId]);
        const [notes] = await db.query('SELECT note FROM client_notes WHERE client_id = ?', [clientId]);
        res.json({ tags: tags.map(t => t.tag), notes: notes.map(n => n.note) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


router.post('/send-message', async (req, res) => {
    const { clientId, message } = req.body;

    try {
        // كود إرسال الرسالة أو حفظها في قاعدة البيانات
        await db.query("INSERT INTO messages (client_id, content) VALUES (?, ?)", [clientId, message]);
        await db.query('UPDATE clients SET messages_sent= messages_sent + 1 WHERE id =?',[clientId]);
        const [client] = await db.query('SELECT * FROM clients WHERE id = ?', [clientId]);
        if (client[0].messages_sent >= 3 && client[0].group_id === 1) {
        await db.query('UPDATE clients SET group_id = 2 WHERE id = ?', [clientId]);
        console.log(`Client ${client[0].name} moved to Group 2`);
       }
     // إرسال إشعار لجميع المتصلين بالـ Socket.IO
    
  //   io.emit('new_message', { clientId, message });
    res.json({ success: true, message: "Message sent" });
    } catch (err) {
        console.error('Error in /send-message:', err);
        res.status(500).json({ message: 'Server error' });
    }
});
module.exports = router;