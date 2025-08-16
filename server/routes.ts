import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTrainerSchema, insertStudentSchema, insertTrainingTypeSchema, insertSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Trainers routes
  app.get("/api/trainers", async (req, res) => {
    try {
      const trainers = await storage.getTrainers();
      res.json(trainers);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения тренеров" });
    }
  });

  app.get("/api/trainers/:id", async (req, res) => {
    try {
      const trainer = await storage.getTrainer(req.params.id);
      if (!trainer) {
        return res.status(404).json({ message: "Тренер не найден" });
      }
      res.json(trainer);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения тренера" });
    }
  });

  app.post("/api/trainers", async (req, res) => {
    try {
      const validatedData = insertTrainerSchema.parse(req.body);
      const trainer = await storage.createTrainer(validatedData);
      res.status(201).json(trainer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка создания тренера" });
    }
  });

  app.put("/api/trainers/:id", async (req, res) => {
    try {
      const validatedData = insertTrainerSchema.partial().parse(req.body);
      const trainer = await storage.updateTrainer(req.params.id, validatedData);
      if (!trainer) {
        return res.status(404).json({ message: "Тренер не найден" });
      }
      res.json(trainer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка обновления тренера" });
    }
  });

  app.delete("/api/trainers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTrainer(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Тренер не найден" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления тренера" });
    }
  });

  // Students routes
  app.get("/api/students", async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения учеников" });
    }
  });

  app.get("/api/students/:id", async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: "Ученик не найден" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения ученика" });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      // Преобразование строки даты в объект Date
      const data = { ...req.body };
      if (data.membershipExpiry && typeof data.membershipExpiry === 'string') {
        data.membershipExpiry = new Date(data.membershipExpiry);
      }
      
      const validatedData = insertStudentSchema.parse(data);
      const student = await storage.createStudent(validatedData);
      res.status(201).json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка создания ученика" });
    }
  });

  app.put("/api/students/:id", async (req, res) => {
    try {
      // Преобразование строки даты в объект Date
      const data = { ...req.body };
      if (data.membershipExpiry && typeof data.membershipExpiry === 'string') {
        data.membershipExpiry = new Date(data.membershipExpiry);
      }
      
      const validatedData = insertStudentSchema.partial().parse(data);
      const student = await storage.updateStudent(req.params.id, validatedData);
      if (!student) {
        return res.status(404).json({ message: "Ученик не найден" });
      }
      res.json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка обновления ученика" });
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteStudent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Ученик не найден" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления ученика" });
    }
  });

  // Training Types routes
  app.get("/api/training-types", async (req, res) => {
    try {
      const trainingTypes = await storage.getTrainingTypes();
      res.json(trainingTypes);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения типов тренировок" });
    }
  });

  app.post("/api/training-types", async (req, res) => {
    try {
      const validatedData = insertTrainingTypeSchema.parse(req.body);
      const trainingType = await storage.createTrainingType(validatedData);
      res.status(201).json(trainingType);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка создания типа тренировки" });
    }
  });

  app.put("/api/training-types/:id", async (req, res) => {
    try {
      const validatedData = insertTrainingTypeSchema.partial().parse(req.body);
      const trainingType = await storage.updateTrainingType(req.params.id, validatedData);
      if (!trainingType) {
        return res.status(404).json({ message: "Тип тренировки не найден" });
      }
      res.json(trainingType);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка обновления типа тренировки" });
    }
  });

  app.delete("/api/training-types/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTrainingType(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Тип тренировки не найден" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления типа тренировки" });
    }
  });

  // Sessions routes
  app.get("/api/sessions", async (req, res) => {
    try {
      const { startDate, endDate, trainerId } = req.query;
      
      let sessions;
      if (startDate && endDate) {
        sessions = await storage.getSessionsByDateRange(new Date(startDate as string), new Date(endDate as string));
      } else if (trainerId) {
        sessions = await storage.getSessionsByTrainer(trainerId as string);
      } else {
        sessions = await storage.getSessions();
      }
      
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения занятий" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Занятие не найдено" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения занятия" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      // Преобразование строк дат в объекты Date
      const data = { ...req.body };
      if (data.startTime && typeof data.startTime === 'string') {
        data.startTime = new Date(data.startTime);
      }
      if (data.endTime && typeof data.endTime === 'string') {
        data.endTime = new Date(data.endTime);
      }
      
      const validatedData = insertSessionSchema.parse(data);
      const session = await storage.createSession(validatedData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка создания занятия" });
    }
  });

  app.put("/api/sessions/:id", async (req, res) => {
    try {
      // Преобразование строк дат в объекты Date
      const data = { ...req.body };
      if (data.startTime && typeof data.startTime === 'string') {
        data.startTime = new Date(data.startTime);
      }
      if (data.endTime && typeof data.endTime === 'string') {
        data.endTime = new Date(data.endTime);
      }
      
      const validatedData = insertSessionSchema.partial().parse(data);
      const session = await storage.updateSession(req.params.id, validatedData);
      if (!session) {
        return res.status(404).json({ message: "Занятие не найдено" });
      }
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные", errors: error.errors });
      }
      res.status(500).json({ message: "Ошибка обновления занятия" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Занятие не найдено" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления занятия" });
    }
  });

  // Statistics route
  app.get("/api/stats", async (req, res) => {
    try {
      const sessions = await storage.getSessions();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todaySessions = sessions.filter(session => {
        const sessionDate = new Date(session.startTime);
        return sessionDate >= today && sessionDate < tomorrow;
      });

      const totalTrainers = (await storage.getTrainers()).filter(t => t.isActive).length;
      const totalStudents = (await storage.getStudents()).filter(s => s.isActive).length;
      const todayRevenue = todaySessions.reduce((sum, session) => sum + parseFloat(session.revenue || "0"), 0);
      const todayPayroll = todaySessions.reduce((sum, session) => sum + parseFloat(session.trainerPayment || "0"), 0);

      res.json({
        totalTrainers,
        totalStudents,
        todaySessions: todaySessions.length,
        todayRevenue,
        todayPayroll
      });
    } catch (error) {
      res.status(500).json({ message: "Ошибка получения статистики" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
