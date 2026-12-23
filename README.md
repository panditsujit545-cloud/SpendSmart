# SpendSmart 💰

### Take control of your money, one transaction at a time.

**SpendSmart** is a full-stack personal expense tracker designed to make managing everyday finances simpler, smarter, and more organized.

The idea behind this project was simple: create one place where users can track their income and expenses, manage budgets, and understand where their money goes — without dealing with a complicated interface.

I built SpendSmart using JavaScript, Node.js, Express.js, and MongoDB, focusing on practical functionality, secure authentication, and a responsive user experience.

## 🌐 Live Demo

**Try SpendSmart:** https://spendsmart-frontend-omvs.onrender.com

## ✨ Features

- **Track Transactions** – Add, edit, delete, and manage income and expenses.
- **Financial Dashboard** – View total income, expenses, and available balance.
- **Budget Management** – Set budgets and monitor your spending.
- **Financial Reports** – Visualize transaction data using interactive charts and export reports in CSV and PDF formats.
- **Profile Management** – Update account details and profile picture.
- **Password Recovery** – Reset forgotten passwords through email verification links.
- **Light & Dark Mode** – Switch between themes.
- **Secure User Accounts** – Each user can access only their own transactions and budgets.

## 🛠️ Tech Stack

| Area | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Charts | Chart.js |
| File Uploads | Multer |
| Email Service | Nodemailer, Brevo SMTP |
| Tools | Git, GitHub, VS Code, Hoppscotch |

## 📸 Screenshots

### Dashboard
![SpendSmart Dashboard](https://github.com/panditsujit545-cloud/SpendSmart/raw/main/public/screenshots/dashboard.png)

### Transactions
![SpendSmart Transactions](https://github.com/panditsujit545-cloud/SpendSmart/raw/main/public/screenshots/transactions.png)

### Budgets
![SpendSmart Budgets](https://github.com/panditsujit545-cloud/SpendSmart/raw/main/public/screenshots/budgets.png)

### Reports
![SpendSmart Reports](https://github.com/panditsujit545-cloud/SpendSmart/raw/main/public/screenshots/reports.png)

### Profile
![SpendSmart Profile](https://github.com/panditsujit545-cloud/SpendSmart/raw/main/public/screenshots/profile.png)

## ⚙️ Getting Started

Follow these steps to run SpendSmart locally.

### Prerequisites

Make sure you have installed:

- Node.js
- MongoDB (local installation or MongoDB Atlas account)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/panditsujit545-cloud/SpendSmart.git
```

### 2. Navigate to the project directory

```bash
cd SpendSmart
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
SMTP_USER=your_brevo_smtp_username
SMTP_PASS=your_brevo_smtp_password
```

Replace the placeholder values with your actual credentials.

**Important:** Never commit your `.env` file or expose your database and email credentials publicly.

### 5. Start the application

For normal execution:

```bash
node server/server.js
```

For development (if the development script is configured):

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:5000
```

## 🔐 Security & Implementation

While building SpendSmart, I paid particular attention to the parts of a full-stack application that go beyond simply making the UI work:

- Protecting private routes using JWT authentication.
- Hashing passwords instead of storing plain-text credentials.
- Implementing secure, expiring password-reset tokens.
- Keeping each user's financial records separate.
- Handling profile image uploads.
- Connecting frontend interactions with REST APIs.
- Making the interface responsive for smaller screens.

## 📚 What I Learned

Building SpendSmart gave me practical experience with:

- Developing REST APIs using Express.js.
- Working with MongoDB and Mongoose.
- Implementing authentication and authorization.
- Managing frontend and backend integration.
- Handling file uploads and email services.
- Debugging application issues and testing API endpoints.
- Using Git and GitHub to manage a real-world project.

## 👨‍💻 About the Developer

Hi, I'm **Sujit Kumar Pandit**, a Computer Science and Engineering student interested in software development and building practical applications.

I enjoy learning by building projects, solving problems, and continuously improving my understanding of full-stack development.

SpendSmart is one of the projects through which I've put those skills into practice.

**GitHub:** [panditsujit545-cloud](https://github.com/panditsujit545-cloud)

---

⭐ If you find SpendSmart interesting, feel free to explore the repository!
