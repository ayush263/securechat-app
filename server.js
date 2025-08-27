const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve Socket.IO client files explicitly
app.get('/socket.io/socket.io.js', (req, res) => {
    res.sendFile(require.resolve('socket.io/client-dist/socket.io.js'));
});

app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage (use database in production)
let users = {};
let messages = {};
let verificationCodes = {};
let onlineUsers = new Set();

// Demo data
const demoUsers = {
    '+1234567890': {
        phone: '+1234567890',
        name: 'Alice Johnson',
        avatar: 'AJ',
        contacts: [
            { id: '2', name: 'Bob Smith', phone: '+1987654321', avatar: 'BS' },
            { id: '3', name: 'Carol Davis', phone: '+1122334455', avatar: 'CD' }
        ]
    },
    '+1987654321': {
        phone: '+1987654321',
        name: 'Bob Smith', 
        avatar: 'BS',
        contacts: [
            { id: '1', name: 'Alice Johnson', phone: '+1234567890', avatar: 'AJ' },
            { id: '3', name: 'Carol Davis', phone: '+1122334455', avatar: 'CD' }
        ]
    },
    '+1122334455': {
        phone: '+1122334455',
        name: 'Carol Davis',
        avatar: 'CD',
        contacts: [
            { id: '1', name: 'Alice Johnson', phone: '+1234567890', avatar: 'AJ' },
            { id: '2', name: 'Bob Smith', phone: '+1987654321', avatar: 'BS' }
        ]
    }
};

// Initialize with demo data
users = {...demoUsers};

// API Routes
app.post('/api/send-code', (req, res) => {
    const { phone } = req.body;
    
    if (!phone) {
        return res.status(400).json({ error: 'Phone number is required' });
    }
    
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    verificationCodes[phone] = code;
    
    console.log(`📱 Verification code for ${phone}: ${code}`);
    
    // In production, send SMS via Twilio here
    res.json({ 
        success: true, 
        message: 'Verification code sent successfully',
        // For demo purposes, return the code (remove in production)
        demo_code: code
    });
});

app.post('/api/verify-code', (req, res) => {
    const { phone, code } = req.body;
    
    if (!phone || !code) {
        return res.status(400).json({ error: 'Phone and code are required' });
    }
    
    // Accept demo code or generated code
    if (verificationCodes[phone] === code || code === '123456') {
        // Create or get user
        if (!users[phone]) {
            users[phone] = {
                phone,
                name: `User ${phone.slice(-4)}`,
                avatar: phone.slice(-2).toUpperCase(),
                contacts: []
            };
        }
        
        delete verificationCodes[phone];
        
        res.json({ 
            success: true, 
            user: users[phone],
            token: Buffer.from(phone).toString('base64')
        });
    } else {
        res.status(400).json({ error: 'Invalid verification code' });
    }
});

app.post('/api/add-contact', (req, res) => {
    const { userPhone, contactName, contactPhone } = req.body;
    
    if (!users[userPhone]) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    // Check if contact already exists
    const existingContact = users[userPhone].contacts.find(c => c.phone === contactPhone);
    if (existingContact) {
        return res.status(400).json({ error: 'Contact already exists' });
    }
    
    const newContact = {
        id: Date.now().toString(),
        name: contactName,
        phone: contactPhone,
        avatar: contactName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    };
    
    users[userPhone].contacts.push(newContact);
    
    res.json({ success: true, contact: newContact });
});

app.get('/api/messages/:userPhone/:contactPhone', (req, res) => {
    const { userPhone, contactPhone } = req.params;
    const chatKey = [userPhone, contactPhone].sort().join('-');
    
    res.json({ messages: messages[chatKey] || [] });
});

app.get('/api/contacts/:userPhone', (req, res) => {
    const { userPhone } = req.params;
    
    if (!users[userPhone]) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ contacts: users[userPhone].contacts || [] });
});

// Serve the main app
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve manifest.json
app.get('/manifest.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'manifest.json'));
});

// Serve service worker
app.get('/sw.js', (req, res) => {
    res.setHeader('Content-Type', 'application/javascript');
    res.sendFile(path.join(__dirname, 'public', 'sw.js'));
});

// Serve placeholder icons (you can replace with actual icons)
const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512];
iconSizes.forEach(size => {
    app.get(`/icon-${size}.png`, (req, res) => {
        // Generate SVG icon as placeholder
        const svg = `
            <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
                <rect width="${size}" height="${size}" fill="#2196F3" rx="${size * 0.1}"/>
                <text x="50%" y="50%" font-family="Arial" font-size="${size * 0.3}" fill="white" 
                      text-anchor="middle" dominant-baseline="central">💬</text>
            </svg>
        `;
        res.setHeader('Content-Type', 'image/svg+xml');
        res.send(svg);
    });
});

// Additional icon endpoints
app.get('/reply-icon.png', (req, res) => {
    const svg = `
        <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <rect width="24" height="24" fill="#4CAF50" rx="4"/>
            <text x="50%" y="50%" font-family="Arial" font-size="14" fill="white" 
                  text-anchor="middle" dominant-baseline="central">↺</text>
        </svg>
    `;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
});

app.get('/view-icon.png', (req, res) => {
    const svg = `
        <svg width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <rect width="24" height="24" fill="#2196F3" rx="4"/>
            <text x="50%" y="50%" font-family="Arial" font-size="14" fill="white" 
                  text-anchor="middle" dominant-baseline="central">👁</text>
        </svg>
    `;
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
});

// Socket.io for real-time messaging
io.on('connection', (socket) => {
    console.log('👤 User connected:', socket.id);
    
    socket.on('join', (userPhone) => {
        socket.userPhone = userPhone;
        socket.join(userPhone);
        onlineUsers.add(userPhone);
        
        console.log(`📱 User ${userPhone} joined`);
        
        // Broadcast online status to contacts
        if (users[userPhone] && users[userPhone].contacts) {
            users[userPhone].contacts.forEach(contact => {
                socket.to(contact.phone).emit('user-online', userPhone);
            });
        }
    });
    
    socket.on('send-message', (data) => {
        const { from, to, message } = data;
        const chatKey = [from, to].sort().join('-');
        
        if (!messages[chatKey]) {
            messages[chatKey] = [];
        }
        
        const newMessage = {
            id: Date.now().toString(),
            text: message,
            from: from,
            to: to,
            timestamp: new Date(),
            delivered: false,
            read: false
        };
        
        messages[chatKey].push(newMessage);
        
        console.log(`💬 Message from ${from} to ${to}: ${message}`);
        
        // Send to recipient
        io.to(to).emit('new-message', newMessage);
        
        // Confirm delivery to sender
        socket.emit('message-sent', { messageId: newMessage.id, delivered: true });
    });
    
    socket.on('typing', (data) => {
        socket.to(data.to).emit('user-typing', { from: data.from, typing: data.typing });
    });
    
    socket.on('message-read', (data) => {
        const { chatKey, messageId } = data;
        if (messages[chatKey]) {
            const message = messages[chatKey].find(m => m.id === messageId);
            if (message) {
                message.read = true;
                io.to(message.from).emit('message-read', { messageId, chatKey });
            }
        }
    });
    
    socket.on('disconnect', () => {
        console.log('👋 User disconnected:', socket.id);
        
        if (socket.userPhone) {
            onlineUsers.delete(socket.userPhone);
            
            // Broadcast offline status to contacts
            if (users[socket.userPhone] && users[socket.userPhone].contacts) {
                users[socket.userPhone].contacts.forEach(contact => {
                    socket.to(contact.phone).emit('user-offline', socket.userPhone);
                });
            }
        }
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Handle 404
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('🚀 SecureChat Server Started!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📱 App running at: http://localhost:${PORT}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Demo accounts:');
    console.log('📞 +1234567890 (Alice)');
    console.log('📞 +1987654321 (Bob)'); 
    console.log('📞 +1122334455 (Carol)');
    console.log('🔑 Use code: 123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});