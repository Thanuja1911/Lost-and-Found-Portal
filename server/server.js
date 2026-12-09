
const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);

let itemsCollection;

async function startServer() {
    try {
        await client.connect();

        const database = client.db("lost_and_found_database");
        itemsCollection = database.collection("items");

        console.log("MongoDB connected successfully!");

        app.listen(5000, () => {
            console.log("Server running at http://localhost:5000");
        });
    } catch (error) {
        console.log(error);
    }
}

// Add an item
app.post("/add-item", async (req, res) => {
    try {
        const { type, name, location, contact, description } = req.body;

        if (!type || !name || !location || !contact) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        const newItem = {
            type,
            name,
            location,
            contact,
            description: description || "",
            status: "Open",
            createdAt: new Date()
        };

        await itemsCollection.insertOne(newItem);
        res.status(201).json({ message: "Item added successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error adding item" });
    }
});

// Get all items
app.get("/items", async (req, res) => {
    try {
        const items = await itemsCollection.find().sort({ createdAt: -1 }).toArray();
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: "Error fetching items" });
    }
});

// Search items
app.get("/search", async (req, res) => {
    try {
        const keyword = req.query.keyword || "";

        const items = await itemsCollection.find({
            $or: [
                { name: { $regex: keyword, $options: "i" } },
                { location: { $regex: keyword, $options: "i" } }
            ]
        }).toArray();

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: "Search failed" });
    }
});

// Update item
app.put("/update-item/:id", async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid item ID" });
        }

        const { name, location, contact, description, status } = req.body;

        const result = await itemsCollection.updateOne(
            { _id: new ObjectId(req.params.id) },
            {
                $set: { name, location, contact, description, status }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item updated successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Update failed" });
    }
});

// Delete item
app.delete("/delete-item/:id", async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid item ID" });
        }

        const result = await itemsCollection.deleteOne({
            _id: new ObjectId(req.params.id)
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Delete failed" });
    }
});

// Mark item as returned
app.patch("/return-item/:id", async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid item ID" });
        }

        const result = await itemsCollection.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { status: "Returned" } }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item marked as returned!" });
    } catch (error) {
        res.status(500).json({ message: "Operation failed" });
    }
});

startServer();
