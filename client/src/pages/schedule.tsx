import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Calendar } from "lucide-react";
import CalendarView from "@/components/schedule/calendar-view";
import SessionForm from "@/components/forms/session-form";
import { Session, Trainer, Student, TrainingType } from "@shared/schema";

export default function Schedule() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editingSession, setEditingSession] = useState<Session | null>(null);

  // Get current week start and end for fetching sessions
  const getWeekRange = () => {
    const start = new Date(selectedDate);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
  };

  const { start: weekStart, end: weekEnd } = getWeekRange();

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions", { startDate: weekStart.toISOString(), endDate: weekEnd.toISOString() }],
  });

  const { data: trainers = [] } = useQuery<Trainer[]>({
    queryKey: ["/api/trainers"],
  });

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: trainingTypes = [] } = useQuery<TrainingType[]>({
    queryKey: ["/api/training-types"],
  });

  const handleDialogClose = () => {
    console.log('Закрытие диалога'); // Добавляю логирование
    setIsDialogOpen(false);
    setEditingSession(null);
  };

  const handleEditSession = (session: Session) => {
    console.log('Редактирование занятия:', session); // Добавляю логирование
    setEditingSession(session);
    setIsDialogOpen(true);
  };

  // Добавляю логирование для отладки
  console.log('Состояние компонента Schedule:', {
    isDialogOpen,
    selectedDate,
    editingSession,
    sessionsCount: sessions.length,
    trainersCount: trainers.length,
    studentsCount: students.length,
    trainingTypesCount: trainingTypes.length
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Расписание</h1>
          <p className="text-muted-foreground mt-2">
            Управление занятиями и расписанием тренировок
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-session">
              <Plus className="h-4 w-4 mr-2" />
              Добавить занятие
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>
                {editingSession ? "Редактировать занятие" : "Новое занятие"}
              </DialogTitle>
              <div className="text-sm text-muted-foreground">
                {editingSession ? "Измените параметры занятия" : "Заполните форму для создания нового занятия"}
              </div>
            </DialogHeader>
            <SessionForm 
              session={editingSession}
              trainers={trainers}
              students={students}
              trainingTypes={trainingTypes}
              onSuccess={handleDialogClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Календарь занятий
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CalendarView
            sessions={sessions}
            trainers={trainers}
            students={students}
            trainingTypes={trainingTypes}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            onEditSession={handleEditSession}
            isLoading={sessionsLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
