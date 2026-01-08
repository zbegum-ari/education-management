import express from 'express';
import { authenticate, requireRole, AuthRequest } from '../middleware/auth.js';
import { prisma } from '../index.js';

const router = express.Router();

// Get announcements
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    let announcements;

    if (req.userRole === 'teacher') {
      // Get teacher's classes
      const teacherClasses = await prisma.class.findMany({
        where: { teacherId: req.userId! },
        select: { id: true },
      });

      announcements = await prisma.announcement.findMany({
        where: {
          classId: {
            in: teacherClasses.map((c) => c.id),
          },
        },
        include: {
          class: {
            select: {
              id: true,
              name: true,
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

      if (user?.classId) {
        // Get announcements for student's class
        announcements = await prisma.announcement.findMany({
          where: { classId: user.classId },
          include: {
            class: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });
      } else {
        // Get join code announcements (for students not in any class)
        const allAnnouncements = await prisma.announcement.findMany({
          where: {
            classId: { not: null },
          },
          include: {
            class: {
              select: {
                id: true,
                name: true,
                students: {
                  select: { id: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        });

        // Filter for join code announcements where student is not in class
        announcements = allAnnouncements.filter((a) => {
          const isJoinCode =
            a.title?.includes('Sınıf Katılım Kodu') ||
            a.title?.includes('Katılım Kodu') ||
            a.content?.includes('Sınıf Kodu:') ||
            a.content?.includes('sınıf kodunu');

          if (isJoinCode && a.class) {
            return !a.class.students.some((s) => s.id === req.userId);
          }

          return false;
        });
      }
    }

    res.json(announcements);
  } catch (error: any) {
    console.error('Get announcements error:', error);
    res.status(500).json({ error: 'Failed to get announcements' });
  }
});

// Create announcement (teacher only)
router.post('/', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { title, content, classId, priority } = req.body;

    if (!title || !content || !classId) {
      return res.status(400).json({ error: 'Title, content, and class ID are required' });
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

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        authorId: req.userId!,
        authorName: user?.name || '',
        classId,
        priority: priority || 'medium',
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

    res.status(201).json(announcement);
  } catch (error: any) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

// Delete announcement (teacher only)
router.delete('/:id', authenticate, requireRole(['teacher']), async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const announcement = await prisma.announcement.findUnique({
      where: { id },
    });

    if (!announcement || announcement.authorId !== req.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.announcement.delete({
      where: { id },
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

export default router;

