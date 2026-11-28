const admin = require("firebase-admin");

if (!process.env.FB_SERVICE_KEY) {
    throw new Error("FB_SERVICE_KEY is missing in your .env file");
}

const decoded = Buffer.from(process.env.FB_SERVICE_KEY, "base64").toString("utf8");
const serviceAccount = JSON.parse(decoded);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

module.exports = admin;