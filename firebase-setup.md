# 🔥 Firebase Setup Guide

## ✅ **What's Already Working**
- ✅ Firebase project created: `learning-english-jao`
- ✅ Web app configured with correct API keys
- ✅ Google Authentication enabled in code
- ✅ Firestore Database ready to use

## 🔧 **What You Need to Enable in Firebase Console**

### **1. Enable Authentication**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `learning-english-jao`
3. Click **Authentication** → **Sign-in method**
4. Enable **Email/Password** provider
5. Enable **Google** provider (add your support email)

### **2. Create Firestore Database**
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select location: `southamerica-east1` (closest to Brazil)

### **3. Set Firestore Security Rules**
In Firestore → Rules, replace with:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /resources/{resourceId} {
      allow read: if request.auth != null;
    }
    match /progress/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🚀 **Test Your App**

1. **Start the development server:**
   ```bash
   npm start
   ```

2. **Test user registration:**
   - Go to `/signup`
   - Create account with email/password
   - Or use Google signup

3. **Test user login:**
   - Go to `/login`
   - Sign in with created account
   - Or use Google login

4. **Test placement test:**
   - Take the mini placement test
   - Check if results are saved

## 🔍 **Troubleshooting**

### **"Missing or insufficient permissions" Error**
- ✅ Enable Firestore Database
- ✅ Set security rules to "test mode" or use rules above
- ✅ Make sure Authentication is enabled

### **Google Login Not Working**
- ✅ Enable Google provider in Authentication
- ✅ Add support email in Google provider settings
- ✅ Check browser console for errors

### **User Data Not Saving**
- ✅ Check Firestore Database is created
- ✅ Verify security rules allow user write access
- ✅ Check browser console for Firestore errors

## 📱 **Your App Features**
- ✅ User authentication (email/password + Google)
- ✅ Mini placement test (10 questions)
- ✅ Daily practice activities
- ✅ Progress tracking
- ✅ User level determination
- ✅ Responsive design for mobile/desktop

## 🎯 **Next Steps**
1. Test the app with `npm start`
2. Create a test user account
3. Take the placement test
4. Check if data saves in Firestore
5. Customize content or add more features

Your English learning website is ready to use! 🎉


