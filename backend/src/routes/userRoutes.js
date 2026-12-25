const express = require("express");
const router = express.Router();
const { getDB } = require("../config/db");
const { verifyFBToken } = require("../middleware/verifyFBToken");
const { verifyAdmin } = require("../middleware/verifyRole");
const { checkDemoUser } = require("../middleware/checkDemoUser");

const ALLOWED_ROLES = ["customer", "seller", "admin"];

// Save the user in MongoDB after register/login.
// (No checkDemoUser here on purpose: demo accounts must still be able to log in.)
router.post("/user", verifyFBToken, async (req, res) => {
    try {
        const db = await getDB();
        const usersCollection = db.collection("users");

        // take the email from the verified token, never from the request body
        const email = req.decoded.email;
        const { name, photo, role } = req.body;

        const query = { email };

        const alreadyExists = await usersCollection.findOne(query);

        if (alreadyExists) {
            // existing user: only update last login, never touch the role
            const result = await usersCollection.updateOne(query, {
                $set: {
                    last_loggedIn: new Date().toDateString(),
                },
            });
            return res.send(result);
        }

        const userData = {
            name: name || "",
            email,
            photo: photo || null,
            // admins are invite-only: a new account can only be a customer or a seller
            role: role === "seller" ? "seller" : "customer",
            created_at: new Date().toISOString(),
            last_loggedIn: new Date().toDateString(),
        };

        const result = await usersCollection.insertOne(userData);
        res.send(result);
    } catch (error) {
        console.error("Error saving user:", error);
        res.status(500).send({ message: "Failed to save user" });
    }
});

// Get the role of the logged in user
router.get("/user/role/:email", verifyFBToken, async (req, res) => {
    try {
        const email = req.params.email;

        // a user can only ask for their own role
        if (email !== req.decoded.email) {
            return res.status(403).send({ message: "Forbidden Access" });
        }

        const db = await getDB();
        const result = await db.collection("users").findOne({ email });
        res.send({ role: result?.role });
    } catch (error) {
        console.error("Error fetching role:", error);
        res.status(500).send({ message: "Failed to fetch role" });
    }
});

// Admin: change a user's role (this is how new admins get invited)
router.patch(
    "/update-role",
    verifyFBToken,
    verifyAdmin,
    checkDemoUser,
    async (req, res) => {
        try {
            const { email, role } = req.body;

            if (!email || !ALLOWED_ROLES.includes(role)) {
                return res
                    .status(400)
                    .send({ message: "A valid email and role are required" });
            }

            const db = await getDB();
            const result = await db
                .collection("users")
                .updateOne({ email: email.trim().toLowerCase() }, { $set: { role } });

            if (result.matchedCount === 0) {
                return res.status(404).send({ message: "User not found" });
            }

            res.send(result);
        } catch (error) {
            console.error("Update role error:", error);
            res.status(500).send({ message: "Failed to update role" });
        }
    }
);

module.exports = router;