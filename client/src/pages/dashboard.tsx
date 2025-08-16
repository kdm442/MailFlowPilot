import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, RussianRuble, TrendingUp } from "lucide-react";

interface DashboardStats {
  totalTrainers: number;
  totalStudents: number;
  todaySessions: number;
  todayRevenue: number;
  todayPayroll: number;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">Панель управления</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded"></div>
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
        <div>
          <h1 className="text-3xl font-bold text-foreground">Панель управления</h1>
          <p className="text-muted-foreground mt-2">
            Добро пожаловать в систему управления скейт-парком
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Тренеры</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-trainers">
              {stats?.totalTrainers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Активных тренеров
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ученики</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-students">
              {stats?.totalStudents || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Активных учеников
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Сегодня занятий</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-today-sessions">
              {stats?.todaySessions || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Запланировано на сегодня
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Доход сегодня</CardTitle>
            <RussianRuble className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-today-revenue">
              {stats?.todayRevenue?.toLocaleString('ru-RU') || '0'} ₽
            </div>
            <p className="text-xs text-muted-foreground">
              Зарплата: {stats?.todayPayroll?.toLocaleString('ru-RU') || '0'} ₽
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <a 
              href="/schedule" 
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent transition-colors"
              data-testid="link-add-session"
            >
              <Calendar className="h-5 w-5 mr-3 text-primary" />
              <div>
                <div className="font-medium">Добавить занятие</div>
                <div className="text-sm text-muted-foreground">Создать новое занятие в расписании</div>
              </div>
            </a>
            
            <a 
              href="/trainers" 
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent transition-colors"
              data-testid="link-add-trainer"
            >
              <Users className="h-5 w-5 mr-3 text-primary" />
              <div>
                <div className="font-medium">Добавить тренера</div>
                <div className="text-sm text-muted-foreground">Зарегистрировать нового тренера</div>
              </div>
            </a>
            
            <a 
              href="/students" 
              className="flex items-center p-4 border border-border rounded-lg hover:bg-accent transition-colors"
              data-testid="link-add-student"
            >
              <Users className="h-5 w-5 mr-3 text-primary" />
              <div>
                <div className="font-medium">Добавить ученика</div>
                <div className="text-sm text-muted-foreground">Зарегистрировать нового ученика</div>
              </div>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Аналитика</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Загрузка сегодня</span>
                <span className="font-medium" data-testid="text-today-load">
                  {stats?.todaySessions || 0} занятий
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Прибыль сегодня</span>
                <span className="font-medium text-green-600" data-testid="text-today-profit">
                  {((stats?.todayRevenue || 0) - (stats?.todayPayroll || 0)).toLocaleString('ru-RU')} ₽
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
