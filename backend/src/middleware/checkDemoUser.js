const { DEMO_EMAILS } = require("../constants/demoAccounts");

// DEMO USER PROTECTION MIDDLEWARE
const checkDemoUser = async (req, res, next) => {
    const userEmail = req.decoded?.email;

    // Check if user is a demo account
    if (DEMO_EMAILS.includes(userEmail)) {
        // Allow only GET requests for demo users
        if (req.method !== "GET") {
            return res.status(403).json({
                success: false,
                message:
                    "🔒 Demo accounts have read-only access. Please register with your own account for full features.",
                isDemo: true,
            });
        }
    }

    next();
};

module.exports = { checkDemoUser };