import React, { useState, useEffect } from 'react';
import { useGetAllStudents, useMarkDailyAttendance, useGetDailyAttendance } from '../hooks/useQueries';
import { AttendanceStatus, Gender, Student } from '../backend';
import GenderSection from '../components/GenderSection';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { CalendarDays, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

function dateToNumber(dateStr: string): bigint {
  // Convert YYYY-MM-DD to YYYYMMDD as bigint
  return BigInt(dateStr.replace(/-/g, ''));
}

function getTodayString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

export default function AttendanceMarking() {
  const { identity } = useInternetIdentity();
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [attendance, setAttendance] = useState<Record<number, AttendanceStatus>>({});
  const [saved, setSaved] = useState(false);

  const { data: students = [], isLoading: studentsLoading } = useGetAllStudents();
  const dateNum = dateToNumber(selectedDate);
  const { data: existingRecords = [], isLoading: recordsLoading } = useGetDailyAttendance(dateNum);
  const markAttendance = useMarkDailyAttendance();

  const boys = students.filter((s: Student) => s.gender === Gender.boy);
  const girls = students.filter((s: Student) => s.gender === Gender.girl);

  // Load existing records when date changes
  useEffect(() => {
    if (existingRecords.length > 0) {
      const loaded: Record<number, AttendanceStatus> = {};
      existingRecords.forEach((r) => {
        loaded[Number(r.rollNumber)] = r.status;
      });
      setAttendance(loaded);
      setSaved(true);
    } else {
      // Default all to present for new date
      const defaultAttendance: Record<number, AttendanceStatus> = {};
      students.forEach((s: Student) => {
        defaultAttendance[Number(s.rollNumber)] = AttendanceStatus.present;
      });
      setAttendance(defaultAttendance);
      setSaved(false);
    }
  }, [existingRecords, students]);

  const handleStatusChange = (rollNumber: number, status: AttendanceStatus) => {
    setAttendance((prev) => ({ ...prev, [rollNumber]: status }));
    setSaved(false);
  };

  const handleSave = async () => {
    const records = Object.entries(attendance).map(([roll, status]) => ({
      date: dateNum,
      rollNumber: BigInt(roll),
      status,
    }));

    try {
      await markAttendance.mutateAsync(records);
      setSaved(true);
      toast.success('Attendance saved successfully!', {
        description: `Saved for ${formatDisplayDate(selectedDate)}`,
      });
    } catch (err: unknown) {
      const error = err as Error;
      toast.error('Failed to save attendance', {
        description: error?.message || 'Please try again.',
      });
    }
  };

  const presentCount = Object.values(attendance).filter((s) => s === AttendanceStatus.present).length;
  const absentCount = Object.values(attendance).filter((s) => s === AttendanceStatus.absent).length;
  const lateCount = Object.values(attendance).filter((s) => s === AttendanceStatus.late).length;
  const totalMarked = Object.keys(attendance).length;

  const isLoading = studentsLoading || recordsLoading;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-school-teal flex items-center gap-2">
            <CalendarDays className="w-7 h-7" />
            Mark Attendance
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">Class 11th Non-NEET · 2026–2027</p>
        </div>

        {/* Date Picker */}
        <div className="flex items-center gap-3">
          <label htmlFor="attendance-date" className="text-sm font-semibold text-gray-600">Date:</label>
          <input
            id="attendance-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSaved(false);
            }}
            min="2026-06-01"
            max="2027-04-30"
            className="border-2 border-school-teal/40 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 focus:outline-none focus:border-school-teal bg-white shadow-sm"
          />
        </div>
      </div>

      {/* Date Display */}
      <div className="bg-gradient-to-r from-school-blue/10 to-school-pink/10 rounded-xl px-5 py-3 border border-school-blue/20">
        <p className="text-school-blue font-semibold text-sm">
          📅 {formatDisplayDate(selectedDate)}
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: students.length, color: 'bg-gradient-to-br from-school-violet to-purple-600 text-white', icon: '👥' },
          { label: 'Present', value: presentCount, color: 'bg-gradient-to-br from-school-green to-emerald-600 text-white', icon: '✅' },
          { label: 'Absent', value: absentCount, color: 'bg-gradient-to-br from-red-500 to-rose-600 text-white', icon: '❌' },
          { label: 'Late', value: lateCount, color: 'bg-gradient-to-br from-school-orange to-amber-500 text-white', icon: '⏰' },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className={`${color} rounded-xl px-4 py-3 text-center shadow-md`}>
            <div className="text-2xl font-extrabold">{value}</div>
            <div className="text-xs font-semibold opacity-90">{icon} {label}</div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-4">
          <GenderSection
            gender="boy"
            students={boys}
            attendance={attendance}
            onStatusChange={handleStatusChange}
            disabled={markAttendance.isPending}
          />
          <GenderSection
            gender="girl"
            students={girls}
            attendance={attendance}
            onStatusChange={handleStatusChange}
            disabled={markAttendance.isPending}
          />
        </div>
      )}

      {/* Save Button */}
      <div className="flex items-center justify-between bg-white rounded-2xl border-2 border-school-teal/20 px-5 py-4 shadow-sm">
        <div className="flex items-center gap-2">
          {saved ? (
            <><CheckCircle2 className="w-5 h-5 text-green-500" /><span className="text-green-600 font-semibold text-sm">Attendance saved!</span></>
          ) : totalMarked < students.length ? (
            <><AlertCircle className="w-5 h-5 text-amber-500" /><span className="text-amber-600 font-semibold text-sm">{students.length - totalMarked} students not marked</span></>
          ) : (
            <><AlertCircle className="w-5 h-5 text-school-teal" /><span className="text-school-teal font-semibold text-sm">Ready to save</span></>
          )}
        </div>
        <Button
          onClick={handleSave}
          disabled={markAttendance.isPending || isLoading || !identity}
          className="bg-gradient-to-r from-school-teal to-school-violet hover:opacity-90 text-white font-bold px-6 py-2 rounded-xl shadow-md"
        >
          {markAttendance.isPending ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
          ) : (
            <><Save className="w-4 h-4 mr-2" /> Save Attendance</>
          )}
        </Button>
      </div>
    </div>
  );
}
