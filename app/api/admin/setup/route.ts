import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

/**
 * SETUP ENDPOINT - Make first user an admin
 * Call this ONCE after creating your account
 * DELETE this file after setup!
 * URL: GET /api/admin/setup?email=your-email@example.com
 */
export async function GET(request: Request) {
  try {
    // Connect to database
    await dbConnect();

    // Get email from query params
    const url = new URL(request.url);
    const email = url.searchParams.get('email');

    if (!email) {
      return NextResponse.json({
        error: 'Email parameter required',
        example: '/api/admin/setup?email=your-email@example.com',
        status: 400
      }, { status: 400 });
    }

    console.log('Setting up admin for:', email);

    // Check if any admin exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      return NextResponse.json({
        error: 'An admin already exists',
        message: 'For security, delete the setup file: app/api/admin/setup/route.ts'
      }, { status: 403 });
    }

    // Find user and make them admin
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({
        error: 'User not found',
        message: `No account found with email: ${email}. Please create an account first at /login`
      }, { status: 404 });
    }

    // Update user role to admin
    user.role = 'admin';
    await user.save();

    return NextResponse.json({
      success: true,
      message: `✅ User ${user.name} (${email}) is now admin!`,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
      },
    }, { status: 200 });

  } catch (error) {
    console.error('Admin setup error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({
      error: 'Setup failed',
      details: errorMessage,
      message: 'Check the server terminal for more details'
    }, { status: 500 });
  }
}
