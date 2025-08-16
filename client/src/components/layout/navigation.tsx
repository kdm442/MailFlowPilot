import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Users, User, Calendar, Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/trainers", label: "Тренеры", icon: Users },
  { href: "/students", label: "Ученики", icon: User },
  { href: "/schedule", label: "Расписание", icon: Calendar },
  { href: "/settings", label: "Настройки", icon: Settings },
];

export default function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-white border-b border-border px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Calendar className="text-white text-sm" />
          </div>
          <h1 className="text-xl font-semibold text-foreground">Скейт-Парк</h1>
        </div>
        
        <div className="hidden md:flex items-center space-x-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
                    isActive 
                      ? "text-primary bg-blue-50" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                  data-testid={`nav-link-${item.href.slice(1) || 'home'}`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile menu - simplified for now */}
        <div className="md:hidden">
          <Link href="/">
            <a className="text-primary font-medium">Меню</a>
          </Link>
        </div>
      </div>
    </nav>
  );
}
