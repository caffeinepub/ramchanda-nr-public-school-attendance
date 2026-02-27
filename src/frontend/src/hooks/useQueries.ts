import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Student, AttendanceRecord, AttendanceStatus, Gender } from '../backend';

// ─── Students ───────────────────────────────────────────────────────────────

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();

  return useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
    staleTime: Infinity,
  });
}

export function useGetStudentsByGender(gender: Gender) {
  const { actor, isFetching } = useActor();

  return useQuery<Student[]>({
    queryKey: ['students', 'gender', gender],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudentsByGender(gender);
    },
    enabled: !!actor && !isFetching,
    staleTime: Infinity,
  });
}

// ─── Daily Attendance ────────────────────────────────────────────────────────

export function useGetDailyAttendance(date: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendance', 'daily', date?.toString()],
    queryFn: async () => {
      if (!actor || date === null) return [];
      return actor.getDailyAttendance(date);
    },
    enabled: !!actor && !isFetching && date !== null,
  });
}

// ─── Student Attendance ──────────────────────────────────────────────────────

export function useGetStudentAttendance(rollNumber: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendance', 'student', rollNumber?.toString()],
    queryFn: async () => {
      if (!actor || rollNumber === null) return [];
      return actor.getStudentAttendance(rollNumber);
    },
    enabled: !!actor && !isFetching && rollNumber !== null,
  });
}

// ─── Mark Attendance ─────────────────────────────────────────────────────────

export function useMarkDailyAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (records: { date: bigint; rollNumber: bigint; status: AttendanceStatus }[]) => {
      if (!actor) throw new Error('Actor not available');
      for (const record of records) {
        await actor.markDailyAttendance(record.date, record.rollNumber, record.status);
      }
    },
    onSuccess: (_data, variables) => {
      const date = variables[0]?.date;
      if (date !== undefined) {
        queryClient.invalidateQueries({ queryKey: ['attendance', 'daily', date.toString()] });
      }
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    },
  });
}

// ─── All Attendance Records (for summary) ────────────────────────────────────

export function useGetAllStudentAttendanceRecords(students: Student[]) {
  const { actor, isFetching } = useActor();

  return useQuery<Record<string, AttendanceRecord[]>>({
    queryKey: ['attendance', 'all-students', students.map(s => s.rollNumber.toString()).join(',')],
    queryFn: async () => {
      if (!actor || students.length === 0) return {};
      const results: Record<string, AttendanceRecord[]> = {};
      await Promise.all(
        students.map(async (student) => {
          const records = await actor.getStudentAttendance(student.rollNumber);
          results[student.rollNumber.toString()] = records;
        })
      );
      return results;
    },
    enabled: !!actor && !isFetching && students.length > 0,
  });
}
