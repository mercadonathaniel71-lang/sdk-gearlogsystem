# Anonang National High School - Digital Logbook

A professional QR-based library management system for Anonang National High School. Students can borrow and return books by scanning QR codes. Staff can manage books, view transactions, and monitor all student accounts.

## Features

- **Student Registration**: Create account with LRN, full name, username, password, grade & section
- **Student Login**: Username + password (no Google required)
- **Staff Login**: Secure admin panel
- **QR Code Generation**: Auto-generated for each book
- **QR Scanner**: Built-in camera scanner for borrow/return
- **Real-time Tracking**: Live book status and transaction history
- **Student Records**: View all registered students with their details
- **Transaction Logbook**: Complete borrow/return history
- **Offline Support**: Firebase persistence enabled
- **Responsive Design**: Works on phones, tablets, and computers

## Demo Accounts

### Staff (Admin)
- **Username**: `staff`
- **Password**: `anonangnationalhighschool`

### Student
- Students create their own accounts via the "Gumawa ng Account" button

## Setup Instructions

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Name it: `anonang-nhs-logbook`
4. Disable Google Analytics (optional)
5. Click "Create Project"

### 2. Get Firebase Config

1. Click the **Gear icon** → **Project Settings**
2. Under "Your apps", click **</>** (Web)
3. Register app name: `Anonang NHS Logbook`
4. Copy the `firebaseConfig` object
5. Paste it into `firebase-config.js`, replacing the placeholder values

### 3. Enable Authentication

1. Go to **Build** → **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** provider:
   - Toggle to "Enabled"
   - Save

### 4. Create Firestore Database

1. Go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Choose **Start in test mode** (or use production rules below)
4. Select location: `asia-southeast1` (Singapore - closest to Philippines)
5. Click **Enable**

### 5. Set Security Rules

1. Go to **Firestore Database** → **Rules**
2. Replace with the contents of `firestore.rules`
3. Click **Publish**

### 6. Create Firestore Indexes

1. Go to **Firestore Database** → **Indexes**
2. Click **Add Index** for each index in `firestore.indexes.json`:

**Collection: transactions**
- Fields: `studentId` (Ascending), `timestamp` (Descending)
- Scope: Collection

**Collection: transactions**
- Fields: `timestamp` (Descending)
- Scope: Collection

**Collection: books**
- Fields: `createdAt` (Descending)
- Scope: Collection

**Collection: users**
- Fields: `role` (Ascending), `createdAt` (Descending)
- Scope: Collection

### 7. Deploy to GitHub Pages

1. Create a new GitHub repository
2. Upload all files from this folder to the repository
3. Go to **Settings** → **Pages**
4. Source: **Deploy from a branch**
5. Branch: **main** / **(root)**
6. Click **Save**
7. Wait 1-2 minutes, then visit the URL shown

**Important**: GitHub Pages requires HTTPS for camera access. The URL will be `https://yourusername.github.io/reponame/`

## File Structure

```
anonang-logbook/
├── index.html              # Main application
├── style.css               # Styles (school theme)
├── app.js                  # Application logic
├── firebase-config.js      # Firebase config (UPDATE THIS!)
├── firestore.rules         # Database security rules
├── firestore.indexes.json  # Database indexes
└── README.md               # This file
```

## How Students Use It

1. Open the website on their phone
2. Click "Gumawa ng Account" (Create Account)
3. Fill in: LRN, Full Name, Username, Password, Grade, Section
4. Login with their username and password
5. Click "I-scan ang QR Code"
6. Point camera at book's QR code
7. Click "Hiramin ang Libro" (Borrow) or "Ibalik ang Libro" (Return)

## How Staff Use It

1. Login with username `staff` and password `anonangnationalhighschool`
2. View dashboard stats (total books, borrowed, available, transactions, students)
3. Add new books - system auto-generates QR code
4. Download and print QR codes to paste on books
5. View all registered students
6. View complete transaction logbook
7. Delete books if needed

## QR Code Workflow

1. Staff adds book → System generates unique QR code
2. Staff downloads/prints QR → Pastes on physical book
3. Student scans QR → System identifies book
4. Student borrows/returns → System updates status and logs transaction

## Troubleshooting

**Camera not working?**
- Must use HTTPS (GitHub Pages provides this)
- Allow camera permissions when prompted
- Use Chrome or Safari on mobile
- On iPhone, use Safari (not Chrome)

**"Permission Denied" errors?**
- Check Firestore rules are published
- Make sure user is logged in
- Verify the user document exists in Firestore

**Student can't create account?**
- Username must be unique (letters, numbers, underscore only)
- LRN must be exactly 12 digits
- Password must be at least 6 characters

## Customization

### Change School Name
Edit `index.html` and search for "Anonang National High School" - replace with your school name.

### Change Colors
Edit `style.css` and modify the CSS variables:
```css
:root {
    --school-blue: #1a3a5c;      /* Main color */
    --school-gold: #c9a227;      /* Accent color */
}
```

### Change Admin Password
1. Login as staff
2. Go to Firebase Console → Authentication
3. Find the staff account
4. Click the 3 dots → Reset password
5. Enter new password

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Firebase (Authentication + Firestore)
- **QR Generation**: QRCode.js
- **QR Scanning**: html5-qrcode
- **Icons**: Font Awesome 6
- **Hosting**: GitHub Pages (free)

## License

Free to use for educational purposes.

---
**Anonang National High School**
Digital Library Logbook System
