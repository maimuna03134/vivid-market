const { getDB } = require("../config/db");

// Role verification middlewares (use them after verifyFBToken)
const verifyAdmin = async (req, res, next) => {
    try {
        const email = req.decoded.email;
        const db = await getDB();
        const user = await db.collection("users").findOne({ email });

        if (user?.role !== "admin") {
            return res.status(403).send({ message: "forbidden access" });
        }

        next();
    } catch (error) {
        console.error("verifyAdmin error:", error);
        res.status(500).send({ message: "Failed to verify role" });
    }
};

const verifySeller = async (req, res, next) => {
    try {
        const email = req.decoded.email;
        const db = await getDB();
        const user = await db.collection("users").findOne({ email });

        if (user?.role !== "seller") {
            return res.status(403).send({ message: "forbidden access" });
        }

        next();
    } catch (error) {
        console.error("verifySeller error:", error);
        res.status(500).send({ message: "Failed to verify role" });
    }
};

module.exports = { verifyAdmin, verifySeller };