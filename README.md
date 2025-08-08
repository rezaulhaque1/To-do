# Todo App - Task Management System

A complete Todo application built with Node.js, Express, MongoDB, and modern JavaScript. Features user authentication, task management, rating system, and analytics with MongoDB aggregation.

## 🚀 Features

### Authentication
- User registration and login with JWT sessions
- Password hashing with bcrypt
- Secure token-based authentication
- Form validation and error handling

### Task Management
- Create, read, update, and delete tasks
- Mark tasks as complete/incomplete
- Set task priorities (low, medium, high)
- Add due dates and tags
- Rate tasks (1-5 stars)
- Filter and sort tasks

### Analytics
- Task completion statistics
- Priority breakdown
- Monthly task trends
- Real-time analytics dashboard

### Frontend
- Modern, responsive design
- Beautiful UI with animations
- Real-time updates
- Mobile-friendly interface

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security middleware
- **cors** - Cross-origin resource sharing

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern styling with gradients and animations
- **Font Awesome** - Icons
- **Responsive Design** - Mobile-first approach

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd todo-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `config.env` and update the values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/todo-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Or use MongoDB Atlas cloud service

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Access the application**
   - Backend API: `http://localhost:5000`
   - Frontend: `http://localhost:5000` (served by Express)

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Register a new user
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST `/api/auth/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/me`
Get current user (requires authentication)

### Task Endpoints

#### GET `/api/tasks`
Get all tasks for current user
- Query parameters:
  - `completed`: boolean (filter by completion status)
  - `priority`: string (filter by priority)
  - `sortBy`: string (sort field)
  - `sortOrder`: string (asc/desc)

#### POST `/api/tasks`
Create a new task
```json
{
  "title": "Complete project",
  "description": "Finish the todo app",
  "priority": "high",
  "dueDate": "2024-01-15",
  "tags": ["work", "urgent"]
}
```

#### GET `/api/tasks/:id`
Get a specific task

#### PUT `/api/tasks/:id`
Update a task

#### DELETE `/api/tasks/:id`
Delete a task

#### PATCH `/api/tasks/:id/complete`
Toggle task completion status

#### PATCH `/api/tasks/:id/rate`
Rate a task (1-5 stars)
```json
{
  "rating": 5
}
```

### Analytics Endpoints

#### GET `/api/tasks/analytics/summary`
Get task analytics using MongoDB aggregation
- Returns: total tasks, completed tasks, pending tasks, completion rate, average rating, priority breakdown

#### GET `/api/tasks/analytics/monthly`
Get monthly task completion trends
- Returns: monthly statistics with completion rates

## 🔧 MongoDB Aggregation Features

The application includes several MongoDB aggregation pipelines:

1. **Task Summary Analytics**
   - Groups tasks by completion status
   - Calculates completion rates
   - Aggregates priority breakdown
   - Computes average ratings

2. **Monthly Trends**
   - Groups tasks by year and month
   - Tracks completion rates over time
   - Provides historical analytics

## 🎨 Frontend Features

### User Interface
- **Modern Design**: Clean, responsive interface with gradient backgrounds
- **Authentication**: Tabbed login/signup forms
- **Task Management**: Intuitive task creation and editing
- **Filtering**: Filter by completion status and priority
- **Sorting**: Sort by date, priority, title
- **Analytics Dashboard**: Real-time statistics display

### User Experience
- **Loading States**: Spinner during API calls
- **Toast Notifications**: Success, error, and info messages
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Hover effects and transitions
- **Star Rating**: Interactive rating system

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based sessions
- **Input Validation**: Server-side validation with express-validator
- **CORS Protection**: Cross-origin request handling
- **Rate Limiting**: API rate limiting for security
- **Helmet**: Security headers middleware

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Environment Variables
Make sure to set these environment variables in production:
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: A strong secret key for JWT signing
- `NODE_ENV`: Set to "production"

## 📊 Database Schema

### User Schema
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  createdAt: Date
}
```

### Task Schema
```javascript
{
  title: String (required),
  description: String,
  completed: Boolean (default: false),
  priority: String (enum: low, medium, high),
  dueDate: Date,
  rating: Number (1-5),
  user: ObjectId (ref: User),
  tags: [String],
  createdAt: Date
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

If you encounter any issues:
1. Check the console for error messages
2. Verify MongoDB is running
3. Ensure all environment variables are set
4. Check network connectivity for API calls

## 🎯 Project Requirements Met

✅ **User Authentication**
- User login and signup
- Password hashing with JWT sessions

✅ **Task Management**
- Create, update, delete tasks
- Task rating system (1-5 stars)

✅ **MongoDB Aggregation**
- Analytics endpoints using MongoDB aggregation
- Task summary and monthly trends

✅ **Complete Application**
- Full-stack implementation
- Modern UI/UX
- Responsive design
- Error handling
- Security features 