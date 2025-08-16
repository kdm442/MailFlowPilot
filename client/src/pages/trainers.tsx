import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Phone, Mail, Edit, Trash2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import TrainerForm from "@/components/forms/trainer-form";
import { Trainer } from "@shared/schema";

export default function Trainers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const { toast } = useToast();

  const { data: trainers = [], isLoading } = useQuery<Trainer[]>({
    queryKey: ["/api/trainers"],
  });

  const deleteTrainerMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/trainers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trainers"] });
      toast({
        title: "Успех",
        description: "Тренер удален",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить тренера",
        variant: "destructive",
      });
    },
  });

  const filteredTrainers = trainers.filter(trainer =>
    trainer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    trainer.phone.includes(searchTerm) ||
    (trainer.email && trainer.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleEdit = (trainer: Trainer) => {
    setEditingTrainer(trainer);
    setIsDialogOpen(true);
  };

  const handleDelete = (trainer: Trainer) => {
    if (confirm(`Удалить тренера ${trainer.name}?`)) {
      deleteTrainerMutation.mutate(trainer.id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingTrainer(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Тренеры</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Тренеры</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-trainer">
              <Plus className="h-4 w-4 mr-2" />
              Добавить тренера
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl" aria-describedby="trainer-form-description">
            <DialogHeader>
              <DialogTitle>
                {editingTrainer ? "Редактировать тренера" : "Новый тренер"}
              </DialogTitle>
              <div id="trainer-form-description" className="sr-only">
                {editingTrainer ? "Форма для редактирования данных тренера" : "Форма для добавления нового тренера"}
              </div>
            </DialogHeader>
            <TrainerForm 
              trainer={editingTrainer}
              onSuccess={handleDialogClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Поиск тренеров..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-trainers"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrainers.map((trainer) => (
          <Card key={trainer.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg" data-testid={`text-trainer-name-${trainer.id}`}>
                  {trainer.name}
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(trainer)}
                    data-testid={`button-edit-trainer-${trainer.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(trainer)}
                    className="text-destructive hover:text-destructive"
                    data-testid={`button-delete-trainer-${trainer.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Badge variant={trainer.isActive ? "default" : "secondary"}>
                {trainer.isActive ? "Активен" : "Неактивен"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span data-testid={`text-trainer-phone-${trainer.id}`}>
                  {trainer.phone}
                </span>
              </div>
              
              {trainer.email && (
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span data-testid={`text-trainer-email-${trainer.id}`}>
                    {trainer.email}
                  </span>
                </div>
              )}

              <div>
                <div className="text-sm font-medium text-muted-foreground mb-1">
                  Ставка в час
                </div>
                <div className="text-lg font-bold text-primary" data-testid={`text-trainer-rate-${trainer.id}`}>
                  {parseFloat(trainer.hourlyRate).toLocaleString('ru-RU')} ₽
                </div>
              </div>

              {trainer.specializations.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">
                    Специализации
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {trainer.specializations.map((spec, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTrainers.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {searchTerm ? "Тренеры не найдены" : "Нет тренеров"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? "Попробуйте изменить критерии поиска"
                  : "Добавьте первого тренера для начала работы"
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить тренера
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
