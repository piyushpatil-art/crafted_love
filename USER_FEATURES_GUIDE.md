# User Account Features Implementation Guide

This document outlines all the user account features that have been implemented for CraftedLove.

## 🎯 Features Implemented

### 1. Profile Settings Page
**Route**: `/settings`
**Access**: Authenticated users only

**Features**:
- Change display name
- Change password (with current password verification)
- Show success/error toasts
- Tab-based interface (Profile / Password)

**API Endpoint**: `POST /api/user/update-profile`
**API Endpoint**: `POST /api/user/change-password`

### 2. Profile Photo Upload
**Trigger**: Camera icon on Profile page
**Upload Service**: Cloudinary

**Features**:
- Click camera icon to open upload modal
- File validation: JPG, PNG, WEBP (max 5MB)
- Preview before upload
- Upload progress indicator
- Auto-refresh profile after successful upload
- Fallback avatar if no image exists

**API Endpoint**: `POST /api/user/upload-photo`

**Environment Variables Required**:
```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

### 3. Saved Addresses Management
**Route**: `/addresses` - Main page
**Route**: `/addresses/add` - Add new address
**Route**: `/addresses/edit/[id]` - Edit address
**Access**: Authenticated users only

**Features**:
- View all saved addresses
- Add new address (max 60 addresses per user)
- Edit existing address
- Delete address with confirmation
- Set/change default address
- Empty state UI with CTA
- Mobile-first card layout

**Address Fields**:
- Full Name *
- Phone Number *
- Address Line 1 *
- Address Line 2 (optional)
- City *
- State *
- Pincode *
- Country (default: India)
- Is Default (checkbox)

**API Endpoints**:
- `GET /api/user/addresses` - Fetch all addresses
- `POST /api/user/addresses` - Add new address
- `PUT /api/user/addresses/[id]` - Update address
- `DELETE /api/user/addresses/[id]` - Delete address

### 4. Checkout Integration
**Route**: `/checkout`
**Integration**: Automatically loads user's saved addresses

**Features**:
- Display user's saved addresses as options
- Auto-select default address
- Option to use new address
- Validation of all required fields
- Address included in order
- Smooth UX with radio-style selection

### 5. Database Schema Updates

#### User Model Update
```typescript
{
  profileImage: String,          // Replaces old 'image' field
  addresses: [
    {
      fullName: String (required),
      phone: String (required),
      addressLine1: String (required),
      addressLine2: String,
      city: String (required),
      state: String (required),
      pincode: String (required),
      country: String (default: "India"),
      isDefault: Boolean (default: false),
      createdAt: Date
    }
  ]
}
```

## 🔒 Security Implementation

### Authentication
- All routes require `useSession()` check
- Redirect unauthenticated users to `/login`
- Protected routes in middleware: `/settings`, `/addresses`, `/checkout`

### Authorization
- User can only access their own data
- API endpoints verify session email matches user
- Password changes require current password verification

### Data Validation
- Email field not editable
- Password minimum 6 characters
- Password confirmation match validation
- Address fields required validation
- File upload size/type validation

## 📁 Files Created/Modified

### New Files
- `/app/settings/page.tsx` - Settings page
- `/app/addresses/page.tsx` - Addresses list
- `/app/addresses/add/page.tsx` - Add address
- `/app/addresses/edit/[id]/page.tsx` - Edit address
- `/components/AddressForm.tsx` - Reusable address form
- `/components/ProfilePhotoUploadModal.tsx` - Upload modal
- `/app/api/user/update-profile/route.ts` - Update profile API
- `/app/api/user/change-password/route.ts` - Change password API
- `/app/api/user/upload-photo/route.ts` - Upload photo API
- `/app/api/user/addresses/route.ts` - Address CRUD API
- `/app/api/user/addresses/[id]/route.ts` - Address update/delete API

### Modified Files
- `/models/User.ts` - Updated schema
- `/app/profile/page.tsx` - Wire up settings icon and camera icon
- `/app/checkout/page.tsx` - Integrate saved addresses
- `/auth.ts` - Add profileImage to session
- `/auth.config.ts` - Add protected routes
- `/types/next-auth.d.ts` - Add profileImage to types

## 🚀 Usage Guide

### For Users

#### Update Profile
1. Click settings icon (gear) on Profile page
2. Go to "Profile" tab
3. Edit your name
4. Click "Save Changes"

#### Upload Profile Photo
1. Click camera icon on your profile card
2. Click to select an image (JPG, PNG, or WEBP)
3. Preview the image
4. Click "Upload Photo"
5. Profile will refresh automatically

#### Manage Addresses
1. Go to Profile → Saved Addresses
2. View your saved addresses
3. Click "Add Address" to add new one
4. Fill all required fields
5. Check "Set as default address" if needed
6. Click "Add Address"

**Edit Address**:
1. Click "Edit" button on address card
2. Modify fields
3. Click "Update Address"

**Delete Address**:
1. Click "Delete" button on address card
2. Click "Confirm?" to confirm deletion

**Set Default**:
- Check "Set as default address" when adding/editing
- Only one address can be default
- When default address is deleted, first address becomes default

#### Use Saved Address at Checkout
1. Go to checkout
2. Your saved addresses appear as options
3. Default address is auto-selected
4. Click on an address to select it
5. Or click "Enter New Address" to add new one
6. Complete payment

### For Developers

#### Environment Setup

Add to `.env.local`:
```
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset

# NextAuth
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (if using)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Razorpay (existing)
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
```

#### Setting up Cloudinary

1. Go to https://cloudinary.com
2. Create account and get your cloud name
3. Go to Settings → Upload
4. Create an unsigned upload preset
5. Copy the preset name to `.env.local`

#### API Authentication

All `/api/user/*` endpoints require authentication via NextAuth session.

Example API call:
```javascript
const res = await fetch("/api/user/addresses", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    fullName: "John Doe",
    phone: "+91-9876543210",
    addressLine1: "123 Main St",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    isDefault: true
  })
});

const data = await res.json();
if (res.ok) {
  console.log("Address added:", data.address);
}
```

## ✅ Verification Checklist

- ✅ User can upload profile photo
- ✅ Profile photo persists after refresh
- ✅ User can add/edit/delete addresses
- ✅ User can set default address
- ✅ Checkout uses saved addresses
- ✅ Settings page updates user profile
- ✅ Password change works
- ✅ Mobile layout matches CraftedLove design
- ✅ All forms have proper validation
- ✅ Error/success toasts appear correctly
- ✅ Protected routes redirect to login
- ✅ Addresses auto-populate in checkout
- ✅ Default address auto-selected in checkout

## 🎨 Design Consistency

All new pages and components follow the existing CraftedLove design:
- Primary color: `#f15286` (pink)
- Secondary color: `#fdebf0` (light pink)
- Dark mode: Not used
- Font: Sistema/Sans
- Radius: `rounded-xl`, `rounded-2xl`, `rounded-3xl`
- Card style: White cards with subtle borders
- Bottom navigation preserved
- Mobile-first responsive design

## 🐛 Known Limitations

- Addresses are stored in MongoDB as nested array (no separate collection)
- Profile photo must be updated via Cloudinary
- Maximum of 60 addresses per user (MongoDB document size)
- No address verification/geocoding
- No bulk address operations
- No address templates

## 🔄 Future Enhancements

- Address auto-complete with Google Places API
- Address verification/validation
- Import addresses from external sources
- Export addresses
- Share address templates
- Address labels (home, office, etc.)
- Multiple phone numbers per address
- Invoice/billing address separation
- Address book permissions

## 📞 Support

For issues or questions about these features, contact the development team.
