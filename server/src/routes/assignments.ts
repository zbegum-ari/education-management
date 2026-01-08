import express from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { prisma } from '../index.js';

const router = express.Router();

// Get assignments
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let assignments;

    if (req.userRole === 'teacher') {
      assignments = await prisma.assignment.findMany({
        where: { teacherId: req.userId! },
        include: {
          class: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              submissions: true,
              grades: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      // Get student's class
      const user = await prisma.user.findUnique({
        where: { id: req.userId! },
      });

      if (!user?.classId) {
        return res.json([]);
      }

      assignments = await prisma.assignment.findMany({
        where: { classId: user.classId },
        include: {
          class: {
            select: {
              id: true,
              name: true,
            },
          },
          submissions: {
            where: { studentId: req.userId! },
            select: {
              id: true,
              submittedAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    res.json(assignments);
  } catch (error: any) {
    console.error('Get assignments error:', error);
    res.status(500).json({ error: 'Failed to get assignments' });
  }
});

// Create assignment (teacher only)
router.post('/', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { title, description, type, classId, dueDate } = req.body;

    if (!title || !description || !type || !classId || !dueDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Verify class belongs to teacher
    const classItem = await prisma.class.findUnique({
      where: { id: classId },
    });

    if (!classItem || classItem.teacherId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        type,
        teacherId: req.userId!,
        teacherName: user?.name || '',
        classId,
        dueDate: new Date(dueDate),
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json(assignment);
  } catch (error: any) {
    console.error('Create assignment error:', error);
    res.status(500).json({ error: 'Failed to create assignment' });
  }
});

// Update assignment (teacher only)
router.put('/:id', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { title, description, type, dueDate } = req.body;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
    });

    if (!assignment || assignment.teacherId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updated = await prisma.assignment.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(type && { type }),
        ...(dueDate && { dueDate: new Date(dueDate) }),
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Update assignment error:', error);
    res.status(500).json({ error: 'Failed to update assignment' });
  }
});

// Delete assignment (teacher only)
router.delete('/:id', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
    });

    if (!assignment || assignment.teacherId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.assignment.delete({
      where: { id },
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete assignment error:', error);
    res.status(500).json({ error: 'Failed to delete assignment' });
  }
});

export default router;

