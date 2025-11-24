# SpeakUp - Where Kenyan Gen Z Speaks Freely

A modern, full-stack social platform designed for Kenyan Gen Z to engage in anonymous discussions, create polls, and participate in daily competitions.

## 🎨 Visual Identity

- **Primary Purple**: #6C63FF
- **Secondary Pink**: #FF6584
- **Accent Teal**: #00BFA6
- **Dark Gradient Background**: #0F0F1E to #080811

## ✨ Features

- 🎭 **Anonymous Posting**: Share thoughts without revealing your identity
- 📊 **Live Polls**: Create and vote on polls with real-time results
- 🏆 **Daily Competition**: Polls compete for daily visibility based on engagement
- 🌐 **Zones**: Topic-based communities (Politics, Tech, Sports, etc.)
- 💬 **Comments & Discussions**: Nested comments with likes
- 👤 **User Profiles**: Customizable profiles with stats and achievements
- 🔔 **Notifications**: Stay updated on interactions
- 📱 **Mobile-First Design**: Responsive across all devices
- 🌙 **Dark/Light Theme**: Toggle between themes
- 🛡️ **Safe Community**: 24/7 moderation and reporting system

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js**: Server framework
- **MongoDB** + **Mongoose**: Database
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

### Frontend
- **HTML5** + **CSS3**: Structure and styling
- **Vanilla JavaScript**: Client-side logic
- **Glass-morphism UI**: Modern design aesthetic
- **Custom CSS Variables**: Easy theming

## 📁 Project Structure

```
speakup/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Zone.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── zones.js
│   │   ├── comments.js
│   │   └── polls.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validators.js
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── api.js
│   │   └── utils.js
│   ├── pages/
│   │   ├── signup.html
│   │   ├── login.html
│   │   ├── home.html
│   │   ├── profile.html
│   │   ├── zone.html
│   │   ├── explore.html
│   │   ├── create_poll.html
│   │   ├── settings.html
│   │   └── daily-competition.html
│   └── index.html
├── .env
├── .gitignore
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd speakup
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/speakup
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:5000
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod

   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env with your connection string
   ```

5. **Run the application**
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

6. **Access the application**
   ```
   Open your browser and navigate to: http://localhost:5000
   ```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/signup
Content-Type: application/json

{
  "username": "string",
  "email": "string",
  "phone": "string",
  "password": "string",
  "ageGroup": "18-24",
  "interests": ["Tech", "Politics", "Sports"]
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "email/username/phone",
  "password": "string"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Posts Endpoints

#### Get All Posts
```http
GET /api/posts?zone=<zoneId>&type=poll&sort=popular&limit=20&page=1
```

#### Get User Feed
```http
GET /api/posts/feed?page=1
Authorization: Bearer <token>
```

#### Create Post
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "string",
  "content": "string",
  "type": "poll",
  "zone": "zoneId",
  "pollOptions": [
    { "text": "Option 1" },
    { "text": "Option 2" }
  ]
}
```

#### Vote on Poll
```http
POST /api/posts/:id/vote
Authorization: Bearer <token>
Content-Type: application/json

{
  "optionIndex": 0
}
```

### Zones Endpoints

#### Get All Zones
```http
GET /api/zones?featured=true&search=keyword
```

#### Join Zone
```http
POST /api/zones/:id/join
Authorization: Bearer <token>
```

### Comments Endpoints

#### Get Post Comments
```http
GET /api/comments/post/:postId
```

#### Create Comment
```http
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "post": "postId",
  "content": "string",
  "parentComment": "commentId" // optional, for replies
}
```

## 🎯 User Flow

1. **Landing Page**: User sees features and stats
2. **Sign Up**: Multi-step form (Basic Info → Interests → Review)
3. **Login**: Existing users access their accounts
4. **Home Feed**: Personalized feed based on interests and zones
5. **Explore**: Discover zones and trending topics
6. **Create**: Post discussions or polls
7. **Engage**: Vote, comment, like, and share
8. **Profile**: View stats, achievements, and activity
9. **Settings**: Customize preferences and privacy

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Input validation and sanitization
- CORS protection
- Rate limiting (recommended for production)
- Content moderation system
- User blocking and reporting

## 🌐 Deployment

### Environment Setup
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<strong-random-string>
```

### Production Considerations
- Use a process manager (PM2)
- Set up reverse proxy (Nginx)
- Enable HTTPS
- Configure MongoDB Atlas
- Set up logging and monitoring
- Implement rate limiting
- Enable compression
- Set up backups

### Deploy with PM2
```bash
npm install -g pm2
pm2 start backend/server.js --name speakup
pm2 save
pm2 startup
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run linter
npm run lint
```

## 📱 Mobile App

The web application is fully responsive and works as a Progressive Web App (PWA). For native mobile apps, the API is ready to be consumed by:
- React Native
- Flutter
- Native iOS/Android

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Built for Kenyan Gen Z by passionate developers.

## 🐛 Issues & Support

For bugs, feature requests, or support:
- Open an issue on GitHub
- Email: support@speakup.ke

## 🎉 Acknowledgments

- Kenyan Gen Z community for inspiration
- Open source community for amazing tools
- All contributors and testers

---

**Made with ❤️ for Kenya's Gen Z**
