# Admin Authentication Update

## ✅ Changes Made

The admin authentication system has been updated to use **ONLY real backend credentials**.

### What Changed

#### 1. **Removed Local Admin Fallback**
- ❌ Removed `admin/1234567` hardcoded credentials
- ❌ Removed `createLocalAdminToken()` function
- ✅ All users must authenticate via `/Account/login` API endpoint

**File**: `src/pages/AdminLogin.tsx`

#### 2. **Updated Axios Interceptor**
- ✅ ALL requests now include the Bearer token
- ✅ Removed special handling for local tokens
- ✅ 401 errors trigger auto-logout and redirect to login

**File**: `src/utils/token.ts`

---

## 🔐 How It Works Now

### Admin Login Flow

1. User goes to `/admin-login`
2. Enters their username and password
3. Request sent to `/Account/login` endpoint
4. Backend validates credentials
5. Backend returns JWT token
6. Token is stored in localStorage
7. Token is included in all API requests (`Authorization: Bearer <token>`)
8. Backend checks user roles
9. If user has `Admin` or `SuperAdmin` role → access granted
10. If no admin role → login fails with error message

### User Registration & Admin Access

1. User registers via `/signup` → `/Account/register` endpoint
2. User gets account created
3. Backend assigns user roles (Admin, SuperAdmin, etc.)
4. User can login to `/admin-login` if they have admin role
5. Backend validates role and grants access

### Session Management

- ✅ Token stored in localStorage
- ✅ Token included in all API requests
- ✅ Invalid/expired token (401 error) → auto-logout
- ✅ Auto-redirect to `/admin-login` on 401
- ✅ Logout button clears token and redirects

---

## 📝 Admin Login Screen

**URL**: `http://localhost:5177/admin-login`

**What to enter**:
- Username: (any user registered in backend with admin role)
- Password: (their password)

**What happens**:
- ✅ Valid credentials + Admin role → Access to admin panel
- ❌ Valid credentials + No admin role → "This account does not have administrator access"
- ❌ Invalid credentials → "Wrong username or password!"

---

## 🔄 Complete Authentication Flow

```
User Registration
    ↓
/Account/register endpoint
    ↓
Backend creates user + assigns roles
    ↓
    ↓
User Login (Admin)
    ↓
/admin-login page
    ↓
User enters username + password
    ↓
/Account/login endpoint
    ↓
Backend validates + returns JWT token
    ↓
Check user roles (Admin or SuperAdmin?)
    ↓
YES → Store token + Redirect to /admin
    ↓
NO → Show error "No admin access"
```

---

## 🛠️ API Endpoints Used

### For Admin Authentication
- **POST** `/Account/login` - Authenticate user
- **POST** `/Account/register` - Register new user

### Token Management
- Token stored: `localStorage.getItem('store_token')`
- Token cleared: `localStorage.removeItem('store_token')`
- Token sent in header: `Authorization: Bearer <token>`

---

## ⚙️ Configuration

### Axios Setup
```typescript
// All requests automatically include:
Authorization: Bearer <token>

// On 401 error:
- Clear token
- Redirect to /admin-login
```

### Role Check
```typescript
const roles = getRolesFromToken();
if (!roles.includes("Admin") && !roles.includes("SuperAdmin")) {
  // Access denied
}
```

---

## 📋 Requirements

For admin access, user must:
1. Be registered in backend (via `/Account/register`)
2. Have username and password
3. Have `Admin` or `SuperAdmin` role assigned by backend
4. Have valid JWT token from `/Account/login`

---

## ✅ Testing

### Test Steps

1. **Register a user** (if backend allows)
   - Go to `/signup`
   - Fill registration form
   - Submit to `/Account/register`

2. **Login as admin**
   - Go to `/admin-login`
   - Enter username + password
   - Click "Sign in"

3. **Check access**
   - If admin role → See admin panel
   - If no admin role → See error message

4. **Test token expiry**
   - Login successfully
   - Wait for token expiry (if backend sets expiry)
   - Try to access admin panel
   - Should auto-logout and redirect to login

---

## 🔍 Debugging

### Check Token
Open browser DevTools → Application → LocalStorage → Look for `store_token`

### Check User Role
Open browser console and run:
```javascript
// View token payload
JSON.parse(atob(localStorage.getItem('store_token').split('.')[1]))

// Check roles
// Look for "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
// or "role" field
```

### Check API Requests
Open browser DevTools → Network → Look for Authorization header:
```
Authorization: Bearer eyJhbGc...
```

---

## 🚨 Common Issues

### "Wrong username or password!"
- ❌ User doesn't exist in backend
- ❌ Password is incorrect
- ✅ Check username and password spelling

### "This account does not have administrator access"
- ❌ User exists but has no Admin role
- ❌ Backend didn't assign admin role
- ✅ Contact backend admin to assign Admin role

### "Failed to login" (other errors)
- ❌ Backend API is down
- ❌ Network connection issue
- ❌ CORS problem
- ✅ Check if `https://store-api.softclub.tj/` is accessible

### Token not persisting
- ❌ Browser has localStorage disabled
- ❌ Private/Incognito mode
- ✅ Use normal browsing mode

---

## 📞 Support

If login fails:
1. Check credentials in backend
2. Verify user has admin role
3. Check if `/Account/login` endpoint is working
4. Check network tab in DevTools
5. Check browser console for errors

---

**Status**: ✅ Ready
**Last Updated**: 2026-08-28
