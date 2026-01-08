import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '../../store/authStore';
import { useDataStore } from '../../store/dataStore';
import type { Submission } from '../../types';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { format } from 'date-fns';

interface SubmissionForm {
  content: string;
}

export const StudentExams = () => {
  const { user } = useAuthStore();
  const { assignments, submissions, addSubmission } = useDataStore();
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<SubmissionForm>();

  const studentExams = assignments.filter((a) => a.type === 'exam');

  const onSubmit = (data: SubmissionForm) => {
    if (!selectedExam || !user) return;

    const exam = assignments.find((a) => a.id === selectedExam);
    if (!exam) return;

    const existingSubmission = submissions.find(
      (s) => s.assignmentId === selectedExam && s.studentId === user.id
    );
    if (existingSubmission) {
      alert('Bu sınav zaten teslim edilmiş!');
      return;
    }

    const newSubmission: Submission = {
      id: Date.now().toString(),
      assignmentId: selectedExam,
      studentId: user.id,
      studentName: user.name,
      content: data.content,
      submittedAt: new Date().toISOString(),
    };
    addSubmission(newSubmission);
    reset();
    setSelectedExam(null);
  };

  const isSubmitted = (examId: string) => {
    return submissions.some(
      (s) => s.assignmentId === examId && s.studentId === user?.id
    );
  };

  const getSubmission = (examId: string) => {
    return submissions.find(
      (s) => s.assignmentId === examId && s.studentId === user?.id
    );
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Sınavlarım</h1>
        <p className="text-gray-400">Sınavlarınızı görüntüleyin ve teslim edin</p>
      </div>

      {selectedExam && (
        <Card>
          <h2 className="text-xl font-bold mb-4">Sınav Teslim Et</h2>
          <div className="mb-4 p-4 bg-gray-800 rounded-lg">
            <h3 className="font-bold mb-2">
              {assignments.find((a) => a.id === selectedExam)?.title}
            </h3>
            <p className="text-sm text-gray-400">
              {assignments.find((a) => a.id === selectedExam)?.description}
            </p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sınav Cevabı
              </label>
              <textarea
                {...register('content', { required: 'Sınav cevabı gereklidir' })}
                rows={8}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Sınav cevaplarınızı buraya yazın..."
              />
              {errors.content && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.content.message}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Teslim Et
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedExam(null);
                  reset();
                }}
              >
                İptal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {studentExams.length === 0 ? (
          <Card>
            <p className="text-center text-gray-400 py-8">
              Henüz sınav bulunmuyor
            </p>
          </Card>
        ) : (
          studentExams.map((exam) => {
            const submitted = isSubmitted(exam.id);
            const submission = getSubmission(exam.id);
            const overdue = isOverdue(exam.dueDate);

            return (
              <Card key={exam.id} hover>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">📋</span>
                      <h3 className="text-xl font-bold">{exam.title}</h3>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{exam.description}</p>
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <span className="text-gray-400">
                        Teslim: {format(new Date(exam.dueDate), 'dd MMMM yyyy HH:mm')}
                      </span>
                      {overdue && !submitted && (
                        <span className="px-2 py-1 bg-red-900/30 text-red-300 rounded text-xs">
                          ⏰ Süresi Geçti
                        </span>
                      )}
                      {submitted && (
                        <span className="px-2 py-1 bg-green-900/30 text-green-300 rounded text-xs">
                          ✅ Teslim Edildi
                        </span>
                      )}
                      {submission?.grade !== undefined && (
                        <span className="px-2 py-1 bg-blue-900/30 text-blue-300 rounded text-xs font-bold">
                          Not: {submission.grade}/100
                        </span>
                      )}
                    </div>
                    {submitted && submission && (
                      <div className="mt-3 p-3 bg-gray-800 rounded-lg">
                        <p className="text-xs text-gray-400 mb-1">Teslim Edilen:</p>
                        <p className="text-sm whitespace-pre-wrap">
                          {submission.content}
                        </p>
                        {submission.feedback && (
                          <div className="mt-2 pt-2 border-t border-gray-700">
                            <p className="text-xs text-gray-400 mb-1">Geri Bildirim:</p>
                            <p className="text-sm">{submission.feedback}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                {!submitted && (
                  <Button
                    variant={overdue ? 'danger' : 'primary'}
                    onClick={() => setSelectedExam(exam.id)}
                    className="w-full"
                  >
                    {overdue ? 'Geç Teslim Et' : 'Teslim Et'}
                  </Button>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

