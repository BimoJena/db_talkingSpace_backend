import express from 'express';
import { createMessage, getMessages } from '../controllers/Message.controller.js';
import {protect} from '../middleware/Auth.middleware.js'


const router = express.Router();
router.post('/',protect, createMessage);
router.get('/',protect, getMessages);

export default router;