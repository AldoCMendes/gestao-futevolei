'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign, Users, AlertCircle, ArrowUpRight, ArrowDownRight, BarChart3, PieChart } from 'lucide-react';
import { useMemo } from 'react';
import { format, subMonths } from 'date-fns';

export default function FinanceiroPage() {
  const { alunos, pagamentos } = useStore();

  const analytics = useMemo(() => {
    const hoje = new Date();
    const mesAtual = format(hoje, 'yyyy-MM');
    const mesPassado = format(subMonths(hoje, 1), 'yyyy-MM');

    // Faturamento previsto (todos os alunos ativos)
    const faturamentoPrevisto = alunos
      .filter(a => a.ativo)
      .reduce((sum, a) => sum + a.valorMensal, 0);

    // Faturamento recebido mês atual
    const faturamentoRecebidoAtual = pagamentos
      .filter(p => p.mesReferencia === mesAtual && p.status === 'pago')
      .reduce((sum, p) => sum + p.valorPago, 0);

    // Faturamento recebido mês passado
    const faturamentoRecebidoPassado = pagamentos
      .filter(p => p.mesReferencia === mesPassado && p.status === 'pago')
      .reduce((sum, p) => sum + p.valorPago, 0);

    // Comparação com mês anterior
    const diferencaFaturamento = faturamentoRecebidoAtual - faturamentoRecebidoPassado;
    const percentualCrescimento = faturamentoRecebidoPassado > 0
      ? ((diferencaFaturamento / faturamentoRecebidoPassado) * 100)
      : 0;

    // Inadimplentes
    const alunosComPagamento = pagamentos
      .filter(p => p.mesReferencia === mesAtual && p.status === 'pago')
      .map(p => p.alunoId);
    
    const inadimplentes = alunos.filter(
      a => a.ativo && !alunosComPagamento.includes(a.id)
    );

    const valorInadimplencia = inadimplentes.reduce((sum, a) => sum + a.valorMensal, 0);

    // Taxa de recebimento
    const taxaRecebimento = faturamentoPrevisto > 0
      ? (faturamentoRecebidoAtual / faturamentoPrevisto) * 100
      : 0;

    // Alunos ativos
    const totalAlunosAtivos = alunos.filter(a => a.ativo).length;

    // Ticket médio
    const ticketMedio = totalAlunosAtivos > 0
      ? faturamentoPrevisto / totalAlunosAtivos
      : 0;

    // Distribuição por forma de pagamento
    const distribuicaoPagamento = pagamentos
      .filter(p => p.mesReferencia === mesAtual && p.status === 'pago')
      .reduce((acc, p) => {
        const forma = p.formaPagamento || 'não informado';
        acc[forma] = (acc[forma] || 0) + p.valorPago;
        return acc;
      }, {} as Record<string, number>);

    return {
      faturamentoPrevisto,
      faturamentoRecebidoAtual,
      faturamentoRecebidoPassado,
      diferencaFaturamento,
      percentualCrescimento,
      inadimplentes,
      valorInadimplencia,
      taxaRecebimento,
      totalAlunosAtivos,
      ticketMedio,
      distribuicaoPagamento,
    };
  }, [alunos, pagamentos]);

  const metricsCards = [
    {
      title: 'Faturamento Recebido',
      value: `R$ ${analytics.faturamentoRecebidoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      subtitle: `de R$ ${analytics.faturamentoPrevisto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} previsto`,
      icon: DollarSign,
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
    },
    {
      title: 'Crescimento vs Mês Anterior',
      value: `${analytics.percentualCrescimento >= 0 ? '+' : ''}${analytics.percentualCrescimento.toFixed(1)}%`,
      subtitle: `R$ ${Math.abs(analytics.diferencaFaturamento).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: analytics.percentualCrescimento >= 0 ? TrendingUp : TrendingDown,
      color: analytics.percentualCrescimento >= 0 ? 'from-green-500 to-emerald-600' : 'from-red-500 to-orange-600',
      bgColor: analytics.percentualCrescimento >= 0 ? 'bg-green-50' : 'bg-red-50',
      textColor: analytics.percentualCrescimento >= 0 ? 'text-green-700' : 'text-red-700',
    },
    {
      title: 'Taxa de Recebimento',
      value: `${analytics.taxaRecebimento.toFixed(1)}%`,
      subtitle: `${analytics.totalAlunosAtivos - analytics.inadimplentes.length} de ${analytics.totalAlunosAtivos} pagaram`,
      icon: TrendingUp,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
    },
    {
      title: 'Inadimplência',
      value: `R$ ${analytics.valorInadimplencia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      subtitle: `${analytics.inadimplentes.length} aluno(s) pendente(s)`,
      icon: AlertCircle,
      color: 'from-orange-500 to-red-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
    },
    {
      title: 'Ticket Médio',
      value: `R$ ${analytics.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      subtitle: `por aluno ativo`,
      icon: Users,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Financeiro
        </h1>
        <p className="text-gray-600">
          Análise detalhada de receitas e comparativos mensais
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {metricsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.textColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-1">
                  <p className="text-3xl font-bold text-gray-900">
                    {card.value}
                  </p>
                  <p className="text-xs text-gray-500">
                    {card.subtitle}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Gráficos Visuais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Gráfico de Barras - Comparativo Mensal */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              Comparativo Mensal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Barra Mês Atual */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Mês Atual</span>
                  <span className="text-lg font-bold text-gray-900">
                    R$ {analytics.faturamentoRecebidoAtual.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="relative w-full h-12 bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    className="absolute h-full bg-gradient-to-r from-emerald-500 to-green-600 rounded-lg transition-all duration-700 flex items-center justify-end pr-3"
                    style={{ 
                      width: `${Math.min((analytics.faturamentoRecebidoAtual / Math.max(analytics.faturamentoRecebidoAtual, analytics.faturamentoRecebidoPassado, 1)) * 100, 100)}%` 
                    }}
                  >
                    {analytics.percentualCrescimento >= 0 && (
                      <ArrowUpRight className="w-5 h-5 text-white" />
                    )}
                  </div>
                </div>
              </div>

              {/* Barra Mês Anterior */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Mês Anterior</span>
                  <span className="text-lg font-bold text-gray-900">
                    R$ {analytics.faturamentoRecebidoPassado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="relative w-full h-12 bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    className="absolute h-full bg-gradient-to-r from-gray-400 to-gray-500 rounded-lg transition-all duration-700"
                    style={{ 
                      width: `${Math.min((analytics.faturamentoRecebidoPassado / Math.max(analytics.faturamentoRecebidoAtual, analytics.faturamentoRecebidoPassado, 1)) * 100, 100)}%` 
                    }}
                  />
                </div>
              </div>

              {/* Indicador de Variação */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    {analytics.percentualCrescimento >= 0 ? (
                      <ArrowUpRight className="w-5 h-5 text-green-600" />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-600" />
                    )}
                    <span className="text-sm font-medium text-gray-700">Variação</span>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${analytics.percentualCrescimento >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {analytics.percentualCrescimento >= 0 ? '+' : ''}
                      {analytics.percentualCrescimento.toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-600">
                      {analytics.percentualCrescimento >= 0 ? '+' : ''}
                      R$ {Math.abs(analytics.diferencaFaturamento).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Gráfico de Pizza - Distribuição por Forma de Pagamento */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="w-5 h-5 text-teal-600" />
              Distribuição por Forma de Pagamento
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(analytics.distribuicaoPagamento).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <PieChart className="w-10 h-10 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">Nenhum pagamento registrado</p>
                  <p className="text-sm text-gray-400 mt-1">Os dados aparecerão aqui quando houver pagamentos</p>
                </div>
              ) : (
                <>
                  {/* Gráfico Visual Circular Simplificado */}
                  <div className="flex items-center justify-center mb-6">
                    <div className="relative w-48 h-48">
                      {Object.entries(analytics.distribuicaoPagamento).map(([forma, valor], index) => {
                        const percentual = (valor / analytics.faturamentoRecebidoAtual) * 100;
                        const colors = [
                          'from-teal-500 to-cyan-600',
                          'from-blue-500 to-indigo-600',
                          'from-purple-500 to-pink-600',
                          'from-orange-500 to-red-600',
                        ];
                        return (
                          <div
                            key={forma}
                            className={`absolute inset-0 rounded-full bg-gradient-to-br ${colors[index % colors.length]} opacity-80`}
                            style={{
                              clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin((percentual / 100) * 2 * Math.PI)}% ${50 - 50 * Math.cos((percentual / 100) * 2 * Math.PI)}%)`,
                              transform: `rotate(${(Object.entries(analytics.distribuicaoPagamento).slice(0, index).reduce((sum, [, v]) => sum + (v / analytics.faturamentoRecebidoAtual) * 360, 0))}deg)`,
                            }}
                          />
                        );
                      })}
                      <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">100%</p>
                          <p className="text-xs text-gray-500">Total</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Legenda com Barras */}
                  <div className="space-y-3">
                    {Object.entries(analytics.distribuicaoPagamento).map(([forma, valor], index) => {
                      const percentual = (valor / analytics.faturamentoRecebidoAtual) * 100;
                      const colors = [
                        { bg: 'bg-teal-100', bar: 'from-teal-500 to-cyan-600', text: 'text-teal-700' },
                        { bg: 'bg-blue-100', bar: 'from-blue-500 to-indigo-600', text: 'text-blue-700' },
                        { bg: 'bg-purple-100', bar: 'from-purple-500 to-pink-600', text: 'text-purple-700' },
                        { bg: 'bg-orange-100', bar: 'from-orange-500 to-red-600', text: 'text-orange-700' },
                      ];
                      const color = colors[index % colors.length];
                      
                      return (
                        <div key={forma} className={`p-3 ${color.bg} rounded-lg`}>
                          <div className="flex items-center justify-between mb-2">
                            <span className={`capitalize font-semibold ${color.text}`}>{forma}</span>
                            <span className={`font-bold ${color.text}`}>
                              {percentual.toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="w-full bg-white/50 rounded-full h-2 mr-3">
                              <div
                                className={`bg-gradient-to-r ${color.bar} h-2 rounded-full transition-all duration-500`}
                                style={{ width: `${percentual}%` }}
                              />
                            </div>
                            <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                              R$ {valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inadimplentes */}
      {analytics.inadimplentes.length > 0 && (
        <Card className="border-0 shadow-lg border-l-4 border-l-orange-500">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Alunos Inadimplentes ({analytics.inadimplentes.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {analytics.inadimplentes.map(aluno => (
                <div key={aluno.id} className="p-4 bg-orange-50 border border-orange-200 rounded-lg hover:shadow-md transition-shadow">
                  <p className="font-semibold text-gray-900 mb-1">{aluno.nome}</p>
                  <p className="text-sm text-gray-600 mb-2">{aluno.telefone}</p>
                  <p className="text-lg font-bold text-orange-600">
                    R$ {aluno.valorMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
