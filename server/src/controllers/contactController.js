import { AppError } from '../middleware/errorHandler.js';
import { Message } from '../models/Message.js';

export async function submitMessage(req, res) {
  const { name, email, subject, message } = req.body;

  const created = await Message.create({
    name,
    email,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Message received. Thank you for reaching out!',
    data: created,
  });
}

export async function getMessages(_req, res) {
  const messages = await Message.find().sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    count: messages.length,
    messages,
  });
}

export async function updateMessageStatus(req, res) {
  const isRead = typeof req.body?.isRead === 'boolean' ? req.body.isRead : true;
  const updated = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    throw new AppError('Message not found', 404);
  }

  res.json({
    success: true,
    data: updated,
  });
}

export async function deleteMessage(req, res) {
  const deleted = await Message.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Message not found', 404);
  }

  res.json({
    success: true,
    message: 'Message deleted',
  });
}
