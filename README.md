# English for Brazilians 🧠🇧🇷

A modern, interactive English learning platform designed specifically for Brazilian learners. Built with React, Firebase, and Tailwind CSS.

## ✨ Features

- **🎯 Personalized Learning**: Take a placement test to get customized study plans
- **📚 Daily Practice**: 15-minute daily learning sessions with interactive activities
- **🔥 Progress Tracking**: Monitor your streak, points, and study time
- **🔐 User Authentication**: Secure login/signup with Firebase
- **📱 Responsive Design**: Works perfectly on all devices
- **🌍 Bilingual Support**: Interface in Portuguese with English learning content
- **📊 Learning Analytics**: Track your progress and improvement over time

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd english-for-brazilians
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Firebase**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Get your Firebase config

4. **Configure Firebase**
   - Open `src/firebase/config.js`
   - Replace the placeholder config with your actual Firebase credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "your-sender-id",
     appId: "your-app-id"
   };
   ```

5. **Start the development server**
   ```bash
   npm start
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Header.js       # Navigation header
│   ├── HomePage.js     # Main landing page
│   ├── Login.js        # User authentication
│   ├── Signup.js       # User registration
│   ├── DailyPractice.js # Interactive learning activities
│   ├── PlacementTest.js # English level assessment
│   ├── Resources.js    # Learning materials
│   └── Footer.js       # Site footer
├── contexts/           # React contexts
│   └── AuthContext.js  # Authentication state management
├── firebase/           # Firebase configuration
│   └── config.js       # Firebase setup
├── App.js              # Main app component
└── index.js            # App entry point
```

## 🎨 Key Components

### HomePage
- Welcome message and user onboarding
- Placement test initiation
- Daily learning plan overview
- Progress tracking dashboard

### DailyPractice
- Interactive learning activities
- Timer-based practice sessions
- Progress tracking
- Achievement system

### PlacementTest
- 10-question English assessment
- Level determination (Beginner to Advanced)
- Personalized recommendations
- Progress tracking

### Resources
- Curated learning materials
- Search and filtering
- Learning tips and strategies
- External resource recommendations

## 🔧 Technologies Used

- **Frontend**: React 18, React Router
- **Styling**: Tailwind CSS
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Icons**: Lucide React
- **State Management**: React Context API

## 📱 Features for Brazilian Learners

- **🇧🇷 Portuguese Interface**: Easy navigation in your native language
- **🎯 Cultural Context**: Content adapted for Brazilian learners
- **📚 Bilingual Explanations**: Portuguese translations and explanations
- **🌍 Real-world Examples**: Practical, relevant content for Brazilian context

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Firebase Hosting
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Deploy: `firebase deploy`

## 🔒 Security Features

- Firebase Authentication
- Protected routes
- Secure data storage
- Input validation
- XSS protection

## 📊 Learning Analytics

The platform tracks:
- Daily study streaks
- Total study time
- Points earned
- Activity completion rates
- Progress over time

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Documentation**: Check this README
- **Issues**: Report bugs via GitHub Issues
- **Questions**: Open a discussion on GitHub

## 🎯 Roadmap

- [ ] Mobile app development
- [ ] Advanced analytics dashboard
- [ ] Social learning features
- [ ] AI-powered personalization
- [ ] Offline learning support
- [ ] Integration with external platforms

---

**Made with ❤️ for Brazilian learners**

*Help Brazilians learn English efficiently and enjoyably!*
