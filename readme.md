# 🔒 SecureChat - Signal-Style Messaging App

A modern, real-time chat application built with Node.js, Socket.IO, and vanilla JavaScript. Features phone number authentication, real-time messaging, and a sleek dark UI similar to Signal.

## ✨ Features

- 📱 **Phone Number Authentication** - SMS-style verification system
- 💬 **Real-time Messaging** - Instant message delivery with Socket.IO
- 👥 **Contact Management** - Add and organize your contacts
- 🔄 **Online Status** - See when contacts are online/offline
- ⌨️ **Typing Indicators** - Know when someone is typing
- 📱 **Mobile Responsive** - Works perfectly on all devices
- 🌙 **Dark Theme** - Easy on the eyes
- 🔒 **Secure Design** - Built with privacy in mind

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Project Folder
```bash
mkdir securechat-app
cd securechat-app
```

### Step 2: Create Files
Copy the provided files:
- `package.json` (dependencies)
- `server.js` (backend server)
- Create `public/` folder
- `public/index.html` (frontend app)

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Run the App
```bash
npm start
```

### Step 5: Open Your Browser
Navigate to: `http://localhost:3000`

## 📱 How to Use

### Login
1. Enter any phone number (try: `+1234567890`, `+1987654321`, or `+1122334455`)
2. Use verification code: `123456`
3. You're in!

### Demo Accounts
- **Alice Johnson**: `+1234567890`
- **Bob Smith**: `+1987654321` 
- **Carol Davis**: `+1122334455`

All accounts can use the demo code `123456` to login.

### Features in Action
- **Real-time Chat**: Open multiple browser tabs with different accounts
- **Add Contacts**: Click the `+` button to add new contacts
- **Search**: Use the search bar to find contacts quickly
- **Typing Indicators**: Start typing to see the magic!

## 🛠 File Structure

```
securechat-app/
├── package.json          # Dependencies and scripts
├── server.js             # Backend server with Socket.IO
├── public/
│   └── index.html        # Frontend application
└── README.md             # This file
```

## 🔧 Development

### Run in Development Mode
```bash
npm install -g nodemon
npm run dev
```

### Environment Variables
Create `.env` file for production:
```env
PORT=3000
NODE_ENV=production
TWILIO_ACCOUNT_SID=your_sid_here
TWILIO_AUTH_TOKEN=your_token_here
```

## 🚀 Deployment Options

### Deploy to Railway (Free)
1. Push code to GitHub
2. Connect at [railway.app](https://railway.app)
3. Deploy instantly!

### Deploy to Heroku
```bash
git init
git add .
git commit -m "Initial commit"
heroku create your-app-name
git push heroku main
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

## 🔒 Production Setup

For production use, consider:

### 1. Real SMS Integration
```javascript
// In server.js, uncomment Twilio configuration
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
```

### 2. Database Integration
Replace in-memory storage with MongoDB or PostgreSQL:
```bash
npm install mongoose
# or
npm install pg
```

### 3. Authentication
Add JWT tokens for secure authentication:
```bash
npm install jsonwebtoken
```

### 4. HTTPS/SSL
Use Let's Encrypt or cloud provider SSL certificates.

## 🎨 Customization

### Change Colors
Edit CSS variables in `public/index.html`:
```css
:root {
    --primary-color: #2196F3;
    --secondary-color: #21CBF3;
    --background-dark: #1a1a1a;
    --surface-dark: #2a2a2a;
}
```

### Add Features
- Voice messages
- File sharing
- Group chats
- Message encryption
- Push notifications

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm start
```

### Socket.IO Connection Issues
- Check firewall settings
- Ensure port 3000 is open
- Try different browser

### Messages Not Sending
- Check browser console for errors
- Verify server is running
- Check network connection

## 📞 Support

Having issues? Try these steps:
1. Refresh the browser
2. Check browser console (F12)
3. Restart the server
4. Clear browser cache

## 🎯 Next Steps

Ready to make it production-ready?

1. **Add Database**: Store users, messages, contacts
2. **Real SMS**: Integrate Twilio for actual SMS verification
3. **Push Notifications**: Notify users of new messages
4. **File Sharing**: Allow photo/document sharing
5. **Group Chats**: Support multiple users in one chat
6. **Voice/Video**: Add calling features
7. **Desktop App**: Wrap in Electron

## 📋 API Endpoints

- `POST /api/send-code` - Send verification code
- `POST /api/verify-code` - Verify phone number
- `POST /api/add-contact` - Add new contact
- `GET /api/messages/:phone/:contact` - Get chat messages
- `GET /api/contacts/:phone` - Get user contacts

## 🔌 Socket Events

- `join` - User joins with phone number
- `send-message` - Send message to contact
- `new-message` - Receive new message
- `typing` - Typing indicator
- `user-online/offline` - Online status updates

---

**Built with ❤️ for secure, private messaging**

*This is a demo application. For production use, implement proper security measures, database storage, and SMS integration.*