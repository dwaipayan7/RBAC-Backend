import express from 'express'
import cors from 'cors'
import { config } from 'dotenv';
config()
import prisma from './config/prisma.js';
import authRotues from './routes/auth.routes.js'

const app = express();

const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors())
app.use('/auth', authRotues);


app.get('/', (req, res) => {
    res.send("Dwaipayan");
});


app.listen(PORT, () => {
    console.log(`Server is Running on ${PORT}`);
})