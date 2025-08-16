import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Search, Phone, User, Calendar, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import StudentForm from "@/components/forms/student-form";
import { Student } from "@shared/schema";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function Students() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const { toast } = useToast();

  const { data: students = [], isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const deleteStudentMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/students/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Успех",
        description: "Ученик удален",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить ученика",
        variant: "destructive",
      });
    },
  });

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.phone.includes(searchTerm) ||
    (student.parentName && student.parentName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setIsDialogOpen(true);
  };

  const handleDelete = (student: Student) => {
    if (confirm(`Удалить ученика ${student.name}?`)) {
      deleteStudentMutation.mutate(student.id);
    }
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingStudent(null);
  };

  const getMembershipTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      single: "Разовое",
      monthly: "Месячный",
      quarterly: "Квартальный", 
      annual: "Годовой"
    };
    return types[type] || type;
  };

  const getMembershipVariant = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      single: "outline",
      monthly: "default",
      quarterly: "secondary",
      annual: "default"
    };
    return variants[type] || "outline";
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Ученики</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-40 bg-muted rounded"></div>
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
        <h1 className="text-3xl font-bold text-foreground">Ученики</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-student">
              <Plus className="h-4 w-4 mr-2" />
              Добавить ученика
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl" aria-describedby="student-form-description">
            <DialogHeader>
              <DialogTitle>
                {editingStudent ? "Редактировать ученика" : "Новый ученик"}
              </DialogTitle>
              <div id="student-form-description" className="sr-only">
                {editingStudent ? "Форма для редактирования данных ученика" : "Форма для добавления нового ученика"}
              </div>
            </DialogHeader>
            <StudentForm 
              student={editingStudent}
              onSuccess={handleDialogClose}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Поиск учеников..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-students"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map((student) => (
          <Card key={student.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg" data-testid={`text-student-name-${student.id}`}>
                    {student.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground" data-testid={`text-student-age-${student.id}`}>
                    {student.age} лет
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(student)}
                    data-testid={`button-edit-student-${student.id}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(student)}
                    className="text-destructive hover:text-destructive"
                    data-testid={`button-delete-student-${student.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant={getMembershipVariant(student.membershipType)}>
                  {getMembershipTypeLabel(student.membershipType)}
                </Badge>
                <Badge variant={student.isActive ? "default" : "secondary"}>
                  {student.isActive ? "Активен" : "Неактивен"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span data-testid={`text-student-phone-${student.id}`}>
                  {student.phone}
                </span>
              </div>
              
              {student.parentName && (
                <div className="flex items-center space-x-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div data-testid={`text-student-parent-${student.id}`}>
                      {student.parentName}
                    </div>
                    {student.parentPhone && (
                      <div className="text-muted-foreground" data-testid={`text-student-parent-phone-${student.id}`}>
                        {student.parentPhone}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {student.membershipExpiry && (
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="text-muted-foreground">Абонемент до:</div>
                    <div data-testid={`text-student-expiry-${student.id}`}>
                      {format(new Date(student.membershipExpiry), "dd.MM.yyyy", { locale: ru })}
                    </div>
                  </div>
                </div>
              )}

              {student.remainingSessions !== null && student.remainingSessions > 0 && (
                <div>
                  <div className="text-sm font-medium text-muted-foreground">
                    Осталось занятий
                  </div>
                  <div className="text-lg font-bold text-primary" data-testid={`text-student-sessions-${student.id}`}>
                    {student.remainingSessions}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {searchTerm ? "Ученики не найдены" : "Нет учеников"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? "Попробуйте изменить критерии поиска"
                  : "Добавьте первого ученика для начала работы"
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить ученика
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
