import React, { useState, useMemo } from 'react';
import { useGetAllStudents, useGetAllStudentAttendanceRecords, useGetDailyAttendance } from '../hooks/useQueries';
import { AttendanceStatus, Student } from '../backend';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Search, CalendarDays, Users, TrendingUp, User, Trophy } from 'lucide-react';

function dateNumToString(dateNum: bigint): string {
  const s = dateNum.toString();
  if (s.length === 8) {
    return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  }
  return s;
}

function formatDisplayDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

function getStatusBadge(status: AttendanceStatus) {
  switch (status) {
    case AttendanceStatus.present:
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700">Present</span>;
    case AttendanceStatus.absent:
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">Absent</span>;
    case AttendanceStatus.late:
      return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700">Late</span>;
  }
}

export default function AttendanceSummary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  const { data: students = [], isLoading: studentsLoading } = useGetAllStudents();
  const { data: allRecords = {}, isLoading: recordsLoading } = useGetAllStudentAttendanceRecords(students);

  // For date-wise view
  const dateNum = selectedDate ? BigInt(selectedDate.replace(/-/g, '')) : null;
  const { data: dailyRecords = [], isLoading: dailyLoading } = useGetDailyAttendance(dateNum);

  // Compute per-student stats
  const studentStats = useMemo(() => {
    return students.map((student: Student) => {
      const records = allRecords[student.rollNumber.toString()] || [];
      const totalPresent = records.filter((r) => r.status === AttendanceStatus.present).length;
      const totalAbsent = records.filter((r) => r.status === AttendanceStatus.absent).length;
      const totalLate = records.filter((r) => r.status === AttendanceStatus.late).length;
      const total = records.length;
      const percentage = total > 0 ? Math.round(((totalPresent + totalLate) / total) * 100) : 0;
      return { student, totalPresent, totalAbsent, totalLate, total, percentage, records };
    });
  }, [students, allRecords]);

  const filteredStats = useMemo(() => {
    if (!searchQuery.trim()) return studentStats;
    const q = searchQuery.toLowerCase();
    return studentStats.filter((s) => s.student.name.toLowerCase().includes(q));
  }, [studentStats, searchQuery]);

  // Collect all unique dates from all records
  const allDates = useMemo(() => {
    const dateSet = new Set<string>();
    Object.values(allRecords).forEach((records) => {
      records.forEach((r) => {
        dateSet.add(dateNumToString(r.date));
      });
    });
    return Array.from(dateSet).sort().reverse();
  }, [allRecords]);

  const isLoading = studentsLoading || recordsLoading;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-school-violet flex items-center gap-2">
          <BarChart3 className="w-7 h-7" />
          Attendance Summary
        </h2>
        <p className="text-gray-500 text-sm mt-0.5">Class 11th Non-NEET · Academic Year 2026–2027</p>
      </div>

      {/* Overview Cards */}
      {!isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Students', value: students.length, color: 'from-school-blue to-sky-500', icon: <Users className="w-5 h-5" /> },
            { label: 'Days Recorded', value: allDates.length, color: 'from-school-violet to-purple-600', icon: <CalendarDays className="w-5 h-5" /> },
            { label: 'Boys', value: students.filter((s: Student) => s.gender === 'boy').length, color: 'from-school-teal to-cyan-600', icon: <User className="w-5 h-5" /> },
            { label: 'Girls', value: students.filter((s: Student) => s.gender === 'girl').length, color: 'from-school-pink to-rose-500', icon: <TrendingUp className="w-5 h-5" /> },
          ].map(({ label, value, color, icon }) => (
            <div key={label} className={`bg-gradient-to-br ${color} text-white rounded-xl px-4 py-3 shadow-md`}>
              <div className="flex items-center gap-2 mb-1 opacity-80">{icon}<span className="text-xs font-semibold">{label}</span></div>
              <div className="text-3xl font-extrabold">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Star Students Leaderboard */}
      {!isLoading && allDates.length > 0 && studentStats.some((s) => s.total > 0) && (
        <div className="rounded-2xl overflow-hidden shadow-lg border border-school-amber/30">
          {/* Leaderboard Header */}
          <div className="bg-gradient-to-r from-school-amber to-school-orange px-5 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-white font-extrabold text-lg leading-tight">⭐ Star Students</h3>
              <p className="text-white/80 text-xs">Top 5 by attendance percentage</p>
            </div>
          </div>

          {/* Leaderboard Rows */}
          <div className="bg-white divide-y divide-gray-100">
            {studentStats
              .filter((s) => s.total > 0)
              .sort((a, b) => b.percentage - a.percentage)
              .slice(0, 5)
              .map((stat, index) => {
                const rank = index + 1;
                const rankConfig = rank === 1
                  ? { bg: 'bg-yellow-400', text: 'text-yellow-900', label: '🥇' }
                  : rank === 2
                  ? { bg: 'bg-gray-300', text: 'text-gray-700', label: '🥈' }
                  : rank === 3
                  ? { bg: 'bg-amber-600', text: 'text-white', label: '🥉' }
                  : { bg: 'bg-sky-200', text: 'text-sky-800', label: `#${rank}` };

                const progressColor = stat.percentage >= 90
                  ? 'bg-gradient-to-r from-school-green to-emerald-500'
                  : stat.percentage >= 75
                  ? 'bg-gradient-to-r from-school-teal to-cyan-500'
                  : 'bg-gradient-to-r from-school-orange to-amber-400';

                const rowBg = rank === 1 ? 'bg-yellow-50' : rank === 2 ? 'bg-gray-50' : rank === 3 ? 'bg-amber-50' : 'bg-white';

                return (
                  <div key={stat.student.rollNumber.toString()} className={`flex items-center gap-3 px-5 py-3 ${rowBg}`}>
                    {/* Rank Badge */}
                    <span className={`w-8 h-8 rounded-full ${rankConfig.bg} ${rankConfig.text} flex items-center justify-center text-sm font-extrabold flex-shrink-0 shadow-sm`}>
                      {rankConfig.label}
                    </span>

                    {/* Name + Gender */}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-800 text-sm truncate">
                        {stat.student.name}
                        <span className="ml-1.5 text-base">{stat.student.gender === 'boy' ? '👦' : '👧'}</span>
                      </p>
                      {/* Progress Bar */}
                      <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden w-full max-w-xs">
                        <div className={`h-full ${progressColor} rounded-full`} style={{ width: `${stat.percentage}%` }} />
                      </div>
                    </div>

                    {/* Percentage */}
                    <div className="flex-shrink-0 text-right">
                      <span className="text-lg font-extrabold text-gray-800">{stat.percentage}%</span>
                      <p className="text-xs text-gray-400">{stat.total} days</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <Tabs defaultValue="student-wise">
        <TabsList className="bg-gray-100 rounded-xl p-1 w-full sm:w-auto">
          <TabsTrigger value="student-wise" className="rounded-lg data-[state=active]:bg-school-violet data-[state=active]:text-white font-semibold">
            <Users className="w-4 h-4 mr-1.5" /> Student-wise
          </TabsTrigger>
          <TabsTrigger value="date-wise" className="rounded-lg data-[state=active]:bg-school-teal data-[state=active]:text-white font-semibold">
            <CalendarDays className="w-4 h-4 mr-1.5" /> Date-wise
          </TabsTrigger>
        </TabsList>

        {/* Student-wise Tab */}
        <TabsContent value="student-wise" className="mt-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search student by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 border-school-violet/30 focus:border-school-violet rounded-xl"
            />
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {(['a', 'b', 'c', 'd', 'e'] as const).map((k) => <Skeleton key={k} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : filteredStats.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No students found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredStats.map(({ student, totalPresent, totalAbsent, totalLate, total, percentage }) => {
                const isBoy = student.gender === 'boy';
                const accentColor = isBoy ? 'border-school-teal/40' : 'border-school-coral/40';
                const badgeBg = isBoy ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800';
                const progressColor = percentage >= 75 ? 'bg-green-500' : percentage >= 50 ? 'bg-amber-500' : 'bg-red-500';

                return (
                  <div key={student.rollNumber.toString()} className={`bg-white rounded-xl border-2 ${accentColor} p-4 shadow-sm hover:shadow-md transition-shadow`}>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-full ${badgeBg} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                          {Number(student.rollNumber)}
                        </span>
                        <div>
                          <p className="font-bold text-gray-800">{student.name}</p>
                          <p className="text-xs text-gray-400">{isBoy ? '👦 Boy' : '👧 Girl'} · Roll #{Number(student.rollNumber)}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className={`text-lg font-extrabold ${percentage >= 75 ? 'text-green-600' : percentage >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                          {total > 0 ? `${percentage}%` : 'N/A'}
                        </div>
                        <div className="text-xs text-gray-400">{total} days</div>
                      </div>
                    </div>

                    {total > 0 && (
                      <div className="mb-2">
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className={`h-full ${progressColor} rounded-full transition-all`} style={{ width: `${percentage}%` }} />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3 text-xs">
                      <span className="flex items-center gap-1 text-green-700 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> {totalPresent} Present
                      </span>
                      <span className="flex items-center gap-1 text-red-700 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> {totalAbsent} Absent
                      </span>
                      <span className="flex items-center gap-1 text-amber-700 font-semibold">
                        <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> {totalLate} Late
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Date-wise Tab */}
        <TabsContent value="date-wise" className="mt-4 space-y-4">
          <div className="flex items-center gap-3">
            <label htmlFor="summary-date" className="text-sm font-semibold text-gray-600 flex-shrink-0">Select Date:</label>
            <input
              id="summary-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min="2026-06-01"
              max="2027-04-30"
              className="border-2 border-school-teal/40 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 focus:outline-none focus:border-school-teal bg-white shadow-sm"
            />
          </div>

          {/* All recorded dates list */}
          {!selectedDate && (
            <div>
              <h3 className="text-sm font-bold text-gray-600 mb-3 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-school-teal" /> Recorded Dates ({allDates.length})
              </h3>
              {isLoading ? (
                <div className="space-y-2">
                  {(['a', 'b', 'c'] as const).map((k) => <Skeleton key={k} className="h-12 w-full rounded-xl" />)}
                </div>
              ) : allDates.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <CalendarDays className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium">No attendance records yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {allDates.map((date) => (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className="w-full text-left bg-white border-2 border-school-teal/20 hover:border-school-teal rounded-xl px-4 py-3 transition-all hover:shadow-md"
                    >
                      <span className="font-semibold text-school-teal text-sm">📅 {formatDisplayDate(date)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedDate && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-gray-700">
                  📅 {formatDisplayDate(selectedDate)}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedDate('')}
                  className="text-xs text-school-teal hover:underline font-semibold"
                >
                  ← Back to all dates
                </button>
              </div>

              {dailyLoading ? (
                <div className="space-y-2">
                  {(['a', 'b', 'c', 'd', 'e'] as const).map((k) => <Skeleton key={k} className="h-12 w-full rounded-xl" />)}
                </div>
              ) : dailyRecords.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <CalendarDays className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm font-medium">No records for this date</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {dailyRecords
                    .sort((a, b) => Number(a.rollNumber) - Number(b.rollNumber))
                    .map((record) => {
                      const student = students.find((s: Student) => s.rollNumber === record.rollNumber);
                      const isBoy = student?.gender === 'boy';
                      return (
                        <div
                          key={record.rollNumber.toString()}
                          className={`flex items-center justify-between bg-white border-2 ${isBoy ? 'border-school-teal/20' : 'border-school-coral/20'} rounded-xl px-4 py-2.5`}
                        >
                          <div className="flex items-center gap-2">
                            <span className={`w-7 h-7 rounded-full ${isBoy ? 'bg-teal-100 text-teal-800' : 'bg-rose-100 text-rose-800'} flex items-center justify-center text-xs font-bold`}>
                              {Number(record.rollNumber)}
                            </span>
                            <span className="font-semibold text-gray-800 text-sm">
                              {student?.name || `Roll #${Number(record.rollNumber)}`}
                            </span>
                            <span className="text-xs text-gray-400">{isBoy ? '👦' : '👧'}</span>
                          </div>
                          {getStatusBadge(record.status)}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
