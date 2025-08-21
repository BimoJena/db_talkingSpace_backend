// import Message from "../models/Message.model.js";

// export const createMessage = async (req, res) =>{
//     try{
//         const {content} = req.body;
//         if(!content){
//             return res.status(400).json({message: "Message is required."});
//         }
//         let message = await Message.create({
//             content,
//             author: req.user._id
//         });
//         message = await message.populate("author", "name");
//         res.status(201).json(message);
//     }catch(err){
//         console.error(err);
//         return res.status(500).json({message: err.message});
//     }
// }


// export const getMessages = async (req, res) => {
//     try {
//         const messages = await Message.find().populate("author", "name");
//         res.status(200).json(messages);
//     } catch (err) {
//         res.status(500).json({ message: err.message });
//     }
// };




import Message from "../models/Message.model.js";

export const createMessage = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: "Message is required." });
    }

    let message = await Message.create({
      content,
      author: req.user._id,
    });

    message = await message.populate("author", "name");

    // ✅ socket emit from backend
    const io = req.app.get("io");
    io.emit("receiveMessage", message);

    res.status(201).json(message);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find()
      .populate("author", "name")
      .sort({ createdAt: -1 }); // ✅ newest first
    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
