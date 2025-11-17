import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Aula, Aluno, Presenca, Pagamento } from './types';

interface AppState {
  // Dados
  aulas: Aula[];
  alunos: Aluno[];
  presencas: Presenca[];
  pagamentos: Pagamento[];
  ultimaReinicializacao: string | null; // Data da última reinicialização

  // Actions - Aulas
  addAula: (aula: Aula) => void;
  updateAula: (id: string, aula: Partial<Aula>) => void;
  deleteAula: (id: string) => void;
  verificarReinicializacaoSemanal: () => void;

  // Actions - Alunos
  addAluno: (aluno: Aluno) => void;
  updateAluno: (id: string, aluno: Partial<Aluno>) => void;
  deleteAluno: (id: string) => void;

  // Actions - Presenças
  addPresenca: (presenca: Presenca) => void;
  togglePresenca: (aulaId: string, alunoId: string, data: string) => void;

  // Actions - Pagamentos
  addPagamento: (pagamento: Pagamento) => void;
  updatePagamento: (id: string, pagamento: Partial<Pagamento>) => void;
  marcarComoPago: (alunoId: string, mesReferencia: string) => void;
}

// Função para verificar se passou uma semana
const passouUmaSemana = (dataAnterior: string | null): boolean => {
  if (!dataAnterior) return true;
  
  const agora = new Date();
  const anterior = new Date(dataAnterior);
  const diferencaMs = agora.getTime() - anterior.getTime();
  const diferencaDias = diferencaMs / (1000 * 60 * 60 * 24);
  
  return diferencaDias >= 7;
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Estado inicial
      aulas: [],
      alunos: [],
      presencas: [],
      pagamentos: [],
      ultimaReinicializacao: null,

      // Verificar e reinicializar agendamentos semanalmente
      verificarReinicializacaoSemanal: () => {
        const state = get();
        
        if (passouUmaSemana(state.ultimaReinicializacao)) {
          // Desativar apenas aulas NÃO fixas
          const aulasAtualizadas = state.aulas.map(aula => {
            if (aula.aulaFixa) {
              // Aulas fixas permanecem ativas
              return aula;
            } else {
              // Aulas não fixas são desativadas
              return { ...aula, ativa: false };
            }
          });

          set({
            aulas: aulasAtualizadas,
            ultimaReinicializacao: new Date().toISOString(),
          });

          console.log('✅ Reinicialização semanal executada. Aulas fixas mantidas, demais desativadas.');
        }
      },

      // Aulas
      addAula: (aula) =>
        set((state) => ({ aulas: [...state.aulas, aula] })),
      
      updateAula: (id, aulaUpdate) =>
        set((state) => ({
          aulas: state.aulas.map((a) =>
            a.id === id ? { ...a, ...aulaUpdate } : a
          ),
        })),
      
      deleteAula: (id) =>
        set((state) => ({
          aulas: state.aulas.filter((a) => a.id !== id),
        })),

      // Alunos
      addAluno: (aluno) =>
        set((state) => ({ alunos: [...state.alunos, aluno] })),
      
      updateAluno: (id, alunoUpdate) =>
        set((state) => ({
          alunos: state.alunos.map((a) =>
            a.id === id ? { ...a, ...alunoUpdate } : a
          ),
        })),
      
      deleteAluno: (id) =>
        set((state) => ({
          alunos: state.alunos.filter((a) => a.id !== id),
        })),

      // Presenças
      addPresenca: (presenca) =>
        set((state) => ({ presencas: [...state.presencas, presenca] })),
      
      togglePresenca: (aulaId, alunoId, data) =>
        set((state) => {
          const existente = state.presencas.find(
            (p) => p.aulaId === aulaId && p.alunoId === alunoId && p.data === data
          );

          if (existente) {
            return {
              presencas: state.presencas.map((p) =>
                p.id === existente.id ? { ...p, presente: !p.presente } : p
              ),
            };
          } else {
            return {
              presencas: [
                ...state.presencas,
                {
                  id: `presenca-${Date.now()}`,
                  aulaId,
                  alunoId,
                  data,
                  presente: true,
                },
              ],
            };
          }
        }),

      // Pagamentos
      addPagamento: (pagamento) =>
        set((state) => ({ pagamentos: [...state.pagamentos, pagamento] })),
      
      updatePagamento: (id, pagamentoUpdate) =>
        set((state) => ({
          pagamentos: state.pagamentos.map((p) =>
            p.id === id ? { ...p, ...pagamentoUpdate } : p
          ),
        })),
      
      marcarComoPago: (alunoId, mesReferencia) =>
        set((state) => {
          const existente = state.pagamentos.find(
            (p) => p.alunoId === alunoId && p.mesReferencia === mesReferencia
          );

          if (existente) {
            return {
              pagamentos: state.pagamentos.map((p) =>
                p.id === existente.id
                  ? { ...p, status: 'pago', dataPagamento: new Date().toISOString() }
                  : p
              ),
            };
          } else {
            const aluno = state.alunos.find((a) => a.id === alunoId);
            return {
              pagamentos: [
                ...state.pagamentos,
                {
                  id: `pag-${Date.now()}`,
                  alunoId,
                  mesReferencia,
                  valorPago: aluno?.valorMensal || 0,
                  dataPagamento: new Date().toISOString(),
                  status: 'pago',
                  formaPagamento: aluno?.formaPagamento,
                },
              ],
            };
          }
        }),
    }),
    {
      name: 'futevolei-storage',
    }
  )
);
