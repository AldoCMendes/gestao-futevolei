'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Calendar, DollarSign, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Alunos', href: '/alunos', icon: Users },
  { name: 'Agendamentos', href: '/aulas', icon: Calendar },
  { name: 'Financeiro', href: '/financeiro', icon: DollarSign },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="relative w-10 h-10 flex items-center justify-center">
                {/* Bola de Futevôlei (amarela) */}
                <div className="absolute w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full border-2 border-white shadow-md" 
                     style={{ top: '2px', left: '2px' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 border border-white/40 rounded-full"></div>
                  </div>
                </div>
                {/* Bola de Beach Tennis (verde) */}
                <div className="absolute w-6 h-6 bg-gradient-to-br from-green-400 to-teal-500 rounded-full border-2 border-white shadow-md" 
                     style={{ bottom: '2px', right: '2px' }}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-3 h-3 border border-white/40 rounded-full"></div>
                  </div>
                </div>
              </div>
              <span className="font-bold text-xl hidden sm:block bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Beach Sports Pro
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? 'secondary' : 'ghost'}
                    className={`gap-2 ${
                      isActive
                        ? 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden flex items-center">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex flex-col gap-4 mt-8">
                  {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <Link key={item.name} href={item.href}>
                        <Button
                          variant={isActive ? 'secondary' : 'ghost'}
                          className={`w-full justify-start gap-2 ${
                            isActive
                              ? 'bg-teal-50 text-teal-700'
                              : 'text-gray-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {item.name}
                        </Button>
                      </Link>
                    );
                  })}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
