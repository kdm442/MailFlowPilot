import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrainerSchema, Trainer } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";

const trainerFormSchema = insertTrainerSchema.extend({
  hourlyRate: z.string().min(1, "Ставка обязательна"),
  specializationsText: z.string().optional(),
});

type TrainerFormData = z.infer<typeof trainerFormSchema>;

interface TrainerFormProps {
  trainer?: Trainer | null;
  onSuccess?: () => void;
}

export default function TrainerForm({ trainer, onSuccess }: TrainerFormProps) {
  const { toast } = useToast();
  const [specializationsText, setSpecializationsText] = useState(
    trainer?.specializations?.join(", ") || ""
  );

  const form = useForm<TrainerFormData>({
    resolver: zodResolver(trainerFormSchema),
    defaultValues: {
      name: trainer?.name || "",
      phone: trainer?.phone || "",
      email: trainer?.email || "",
      hourlyRate: trainer?.hourlyRate || "",
      specializations: trainer?.specializations || [],
      isActive: trainer?.isActive ?? true,
      specializationsText: trainer?.specializations?.join(", ") || "",
    },
  });

  const createTrainerMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/trainers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trainers"] });
      toast({
        title: "Успех",
        description: "Тренер создан",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка создания тренера:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось создать тренера",
        variant: "destructive",
      });
    },
  });

  const updateTrainerMutation = useMutation({
    mutationFn: (data: any) => apiRequest("PUT", `/api/trainers/${trainer!.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trainers"] });
      toast({
        title: "Успех",
        description: "Тренер обновлен",
      });
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error('Ошибка обновления тренера:', error);
      toast({
        title: "Ошибка",
        description: error?.response?.data?.message || "Не удалось обновить тренера",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TrainerFormData) => {
    console.log('Отправка данных тренера:', data);
    
    const specializations = specializationsText
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const submitData = {
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      hourlyRate: data.hourlyRate,
      specializations,
      isActive: data.isActive ?? true,
    };

    console.log('Подготовленные данные для отправки:', submitData);

    if (trainer) {
      updateTrainerMutation.mutate(submitData);
    } else {
      createTrainerMutation.mutate(submitData);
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
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Имя</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Введите имя тренера" 
                  {...field} 
                  data-testid="input-trainer-name"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Телефон</FormLabel>
              <FormControl>
                <Input 
                  placeholder="+7 (999) 123-45-67" 
                  {...field}
                  onChange={(e) => {
                    const formatted = formatPhoneNumber(e.target.value);
                    field.onChange(formatted);
                  }}
                  data-testid="input-trainer-phone"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email (необязательно)</FormLabel>
              <FormControl>
                <Input 
                  type="email" 
                  placeholder="trainer@example.com" 
                  {...field} 
                  value={field.value || ""}
                  data-testid="input-trainer-email"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="hourlyRate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ставка в час (₽)</FormLabel>
              <FormControl>
                <Input 
                  placeholder="1000" 
                  {...field} 
                  data-testid="input-trainer-rate"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <Label htmlFor="specializations">Специализации (через запятую)</Label>
          <Textarea
            id="specializations"
            placeholder="Начинающие, Продвинутые, Трюки"
            value={specializationsText}
            onChange={(e) => setSpecializationsText(e.target.value)}
            data-testid="input-trainer-specializations"
          />
        </div>

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between">
              <FormLabel>Активный тренер</FormLabel>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-trainer-active"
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
            data-testid="button-cancel-trainer"
          >
            Отмена
          </Button>
          <Button 
            type="submit" 
            disabled={createTrainerMutation.isPending || updateTrainerMutation.isPending}
            data-testid="button-save-trainer"
          >
            {createTrainerMutation.isPending || updateTrainerMutation.isPending 
              ? "Сохранение..." 
              : trainer ? "Обновить" : "Создать"
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}
