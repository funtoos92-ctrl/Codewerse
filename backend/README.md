# CodeMentor AI - Backend API

**AI That Evaluates Developers, Not Just Code**

A comprehensive backend API for evaluating code submissions with multi-dimensional scoring, static analysis, and AI-powered insights.

---

## 🎯 Key Features

✅ **JWT Authentication** - Secure user registration and login  
✅ **Static Analysis Engine** - Language-specific code quality checks (non-AI layer)  
✅ **AI Evaluation** - Powered by Anthropic Claude for deep code insights  
✅ **DevScore System** - Multi-dimensional developer scoring (0-100)  
✅ **Interview Mode** - Tougher critique with behavioral questions  
✅ **Dashboard Analytics** - Track improvement over time  
✅ **Multi-Language Support** - JavaScript, Python, C++  

---

## 🏗️ Architecture

```
Backend Components:
├── Static Analysis (Non-AI)
│   ├── Nested loop detection
│   ├── Security vulnerability scanning
│   ├── Code complexity metrics
│   └── Variable naming analysis
│
├── AI Evaluation (Claude)
│   ├── Code quality assessment
│   ├── Time/Space complexity analysis
│   ├── Security recommendations
│   └── Interview questions generation
│
└── DevScore Calculation
    ├── 30% Code Quality
    ├── 20% Time Complexity
    ├── 20% Security
    ├── 20% Readability
    └── 10% Static Analysis
```

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** (local or Atlas)
- **Anthropic API Key** ([Get one here](https://console.anthropic.com/))

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/codementor
JWT_SECRET=your_super_secret_jwt_key_here
ANTHROPIC_API_KEY=sk-ant-your-key-here
CLIENT_URL=http://localhost:5173
```

> **Generate JWT Secret:** `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### 3. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**Or use MongoDB Atlas** and update `MONGODB_URI` in `.env`

### 4. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

---

## 📡 API Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123"
}
```

### Code Submission

#### Evaluate Code
```http
POST /api/submissions/evaluate
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "function fibonacci(n) { ... }",
  "language": "javascript",
  "interviewMode": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "submissionId": "...",
    "devScore": {
      "overall": 74,
      "breakdown": {
        "codeQuality": 24,
        "timeComplexity": 16,
        "security": 18,
        "readability": 19,
        "staticPenalty": 7
      }
    },
    "staticAnalysis": {
      "nestedLoops": 1,
      "consoleLogs": 2,
      "securityRisks": ["Hardcoded credentials detected"],
      "complexityScore": 70
    },
    "aiEvaluation": {
      "codeQuality": {
        "score": 80,
        "feedback": "..."
      },
      "timeComplexity": {
        "score": 80,
        "bigO": "O(n)",
        "analysis": "..."
      },
      "improvements": ["...", "...", "..."]
    }
  }
}
```

#### Get Submission History
```http
GET /api/submissions/history?limit=10&skip=0
Authorization: Bearer <token>
```

#### Get Dashboard Statistics
```http
GET /api/submissions/stats/dashboard
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overallStats": {
      "latestScore": 74,
      "averageScore": 68,
      "totalSubmissions": 15,
      "improvementTrend": 6
    },
    "skillAverages": {
      "codeQuality": 72,
      "security": 65,
      "performance": 70,
      "readability": 68
    },
    "weakestSkill": {
      "name": "security",
      "score": 65
    },
    "recentSubmissions": [...],
    "skillTrends": [...]
  }
}
```

---

## 🧪 Testing the API

### Health Check
```bash
curl http://localhost:5000/health
```

### Register & Login Flow
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test User"}'

# Login (save the token)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

### Submit Code for Evaluation
```bash
curl -X POST http://localhost:5000/api/submissions/evaluate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "function sum(a, b) { return a + b; }",
    "language": "javascript",
    "interviewMode": false
  }'
```

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT + bcrypt
- **AI:** Anthropic Claude (Sonnet 4)
- **Validation:** express-validator

---

## 📁 Project Structure

```
codementor-backend/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   └── auth.js              # JWT authentication
├── models/
│   ├── User.js              # User schema
│   └── Submission.js        # Submission schema
├── routes/
│   ├── auth.js              # Auth endpoints
│   └── submissions.js       # Submission endpoints
├── services/
│   ├── staticAnalyzer.js    # Static code analysis
│   └── aiEvaluator.js       # AI evaluation logic
├── .env.example             # Environment template
├── .gitignore
├── package.json
├── server.js                # Entry point
└── README.md
```

---

## 🎓 Static Analysis Engine

The static analyzer runs **before** AI evaluation and provides:

### JavaScript Analysis
- ✅ Nested loop detection (2+ levels)
- ✅ console.log overuse
- ✅ Long functions (>50 lines)
- ✅ Hardcoded credentials (regex)
- ✅ Security vulnerabilities (eval, innerHTML, etc.)
- ✅ Poor variable naming
- ✅ Missing error handling

### Python Analysis
- ✅ Nested loops
- ✅ print() overuse
- ✅ Security risks (eval, exec, pickle)
- ✅ Missing try-except blocks

### C++ Analysis
- ✅ Unsafe functions (strcpy, gets)
- ✅ Memory management issues
- ✅ cout/printf overuse

**Complexity Score Formula:**
```javascript
score = 100 
  - (nestedLoops × 10)
  - (consoleLogs × 3)
  - (longFunctions × 15)
  - (securityRisks × 20)
  - (poorNames × 2)
  - (missingErrorHandling ? 10 : 0)
```

---

## 🧮 DevScore Calculation

```
DevScore = Weighted Sum of:
  30% → AI Code Quality Score
  20% → AI Time Complexity Score
  20% → AI Security Score
  20% → AI Readability Score
  10% → Static Analysis Penalty
```

**Example:**
```
Code Quality:     80 × 0.30 = 24
Time Complexity:  80 × 0.20 = 16
Security:         90 × 0.20 = 18
Readability:      95 × 0.20 = 19
Static Penalty:   70 × 0.10 =  7
─────────────────────────────────
DevScore Total:              74/100
```

---

## 🎤 Interview Mode

When `interviewMode: true`:
- **Tougher Critique** - AI is more critical
- **Behavioral Questions** - Leadership, problem-solving scenarios
- **Optimization Challenges** - "How would you improve this for 1M users?"
- **Edge Cases** - "What happens if input is null?"

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
systemctl status mongod  # Linux
brew services list       # Mac

# Or use MongoDB Atlas cloud database
```

### AI Evaluation Timeout
```bash
# Check your API key
echo $ANTHROPIC_API_KEY

# Check rate limits on Anthropic console
```

### Port Already in Use
```bash
# Change PORT in .env file
PORT=5001
```

---

## 🔒 Security Notes

- **Never commit `.env` file** - Add to `.gitignore`
- **Use strong JWT_SECRET** - Generate with crypto
- **Rate limit in production** - Add express-rate-limit
- **Input sanitization** - Already handled by express-validator
- **HTTPS in production** - Use reverse proxy (nginx/Apache)

---

## 📦 Deployment Checklist

- [ ] Set `NODE_ENV=production` in `.env`
- [ ] Use MongoDB Atlas (cloud database)
- [ ] Set strong JWT_SECRET
- [ ] Enable CORS for your frontend domain only
- [ ] Add rate limiting middleware
- [ ] Set up logging (Winston/Morgan)
- [ ] Use process manager (PM2)
- [ ] Set up SSL/HTTPS

---

## 🤝 Contributing

This is a hackathon project! Feel free to:
- Add more languages (Java, Go, Rust)
- Improve static analysis patterns
- Add more security checks
- Implement skill heatmaps
- Add real-time collaboration

---

## 📄 License

MIT License - Built for educational purposes

---

## 🎉 Hackathon Tips

**What Makes This Project Stand Out:**

1. ✅ **Static Analysis** - Shows you understand CS fundamentals (not just AI API calls)
2. ✅ **Multi-Dimensional Scoring** - More sophisticated than "good/bad"
3. ✅ **Interview Mode** - Unique feature judges will love
4. ✅ **Real Dashboard Data** - Track improvement over time
5. ✅ **Production-Ready Code** - Error handling, validation, structured responses

**Demo Strategy:**
1. Show the static analyzer catching security issues
2. Submit the same code twice (normal vs interview mode)
3. Display the dashboard showing skill trends
4. Explain the DevScore formula

**Questions Judges Might Ask:**
- "Why not just use ChatGPT?" → Static analysis layer + structured scoring
- "How do you prevent gaming the system?" → Multiple evaluation dimensions
- "What's the business model?" → Freemium (basic) + Premium (interview prep)

---

## 📞 Support

Built with ❤️ for hackathons

Questions? Check the code comments or reach out!
