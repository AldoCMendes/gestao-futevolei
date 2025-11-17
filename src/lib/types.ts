// Tipos do sistema de gestão de beach sports (futevôlei, beach tennis e aluguel de quadra)

export type NivelTurma = 'iniciante' | 'intermediario' | 'avancado';
export type DiaSemana = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';
export type FormaPagamento = 'dinheiro' | 'pix' | 'cartao' | 'transferencia';
export type StatusPagamento = 'pago' | 'pendente' | 'atrasado';
export type TipoAula = 'futevolei' | 'beach-tennis' | 'aluguel-quadra' | 'dayuse';
export type Esporte = 'futevolei' | 'beach-tennis' | 'ambos';

export interface Aula {
  id: string;
  diaSemana: DiaSemana;
  horario: string; // formato "HH:mm"
  professor?: string;
  nivel: NivelTurma;
  tipoAula: TipoAula; // Tipo de ocupação
  alunosMatriculados: string[]; // IDs dos alunos
  capacidadeMaxima?: number;
  ativa: boolean;
  duracao: number; // Duração em minutos
  quadra: number; // Número da quadra (1-5)
  
  // Campos específicos para Day Use e Aluguel
  nomeResponsavel?: string; // Nome do responsável (Day Use/Aluguel)
  telefoneResponsavel?: string; // Telefone do responsável (Day Use/Aluguel)
  
  // Aula fixa (não reinicia semanalmente)
  aulaFixa?: boolean;
}

export interface Aluno {
  id: string;
  nome: string;
  telefone: string;
  plano: string;
  valorMensal: number;
  formaPagamento: FormaPagamento;
  aulasVinculadas: string[]; // IDs das aulas
  ativo: boolean;
  dataCadastro: string;
  esporte: Esporte; // Esporte que o aluno pratica
}

export interface Presenca {
  id: string;
  aulaId: string;
  alunoId: string;
  data: string; // ISO date
  presente: boolean;
}

export interface Pagamento {
  id: string;
  alunoId: string;
  mesReferencia: string; // formato "YYYY-MM"
  valorPago: number;
  dataPagamento?: string;
  status: StatusPagamento;
  formaPagamento?: FormaPagamento;
}

export interface DashboardMetrics {
  totalAlunosAtivos: number;
  totalAulasSemana: number;
  faturamentoPrevisto: number;
  faturamentoRecebido: number;
  inadimplentes: number;
  taxaPresenca: number;
}
