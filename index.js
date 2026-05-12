// Express framework import করা হয়েছে
const express = require("express");

// Express app create করা হয়েছে
const app = express();

// CORS middleware import করা হয়েছে
// এটি frontend এবং backend এর মধ্যে connection allow করে
const cors = require("cors");

// Load environment variables from .env
require("dotenv").config();

// Server কোন port এ চলবে সেটি define করা হয়েছে
const port = 4000;

// MongoDB package থেকে প্রয়োজনীয় জিনিস import করা হয়েছে
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

// MongoDB connection string
// এই URI ব্যবহার করে MongoDB Atlas এর সাথে connect হবে
const uri = process.env.MONGO_URI;

// ======================
// Middleware Section
// ======================

// CORS enable করা হয়েছে
// frontend থেকে request আসতে পারবে
app.use(cors());

// JSON data receive করার জন্য middleware
// frontend থেকে JSON পাঠালে Express সেটা বুঝতে পারবে
app.use(express.json());

// ======================
// MongoDB Client Setup
// ======================

// MongoDB client create করা হয়েছে
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// ======================
// Database Connection Function
// ======================

// async function ব্যবহার করা হয়েছে কারণ database connection asynchronous
async function run() {
  try {
    // MongoDB server এর সাথে connection establish করা হচ্ছে
    await client.connect();

    // "SimpleCrud" নামে database select করা হয়েছে
    const database = client.db("SimpleCrud");

    // "users" collection select করা হয়েছে
    const userCollection = database.collection("users");

    // ======================
    // GET API - All Users
    // ======================

    // এই route এ frontend request পাঠাবে
    // route: http://localhost:4000/users
    app.get("/users", async (req, res) => {
      // Database থেকে সব user data find করা হচ্ছে
      const cursor = await userCollection.find();

      // console.log(cursor);

      // cursor কে array তে convert করা হচ্ছে
      // কারণ frontend এ array আকারে data পাঠাতে হবে
      const result = await cursor.toArray();

      // Database এর data frontend এ send করা হচ্ছে
      res.send(result);
    });

    // এই route এ frontend request পাঠাবে
    // route: http://localhost:4000/users/:id
    app.get("/users/:id", async (req, res) => {
      const id = req.params.id;

      const query = {
        _id: new ObjectId(id),
      };

      const user = await userCollection.findOne(query);

      res.send(user);
    });

    // এই route এ frontend request পাঠাবে
    // route: http://localhost:4000/users/:id
    app.delete("/users/:id", async (req, res) => {
      const id = req.params.id;

      const query = {
        _id: new ObjectId(id),
      };

      const user = await userCollection.deleteOne(query);

      res.send(user);
    });

    app.post("/users", async (req, res) => {
      const newUser = req.body;
      const result = await userCollection.insertOne(newUser);
      console.log(result);

      res.send(result);
    });

    app.patch("/users/:id", async (req, res) => {
      // try {
      //   const id = req.params.id;
      //   const updatedData = req.body;

      //   const filter = { _id: new ObjectId(id) };

      //   const updatedDoc = {
      //     $set: {
      //       name: updatedData.name,
      //       email: updatedData.email,
      //       role: updatedData.role,
      //     },
      //   };

      //   const result = await userCollection.updateOne(filter, updatedDoc);

      //   res.send(result);
      // } catch (error) {
      //   console.log(error);
      //   res.status(500).send({ message: "Server Error" });
      // }

      const id = req.params.id;
      const updatedData = req.body;

      const filter = { _id: new ObjectId(id) };

      const updatedDoc = {
        $set: {
          name: updatedData.name,
          email: updatedData.email,
          role: updatedData.role,
        },
      };

      const result = await userCollection.updateOne(filter, updatedDoc);

      res.send(result);
    });

    // ======================
    // MongoDB Connection Check
    // ======================

    // MongoDB connection success হয়েছে কিনা check করছে
    await client.db("admin").command({ ping: 1 });

    // Console এ success message দেখাবে
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // কাজ শেষ হলে database connection close করার জন্য ব্যবহার করা হয়
    // এখন comment করা আছে তাই connection close হবে না
    // await client.close();
  }
}

// ======================
// Run Database Function
// ======================

// run() function execute করা হচ্ছে
run().catch((error) => {
  // যদি MongoDB connection এ error হয় তাহলে console এ দেখাবে
  console.error("MongoDB connection error:", error);
});

// ======================
// Root Route
// ======================

// Browser এ শুধু "/" route এ গেলে এই response দেখাবে
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// ======================
// Server Start
// ======================

// Express server start করা হচ্ছে
app.listen(port, () => {
  // Server কোন port এ চলছে তা console এ দেখাবে
  console.log(`Example app listening on port ${port}`);
});
