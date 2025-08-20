import { type Trainer, type InsertTrainer, type Student, type InsertStudent, type TrainingType, type InsertTrainingType, type Session, type InsertSession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Trainers
  getTrainers(): Promise<Trainer[]>;
  getTrainer(id: string): Promise<Trainer | undefined>;
  createTrainer(trainer: InsertTrainer): Promise<Trainer>;
  updateTrainer(id: string, trainer: Partial<InsertTrainer>): Promise<Trainer | undefined>;
  deleteTrainer(id: string): Promise<boolean>;

  // Students
  getStudents(): Promise<Student[]>;
  getStudent(id: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<boolean>;

  // Training Types
  getTrainingTypes(): Promise<TrainingType[]>;
  getTrainingType(id: string): Promise<TrainingType | undefined>;
  createTrainingType(trainingType: InsertTrainingType): Promise<TrainingType>;
  updateTrainingType(id: string, trainingType: Partial<InsertTrainingType>): Promise<TrainingType | undefined>;
  deleteTrainingType(id: string): Promise<boolean>;

  // Sessions
  getSessions(): Promise<Session[]>;
  getSession(id: string): Promise<Session | undefined>;
  getSessionsByDateRange(startDate: Date, endDate: Date): Promise<Session[]>;
  getSessionsByTrainer(trainerId: string): Promise<Session[]>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, session: Partial<InsertSession>): Promise<Session | undefined>;
  deleteSession(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private trainers: Map<string, Trainer>;
  private students: Map<string, Student>;
  private trainingTypes: Map<string, TrainingType>;
  private sessions: Map<string, Session>;

  constructor() {
    this.trainers = new Map();
    this.students = new Map();
    this.trainingTypes = new Map();
    this.sessions = new Map();

    // Initialize with some default data
    this.initializeDefaults();
  }

  private async initializeDefaults() {
    // Default training types
    const beginnerType: TrainingType = {
      id: "beginner-type",
      name: "Начинающие",
      duration: 60,
      price: "1500.00",
      maxStudents: 6,
      color: "#3B82F6"
    };

    const advancedType: TrainingType = {
      id: "advanced-type", 
      name: "Продвинутые",
      duration: 90,
      price: "2000.00",
      maxStudents: 4,
      color: "#F59E0B"
    };

    const personalType: TrainingType = {
      id: "personal-type",
      name: "Индивидуальные",
      duration: 60,
      price: "3000.00",
      maxStudents: 1,
      color: "#EF4444"
    };

    this.trainingTypes.set(beginnerType.id, beginnerType);
    this.trainingTypes.set(advancedType.id, advancedType);
    this.trainingTypes.set(personalType.id, personalType);

    // Default trainers
    const trainer1: Trainer = {
      id: "trainer-1",
      name: "Иван Петров",
      phone: "+7 (999) 123-45-67",
      email: "ivan@example.com",
      hourlyRate: "1500.00",
      specializations: ["бокс", "кикбоксинг"],
      isActive: true
    };

    const trainer2: Trainer = {
      id: "trainer-2",
      name: "Мария Сидорова",
      phone: "+7 (999) 987-65-43",
      email: "maria@example.com",
      hourlyRate: "1200.00",
      specializations: ["йога", "пилатес"],
      isActive: true
    };

    this.trainers.set(trainer1.id, trainer1);
    this.trainers.set(trainer2.id, trainer2);

    // Default students
    const student1: Student = {
      id: "student-1",
      name: "Алексей Козлов",
      age: 15,
      phone: "+7 (999) 111-22-33",
      parentName: "Ольга Козлова",
      parentPhone: "+7 (999) 111-22-34",
      membershipType: "monthly",
      membershipExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 дней
      remainingSessions: 8,
      isActive: true
    };

    const student2: Student = {
      id: "student-2",
      name: "Елена Морозова",
      age: 12,
      phone: "+7 (999) 444-55-66",
      parentName: "Дмитрий Морозов",
      parentPhone: "+7 (999) 444-55-67",
      membershipType: "quarterly",
      membershipExpiry: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // +90 дней
      remainingSessions: 20,
      isActive: true
    };

    this.students.set(student1.id, student1);
    this.students.set(student2.id, student2);
  }

  // Trainers
  async getTrainers(): Promise<Trainer[]> {
    return Array.from(this.trainers.values());
  }

  async getTrainer(id: string): Promise<Trainer | undefined> {
    return this.trainers.get(id);
  }

  async createTrainer(insertTrainer: InsertTrainer): Promise<Trainer> {
    const id = randomUUID();
    const trainer: Trainer = { 
      ...insertTrainer, 
      id,
      email: insertTrainer.email || null,
      specializations: insertTrainer.specializations || [],
      isActive: insertTrainer.isActive ?? true
    };
    this.trainers.set(id, trainer);
    return trainer;
  }

  async updateTrainer(id: string, trainer: Partial<InsertTrainer>): Promise<Trainer | undefined> {
    const existing = this.trainers.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...trainer };
    this.trainers.set(id, updated);
    return updated;
  }

  async deleteTrainer(id: string): Promise<boolean> {
    return this.trainers.delete(id);
  }

  // Students
  async getStudents(): Promise<Student[]> {
    return Array.from(this.students.values());
  }

  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = { 
      ...insertStudent, 
      id,
      isActive: insertStudent.isActive ?? true,
      parentName: insertStudent.parentName || null,
      parentPhone: insertStudent.parentPhone || null,
      membershipExpiry: insertStudent.membershipExpiry || null,
      remainingSessions: insertStudent.remainingSessions ?? 0
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined> {
    const existing = this.students.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...student };
    this.students.set(id, updated);
    return updated;
  }

  async deleteStudent(id: string): Promise<boolean> {
    return this.students.delete(id);
  }

  // Training Types
  async getTrainingTypes(): Promise<TrainingType[]> {
    return Array.from(this.trainingTypes.values());
  }

  async getTrainingType(id: string): Promise<TrainingType | undefined> {
    return this.trainingTypes.get(id);
  }

  async createTrainingType(insertTrainingType: InsertTrainingType): Promise<TrainingType> {
    const id = randomUUID();
    const trainingType: TrainingType = { 
      ...insertTrainingType, 
      id,
      color: insertTrainingType.color || "#3B82F6",
      maxStudents: insertTrainingType.maxStudents || 1
    };
    this.trainingTypes.set(id, trainingType);
    return trainingType;
  }

  async updateTrainingType(id: string, trainingType: Partial<InsertTrainingType>): Promise<TrainingType | undefined> {
    const existing = this.trainingTypes.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...trainingType };
    this.trainingTypes.set(id, updated);
    return updated;
  }

  async deleteTrainingType(id: string): Promise<boolean> {
    return this.trainingTypes.delete(id);
  }

  // Sessions
  async getSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values());
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async getSessionsByDateRange(startDate: Date, endDate: Date): Promise<Session[]> {
    return Array.from(this.sessions.values()).filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate >= startDate && sessionDate <= endDate;
    });
  }

  async getSessionsByTrainer(trainerId: string): Promise<Session[]> {
    return Array.from(this.sessions.values()).filter(session => session.trainerId === trainerId);
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { 
      ...insertSession, 
      id,
      status: insertSession.status || "scheduled",
      studentIds: insertSession.studentIds || [],
      revenue: insertSession.revenue || "0",
      trainerPayment: insertSession.trainerPayment || "0"
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSession(id: string, session: Partial<InsertSession>): Promise<Session | undefined> {
    const existing = this.sessions.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...session };
    this.sessions.set(id, updated);
    return updated;
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
  }
}

export const storage = new MemStorage();
