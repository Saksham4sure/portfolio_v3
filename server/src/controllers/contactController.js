import { AppError } from '../middleware/errorHandler.js';
import { Message } from '../models/Message.js';

export async function submitMessage(req, res) {
  const { name, email, subject, message, website } = req.body || {};

  // Silent honeypot filter for automated bots
  if (typeof website === 'string' && website.trim().length > 0) {
    res.status(200).json({
      success: true,
      message: 'Message received. Thank you for reaching out!',
    });
    return;
  }

  if (typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
    throw new AppError('Name, email, and message are required', 400);
  }

  const created = await Message.create({
    name: name.trim(),
    email: email.trim(),
    subject: typeof subject === 'string' && subject.trim() ? subject.trim() : 'Portfolio Inquiry',
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Message received. Thank you for reaching out!',
    data: created,
  });
}

export async function getMessages(_req, res) {
  const messages = await Message.find().sort({ createdAt: -1 }).lean();
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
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
