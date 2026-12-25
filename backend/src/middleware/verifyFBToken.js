const admin = require("../config/firebaseAdmin");

// Checks the Firebase ID token (a JWT) sent as "Authorization: Bearer <token>"
const verifyFBToken = async (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ message: "unauthorized access" });
    }

    if (!token.startsWith("Bearer ")) {
        return res
            .status(401)
            .send({ message: "Unauthorized access - Invalid token format" });
    }

    try {
        const idToken = token.split(" ")[1];
        const decoded = await admin.auth().verifyIdToken(idToken);
        req.decoded = { email: decoded.email };
        next();
    } catch (err) {
        return res.status(401).send({ message: "unauthorized access" });
    }
};

module.exports = { verifyFBToken };