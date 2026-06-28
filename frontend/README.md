# CodeMentor AI - Frontend

**React + Vite + Tailwind CSS + Monaco Editor**

Modern, responsive frontend for the CodeMentor AI developer evaluation platform.

---

## 🎨 Features

✅ **Monaco Code Editor** - Full-featured code editor (same as VS Code)  
✅ **Real-time Evaluation** - Submit code and see instant AI + static analysis results  
✅ **Interactive Dashboard** - Charts, trends, and analytics with Recharts  
✅ **Multi-language Support** - JavaScript, Python, C++  
✅ **Interview Mode** - Toggle for tougher critique and interview questions  
✅ **Responsive Design** - Works on desktop and tablet  
✅ **Authentication** - JWT-based login/register with protected routes  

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

Edit `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run Development Server

```bash
npm run dev
```

The app will start on `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

---

## 📁 Project Structure

```
codementor-frontend/
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx     # Auth guard
│   ├── contexts/
│   │   └── AuthContext.jsx        # Global auth state
│   ├── pages/
│   │   ├── Login.jsx              # Login page
│   │   ├── Register.jsx           # Registration page
│   │   ├── Dashboard.jsx          # Analytics dashboard
│   │   └── CodeEditor.jsx         # Code submission editor
│   ├── services/
│   │   └── api.js                 # Axios API client
│   ├── App.jsx                    # Main app with routing
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles + Tailwind
├── index.html                     # HTML template
├── vite.config.js                 # Vite configuration
├── tailwind.config.js             # Tailwind configuration
└── package.json                   # Dependencies
```

---

## 🎯 Key Pages

### 1. Login / Register (`/login`, `/register`)
- Email + password authentication
- Form validation
- Error handling
- Redirects to dashboard on success

### 2. Code Editor (`/editor`)
- Monaco code editor (VS Code engine)
- Language selector (JavaScript, Python, C++)
- Interview mode toggle
- Real-time evaluation results
- Split view: code on left, results on right

### 3. Dashboard (`/dashboard`)
- **Stats Cards**: Latest score, average, total submissions, trend
- **Skill Averages Bar Chart**: Code quality, security, performance, readability
- **Progress Line Chart**: Score over time
- **Weakest Skill Alert**: Personalized improvement suggestion
- **Recent Submissions Table**: Detailed skill breakdown

---

## 🔧 Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **Vite** | Build tool & dev server |
| **Tailwind CSS** | Utility-first styling |
| **Monaco Editor** | Code editor component |
| **Recharts** | Data visualization |
| **Axios** | HTTP client |
| **React Router** | Client-side routing |
| **Lucide React** | Icon library |

---

## 🎨 Design System

### Color Palette
```css
Primary Blue: #0284c7
Success Green: #16a34a
Warning Yellow: #eab308
Error Red: #dc2626
```

### Components
- **Cards**: White background, rounded corners, subtle shadow
- **Buttons**: Primary (blue), Secondary (gray)
- **Inputs**: Border focus with ring effect
- **Score Badges**: Color-coded (green ≥80, yellow ≥60, red <60)

---

## 🔐 Authentication Flow

```
1. User registers/logs in
   ↓
2. Backend returns JWT token
   ↓
3. Token stored in localStorage
   ↓
4. Token sent in Authorization header for protected routes
   ↓
5. If 401 response, redirect to /login
```

**Protected Routes:**
- `/dashboard`
- `/editor`

**Public Routes:**
- `/login`
- `/register`

---

## 📊 Dashboard Data Flow

```
Dashboard Component
    ↓
submissionAPI.getDashboard()
    ↓
GET /api/submissions/stats/dashboard
    ↓
Returns:
- overallStats (latest, average, total, trend)
- skillAverages (quality, security, performance, readability)
- weakestSkill
- recentSubmissions (for line chart)
- skillTrends (for table)
    ↓
Render charts with Recharts
```

---

## 🧪 Testing the App

### Manual Testing Flow:

1. **Register a new account:**
   - Go to `/register`
   - Fill in name, email, password
   - Should redirect to `/dashboard`

2. **Submit code:**
   - Click "New Submission" or go to `/editor`
   - Select language
   - Write/paste code
   - Toggle "Interview Mode" (optional)
   - Click "Evaluate Code"
   - Wait for results in right panel

3. **View dashboard:**
   - Should show DevScore, charts, trends
   - Submit more code to see charts populate

### Sample Test Code:

**Good JavaScript:**
```javascript
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  
  return -1;
}
```

**Bad JavaScript (for testing penalties):**
```javascript
function test() {
  var password = "hardcoded123";
  for (var i = 0; i < 10; i++) {
    for (var j = 0; j < 10; j++) {
      console.log(i, j);
      console.log("Processing...");
    }
  }
  eval("console.log('test')");
  return password;
}
```

---

## 🎯 Monaco Editor Configuration

The Monaco editor is configured with:
- **Theme**: `vs-dark` (dark mode)
- **Font size**: 14px
- **Tab size**: 2 spaces
- **Minimap**: Disabled (cleaner UI)
- **Line numbers**: Enabled
- **Automatic layout**: Enabled (responsive)

Language mapping:
- `javascript` → Monaco `javascript`
- `python` → Monaco `python`
- `cpp` → Monaco `cpp`

---

## 📱 Responsive Breakpoints

| Breakpoint | Width | Notes |
|------------|-------|-------|
| Mobile | < 768px | Single column layout |
| Tablet | 768px - 1024px | 2-column grid |
| Desktop | > 1024px | Full layout |

The code editor is optimized for desktop/tablet (min-width: 1024px).

---

## 🚨 Error Handling

### API Errors:
- **401 Unauthorized**: Auto-redirect to `/login`
- **Network errors**: Display error message in UI
- **Validation errors**: Show field-specific errors

### Form Validation:
- Email format check
- Password min length (6 chars)
- Confirm password match
- Required field validation

---

## 🔄 State Management

### Global State (AuthContext):
- `user`: Current user object
- `token`: JWT token
- `isAuthenticated`: Boolean flag
- `login()`: Login function
- `register()`: Register function
- `logout()`: Logout function

### Local State:
- Dashboard: `stats`, `loading`, `error`
- CodeEditor: `code`, `language`, `interviewMode`, `result`
- Forms: Input values, validation errors

---

## 🎨 Styling Guide

### Using Tailwind Classes:

**Common Patterns:**
```jsx
// Card
<div className="card">...</div>

// Primary Button
<button className="btn-primary">Submit</button>

// Input Field
<input className="input-field" />

// Score Badge
<span className={`score-badge ${getScoreColor(score)}`}>
  {score}
</span>
```

### Custom CSS:
See `src/index.css` for:
- Tailwind imports
- Custom component classes
- Scrollbar styling

---

## 🐛 Common Issues

### Monaco Editor not loading:
- Check network tab for CDN errors
- Monaco loads from CDN, needs internet connection

### API calls failing:
- Verify backend is running on port 5000
- Check CORS configuration in backend
- Verify `VITE_API_URL` in `.env`

### Charts not displaying:
- Check console for Recharts errors
- Verify data format matches Recharts props
- Ensure container has explicit height

---

## 🚀 Deployment

### Production Build:
```bash
npm run build
```

### Deploy to Vercel:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Environment Variables (Production):
Set `VITE_API_URL` to your production backend URL.

### Build Output:
- Static files in `dist/`
- Can be served with any static hosting (Vercel, Netlify, Cloudflare Pages)

---

## 🎤 Hackathon Demo Tips

### Demo Flow (5 minutes):

1. **Show Login (0:30)**
   - Quick register/login

2. **Submit Bad Code (1:30)**
   - Paste bad code example
   - Show static analysis catching security issues
   - Show low DevScore

3. **Submit Good Code (1:30)**
   - Paste optimized code
   - Show high DevScore
   - Point out complexity analysis

4. **Interview Mode (1:00)**
   - Toggle interview mode
   - Show tougher questions
   - Highlight unique feature

5. **Dashboard (1:30)**
   - Show charts
   - Explain skill breakdown
   - Show improvement over time

### Key Talking Points:
- "Static analysis layer shows CS fundamentals, not just AI calls"
- "Multi-dimensional scoring, not just pass/fail"
- "Interview mode simulates real technical interviews"
- "Track developer growth over time"

---

## 📄 License

MIT License - Built for hackathon

---

## 🤝 Contributing

This is a hackathon project! Feel free to:
- Add more chart types
- Improve mobile responsive
- Add dark mode
- Implement code sharing
- Add collaboration features

---

**Built with ❤️ for CodeMentor AI Hackathon**
