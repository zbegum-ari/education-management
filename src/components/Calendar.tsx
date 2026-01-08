import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { Card } from './Card';
import { Button } from './Button';
import type { Assignment } from '../types';

interface CalendarProps {
  assignments: Assignment[];
  onDateClick?: (date: Date) => void;
}

export const Calendar = ({ assignments, onDateClick }: CalendarProps) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Fill empty cells at the start
  const startPadding = monthStart.getDay();
  const endPadding = 6 - monthEnd.getDay();
  const days: (Date | null)[] = [
    ...Array(startPadding).fill(null),
    ...daysInMonth,
    ...Array(endPadding).fill(null),
  ];

  const getAssignmentsForDate = (date: Date | null) => {
    if (!date) return [];
    return assignments.filter((a) => isSameDay(new Date(a.dueDate), date));
  };

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  const today = new Date();

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={goToToday}>
            Bugün
          </Button>
          <Button size="sm" variant="outline" onClick={goToPreviousMonth}>
            ←
          </Button>
          <Button size="sm" variant="outline" onClick={goToNextMonth}>
            →
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((day) => (
          <div key={day} className="text-center text-sm font-medium text-gray-400 py-2">
            {day}
          </div>
        ))}

        {days.map((date, index) => {
          const dateAssignments = getAssignmentsForDate(date);
          const isToday = date && isSameDay(date, today);
          const isCurrentMonth = date && isSameMonth(date, currentMonth);

          return (
            <div
              key={index}
              className={`
                min-h-[60px] p-1 border border-blue-900/20 rounded
                ${!isCurrentMonth ? 'opacity-30' : ''}
                ${isToday ? 'bg-blue-900/40 border-blue-600' : 'bg-blue-950/20'}
                ${date && onDateClick ? 'cursor-pointer hover:bg-blue-900/30' : ''}
              `}
              onClick={() => date && onDateClick && onDateClick(date)}
            >
              {date && (
                <>
                  <div className={`text-xs font-medium ${isToday ? 'text-blue-300' : 'text-gray-400'}`}>
                    {format(date, 'd')}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {dateAssignments.slice(0, 2).map((assignment) => (
                      <div
                        key={assignment.id}
                        className={`
                          text-[10px] px-1 py-0.5 rounded truncate
                          ${assignment.type === 'homework' 
                            ? 'bg-blue-700/50 text-blue-200' 
                            : 'bg-purple-700/50 text-purple-200'}
                        `}
                        title={assignment.title}
                      >
                        {assignment.title}
                      </div>
                    ))}
                    {dateAssignments.length > 2 && (
                      <div className="text-[10px] text-gray-400">
                        +{dateAssignments.length - 2} daha
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

