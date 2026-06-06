# Quick Testing Guide

## 🧪 Test the Implementation

### Prerequisites
1. Application is running (`npm run dev`)
2. MongoDB is connected
3. Environment variables are set (especially Cloudinary)
4. You have a test user account

### Test Scenario 1: Profile Photo Upload

**Steps**:
1. Log in to app
2. Go to Profile page
3. Click camera icon on profile card
4. Modal should appear
5. Select a JPG/PNG/WEBP image (under 5MB)
6. Preview should show image
7. Click "Upload Photo"
8. Should see loading indicator
9. Success toast should appear
10. Modal closes
11. Profile photo should update
12. Refresh page - photo should persist

**Expected Results**:
- ✅ Photo uploads to Cloudinary
- ✅ Photo URL saved to MongoDB
- ✅ Session updates with new photo
- ✅ No errors in console

---

### Test Scenario 2: Profile Settings - Change Name

**Steps**:
1. Log in to app
2. Go to Profile page
3. Click gear icon (Settings)
4. Should navigate to `/settings`
5. Click "Profile" tab
6. See current name in text field
7. Change name to something new
8. Click "Save Changes"
9. Should see loading state
10. Success toast appears
11. Name updates

**Expected Results**:
- ✅ Name changes in database
- ✅ Session updates
- ✅ Can refresh and name persists

---

### Test Scenario 3: Change Password

**Steps**:
1. On Settings page
2. Click "Password" tab
3. Enter current password
4. Enter new password (min 6 chars)
5. Confirm new password
6. Click "Change Password"
7. Success toast appears

**Test Cases**:
- ❌ Try wrong current password → Should fail
- ❌ Try new password less than 6 chars → Should fail
- ❌ Try mismatched confirm password → Should fail
- ✅ Try correct current + matching new → Should succeed

**Expected Results**:
- ✅ Error messages are clear
- ✅ Password changes and you can log in with new one

---

### Test Scenario 4: Add Address

**Steps**:
1. Log in
2. Go to Profile → Saved Addresses
3. Should see empty state or existing addresses
4. Click "Add Address"
5. Navigate to `/addresses/add`
6. Fill all required fields:
   - Full Name
   - Phone Number
   - Address Line 1
   - City
   - State
   - Pincode
7. Leave Address Line 2 empty (optional)
8. Check "Set as default address"
9. Click "Add Address"
10. Should redirect to `/addresses`
11. New address appears in list
12. Has "DEFAULT" badge

**Expected Results**:
- ✅ Address saves to MongoDB
- ✅ Marked as default
- ✅ Appears in addresses list

---

### Test Scenario 5: Edit Address

**Steps**:
1. On Addresses page
2. Click "Edit" on any address
3. Form prefilled with address data
4. Change one field
5. Uncheck "Set as default"
6. Click "Update Address"
7. Address updates in list

**Expected Results**:
- ✅ Changes save to database
- ✅ Form validation still works
- ✅ Redirect back to list

---

### Test Scenario 6: Delete Address

**Steps**:
1. On Addresses page
2. Click "Delete" on address
3. Button text changes to "Confirm?"
4. Click again to confirm
5. Address deleted from list
6. Success toast appears
7. If deleted address was default, next address becomes default

**Expected Results**:
- ✅ Address deleted from MongoDB
- ✅ List updates
- ✅ Default address reassigned if needed

---

### Test Scenario 7: Checkout Integration

**Steps**:
1. Add items to cart
2. Go to checkout
3. Should see "Delivery Address" section
4. If user has saved addresses:
   - ✅ Addresses appear as options
   - ✅ Default is auto-selected
   - ✅ Can click another address to select
   - ✅ "Enter New Address" option available
5. If no saved addresses:
   - ✅ Form fields appear for manual entry
6. Select/fill address
7. Proceed to payment
8. Payment should complete successfully
9. Order should be saved with correct address

**Expected Results**:
- ✅ Saved addresses load correctly
- ✅ Default address is pre-selected
- ✅ Can switch between addresses
- ✅ Order saves with chosen address

---

### Test Scenario 8: Mobile Responsiveness

**Steps**:
1. Open DevTools (F12)
2. Toggle Device Toolbar (Ctrl+Shift+M)
3. Test on iPhone 12/14, Android, Tablet
4. Go through all pages:
   - Profile page
   - Settings page
   - Addresses list
   - Add address
   - Edit address
   - Checkout

**Check**:
- ✅ Layout doesn't break
- ✅ Text is readable
- ✅ Buttons are tappable (minimum 44px)
- ✅ Forms are easy to use
- ✅ Images scale properly
- ✅ Bottom navigation accessible

---

### Test Scenario 9: Security

**Steps**:

**Test 1: Unauthenticated Access**
1. Open new incognito window
2. Try to visit `/settings` → Should redirect to `/login`
3. Try to visit `/addresses` → Should redirect to `/login`
4. Try to visit `/addresses/add` → Should redirect to `/login`

**Test 2: API Security**
1. Open DevTools Console
2. Try calling API without auth:
```javascript
fetch("/api/user/addresses").then(r => r.json()).then(console.log)
```
3. Should return 401 Unauthorized

**Test 3: Password Verification**
1. Go to Settings
2. Try changing password with wrong current password
3. Should show error message

**Expected Results**:
- ✅ Routes are protected
- ✅ APIs require authentication
- ✅ Sensitive operations verified

---

### Test Scenario 10: Error Handling

**Steps**:

**Test 1: File Upload Error**
1. Try uploading file over 5MB → Should show size error
2. Try uploading BMP file → Should show type error
3. Try uploading corrupted image → Should show error

**Test 2: Form Validation**
1. Try submitting empty address form → Should show validation errors
2. Try phone number with letters → Allow but validate
3. Try very long name (over 60 chars) → Should truncate or error

**Test 3: Network Error**
1. Go offline (DevTools → Network: Offline)
2. Try uploading photo → Should show network error
3. Go back online and retry → Should work

**Expected Results**:
- ✅ Clear error messages
- ✅ Form resets only on success
- ✅ User can retry after errors

---

## 🔍 Console Checks

Open DevTools Console (F12) while testing:

**Should NOT see**:
- ❌ TypeScript errors
- ❌ React errors (red warnings)
- ❌ 404 errors (unless intentional)
- ❌ CORS errors
- ❌ Unhandled promise rejections

**Should see**:
- ✅ NextAuth console logs (if configured)
- ✅ Network calls to `/api/` endpoints

---

## 📱 Browser Testing

Test on:
- ✅ Chrome / Edge
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers (Chrome Android, Safari iOS)

---

## 🗄️ Database Checks

Connect to MongoDB and check:

```javascript
// Check if profileImage field exists
db.users.findOne({}, { profileImage: 1 })

// Check if addresses array exists
db.users.findOne({}, { addresses: 1 })

// Check address structure
db.users.findOne({ addresses: { $exists: true, $ne: [] } })

// Count addresses for a user
db.users.findOne({ email: "test@example.com" }).addresses.length
```

---

## ✅ Final Checklist Before Deployment

- ✅ All test scenarios pass
- ✅ No console errors
- ✅ Mobile layout responsive
- ✅ Profile photo uploads successfully
- ✅ Addresses CRUD works
- ✅ Settings updates work
- ✅ Checkout shows addresses
- ✅ Routes are protected
- ✅ Environment variables set
- ✅ Database has correct schema
- ✅ Performance is acceptable
- ✅ No security issues found

---

## 📞 Troubleshooting

### Photo upload fails
1. Check Cloudinary credentials in `.env.local`
2. Check file size (must be under 5MB)
3. Check file type (JPG, PNG, WEBP only)
4. Check browser console for specific error

### Address not saving
1. Verify user is logged in
2. Check MongoDB connection
3. Check all required fields filled
4. Look for console errors

### Page redirects to login
1. Check if authenticated
2. Check NextAuth session
3. Clear browser cookies
4. Try logging in again

### Settings changes not saving
1. Check browser console for fetch errors
2. Verify user email matches session
3. Check MongoDB connection
4. Verify API route exists

---

## 🎯 Performance Checks

Using DevTools Performance tab:
- ✅ Photo upload: Should complete in < 5 seconds
- ✅ Address save: Should complete in < 2 seconds
- ✅ Page load: Should load in < 3 seconds
- ✅ LCP (Largest Contentful Paint): < 2.5s
- ✅ FID (First Input Delay): < 100ms
- ✅ CLS (Cumulative Layout Shift): < 0.1

---

Enjoy testing! 🚀
