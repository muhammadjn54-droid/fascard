
# Admin Panel Setup & Troubleshooting Guide

## Fixed Issues

### 1. ✅ Removed Local Admin Fake Token
**Problem:** The system was creating a fake JWT token locally that wasn't signed by the server, causing 401 errors on all API requests.

**Solution:** Removed the local admin token generation. Now the app only accepts real tokens from the backend API.

**Files Changed:**
- `src/pages/AdminLogin.tsx` - Removed `createLocalAdminToken()` function and local admin check

### 2. ✅ Enhanced Axios Interceptor
**Problem:** The axios interceptor wasn't handling 401 errors properly.

**Solution:** Added response interceptor to:
- Clear invalid tokens on 401 errors
- Redirect to login page automatically
- Improved request timeout handling

**Files Changed:**
- `src/utils/token.ts` - Added response interceptor and timeout

## How to Login

1. Go to: `http://localhost:5174/admin-login`
2. Enter credentials:
   - **Username:** `admin`
   - **Password:** `1234567`
3. Click "Sign in"

If login fails, check:
- Backend API is running: `https://store-api.softclub.tj/`
- Credentials are correct (see `adminPassword.txt`)
- Browser console for detailed error messages

## API Endpoints

All admin operations use these endpoints:

### Products
- **GET** `/Product/get-products` - List products (paginated)
- **POST** `/Product/add-product` - Create new product (with FormData)
- **PUT** `/Product/update-product` - Update product (query params)
- **DELETE** `/Product/delete-product` - Delete product
- **GET** `/Product/get-product-by-id` - Get product details
- **POST** `/Product/add-image-to-product` - Add images
- **DELETE** `/Product/delete-image-from-product` - Remove image

### Categories
- **GET** `/Category/get-categories` - List all categories
- **POST** `/Category/add-category` - Create category (with FormData)
- **PUT** `/Category/update-category` - Update category (with FormData)
- **DELETE** `/Category/delete-category` - Delete category
- **GET** `/Category/get-category-by-id` - Get category details

### Brands
- **GET** `/Brand/get-brands` - List brands (paginated)
- **POST** `/Brand/add-brand` - Create brand (query params)
- **PUT** `/Brand/update-brand` - Update brand (query params)
- **DELETE** `/Brand/delete-brand` - Delete brand
- **GET** `/Brand/get-brand-by-id` - Get brand details

### Colors
- **GET** `/Color/get-colors` - List colors
- **POST** `/Color/add-color` - Create color (query params)
- **PUT** `/Color/update-color` - Update color (query params)
- **DELETE** `/Color/delete-color` - Delete color
- **GET** `/Color/get-color-by-id` - Get color details

### Users
- **GET** `/UserProfile/get-user-profiles` - List users (paginated)
- **POST** `/UserProfile/addrole-from-user` - Add role to user
- **DELETE** `/UserProfile/remove-role-from-user` - Remove role from user
- **DELETE** `/UserProfile/delete-user` - Delete user

## CRUD Operations Implementation

All CRUD operations are implemented in `src/pages/`:

### AdminProducts.tsx
- ✅ **Add Product** - Click "Add Product" button, fill form, upload images
- ✅ **Edit Product** - Click pencil icon, modify fields, save
- ✅ **Delete Product** - Click trash icon, confirm deletion
- ✅ **List Products** - Paginated with filters (search, category, brand, color)
- ✅ **Manage Images** - Add/remove product images

### AdminBrands.tsx
- ✅ **Add Brand** - New brand creation
- ✅ **Edit Brand** - Modify brand name
- ✅ **Delete Brand** - Remove brand
- ✅ **List Brands** - Paginated list

### AdminCategories.tsx
- ✅ **Add Category** - With image upload
- ✅ **Edit Category** - Modify name and image
- ✅ **Delete Category** - Remove category
- ✅ **List Categories** - Full list with subcategories

### AdminColors.tsx
- ✅ **Add Color** - New color creation
- ✅ **Edit Color** - Modify color name
- ✅ **Delete Color** - Remove color
- ✅ **List Colors** - Full color list

### AdminUsers.tsx
- ✅ **List Users** - Paginated user list
- ✅ **Manage Roles** - Add/remove roles
- ✅ **Delete User** - Remove user account

## Troubleshooting

### Getting 401 Errors
1. Check if token is being saved: Open DevTools → Application → LocalStorage → `store_token`
2. Verify token format: Should be a valid JWT (3 parts separated by dots)
3. Check token expiration: Decode the token to see `exp` claim
4. Try logging out and logging back in

### Product Add/Edit/Delete Not Working
1. Ensure you're logged in with valid admin credentials
2. Check browser console for error details
3. Verify all required fields are filled (marked with *)
4. For images: ensure file size is reasonable
5. Check backend API is accessible: `https://store-api.softclub.tj/swagger/index.html`

### Images Not Showing
1. Check `src/utils/imageHelper.ts` for image URL construction
2. Ensure image URLs are properly formed
3. Check browser console for CORS errors

## Development

### Start Dev Server
```bash
npm run dev
```
Runs on `http://localhost:5174` by default

### Build for Production
```bash
npm run build
```

### Check Swagger Documentation
Visit: `https://store-api.softclub.tj/swagger/index.html`

## Token Management

Tokens are stored in `localStorage` under key: `store_token`

**Authorization Header Format:**
```
Authorization: Bearer <token>
```

**Token Structure (JWT):**
- Header: Algorithm info
- Payload: User ID, roles, expiration
- Signature: Server validation

The token is automatically attached to all requests via axios interceptor in `src/utils/token.ts`.
