import prisma from "../../PrismaClient.js";
import { io } from "../server.js";

export const getMessages = async (req, res) => {
  try {
    const { groupId } = req.params;

    const messages = await prisma.message.findMany({
      where: { groupId },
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
      groupId: m.groupId,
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
    const senderId = req.userId;

    if (!content || !groupId) {
      return res.status(400).json({ error: "Missing data" });
    }

    // ✅ CHECK MEMBERSHIP CORRECTLY
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        members: {
          where: { userId: senderId },
        },
      },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    if (group.members.length === 0) {
      return res.status(403).json({
        error: "You are not a member of this group",
      });
    }

    // ✅ SAVE MESSAGE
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

    // SOCKET EMIT
    io.to(groupId).emit("receiveMessage", formattedMessage);

    res.json(formattedMessage);
  } catch (err) {
    console.error("🔥 ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
