# Environment Variables Setup for User Features

## Required Environment Variables

Add the following to your `.env.local` file:

### Cloudinary Configuration (for Profile Photo Upload)

```bash
# Get these from https://cloudinary.com
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset_name
```

**Steps to get Cloudinary credentials**:

1. Sign up at https://cloudinary.com (free tier available)
2. Go to Dashboard and copy your **Cloud Name**
3. Create an unsigned upload preset:
   - Settings → Upload
   - Click "Add upload preset"
   - Name: `crafted_love` (or any name)
   - Unsigned: Toggle ON
   - Copy the preset name

### Optional: If not already configured

```bash
# NextAuth (existing - make sure these are set)
NEXTAUTH_SECRET=generate_a_random_string_here
NEXTAUTH_URL=http://localhost:3000  # or your deployed URL

# Google OAuth (existing - if using social login)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Razorpay (existing - payment)
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# MongoDB (existing)
MONGODB_URI=your_mongodb_connection_string
```

## Environment File Template

Create `.env.local` with:

```bash
# ============================================
# NEXTAUTH CONFIGURATION
# ============================================
NEXTAUTH_SECRET=your_random_secret_key_32_chars_min
NEXTAUTH_URL=http://localhost:3000

# ============================================
# CLOUDINARY - REQUIRED FOR PROFILE PHOTOS
# ============================================
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=crafted_love

# ============================================
# GOOGLE OAUTH (Optional - for Google login)
# ============================================
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# ============================================
# RAZORPAY (Existing - for payments)
# ============================================
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# ============================================
# MONGODB (Existing - for database)
# ============================================
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name
```

## Verification Checklist

After setting up environment variables:

1. ✅ Run `npm run dev`
2. ✅ Go to http://localhost:3000/profile
3. ✅ Login with test account
4. ✅ Click camera icon - upload modal should appear
5. ✅ Select an image (JPG/PNG/WEBP)
6. ✅ Click "Upload Photo" - should succeed
7. ✅ Profile photo should update
8. ✅ Go to Settings (gear icon)
9. ✅ Try changing your name - should save
10. ✅ Try changing password - should work
11. ✅ Go to Saved Addresses
12. ✅ Add an address - should save to MongoDB
13. ✅ Edit address - should update
14. ✅ Delete address - should confirm and delete
15. ✅ Go to checkout - saved addresses should appear

## Troubleshooting

### Profile photo upload returns 401
- Check if `NEXTAUTH_SECRET` is set
- Verify user is logged in (check browser console)
- Check NextAuth session in browser DevTools

### Cloudinary upload fails
- Verify `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is correct
- Verify `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` exists and is unsigned
- Check CORS settings in Cloudinary
- Verify file size is under 5MB

### Addresses not saving
- Check MongoDB connection string
- Verify user is logged in
- Check browser console for errors
- Verify NextAuth session is valid

### Settings page redirects to login
- Check if authenticated
- Verify `NEXTAUTH_SECRET` is set
- Clear browser cookies and try again

## Deployment Notes

### For Vercel/Production:

1. Add all environment variables to your hosting platform
2. Cloudinary URL must be HTTPS
3. NextAuth URL must match your domain
4. MongoDB should use production cluster
5. Test profile photo upload on staging first

### For Local Development:

```bash
# Generate a random secret for local development
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Add to .env.local
NEXTAUTH_SECRET=<generated_secret>
```

## Security Notes

- ✅ Never commit `.env.local` to git (add to .gitignore)
- ✅ Use different secrets for dev/staging/production
- ✅ Cloudinary upload preset should remain unsigned for client-side uploads
- ✅ MongoDB credentials should use IP whitelist
- ✅ Keep NEXTAUTH_SECRET secure (minimum 32 characters)
