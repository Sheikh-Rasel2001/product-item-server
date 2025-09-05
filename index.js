const express = require('express');
const app = express();
const cors = require('cors');

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send("ProductDB is Running");
})

// user : productDB
// pass : productdb12

const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = "mongodb+srv://productDB:productdb12@cluster0.syoqmax.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run ()  {
    try{
        await client.connect();

        const dataBase = client.db("productDB");
        const productCollection = dataBase.collection("products")

        app.get('/products', async (req, res) => {
            const cursor = productCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        })

        app.post('/products', async (req, res) => {
            const addProducts = req.body;
            const result = await productCollection.insertOne(addProducts);
            res.send(result)
        })

        app.get('/products/:id', async (req, res) => {
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await productCollection.findOne(query);
            res.send(result);
        })

        app.put('/products/:id', async (req, res) => {
            const id = req.params.id;
            const filter = {_id: new ObjectId(id)};
            const product = req.body;
            const updateDoc = {
                $set : {
                    name : product.name,
                    place : product.place,
                    price: product.price
                }
            }
            const options = {upsert: false};
            const result = await productCollection.updateOne(filter, updateDoc, options);
            res.send(result);
        })

        app.delete('/products/:id', async (req, res) => {
            const id = req.params.id;
            const query = {_id: new ObjectId(id)};
            const result = await productCollection.deleteOne(query);
            res.send(result);
        })

       await client.db("admin").command({ping: 1});
        console.log("You successfully connected to MongoDB")
    }
    finally{
        
    }
}
run().catch(console.dir);


app.listen(port, () => {
    console.log(`ProductDB app listening on port ${port}`);
})