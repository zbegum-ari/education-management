import express from 'express';
import { customAlphabet } from 'nanoid';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { prisma } from '../index.js';

// Generate 6-character uppercase alphanumeric code
const generateJoinCode = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 6);

const router = express.Router();

// Get all classes (teacher's classes or student's class)
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let classes;

    if (req.userRole === 'teacher') {
      classes = await prisma.class.findMany({
        where: { teacherId: req.userId! },
        include: {
          students: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      classes = await prisma.class.findMany({
        where: {
          students: {
            some: { id: req.userId! },
          },
        },
        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    res.json(classes);
  } catch (error: any) {
    console.error('Get classes error:', error);
    res.status(500).json({ error: 'Failed to get classes' });
  }
});

// Create class (teacher only)
router.post('/', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Class name is required' });
    }

    // Generate 6-character join code
    const joinCode = generateJoinCode();

    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const classItem = await prisma.class.create({
      data: {
        name,
        description,
        teacherId: req.userId!,
        joinCode,
      },
      include: {
        students: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json(classItem);
  } catch (error: any) {
    console.error('Create class error:', error);
    res.status(500).json({ error: 'Failed to create class' });
  }
});

// Join class by code (student only)
router.post('/join', authenticate, requireRole(['student']), async (req: AuthRequest, res) => {
  try {
    const { joinCode } = req.body;

    if (!joinCode) {
      return res.status(400).json({ error: 'Join code is required' });
    }

    const classItem = await prisma.class.findUnique({
      where: { joinCode: joinCode.toUpperCase() },
      include: { students: true },
    });

    if (!classItem) {
      return res.status(404).json({ error: 'Invalid join code' });
    }

    // Check if already in class
    if (classItem.students.some((s) => s.id === req.userId!)) {
      return res.status(400).json({ error: 'Already in this class' });
    }

    // Add student to class
    await prisma.class.update({
      where: { id: classItem.id },
      data: {
        students: {
          connect: { id: req.userId! },
        },
      },
    });

    // Update user's classId
    await prisma.user.update({
      where: { id: req.userId! },
      data: { classId: classItem.id },
    });

    const updatedClass = await prisma.class.findUnique({
      where: { id: classItem.id },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        students: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.json(updatedClass);
  } catch (error: any) {
    console.error('Join class error:', error);
    res.status(500).json({ error: 'Failed to join class' });
  }
});

// Leave class (student only)
router.post('/:id/leave', authenticate, requireRole(['student']), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const classItem = await prisma.class.findUnique({
      where: { id },
    });

    if (!classItem) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Remove student from class
    await prisma.class.update({
      where: { id },
      data: {
        students: {
          disconnect: { id: req.userId! },
        },
      },
    });

    // Clear user's classId
    await prisma.user.update({
      where: { id: req.userId! },
      data: { classId: null },
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Leave class error:', error);
    res.status(500).json({ error: 'Failed to leave class' });
  }
});

// Delete class (teacher only)
router.delete('/:id', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const classItem = await prisma.class.findUnique({
      where: { id },
    });

    if (!classItem) {
      return res.status(404).json({ error: 'Class not found' });
    }

    if (classItem.teacherId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.class.delete({
      where: { id },
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete class error:', error);
    res.status(500).json({ error: 'Failed to delete class' });
  }
});

export default router;

