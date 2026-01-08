import express from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { prisma } from '../index.js';

const router = express.Router();

// Get grades
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let grades;

    if (req.userRole === 'teacher') {
      const teacherAssignments = await prisma.assignment.findMany({
        where: { teacherId: req.userId! },
        select: { id: true },
      });

      grades = await prisma.grade.findMany({
        where: {
          assignmentId: {
            in: teacherAssignments.map((a) => a.id),
          },
        },
        include: {
          assignment: {
            select: {
              id: true,
              title: true,
              type: true,
            },
          },
          student: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { gradedAt: 'desc' },
      });
    } else {
      grades = await prisma.grade.findMany({
        where: { studentId: req.userId! },
        include: {
          assignment: {
            select: {
              id: true,
              title: true,
              type: true,
              dueDate: true,
            },
          },
        },
        orderBy: { gradedAt: 'desc' },
      });
    }

    res.json(grades);
  } catch (error: any) {
    console.error('Get grades error:', error);
    res.status(500).json({ error: 'Failed to get grades' });
  }
});

// Create or update grade (teacher only)
router.post('/', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { assignmentId, studentId, grade, feedback } = req.body;

    if (!assignmentId || !studentId || grade === undefined) {
      return res.status(400).json({ error: 'Assignment ID, student ID, and grade are required' });
    }

    if (grade < 0 || grade > 100) {
      return res.status(400).json({ error: 'Grade must be between 0 and 100' });
    }

    // Verify assignment belongs to teacher
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment || assignment.teacherId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Check if grade exists
    const existing = await prisma.grade.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId,
        },
      },
    });

    let result;

    if (existing) {
      // Update existing grade
      result = await prisma.grade.update({
        where: { id: existing.id },
        data: {
          grade,
          feedback,
          gradedAt: new Date(),
        },
        include: {
          assignment: {
            select: {
              id: true,
              title: true,
            },
          },
          student: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    } else {
      // Create new grade
      result = await prisma.grade.create({
        data: {
          assignmentId,
          assignmentTitle: assignment.title,
          studentId,
          grade,
          feedback,
        },
        include: {
          assignment: {
            select: {
              id: true,
              title: true,
            },
          },
          student: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    }

    res.json(result);
  } catch (error: any) {
    console.error('Create/update grade error:', error);
    res.status(500).json({ error: 'Failed to create/update grade' });
  }
});

export default router;

