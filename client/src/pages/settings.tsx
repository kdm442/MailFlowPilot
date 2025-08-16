import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Edit, Trash2, Settings as SettingsIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTrainingTypeSchema, TrainingType } from "@shared/schema";
import { z } from "zod";

const trainingTypeFormSchema = insertTrainingTypeSchema.extend({
  price: z.string().min(1, "Цена обязательна"),
});

type TrainingTypeFormData = z.infer<typeof trainingTypeFormSchema>;

export default function Settings() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<TrainingType | null>(null);
  const { toast } = useToast();

  const { data: trainingTypes = [], isLoading } = useQuery<TrainingType[]>({
    queryKey: ["/api/training-types"],
  });

  const createTypeMutation = useMutation({
    mutationFn: (data: TrainingTypeFormData) => apiRequest("POST", "/api/training-types", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-types"] });
      toast({
        title: "Успех",
        description: "Тип тренировки создан",
      });
      handleDialogClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать тип тренировки",
        variant: "destructive",
      });
    },
  });

  const updateTypeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TrainingTypeFormData> }) =>
      apiRequest("PUT", `/api/training-types/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-types"] });
      toast({
        title: "Успех",
        description: "Тип тренировки обновлен",
      });
      handleDialogClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить тип тренировки",
        variant: "destructive",
      });
    },
  });

  const deleteTypeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/training-types/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/training-types"] });
      toast({
        title: "Успех",
        description: "Тип тренировки удален",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить тип тренировки",
        variant: "destructive",
      });
    },
  });

  const form = useForm<TrainingTypeFormData>({
    resolver: zodResolver(trainingTypeFormSchema),
    defaultValues: {
      name: "",
      duration: 60,
      price: "",
      maxStudents: 1,
      color: "#3B82F6",
    },
  });

  const handleEdit = (type: TrainingType) => {
    setEditingType(type);
    form.reset({
      name: type.name,
      duration: type.duration,
      price: type.price,
      maxStudents: type.maxStudents,
      color: type.color,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (type: TrainingType) => {
    if (confirm(`Удалить тип тренировки "${type.name}"?`)) {
      deleteTypeMutation.mutate(type.id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingType(null);
    form.reset();
  };

  const onSubmit = (data: TrainingTypeFormData) => {
    if (editingType) {
      updateTypeMutation.mutate({ id: editingType.id, data });
    } else {
      createTypeMutation.mutate(data);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Настройки</h1>
          <p className="text-muted-foreground mt-2">
            Управление типами тренировок и настройками системы
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <SettingsIcon className="h-5 w-5 mr-2" />
              Типы тренировок
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-training-type">
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить тип
                </Button>
              </DialogTrigger>
              <DialogContent aria-describedby="training-type-form-description">
                <DialogHeader>
                  <DialogTitle>
                    {editingType ? "Редактировать тип тренировки" : "Новый тип тренировки"}
                  </DialogTitle>
                  <div id="training-type-form-description" className="sr-only">
                    {editingType ? "Форма для редактирования типа тренировки" : "Форма для создания нового типа тренировки"}
                  </div>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Название</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Например: Начинающие" 
                              {...field} 
                              data-testid="input-training-type-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Длительность (мин)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-training-type-duration"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="maxStudents"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Макс. учеников</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="1"
                                {...field} 
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                                data-testid="input-training-type-max-students"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Цена (₽)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="1500" 
                              {...field} 
                              data-testid="input-training-type-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Цвет</FormLabel>
                          <FormControl>
                            <Input 
                              type="color" 
                              {...field} 
                              className="h-10 w-20"
                              data-testid="input-training-type-color"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end space-x-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleDialogClose}
                        data-testid="button-cancel-training-type"
                      >
                        Отмена
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createTypeMutation.isPending || updateTypeMutation.isPending}
                        data-testid="button-save-training-type"
                      >
                        {createTypeMutation.isPending || updateTypeMutation.isPending ? "Сохранение..." : "Сохранить"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-muted rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {trainingTypes.map((type) => (
                <div 
                  key={type.id} 
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: type.color }}
                    ></div>
                    <div>
                      <h3 className="font-medium" data-testid={`text-training-type-name-${type.id}`}>
                        {type.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {type.duration} мин • до {type.maxStudents} учеников • {parseFloat(type.price).toLocaleString('ru-RU')} ₽
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(type)}
                      data-testid={`button-edit-training-type-${type.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(type)}
                      className="text-destructive hover:text-destructive"
                      data-testid={`button-delete-training-type-${type.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {trainingTypes.length === 0 && (
                <div className="text-center py-8">
                  <SettingsIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    Нет типов тренировок
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Добавьте первый тип тренировки для начала работы
                  </p>
                  <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Добавить тип
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
