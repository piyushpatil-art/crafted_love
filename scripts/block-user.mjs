#!/usr/bin/env node

// Simple script to block a user by email
import mongoose from 'mongoose';
import User from './models/User.js';

async function blockUser() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/crafted_love';
        console.log('🔗 Connecting to MongoDB...');
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to MongoDB');

        const email = 'testblock@example.com';
        console.log(`🔍 Finding user with email: ${email}`);
        
        const result = await User.findOneAndUpdate(
            { email },
            { isBlocked: true },
            { new: true }
        );

        if (result) {
            console.log('✅ User updated successfully:');
            console.log(`   Email: ${result.email}`);
            console.log(`   isBlocked: ${result.isBlocked}`);
        } else {
            console.log(`❌ User not found with email: ${email}`);
        }
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error instanceof Error ? error.message : error);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

blockUser();
