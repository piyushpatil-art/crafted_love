const mongoose = require("mongoose");
const User = require("./models/User").default;

async function blockUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const result = await User.findOneAndUpdate(
            { email: "testblock@example.com" },
            { isBlocked: true },
            { new: true }
        );
        console.log("✅ User blocked:", result);
        process.exit(0);
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

blockUser();
