import express, { urlencoded } from 'express';
import mongoose from 'mongoose';
import multer from 'multer'
import path from 'path'
import {config} from "dotenv"
 
const app = express();
app.use(express.urlencoded({extended:true}))

config({path:".env"})

import { v2 as cloudinary} from 'cloudinary';

cloudinary.config({
    cloud_name:"dj6nghkgb",
    api_key:"251356281973417",
    api_secret:"TK5M8ujzvRXRr5I-txOLMk6vzD8"
})

mongoose.connect(process.env.MONGO_URI,{
    dbName:"NodeJs_Mastery_Course",
}).then(()=>console.log("MongoDb Connected successfully")).catch((err)=>console.log(err));

//Home page
app.get('/',(req,res)=>{
    res.render("index.ejs",{url:null})
});

//disk storage

const storage = multer.diskStorage({
  //destination: "./public/uploads",
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix)
  }
})

const upload = multer({ storage: storage });

//uploading to multer and mongoDb

const imageSchema = new mongoose.Schema({
    filename:String,
    public_id:String,
    imageUrl:String,
})
const File = mongoose.model("cloudinary",imageSchema);

//uploading image


app.post("/upload", upload.single("file"), async(req,res)=>{

    if(!req.file) return res.json({message:"Your Image is Uploaded.....,, Please Upload new image"})
    const file = req.file.path;
    const cloudinaryRes= await cloudinary.uploader.upload(file,{folder:"NodeJs_Mastery"});

    //save to database
    const db= await File.create({
        filename:file.originalname,
        public_id:cloudinaryRes.public_id,
        imageUrl:cloudinaryRes.secure_url,
    });

    
    res.render("index.ejs",{url:cloudinaryRes.secure_url});
    //res.json({message:"file uploaded successfully.....",cloudinaryRes})

})

const port =process.env.PORT;
 
app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})