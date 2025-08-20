import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSessionSchema, Session, Trainer, Student, TrainingType } from "@shared/schema";
import { z } from "zod";
import { format, addMinutes } from "date-fns";
import { useState } from "react";

const sessionFormSchema = insertSessionSchema.extend({
  startDate: z.string().min(1, "Дата обязательна"),
  startTime: z.string().min(1, "Время обязательна"),
});

type SessionFormData = z.infer<typeof sessionFormSchema>;

interface SessionFormProps {
  session?: Session | null;
  trainers: Trainer[];
  students: Student[];
  trainingTypes: TrainingType[];
  onSuccess?: () => void;
}

export default function SessionForm({ session, trainers, students, trainingTypes, onSuccess }: SessionFormProps) {
  const { toast } = useToast();
  const [selectedStudents, setSelectedStudents] = useState<string[]>(session?.studentIds || []);

  const form = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      trainerId: session?.trainerId || "",
      trainingTypeId: session?.trainingTypeId || "",
      startDate: session ? format(new Date(session.startTime), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      startTime: session ? format(new Date(session.startTime), "HH:mm") : "10:00",
      studentIds: session?.studentIds || [],
      status: session?.status || "scheduled",
      revenue: session?.revenue || "0",
      trainerPayment: session?.trainerPayment || "0",
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/sessions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Успех",
        description: "Занятие создано",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка создания занятия:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось создать занятие",
        variant: "destructive",
      });
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/sessions/${session!.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Успех",
        description: "Занятие обновлено",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка обновления занятия:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось обновить занятие",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SessionFormData) => {
    console.log('Отправка формы:', data); // Добавляю логирование
    
    // Проверяем, что все обязательные поля заполнены
    if (!data.trainerId || !data.trainingTypeId || selectedStudents.length === 0) {
      toast({
        title: "Ошибка",
        description: "Заполните все обязательные поля и выберите учеников",
        variant: "destructive",
      });
      return;
    }

    const selectedTrainingType = trainingTypes.find(t => t.id === data.trainingTypeId);
    const selectedTrainer = trainers.find(t => t.id === data.trainerId);
    
    if (!selectedTrainingType || !selectedTrainer) {
      toast({
        title: "Ошибка",
        description: "Выберите тренера и тип тренировки",
        variant: "destructive",
      });
      return;
    }

    // Проверяем количество учеников
    if (selectedStudents.length > selectedTrainingType.maxStudents) {
      toast({
        title: "Ошибка",
        description: `Превышено максимальное количество учеников (${selectedTrainingType.maxStudents})`,
        variant: "destructive",
      });
      return;
    }

    const startDateTime = new Date(`${data.startDate}T${data.startTime}`);
    const endDateTime = addMinutes(startDateTime, selectedTrainingType.duration);
    
    // Calculate payments
    const revenue = parseFloat(selectedTrainingType.price) * selectedStudents.length;
    const trainerPayment = (parseFloat(selectedTrainer.hourlyRate) * selectedTrainingType.duration) / 60;

    const submitData = {
      ...data,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      studentIds: selectedStudents,
      revenue: revenue.toString(),
      trainerPayment: trainerPayment.toString(),
    };

    console.log('Данные для отправки:', submitData); // Добавляю логирование

    if (session) {
      updateSessionMutation.mutate(submitData);
    } else {
      createSessionMutation.mutate(submitData);
    }
  };

  const handleStudentToggle = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const selectedTrainingType = trainingTypes.find(t => t.id === form.watch("trainingTypeId"));
  const selectedTrainer = trainers.find(t => t.id === form.watch("trainerId"));

  // Calculate estimated payments
  const estimatedRevenue = selectedTrainingType ? parseFloat(selectedTrainingType.price) * selectedStudents.length : 0;
  const estimatedPayment = selectedTrainer && selectedTrainingType 
    ? (parseFloat(selectedTrainer.hourlyRate) * selectedTrainingType.duration) / 60 
    : 0;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="trainerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Тренер</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-session-trainer">
                      <SelectValue placeholder="Выберите тренера" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {trainers.filter(t => t.isActive).map((trainer) => (
                      <SelectItem key={trainer.id} value={trainer.id}>
                        {trainer.name} ({parseFloat(trainer.hourlyRate).toLocaleString('ru-RU')} ₽/час)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="trainingTypeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Тип тренировки</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-session-training-type">
                      <SelectValue placeholder="Выберите тип тренировки" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {trainingTypes.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name} ({type.duration} мин, {parseFloat(type.price).toLocaleString('ru-RU')} ₽)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Дата</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    data-testid="input-session-date"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Время начала</FormLabel>
                <FormControl>
                  <Input 
                    type="time" 
                    {...field} 
                    data-testid="input-session-time"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Статус</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-session-status">
                    <SelectValue placeholder="Выберите статус" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="scheduled">Запланировано</SelectItem>
                  <SelectItem value="completed">Завершено</SelectItem>
                  <SelectItem value="cancelled">Отменено</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <FormLabel>Ученики</FormLabel>
          <div className="max-h-48 overflow-y-auto border border-border rounded-md p-3 space-y-2">
            {students.filter(s => s.isActive).map((student) => (
              <div key={student.id} className="flex items-center space-x-2">
                <Checkbox
                  id={student.id}
                  checked={selectedStudents.includes(student.id)}
                  onCheckedChange={(checked) => handleStudentToggle(student.id, checked as boolean)}
                  data-testid={`checkbox-student-${student.id}`}
                />
                <label htmlFor={student.id} className="text-sm cursor-pointer">
                  {student.name} ({student.age} лет)
                </label>
              </div>
            ))}
          </div>
          {selectedStudents.length === 0 && (
            <p className="text-sm text-muted-foreground">Выберите хотя бы одного ученика</p>
          )}
          {selectedTrainingType && selectedStudents.length > selectedTrainingType.maxStudents && (
            <p className="text-sm text-destructive">
              Превышено максимальное количество учеников ({selectedTrainingType.maxStudents})
            </p>
          )}
        </div>

        {/* Payment Summary */}
        {selectedTrainingType && selectedTrainer && selectedStudents.length > 0 && (
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <h4 className="font-medium">Расчет оплаты</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-muted-foreground">Доход:</div>
                <div className="font-medium" data-testid="text-estimated-revenue">
                  {estimatedRevenue.toLocaleString('ru-RU')} ₽
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Зарплата тренера:</div>
                <div className="font-medium" data-testid="text-estimated-payment">
                  {estimatedPayment.toLocaleString('ru-RU')} ₽
                </div>
              </div>
            </div>
            <div className="text-sm">
              <div className="text-muted-foreground">Прибыль:</div>
              <div className="font-medium text-green-600" data-testid="text-estimated-profit">
                {(estimatedRevenue - estimatedPayment).toLocaleString('ru-RU')} ₽
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onSuccess}
            data-testid="button-cancel-session"
          >
            Отмена
          </Button>
          <Button 
            type="submit" 
            disabled={
              createSessionMutation.isPending || 
              updateSessionMutation.isPending ||
              !form.watch("trainerId") ||
              !form.watch("trainingTypeId") ||
              selectedStudents.length === 0 ||
              (selectedTrainingType && selectedStudents.length > selectedTrainingType.maxStudents)
            }
            data-testid="button-save-session"
          >
            {createSessionMutation.isPending || updateSessionMutation.isPending 
              ? "Сохранение..." 
              : session ? "Обновить" : "Создать"
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}
