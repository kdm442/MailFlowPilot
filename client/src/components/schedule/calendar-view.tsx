import { useState } from "react";
import { format, startOfWeek, addDays, addWeeks, subWeeks, isSameDay } from "date-fns";
import { ru } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Clock, Users } from "lucide-react";
import { Session, Trainer, Student, TrainingType } from "@shared/schema";

interface CalendarViewProps {
  sessions: Session[];
  trainers: Trainer[];
  students: Student[];
  trainingTypes: TrainingType[];
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onEditSession: (session: Session) => void;
  isLoading: boolean;
}

export default function CalendarView({
  sessions,
  trainers,
  students,
  trainingTypes,
  selectedDate,
  onDateChange,
  onEditSession,
  isLoading
}: CalendarViewProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  
  const timeSlots = Array.from({ length: 14 }, (_, i) => i + 8); // 8:00 to 21:00

  const getTrainerName = (trainerId: string) => {
    return trainers.find(t => t.id === trainerId)?.name || "Неизвестный тренер";
  };

  const getStudentNames = (studentIds: string[]) => {
    return studentIds
      .map(id => students.find(s => s.id === id)?.name)
      .filter(Boolean)
      .join(", ");
  };

  const getTrainingType = (typeId: string) => {
    return trainingTypes.find(t => t.id === typeId);
  };

  const getSessionsForTimeSlot = (day: Date, hour: number) => {
    return sessions.filter(session => {
      const sessionStart = new Date(session.startTime);
      return isSameDay(sessionStart, day) && sessionStart.getHours() === hour;
    });
  };

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = direction === "prev" 
      ? subWeeks(selectedDate, 1) 
      : addWeeks(selectedDate, 1);
    onDateChange(newDate);
  };

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-muted rounded mb-4"></div>
        <div className="grid grid-cols-8 gap-2">
          {Array.from({ length: 112 }).map((_, i) => (
            <div key={i} className="h-16 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week navigation */}
      <div className="flex items-center justify-between">
        <Button 
          variant="outline" 
          onClick={() => navigateWeek("prev")}
          data-testid="button-prev-week"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        
        <h3 className="text-lg font-semibold" data-testid="text-current-week">
          {format(weekStart, "d MMMM", { locale: ru })} - {format(addDays(weekStart, 6), "d MMMM yyyy", { locale: ru })}
        </h3>
        
        <Button 
          variant="outline" 
          onClick={() => navigateWeek("next")}
          data-testid="button-next-week"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-8 gap-1 text-sm">
        {/* Header row */}
        <div className="p-2 font-medium text-center">Время</div>
        {weekDays.map((day, i) => (
          <div key={i} className="p-2 font-medium text-center" data-testid={`header-day-${i}`}>
            <div>{format(day, "EEE", { locale: ru })}</div>
            <div className="text-xs text-muted-foreground">{format(day, "d")}</div>
          </div>
        ))}

        {/* Time slots */}
        {timeSlots.map((hour) => (
          <div key={hour} className="contents">
            <div className="p-2 text-center text-muted-foreground border-r">
              {hour}:00
            </div>
            {weekDays.map((day, dayIndex) => {
              const sessionsInSlot = getSessionsForTimeSlot(day, hour);
              
              return (
                <div 
                  key={`${hour}-${dayIndex}`} 
                  className="min-h-16 border border-border p-1 space-y-1"
                  data-testid={`time-slot-${hour}-${dayIndex}`}
                >
                  {sessionsInSlot.map((session) => {
                    const trainingType = getTrainingType(session.trainingTypeId);
                    const trainerName = getTrainerName(session.trainerId);
                    const studentNames = getStudentNames(session.studentIds);
                    
                    return (
                      <Card 
                        key={session.id}
                        className="p-2 cursor-pointer hover:shadow-md transition-shadow"
                        style={{ backgroundColor: trainingType?.color + "20", borderColor: trainingType?.color }}
                        onClick={() => onEditSession(session)}
                        data-testid={`session-${session.id}`}
                      >
                        <div className="space-y-1">
                          <div className="font-medium text-xs">
                            {trainingType?.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {format(new Date(session.startTime), "HH:mm")} - {format(new Date(session.endTime), "HH:mm")}
                            </div>
                          </div>
                          <div className="text-xs">{trainerName}</div>
                          {studentNames && (
                            <div className="text-xs text-muted-foreground flex items-center">
                              <Users className="h-3 w-3 mr-1" />
                              {studentNames.length > 20 ? `${studentNames.slice(0, 20)}...` : studentNames}
                            </div>
                          )}
                          <Badge 
                            variant={session.status === "completed" ? "default" : session.status === "cancelled" ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            {session.status === "scheduled" ? "Запланировано" : 
                             session.status === "completed" ? "Завершено" : "Отменено"}
                          </Badge>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
