import React from 'react';
import { Student, AttendanceStatus } from '../backend';
import { Badge } from '@/components/ui/badge';
import { Users, User } from 'lucide-react';

interface GenderSectionProps {
  gender: 'boy' | 'girl';
  students: Student[];
  attendance: Record<number, AttendanceStatus>;
  onStatusChange: (rollNumber: number, status: AttendanceStatus) => void;
  disabled?: boolean;
}

const STATUS_OPTIONS: { value: AttendanceStatus; label: string; color: string; bg: string }[] = [
  { value: AttendanceStatus.present, label: 'Present', color: 'text-green-700', bg: 'bg-green-100 border-green-400 hover:bg-green-200' },
  { value: AttendanceStatus.absent, label: 'Absent', color: 'text-red-700', bg: 'bg-red-100 border-red-400 hover:bg-red-200' },
  { value: AttendanceStatus.late, label: 'Late', color: 'text-amber-700', bg: 'bg-amber-100 border-amber-400 hover:bg-amber-200' },
];

export default function GenderSection({ gender, students, attendance, onStatusChange, disabled }: GenderSectionProps) {
  const isBoy = gender === 'boy';
  const sectionColor = isBoy ? 'from-school-teal to-teal-600' : 'from-school-coral to-rose-500';
  const cardBorder = isBoy ? 'border-school-teal/30' : 'border-school-coral/30';
  const headerBg = isBoy ? 'bg-gradient-to-r from-school-teal to-teal-600' : 'bg-gradient-to-r from-school-coral to-rose-500';
  const rowHover = isBoy ? 'hover:bg-teal-50' : 'hover:bg-rose-50';
  const badgeBg = isBoy ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800';

  return (
    <div className={`rounded-2xl border-2 ${cardBorder} overflow-hidden shadow-md`}>
      {/* Section Header */}
      <div className={`${headerBg} px-5 py-3 flex items-center gap-3`}>
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          {isBoy ? <Users className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
        </div>
        <div>
          <h3 className="text-white font-bold text-lg leading-tight">
            {isBoy ? '👦 Boys Section' : '👧 Girls Section'}
          </h3>
          <p className="text-white/80 text-xs">{students.length} students</p>
        </div>
        <div className="ml-auto">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full bg-white/20 text-white`}>
            {Object.values(attendance).filter(s => s === AttendanceStatus.present).length}/{students.length} Present
          </span>
        </div>
      </div>

      {/* Student Rows */}
      <div className="divide-y divide-gray-100 bg-white">
        {students.map((student, idx) => {
          const rollNum = Number(student.rollNumber);
          const currentStatus = attendance[rollNum];
          return (
            <div
              key={rollNum}
              className={`flex items-center gap-3 px-4 py-3 ${rowHover} transition-colors`}
            >
              {/* Roll & Name */}
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className={`w-7 h-7 rounded-full ${badgeBg} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{student.name}</p>
                  <p className="text-xs text-gray-400">Roll #{rollNum}</p>
                </div>
              </div>

              {/* Status Buttons */}
              <div className="flex gap-1.5 flex-shrink-0">
                {STATUS_OPTIONS.map(({ value, label, color, bg }) => {
                  const isSelected = currentStatus === value;
                  return (
                    <button
                      key={value}
                      onClick={() => !disabled && onStatusChange(rollNum, value)}
                      disabled={disabled}
                      className={`px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-all duration-150 ${
                        isSelected
                          ? `${bg} ${color} border-current scale-105 shadow-sm`
                          : 'bg-gray-50 border-gray-200 text-gray-400 hover:border-gray-300'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
