// controllers/groupController.js

import prisma from "../../PrismaClient.js";

export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.userId;

    // Validation
    if (!name) {
      return res.status(400).json({ error: "Group name is required" });
    }

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Create group + add creator as member
    const group = await prisma.group.create({
      data: {
        name,
        description,
        createdBy: userId,

        members: {
          create: {
            userId: userId,
          },
        },
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    return res.status(201).json({
      message: "Group created successfully",
      group,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to create group",
    });
  }
};

//fetch all the groups
export const getAllGroups = async (req, res) => {
  try {
    const groups = await prisma.group.findMany({
      orderBy: {
        createdAt: "desc", // newest first
      },
      include: {
        creator: {
          select: { id: true, name: true, email: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
        },
        _count: {
          select: { members: true }, // number of members
        },
      },
    });

    res.status(200).json(groups);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch groups" });
  }
};

// JOIN GROUP
export const joinGroup = async (req, res) => {
  try {
    const userId = req.userId; // from auth middleware
    const { groupId } = req.body;

    // Check if group exists
    const group = await prisma.group.findUnique({
      where: { id: groupId },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if already a member
    const existing = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: "Already joined this group" });
    }

    // Create membership
    const membership = await prisma.groupMember.create({
      data: {
        userId,
        groupId,
      },
    });

    res.json({ message: "Joined group successfully", membership });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

//get a group by id
export const getGroupById = async (req, res) => {
  const { id } = req.params;

  try {
    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true } },
        members: { select: { userId: true } },
      },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Add members count
    const groupWithCount = {
      ...group,
      _count: {
        members: group.members.length,
      },
    };

    res.json(groupWithCount);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};


//get all the members
export const getGroupMembers = async (req, res) => {
  try {
    const { id } = req.params;

    const members = await prisma.groupMember.findMany({
      where: { groupId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json(members);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};