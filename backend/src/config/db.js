const { MongoClient, ServerApiVersion } = require("mongodb");

const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.imnpg23.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: false,
        deprecationErrors: true,
    },
});

let dbInstance = null;
let connectPromise = null;

// Connects once, then re-uses the same connection for every request
async function getDB() {
    if (dbInstance) return dbInstance;

    if (!connectPromise) {
        connectPromise = client.connect().then(() => {
            dbInstance = client.db("vivid-market");
            console.log("MongoDB connected");
            return dbInstance;
        });
    }

    return connectPromise;
}

module.exports = { getDB, client };