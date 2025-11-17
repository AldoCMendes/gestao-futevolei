'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export function WeeklyResetChecker() {
  const verificarReinicializacaoSemanal = useStore(state => state.verificarReinicializacaoSemanal);

  useEffect(() => {
    // Verificar ao carregar a página
    verificarReinicializacaoSemanal();

    // Verificar a cada 1 hora (3600000ms)
    const interval = setInterval(() => {
      verificarReinicializacaoSemanal();
    }, 3600000);

    return () => clearInterval(interval);
  }, [verificarReinicializacaoSemanal]);

  return null; // Componente invisível
}
