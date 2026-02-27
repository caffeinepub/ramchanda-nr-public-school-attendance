import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Gender = { #boy; #girl };
  type AttendanceStatus = { #present; #absent; #late };
  type RollNumber = Nat;

  public type Student = {
    name : Text;
    rollNumber : RollNumber;
    gender : Gender;
    section : Text;
  };

  public type AttendanceRecord = {
    date : Nat;
    rollNumber : RollNumber;
    status : AttendanceStatus;
  };

  public type AttendanceStats = {
    totalPresent : Nat;
    totalAbsent : Nat;
    totalLate : Nat;
    percentage : Float;
  };

  public type UserProfile = {
    name : Text;
  };

  // Initialize access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Hardcoded dataset for students
  let studentsArray : [Student] = [
    { name = "Kamlesh.S"; rollNumber = 1; gender = #boy; section = "11th Non-NEET" },
    { name = "Harish"; rollNumber = 2; gender = #boy; section = "11th Non-NEET" },
    { name = "Jayaprakesh"; rollNumber = 3; gender = #boy; section = "11th Non-NEET" },
    { name = "Shaul"; rollNumber = 4; gender = #boy; section = "11th Non-NEET" },
    { name = "Siva"; rollNumber = 5; gender = #boy; section = "11th Non-NEET" },
    { name = "Inba"; rollNumber = 6; gender = #boy; section = "11th Non-NEET" },
    { name = "Karthi"; rollNumber = 7; gender = #boy; section = "11th Non-NEET" },
    { name = "Arun"; rollNumber = 8; gender = #boy; section = "11th Non-NEET" },
    { name = "Arjun"; rollNumber = 9; gender = #boy; section = "11th Non-NEET" },
    { name = "Sofiya"; rollNumber = 10; gender = #girl; section = "11th Non-NEET" },
    { name = "Nithya"; rollNumber = 11; gender = #girl; section = "11th Non-NEET" },
    { name = "Karunya"; rollNumber = 12; gender = #girl; section = "11th Non-NEET" },
    { name = "Kesikaa"; rollNumber = 13; gender = #girl; section = "11th Non-NEET" },
    { name = "Arulnithi"; rollNumber = 14; gender = #girl; section = "11th Non-NEET" },
    { name = "Bala Bharatiya"; rollNumber = 15; gender = #girl; section = "11th Non-NEET" },
  ];

  // Attendance records stored by date (yearMonthDay as 20260608) and by roll number
  let attendanceRecords = Map.empty<Nat, Map.Map<RollNumber, AttendanceStatus>>();

  // Gender filter helper function
  func filterByGender(array : [Student], gender : Gender) : [Student] {
    array.filter(func(student) { student.gender == gender });
  };

  // Mark attendance - admin only
  public shared ({ caller }) func markDailyAttendance(date : Nat, rollNumber : RollNumber, status : AttendanceStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark attendance");
    };

    let student = studentsArray.find(func(student) { student.rollNumber == rollNumber });
    if (student == null) {
      Runtime.trap("Student not found");
    };

    switch (attendanceRecords.get(date)) {
      case (null) {
        let dateRecords = Map.empty<RollNumber, AttendanceStatus>();
        dateRecords.add(rollNumber, status);
        attendanceRecords.add(date, dateRecords);
      };
      case (?dateRecords) {
        dateRecords.add(rollNumber, status);
      };
    };
  };

  // Get daily attendance - users only (not guests)
  public query ({ caller }) func getDailyAttendance(date : Nat) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };
    switch (attendanceRecords.get(date)) {
      case (null) { [] };
      case (?dateRecords) {
        let recordsCount = dateRecords.size();
        if (recordsCount == 0) {
          [];
        } else {
          let records = dateRecords.entries().toArray();
          records.map(func(entry) { return { date; rollNumber = entry.0; status = entry.1 } });
        };
      };
    };
  };

  // Get student attendance - users only (not guests)
  public query ({ caller }) func getStudentAttendance(rollNumber : RollNumber) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };
    var records = Array.empty<AttendanceRecord>();
    for (date in attendanceRecords.keys()) {
      switch (attendanceRecords.get(date)) {
        case (null) {};
        case (?dateRecords) {
          switch (dateRecords.get(rollNumber)) {
            case (null) {};
            case (?status) {
              records := records.concat([ { date; rollNumber; status } ]);
            };
          };
        };
      };
    };
    records;
  };

  // Get student by roll number - users only (not guests)
  public query ({ caller }) func getStudentByRollNumber(rollNumber : RollNumber) : async Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student information");
    };
    switch (studentsArray.find(func(student) { student.rollNumber == rollNumber })) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) { student };
    };
  };

  // Get all students by gender - users only (not guests)
  public query ({ caller }) func getAllStudentsByGender(gender : Gender) : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student information");
    };
    filterByGender(studentsArray, gender);
  };

  // Get all students - users only (not guests)
  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student information");
    };
    studentsArray;
  };
};
