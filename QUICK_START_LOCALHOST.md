# ⚡ QUICK START - LOCALHOST ONLY

## 🚀 Start Servers

### Terminal 1 - Backend (Flask)
```bash
cd c:\personalized_learning_ai
python app.py
```
✅ Expected: `Running on http://127.0.0.1:5000`

### Terminal 2 - Frontend (Static Server)
```bash
cd c:\personalized_learning_ai
npm run dev
```
✅ Expected: `Available on: http://127.0.0.1:3000`

## 🌐 Access Application

Open browser: **http://localhost:3000**

## ✅ Correct Behavior

- ✅ Frontend on `localhost:3000` works perfectly
- ✅ Backend API on `localhost:5000` responds
- ✅ No network IPs shown in terminal
- ✅ LAN IP access blocked (security feature)

## ❌ What Should NOT Happen

- ❌ Network IP like `10.26.170.244:3000` shown
- ❌ Server accessible from other devices on LAN
- ❌ CORS errors in browser console

## 🔧 If Problems Occur

### Port Already in Use
```bash
# Windows - Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### API Connection Errors
1. Verify backend is running on port 5000
2. Check browser console for specific errors
3. Ensure `learning.db` exists in project root

### Theme or Features Not Working
1. Hard refresh: `Ctrl + Shift + R`
2. Clear browser cache
3. Check browser console for JavaScript errors

---

**Last Updated:** 2026-02-01  
**Configuration:** Localhost-only development mode
