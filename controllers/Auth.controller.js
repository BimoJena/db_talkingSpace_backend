import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import User from '../models/User.model.js';

export const Signup = async (req,res) => {
    try{
        const {name, email, password} = req.body;

        //check all fields are there or not
        if(!name || !email || !password){
            return res.status(400).json({message: "All fields are required."});
        }

        //check if already user exist
        const userExist = await User.findOne({email});
        if(userExist){
            return res.status(409).json({message: "User already exist."});
        }

        //hasing
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        //create new user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        })

        //create jwt token
        const token = jwt.sign(
            {id: user._id, name: user.name, email: user.email},
            process.env.JWT_SECRET,
            {expiresIn: '7d'}
        )
        res.status(201).json({
            message: "User successfully created.",
            user:{
                id: user._id,
                name: user.name,
                email: user.email
            },token,
        })
    }catch(err){
        console.error(`Signup error occured: ${err}`);
        res.status(500).json({message: "server signup error"})
    }
}

export const Login = async (req,res) =>{
    try{
        const {email, password} = req.body;
        
        if(!email || !password){
            return res.status(400).json({message: "All fields are required"});
        }

        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({message: "User is not available! Please Register"})
        }

        //password matching
        const isPasswordCorrect = await bcrypt.compare(req.body.password, user.password);
        if(!isPasswordCorrect){
            return res.status(400).json({message: "Invalid password"});
        }

        const token = jwt.sign(
            {id: user._id, name: user.name, email: user.email},
            process.env.JWT_SECRET,
            {expiresIn: '7d'},
        )
        
        res.status(200).json({
            message: "Loggin Successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        })
    }catch(err){
        console.error("Login errro: ", err);
        return res.status(500).json({message: "Server error"});
    }
}