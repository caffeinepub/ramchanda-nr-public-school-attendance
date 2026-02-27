import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type RollNumber = bigint;
export interface AttendanceRecord {
    status: AttendanceStatus;
    date: bigint;
    rollNumber: RollNumber;
}
export interface UserProfile {
    name: string;
}
export interface Student {
    name: string;
    section: string;
    rollNumber: RollNumber;
    gender: Gender;
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum Gender {
    boy = "boy",
    girl = "girl"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllStudents(): Promise<Array<Student>>;
    getAllStudentsByGender(gender: Gender): Promise<Array<Student>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDailyAttendance(date: bigint): Promise<Array<AttendanceRecord>>;
    getStudentAttendance(rollNumber: RollNumber): Promise<Array<AttendanceRecord>>;
    getStudentByRollNumber(rollNumber: RollNumber): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markDailyAttendance(date: bigint, rollNumber: RollNumber, status: AttendanceStatus): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
