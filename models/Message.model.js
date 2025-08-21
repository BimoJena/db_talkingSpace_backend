import mongoose from 'mongoose';

const MessageSchema = mongoose.Schema({
    content:{
        type: String,
        required: true,
        maxLength: 300
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {timestamps: true});

const Message = mongoose.model("Message", MessageSchema);

export default Message;