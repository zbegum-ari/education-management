import express from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { prisma } from '../index.js';

const router = express.Router();

// Get submissions
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let submissions;

    if (req.userRole === 'teacher') {
      const teacherAssignments = await prisma.assignment.findMany({
        where: { teacherId: req.userId! },
        select: { id: true },
      });

      submissions = await prisma.submission.findMany({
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
          files: true,
          grade: {
            select: {
              id: true,
              grade: true,
              feedback: true,
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
      });
    } else {
      submissions = await prisma.submission.findMany({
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
          files: true,
          grade: {
            select: {
              id: true,
              grade: true,
              feedback: true,
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
      });
    }

    res.json(submissions);
  } catch (error: any) {
    console.error('Get submissions error:', error);
    res.status(500).json({ error: 'Failed to get submissions' });
  }
});

// Create submission (student only)
router.post('/', authenticate, requireRole(['student']), async (req: AuthRequest, res) => {
  try {
    const { assignmentId, content, files } = req.body;

    if (!assignmentId || !content) {
      return res.status(400).json({ error: 'Assignment ID and content are required' });
    }

    // Check if assignment exists and student has access
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { class: { include: { students: true } } },
    });

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    // Check if student is in the class
    if (!assignment.class.students.some((s) => s.id === req.userId)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Check if already submitted
    const existing = await prisma.submission.findUnique({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId: req.userId!,
        },
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'Already submitted' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    const submission = await prisma.submission.create({
      data: {
        assignmentId,
        studentId: req.userId!,
        studentName: user?.name || '',
        content,
        files: files
          ? {
              create: files.map((file: any) => ({
                name: file.name,
                size: file.size,
                type: file.type,
                base64: file.base64,
              })),
            }
          : undefined,
      },
      include: {
        files: true,
        assignment: {
          select: {
            id: true,
            title: true,
            type: true,
          },
        },
      },
    });

    res.status(201).json(submission);
  } catch (error: any) {
    console.error('Create submission error:', error);
    res.status(500).json({ error: 'Failed to create submission' });
  }
});

export default router;

