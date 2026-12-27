const express = require("express");
const router = express.Router();
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { verifyFBToken } = require("../middleware/verifyFBToken");
const { verifyAdmin, verifySeller } = require("../middleware/verifyRole");
const { checkDemoUser } = require("../middleware/checkDemoUser");

// GET /products — public storefront listing (only approved products), with filters
router.get("/products", async (req, res) => {
    try {
        const db = await getDB();
        const { search, category, brand, minPrice, maxPrice, rating, sort, page = 1, limit = 8 } = req.query;
        const query = { status: "approved" };

        if (search) query.name = { $regex: search, $options: "i" };
        if (category) query.category = { $in: category.split(",") };
        if (brand) query.brand = { $in: brand.split(",") };
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }
        if (rating) query.rating = { $gte: parseFloat(rating) };

        const sortOptions = {
            "price-asc": { price: 1 },
            "price-desc": { price: -1 },
            newest: { createdAt: -1 },
            deals: { discount: -1 },
        }[sort] || { reviews: -1 }; // default: popularity

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const items = await db.collection("products").find(query).sort(sortOptions).skip(skip).limit(parseInt(limit)).toArray();
        const total = await db.collection("products").countDocuments(query);

        res.send({ items, total, page: parseInt(page), totalPages: Math.max(1, Math.ceil(total / parseInt(limit))) });
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).send({ message: "Failed to fetch products" });
    }
});

// GET /products/featured — for the home page
router.get("/products/featured", async (req, res) => {
    try {
        const db = await getDB();
        const items = await db.collection("products").find({ status: "approved" }).sort({ reviews: -1 }).limit(8).toArray();
        res.send(items);
    } catch (error) {
        console.error("Error fetching featured products:", error);
        res.status(500).send({ message: "Failed to fetch featured products" });
    }
});

// GET /products/mine — the logged-in seller's own products (any status)
router.get("/products/mine", verifyFBToken, async (req, res) => {
    try {
        const db = await getDB();
        const items = await db.collection("products").find({ sellerEmail: req.decoded.email }).sort({ createdAt: -1 }).toArray();
        res.send(items);
    } catch (error) {
        console.error("Error fetching seller products:", error);
        res.status(500).send({ message: "Failed to fetch your products" });
    }
});

// GET /products/:id — a single product's details (public, must be approved
// unless the requester is the seller who owns it, or an admin)
router.get("/products/:id", async (req, res) => {
    try {
        const db = await getDB();
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ message: "Invalid product id" });

        const product = await db.collection("products").findOne({ _id: new ObjectId(id) });
        if (!product) return res.status(404).send({ message: "Product not found" });

        if (product.status !== "approved") {
            const token = req.headers.authorization;
            if (!token || !token.startsWith("Bearer ")) return res.status(404).send({ message: "Product not found" });
            const admin = require("../config/firebaseAdmin");
            try {
                const decoded = await admin.auth().verifyIdToken(token.split(" ")[1]);
                const isOwner = decoded.email === product.sellerEmail;
                const user = await db.collection("users").findOne({ email: decoded.email });
                const isAdmin = user?.role === "admin";
                if (!isOwner && !isAdmin) return res.status(404).send({ message: "Product not found" });
            } catch {
                return res.status(404).send({ message: "Product not found" });
            }
        }
        res.send(product);
    } catch (error) {
        console.error("Error fetching product:", error);
        res.status(500).send({ message: "Failed to fetch product" });
    }
});

// POST /products — a seller creates or re-submits a product
router.post("/products", verifyFBToken, verifySeller, checkDemoUser, async (req, res) => {
    try {
        const db = await getDB();
        const productData = req.body;
        if (!productData.name || !productData.sku || !productData.price) {
            return res.status(400).send({ message: "Name, SKU and price are required" });
        }
        const newProduct = {
            ...productData,
            sellerEmail: req.decoded.email,
            // the seller's own status choice (draft/pending) is respected, defaulting to pending
            status: productData.status === "draft" ? "draft" : "pending",
            rating: 0,
            reviews: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        const result = await db.collection("products").insertOne(newProduct);
        res.send(result);
    } catch (error) {
        console.error("Error creating product:", error);
        res.status(500).send({ message: "Failed to create product" });
    }
});

// PATCH /products/:id — a seller updates their own product (resubmits for approval)
router.patch("/products/:id", verifyFBToken, verifySeller, checkDemoUser, async (req, res) => {
    try {
        const db = await getDB();
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ message: "Invalid product id" });

        const product = await db.collection("products").findOne({ _id: new ObjectId(id) });
        if (!product) return res.status(404).send({ message: "Product not found" });
        if (product.sellerEmail !== req.decoded.email) return res.status(403).send({ message: "Forbidden Access" });

        const update = { ...req.body, updatedAt: new Date().toISOString() };
        delete update._id;
        delete update.sellerEmail; // ownership can never be changed via this route
        delete update.rating;
        delete update.reviews;
        delete update.createdAt;
        // a seller can never approve their own product: every edit is a draft or waits for the admin
        update.status = req.body.status === "draft" ? "draft" : "pending";

        const result = await db.collection("products").updateOne({ _id: new ObjectId(id) }, { $set: update });
        res.send(result);
    } catch (error) {
        console.error("Error updating product:", error);
        res.status(500).send({ message: "Failed to update product" });
    }
});

// DELETE /products/:id — a seller deletes their own product
router.delete("/products/:id", verifyFBToken, verifySeller, checkDemoUser, async (req, res) => {
    try {
        const db = await getDB();
        const id = req.params.id;
        if (!ObjectId.isValid(id)) return res.status(400).send({ message: "Invalid product id" });

        const product = await db.collection("products").findOne({ _id: new ObjectId(id) });
        if (!product) return res.status(404).send({ message: "Product not found" });
        if (product.sellerEmail !== req.decoded.email) return res.status(403).send({ message: "Forbidden Access" });

        const result = await db.collection("products").deleteOne({ _id: new ObjectId(id) });
        res.send(result);
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).send({ message: "Failed to delete product" });
    }
});

// PATCH /products/:id/approve — admin approves or rejects a pending product
router.patch("/products/:id/approve", verifyFBToken, verifyAdmin, checkDemoUser, async (req, res) => {
    try {
        const db = await getDB();
        const id = req.params.id;
        const { status } = req.body;
        if (!ObjectId.isValid(id)) return res.status(400).send({ message: "Invalid product id" });
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).send({ message: "Status must be 'approved' or 'rejected'" });
        }
        const result = await db.collection("products").updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date().toISOString() } });
        if (result.matchedCount === 0) return res.status(404).send({ message: "Product not found" });
        res.send(result);
    } catch (error) {
        console.error("Error reviewing product:", error);
        res.status(500).send({ message: "Failed to review product" });
    }
});

// GET /products-pending — admin's approval queue
router.get("/products-pending", verifyFBToken, verifyAdmin, async (req, res) => {
    try {
        const db = await getDB();
        const items = await db.collection("products").find({ status: "pending" }).sort({ createdAt: -1 }).toArray();
        res.send(items);
    } catch (error) {
        console.error("Error fetching pending products:", error);
        res.status(500).send({ message: "Failed to fetch pending products" });
    }
});

module.exports = router;