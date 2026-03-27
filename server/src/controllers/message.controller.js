import prisma from "../../PrismaClient.js";
import {io} from '../server.js';

export const getMessages = async (req, res) => {
  try {
    const { groupId } = req.params; // ✅ FIXED

    const messages = await prisma.message.findMany({
      where: { groupId }, // ✅ matches correctly
      include: {
        sender: { select: { name: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    const formatted = messages.map((m) => ({
      id: m.id,
      content: m.content,
      sender: m.sender?.name || "Unknown",
      senderId: m.senderId,
      createdAt: m.createdAt,
      groupId: m.groupId, // ✅ optional but VERY useful for frontend
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

//create a message
export const sendMessage = async (req, res) => {
  try {
    const { content, groupId } = req.body;
    const senderId = req.user?.id || req.body.senderId;

    const savedMessage = await prisma.message.create({
      data: {
        content,
        groupId,
        senderId,
      },
      include: {
        sender: { select: { name: true } },
      },
    });

    const formattedMessage = {
      id: savedMessage.id,
      content: savedMessage.content,
      sender: savedMessage.sender.name,
      senderId: savedMessage.senderId,
      createdAt: savedMessage.createdAt,
      groupId,
    };

    // 🔥 Emit from backend (BEST PRACTICE)
    io.to(groupId).emit("receiveMessage", formattedMessage);

    res.json(formattedMessage);

  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ error: "Failed to send message" });
  }
};