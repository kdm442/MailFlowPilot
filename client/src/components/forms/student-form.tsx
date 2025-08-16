import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStudentSchema, Student } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const studentFormSchema = insertStudentSchema.extend({
  membershipExpiryDate: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentFormSchema>;

interface StudentFormProps {
  student?: Student | null;
  onSuccess?: () => void;
}

export default function StudentForm({ student, onSuccess }: StudentFormProps) {
  const { toast } = useToast();

  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: student?.name || "",
      age: student?.age || 10,
      phone: student?.phone || "",
      parentName: student?.parentName || "",
      parentPhone: student?.parentPhone || "",
      membershipType: student?.membershipType || "monthly",
      membershipExpiryDate: student?.membershipExpiry ? format(new Date(student.membershipExpiry), "yyyy-MM-dd") : "",
      remainingSessions: student?.remainingSessions || 0,
      isActive: student?.isActive ?? true,
    },
  });

  const createStudentMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/students", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Успех",
        description: "Ученик создан",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка создания ученика:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось создать ученика",
        variant: "destructive",
      });
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/students/${student!.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Успех",
        description: "Ученик обновлен",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка обновления ученика:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось обновить ученика",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: StudentFormData) => {
    console.log('Отправка данных студента:', data);
    
    const submitData = {
      name: data.name,
      age: data.age,
      phone: data.phone,
      parentName: data.parentName || null,
      parentPhone: data.parentPhone || null,
      membershipType: data.membershipType,
      membershipExpiry: data.membershipExpiryDate ? new Date(data.membershipExpiryDate).toISOString() : null,
      remainingSessions: data.remainingSessions || 0,
      isActive: data.isActive ?? true,
    };

    console.log('Подготовленные данные для отправки:', submitData);

    if (student) {
      updateStudentMutation.mutate(submitData);
    } else {
      createStudentMutation.mutate(submitData);
    }
  };

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.startsWith("7")) {
      return cleaned.replace(/^7(\d{3})(\d{3})(\d{2})(\d{2})$/, "+7 ($1) $2-$3-$4");
    }
    return value;
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Имя ученика</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Введите имя ученика" 
                    {...field} 
                    data-testid="input-student-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Возраст</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min="3" 
                    max="100"
                    {...field} 
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                    data-testid="input-student-age"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Телефон ученика</FormLabel>
              <FormControl>
                <Input 
                  placeholder="+7 (999) 123-45-67" 
                  {...field}
                  onChange={(e) => {
                    const formatted = formatPhoneNumber(e.target.value);
                    field.onChange(formatted);
                  }}
                  data-testid="input-student-phone"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="parentName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Имя родителя (необязательно)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Имя родителя" 
                    {...field} 
                    value={field.value || ""}
                    data-testid="input-student-parent-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="parentPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Телефон родителя (необязательно)</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="+7 (999) 123-45-67" 
                    {...field}
                    value={field.value || ""}
                    onChange={(e) => {
                      const formatted = formatPhoneNumber(e.target.value);
                      field.onChange(formatted);
                    }}
                    data-testid="input-student-parent-phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="membershipType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Тип абонемента</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-student-membership-type">
                      <SelectValue placeholder="Выберите тип абонемента" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="single">Разовое занятие</SelectItem>
                    <SelectItem value="monthly">Месячный</SelectItem>
                    <SelectItem value="quarterly">Квартальный</SelectItem>
                    <SelectItem value="annual">Годовой</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="membershipExpiryDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Дата окончания абонемента</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    data-testid="input-student-membership-expiry"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="remainingSessions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Осталось занятий</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min="0"
                  {...field} 
                  value={field.value || 0}
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                  data-testid="input-student-remaining-sessions"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between">
              <FormLabel>Активный ученик</FormLabel>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-student-active"
                />
              </FormControl>
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onSuccess}
            data-testid="button-cancel-student"
          >
            Отмена
          </Button>
          <Button 
            type="submit" 
            disabled={createStudentMutation.isPending || updateStudentMutation.isPending}
            data-testid="button-save-student"
          >
            {createStudentMutation.isPending || updateStudentMutation.isPending 
              ? "Сохранение..." 
              : student ? "Обновить" : "Создать"
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}
