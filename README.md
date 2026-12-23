# SpendSmart 💰
### Take control of your money, one transaction at a time.

SpendSmart is a full-stack personal expense tracker that I built to make managing everyday finances simpler and more organized.

The idea behind this project was simple: create one place where users can track their income and expenses, manage budgets, and understand where their money goes — without dealing with a complicated interface.

I built SpendSmart using JavaScript, Node.js, Express.js, and MongoDB, with a focus on practical functionality, secure authentication, and a responsive user experience.

## ✨ What can you do with SpendSmart?

- **Track your transactions** – Add, edit, delete, and manage income and expenses in one place.
- **Understand your finances** – View your total income, expenses, and available balance through a dashboard.
- **Manage your budgets** – Set budgets and keep track of your spending.
- **Explore financial reports** – Visualize transaction data with interactive charts and export reports in CSV and PDF formats.
- **Manage your account** – Update your profile details and profile picture.
- **Recover your password** – Reset forgotten passwords through email verification links.
- **Switch themes** – Choose between light and dark mode.
- **Access your data securely** – Each account has its own private transactions and budgets.

## 🛠️ Built With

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
![SpendSmart Dashboard](public/screenshots/dashboard.png)

### Transactions
![SpendSmart Transactions](public/screenshots/transactions.png)

### Budgets
![SpendSmart Budgets](public/screenshots/budgets.png)

### Reports
![SpendSmart Reports](public/screenshots/reports.png)

### Profile
![SpendSmart Profile](public/screenshots/profile.png)


## ⚙️ Getting Started

Want to run SpendSmart locally? Follow these steps.

### Prerequisites

Make sure you have the following installed:

- Node.js
- MongoDB (local installation or MongoDB Atlas account)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/panditsujit545-cloud/SpendSmart.git
```

### 2. Open the project

```bash
cd SpendSmart
```

### 3. Install dependencies

```bash
npm install
```

### 4. Set up environment variables

Create a `.env` file in the root directory and add your configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
SMTP_USER=your_brevo_smtp_username
SMTP_PASS=your_brevo_smtp_password
```

Replace the placeholder values with your actual configuration. Never commit your `.env` file to GitHub.

### 5. Run the application

```bash
node server/server.js
```

If your project has the development script configured, you can also use:

```bash
npm run dev
```

Open your browser:

`http://localhost:5000`

## 🔐 A Few Things I Focused On

While building SpendSmart, I paid particular attention to the parts of a full-stack application that go beyond simply making the UI work:

- Protecting private routes with JWT authentication.
- Hashing passwords instead of storing plain-text credentials.
- Implementing secure, expiring password-reset tokens.
- Keeping each user's financial records separate.
- Handling profile image uploads.
- Connecting frontend interactions with REST APIs.
- Making the interface usable on smaller screens.

## 🚀 What I Learned

Building SpendSmart gave me practical experience with:

- Developing REST APIs using Express.js.
- Working with MongoDB and Mongoose.
- Implementing authentication and authorization.
- Managing frontend and backend integration.
- Handling file uploads and email services.
- Debugging application issues and testing API endpoints.
- Using Git and GitHub to manage a real project.

## 👨‍💻 About the Developer

Hi, I'm **Sujit Kumar Pandit**, a Computer Science and Engineering student interested in software development and building practical applications.

I enjoy learning by building projects, solving problems, and improving my understanding of full-stack development.

SpendSmart is one of the projects through which I've put those skills into practice.

**GitHub:** [panditsujit545-cloud](https://github.com/panditsujit545-cloud)

---

⭐ If you find SpendSmart interesting, feel free to explore the repository!
